"""Subscription lifecycle. Demo mode runs entirely in Django; with Stripe, Stripe Billing drives renewals."""

import logging
from datetime import datetime, time, timedelta

import stripe
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import Order, OrderItem, Product, Subscription

log = logging.getLogger(__name__)
ADDRESS_FIELDS = ("full_name", "address", "city", "postal_code", "country")


def stripe_enabled() -> bool:
    if settings.STRIPE_SECRET_KEY:
        stripe.api_key = settings.STRIPE_SECRET_KEY
        return True
    return False


def is_subscribable(product: Product) -> bool:
    """Only coffee (products with a roast level) can be subscribed to."""
    return product.is_active and product.roast_level is not None


def _today():
    return timezone.localdate()


def _stripe_price_data(sub: Subscription) -> dict:
    return {
        "currency": "usd",
        "product_data": {"name": f"{sub.product.name} subscription ({sub.get_grind_display()})"},
        "unit_amount": int(sub.unit_price * 100),
        "recurring": {"interval": "week", "interval_count": sub.interval_weeks},
    }


def start_subscription(user, data) -> tuple[Subscription, str]:
    """Create the subscription and return (subscription, URL the browser should open next)."""
    sub = Subscription.objects.create(
        user=user,
        product=data["product"],
        quantity=data["quantity"],
        interval_weeks=data["interval_weeks"],
        grind=data["grind"],
        **{k: data[k] for k in ADDRESS_FIELDS},
    )
    success = f"{settings.FRONTEND_URL}/account/subscriptions?started={sub.id}"
    if not stripe_enabled():
        activate(sub)
        fulfil(sub)  # first bag ships now
        return sub, success

    session = stripe.checkout.Session.create(
        mode="subscription",
        line_items=[{"price_data": _stripe_price_data(sub), "quantity": sub.quantity}],
        client_reference_id=f"sub-{sub.id}",
        metadata={"subscription_id": str(sub.id)},
        subscription_data={"metadata": {"subscription_id": str(sub.id)}},
        customer_email=user.email or None,
        success_url=success,
        cancel_url=f"{settings.FRONTEND_URL}/products/{sub.product.slug}?subscribe=cancelled",
    )
    sub.stripe_session_id = session.id
    sub.save(update_fields=["stripe_session_id"])
    return sub, session.url


def activate(sub: Subscription, stripe_subscription_id: str = ""):
    if sub.status != Subscription.Status.PENDING:
        return
    sub.status = Subscription.Status.ACTIVE
    sub.next_delivery = _today()
    if stripe_subscription_id:
        sub.stripe_subscription_id = stripe_subscription_id
    sub.save(update_fields=["status", "next_delivery", "stripe_subscription_id"])


@transaction.atomic
def fulfil(sub: Subscription) -> Order | None:
    """Turn one delivery into a paid Order, decrement stock and schedule the next one.

    Returns None (and keeps the date, so it retries) when the coffee is out of stock.
    """
    product = Product.objects.select_for_update().get(pk=sub.product_id)
    if not product.is_active or product.stock < sub.quantity:
        log.warning("Subscription %s: %s unavailable (stock %s)", sub.id, product, product.stock)
        return None
    sub.product = product
    total = sub.price_per_delivery
    order = Order.objects.create(
        user=sub.user, subscription=sub, status=Order.Status.PAID,
        subtotal=total, shipping=0, total=total, **{k: getattr(sub, k) for k in ADDRESS_FIELDS},
    )
    OrderItem.objects.create(
        order=order, product=product, quantity=sub.quantity, unit_price=sub.unit_price,
        product_name=f"{product.name} · {sub.get_grind_display()} (subscription)",
    )
    product.stock -= sub.quantity
    product.save(update_fields=["stock"])
    sub.next_delivery = _today() + timedelta(weeks=sub.interval_weeks)
    sub.save(update_fields=["next_delivery"])
    return order


def due_subscriptions():
    """Demo-mode renewals: active, not billed by Stripe, and due today or earlier."""
    return Subscription.objects.filter(
        status=Subscription.Status.ACTIVE, stripe_subscription_id="", next_delivery__lte=_today()
    ).select_related("product", "user")


# --- customer actions -------------------------------------------------------

