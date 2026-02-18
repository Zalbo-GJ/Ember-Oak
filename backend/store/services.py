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
