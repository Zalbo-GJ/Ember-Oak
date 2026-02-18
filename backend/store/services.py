"""Checkout logic: prices and stock are always taken from the database, never the client."""

from decimal import Decimal

import stripe
from django.conf import settings
from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import Order, OrderItem, Product

FREE_SHIPPING_THRESHOLD = Decimal("50.00")
FLAT_SHIPPING = Decimal("6.00")


def shipping_for(subtotal: Decimal) -> Decimal:
    return Decimal("0.00") if subtotal >= FREE_SHIPPING_THRESHOLD else FLAT_SHIPPING


@transaction.atomic
def create_order(user, data) -> Order:
    # Merge duplicate lines so stock checks are accurate.
    quantities = {}
    for item in data["items"]:
        quantities[item["product_id"]] = quantities.get(item["product_id"], 0) + item["quantity"]

    products = {
        p.id: p
        for p in Product.objects.select_for_update().filter(id__in=quantities, is_active=True)
    }
    missing = set(quantities) - set(products)
    if missing:
        raise ValidationError({"items": f"Unknown or unavailable products: {sorted(missing)}"})

    errors = [
        f"Only {products[pid].stock} left of {products[pid].name}."
        for pid, qty in quantities.items()
        if products[pid].stock < qty
    ]
    if errors:
        raise ValidationError({"items": errors})

    subtotal = sum((products[pid].price * qty for pid, qty in quantities.items()), Decimal("0"))
    shipping = shipping_for(subtotal)
    address = {k: data[k] for k in ("full_name", "address", "city", "postal_code", "country")}
    order = Order.objects.create(
        user=user, subtotal=subtotal, shipping=shipping, total=subtotal + shipping, **address
    )
    OrderItem.objects.bulk_create(
        OrderItem(
            order=order, product=products[pid], product_name=products[pid].name,
            unit_price=products[pid].price, quantity=qty,
        )
        for pid, qty in quantities.items()
    )
    for pid, qty in quantities.items():
        products[pid].stock -= qty
        products[pid].save(update_fields=["stock"])
    return order


def start_payment(order: Order) -> str:
    """Return a URL the browser should go to next."""
    success = f"{settings.FRONTEND_URL}/orders/{order.id}?success=1"
    if not settings.STRIPE_SECRET_KEY:
        mark_paid(order)
        return success

    stripe.api_key = settings.STRIPE_SECRET_KEY
    line_items = [
        {
            "price_data": {
                "currency": "usd",
                "product_data": {"name": item.product_name},
                "unit_amount": int(item.unit_price * 100),
            },
            "quantity": item.quantity,
        }
        for item in order.items.all()
    ]
    if order.shipping:
        line_items.append({
            "price_data": {
                "currency": "usd",
                "product_data": {"name": "Shipping"},
                "unit_amount": int(order.shipping * 100),
            },
            "quantity": 1,
        })
    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=line_items,
        client_reference_id=str(order.id),
        customer_email=order.user.email or None,
        success_url=success,
        cancel_url=f"{settings.FRONTEND_URL}/cart?cancelled=1",
    )
    order.stripe_session_id = session.id
    order.save(update_fields=["stripe_session_id"])
    return session.url


def mark_paid(order: Order):
    if order.status == Order.Status.PENDING:
        order.status = Order.Status.PAID
        order.save(update_fields=["status"])