def _require(sub: Subscription, *statuses):
    if sub.status not in statuses:
        raise ValidationError({"detail": f"This subscription is {sub.get_status_display().lower()}."})


def skip(sub: Subscription):
    _require(sub, Subscription.Status.ACTIVE)
    sub.next_delivery = max(sub.next_delivery or _today(), _today()) + timedelta(weeks=sub.interval_weeks)
    sub.save(update_fields=["next_delivery"])
    if sub.stripe_subscription_id and stripe_enabled():
        # Void invoices until the day before the new delivery date.
        resume_at = timezone.make_aware(datetime.combine(sub.next_delivery - timedelta(days=1), time.min))
        stripe.Subscription.modify(
            sub.stripe_subscription_id,
            pause_collection={"behavior": "void", "resumes_at": int(resume_at.timestamp())},
        )


def pause(sub: Subscription):
    _require(sub, Subscription.Status.ACTIVE)
    sub.status = Subscription.Status.PAUSED
    sub.save(update_fields=["status"])
    if sub.stripe_subscription_id and stripe_enabled():
        stripe.Subscription.modify(sub.stripe_subscription_id, pause_collection={"behavior": "void"})


def resume(sub: Subscription):
    _require(sub, Subscription.Status.PAUSED)
    sub.status = Subscription.Status.ACTIVE
    sub.next_delivery = max(sub.next_delivery or _today(), _today() + timedelta(days=2))
    sub.save(update_fields=["status", "next_delivery"])
    if sub.stripe_subscription_id and stripe_enabled():
        stripe.Subscription.modify(sub.stripe_subscription_id, pause_collection="")


def cancel(sub: Subscription):
    _require(sub, Subscription.Status.ACTIVE, Subscription.Status.PAUSED, Subscription.Status.PENDING)
    sub.status = Subscription.Status.CANCELLED
    sub.cancelled_at = timezone.now()
    sub.next_delivery = None
    sub.save(update_fields=["status", "cancelled_at", "next_delivery"])
    if sub.stripe_subscription_id and stripe_enabled():
        stripe.Subscription.cancel(sub.stripe_subscription_id)


def update(sub: Subscription, changes: dict):
    _require(sub, Subscription.Status.ACTIVE, Subscription.Status.PAUSED)
    billing_changed = any(k in changes for k in ("product", "quantity", "interval_weeks", "grind"))
    for k, v in changes.items():
        setattr(sub, k, v)
    sub.save()
    if billing_changed and sub.stripe_subscription_id and stripe_enabled():
        remote = stripe.Subscription.retrieve(sub.stripe_subscription_id)
        stripe.Subscription.modify(
            sub.stripe_subscription_id,
            items=[{"id": remote["items"]["data"][0]["id"], "price_data": _stripe_price_data(sub), "quantity": sub.quantity}],
            proration_behavior="none",
        )
    return sub


# --- Stripe webhooks ----------------------------------------------------------

def handle_stripe_event(event) -> bool:
    """Returns True if the event concerned a subscription."""
    kind, obj = event["type"], event["data"]["object"]
    if kind == "checkout.session.completed" and obj.get("mode") == "subscription":
        sub_id = (obj.get("metadata") or {}).get("subscription_id")
        sub = Subscription.objects.filter(id=sub_id).first()
        if sub:
            activate(sub, obj.get("subscription") or "")
        return True
    if kind == "invoice.paid" and obj.get("subscription"):
        sub = Subscription.objects.filter(stripe_subscription_id=obj["subscription"]).first()
        if sub is None:
            # invoice.paid can arrive before checkout.session.completed
            meta = ((obj.get("subscription_details") or {}).get("metadata") or {})
            sub = Subscription.objects.filter(id=meta.get("subscription_id")).first()
            if sub:
                activate(sub, obj["subscription"])
        if sub and sub.status == Subscription.Status.ACTIVE:
            fulfil(sub)
        return True
    if kind == "customer.subscription.deleted":
        sub = Subscription.objects.filter(stripe_subscription_id=obj.get("id")).first()
        if sub and sub.status != Subscription.Status.CANCELLED:
            sub.status = Subscription.Status.CANCELLED
            sub.cancelled_at = timezone.now()
            sub.next_delivery = None
            sub.save(update_fields=["status", "cancelled_at", "next_delivery"])
        return True
    return False
