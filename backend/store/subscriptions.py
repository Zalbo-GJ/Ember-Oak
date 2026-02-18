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
