from decimal import Decimal

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Category, Order, Product, Review

ADDRESS = {"full_name": "Ada L", "address": "1 Main St", "city": "Kyiv", "postal_code": "01001", "country": "UA"}


class CheckoutTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")
        cat = Category.objects.create(name="Beans", slug="beans")
        self.bean = Product.objects.create(category=cat, name="Bean", slug="bean", description="x", price=Decimal("20.00"), stock=5)
        self.client.force_authenticate(self.user)

    def checkout(self, items):
        return self.client.post("/api/orders/checkout/", {**ADDRESS, "items": items}, format="json")

    def test_uses_server_prices_and_decrements_stock(self):
        res = self.checkout([{"product_id": self.bean.id, "quantity": 2}])
        self.assertEqual(res.status_code, 201)
        order = Order.objects.get()
        self.assertEqual(order.subtotal, Decimal("40.00"))
        self.assertEqual(order.shipping, Decimal("6.00"))
        self.assertEqual(order.status, Order.Status.PAID)  # demo mode
        self.bean.refresh_from_db()
        self.assertEqual(self.bean.stock, 3)

    def test_free_shipping_over_threshold(self):
        self.checkout([{"product_id": self.bean.id, "quantity": 3}])
        self.assertEqual(Order.objects.get().shipping, Decimal("0.00"))

    def test_rejects_quantity_over_stock(self):
        res = self.checkout([{"product_id": self.bean.id, "quantity": 3}, {"product_id": self.bean.id, "quantity": 3}])
        self.assertEqual(res.status_code, 400)
        self.assertFalse(Order.objects.exists())

    def test_requires_login(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.checkout([{"product_id": self.bean.id, "quantity": 1}]).status_code, 401)

    def test_orders_are_private(self):
        self.checkout([{"product_id": self.bean.id, "quantity": 1}])
        other = get_user_model().objects.create_user("bob", "bob@example.com", "pw-strong-123")
        self.client.force_authenticate(other)
        self.assertEqual(self.client.get("/api/orders/").json(), [])


class CatalogTests(APITestCase):
    def test_filters_and_search(self):
        cat = Category.objects.create(name="Gear", slug="gear")
        Product.objects.create(category=cat, name="Kettle", slug="kettle", description="pour", price=Decimal("45"), stock=1)
        Product.objects.create(category=cat, name="Scale", slug="scale", description="weigh", price=Decimal("30"), stock=0)
        self.assertEqual(self.client.get("/api/products/?search=kettle").json()["count"], 1)
        self.assertEqual(self.client.get("/api/products/?in_stock=true").json()["count"], 1)
        self.assertEqual(self.client.get("/api/products/?max_price=35").json()["results"][0]["slug"], "scale")

    def test_non_admin_cannot_create_product(self):
        self.assertIn(self.client.post("/api/products/", {}).status_code, (401, 403))


class FacetedFilterTests(APITestCase):
    def setUp(self):
        beans = Category.objects.create(name="Beans", slug="beans")
        gear = Category.objects.create(name="Gear", slug="gear")
        mk = lambda **kw: Product.objects.create(description="x", stock=5, **kw)
        mk(category=beans, name="Kenya", slug="kenya", price=Decimal("20"), origin="Kenya", process="Washed", roast_level=2)
        mk(category=beans, name="Blend", slug="blend", price=Decimal("15"), origin="Brazil / Colombia", process="Natural", roast_level=3)
        mk(category=beans, name="Colombia", slug="colombia", price=Decimal("22"), origin="Colombia", process="Washed", roast_level=2)
        mk(category=gear, name="Kettle", slug="kettle", price=Decimal("45"))

    def slugs(self, query):
        return sorted(p["slug"] for p in self.client.get(f"/api/products/?{query}").json()["results"])

    def test_multi_value_filters_match_any(self):
        self.assertEqual(self.slugs("origin=Colombia"), ["blend", "colombia"])
        self.assertEqual(self.slugs("roast=2,3"), ["blend", "colombia", "kenya"])
        self.assertEqual(self.slugs("category=beans,gear&max_price=16"), ["blend"])
        self.assertEqual(self.slugs("process=washed&roast=2"), ["colombia", "kenya"])

    def test_facet_counts_ignore_their_own_filter(self):
        data = self.client.get("/api/products/facets/?origin=Kenya").json()
        origins = {o["value"]: o["count"] for o in data["origins"]}
        self.assertEqual(origins, {"Brazil": 1, "Colombia": 2, "Kenya": 1})
        # Other facets are narrowed by the active origin filter.
        self.assertEqual([p["value"] for p in data["processes"]], ["Washed"])
        self.assertEqual(data["price"], {"min": 15, "max": 45})


class ReviewAndNewsletterTests(APITestCase):
    def setUp(self):
        cat = Category.objects.create(name="Beans", slug="beans")
        self.product = Product.objects.create(category=cat, name="Bean", slug="bean", description="x", price=Decimal("10"), stock=3)
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")

    def test_review_requires_login_and_valid_rating(self):
        url = "/api/products/bean/reviews/"
        self.assertEqual(self.client.post(url, {"rating": 5}).status_code, 401)
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.post(url, {"rating": 9}).status_code, 400)

    def test_second_review_updates_first(self):
        self.client.force_authenticate(self.user)
        self.client.post("/api/products/bean/reviews/", {"rating": 3, "comment": "ok"})
        self.client.post("/api/products/bean/reviews/", {"rating": 5, "comment": "better"})
        data = self.client.get("/api/products/bean/").json()
        self.assertEqual(data["review_count"], 1)
        self.assertEqual(data["average_rating"], 5.0)

    def test_newsletter_is_idempotent_and_validates(self):
        for _ in range(2):
            self.assertEqual(self.client.post("/api/newsletter/", {"email": "A@Example.com"}).status_code, 201)
        self.assertEqual(self.client.post("/api/newsletter/", {"email": "nope"}).status_code, 400)
        from .models import NewsletterSubscriber
        self.assertEqual(NewsletterSubscriber.objects.count(), 1)

    def test_inactive_products_hidden_and_unknown_checkout_product_rejected(self):
        self.product.is_active = False
        self.product.save()
        self.assertEqual(self.client.get("/api/products/bean/").status_code, 404)
        self.client.force_authenticate(self.user)
        res = self.client.post("/api/orders/checkout/", {**ADDRESS, "items": [{"product_id": self.product.id, "quantity": 1}]}, format="json")
        self.assertEqual(res.status_code, 400)


class WishlistTests(APITestCase):
    def setUp(self):
        cat = Category.objects.create(name="Beans", slug="beans")
        self.a = Product.objects.create(category=cat, name="A", slug="a", description="x", price=Decimal("10"), stock=3)
        self.b = Product.objects.create(category=cat, name="B", slug="b", description="x", price=Decimal("12"), stock=3)
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")

    def test_requires_login(self):
        self.assertEqual(self.client.get("/api/wishlist/").status_code, 401)

    def test_add_list_remove_newest_first_and_idempotent(self):
        self.client.force_authenticate(self.user)
        self.client.post("/api/wishlist/", {"product_id": self.a.id})
        res = self.client.post("/api/wishlist/", {"product_id": self.b.id})
        self.client.post("/api/wishlist/", {"product_id": self.b.id})
        self.assertEqual([p["slug"] for p in res.json()], ["b", "a"])
        self.assertEqual(len(self.client.get("/api/wishlist/").json()), 2)
        self.assertEqual(self.client.delete(f"/api/wishlist/{self.a.id}/").status_code, 204)
        self.assertEqual([p["slug"] for p in self.client.get("/api/wishlist/").json()], ["b"])

    def test_bulk_merge_and_unknown_product(self):
        self.client.force_authenticate(self.user)
        res = self.client.post("/api/wishlist/", {"product_ids": [self.a.id, self.b.id, 9999]}, format="json")
        self.assertEqual(len(res.json()), 2)
        self.assertEqual(self.client.post("/api/wishlist/", {"product_id": 9999}).status_code, 400)

    def test_review_counts_not_inflated_by_other_wishlists(self):
        other = get_user_model().objects.create_user("bob", "bob@example.com", "pw-strong-123")
        Review.objects.create(product=self.a, user=other, rating=4)
        for u in (self.user, other):
            self.client.force_authenticate(u)
            self.client.post("/api/wishlist/", {"product_id": self.a.id})
        item = self.client.get("/api/wishlist/").json()[0]
        self.assertEqual((item["review_count"], item["average_rating"]), (1, 4.0))


from datetime import timedelta
from unittest import mock

from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone

from .models import Subscription
from . import subscriptions as subs


class SubscriptionTests(APITestCase):
    def setUp(self):
        coffee = Category.objects.create(name="Coffee", slug="coffee")
        gear = Category.objects.create(name="Gear", slug="gear")
        self.bean = Product.objects.create(category=coffee, name="Bean", slug="bean", description="x",
                                           price=Decimal("20.00"), stock=10, roast_level=2)
        self.mug = Product.objects.create(category=gear, name="Mug", slug="mug", description="x",
                                          price=Decimal("18.00"), stock=10)
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")
        self.client.force_authenticate(self.user)
        self.today = timezone.localdate()

    def start(self, **kw):
        return self.client.post("/api/subscriptions/", {
            **ADDRESS, "product_id": self.bean.id, "quantity": 2, "interval_weeks": 2, "grind": "filter", **kw,
        }, format="json")

    def test_demo_start_ships_first_bag_at_discount_with_free_shipping(self):
        res = self.start()
        self.assertEqual(res.status_code, 201, res.content)
        sub = res.json()["subscription"]
        self.assertEqual(sub["status"], "active")
        self.assertEqual(sub["unit_price"], "18.00")  # 10% off $20
        self.assertEqual(sub["price_per_delivery"], "36.00")
        self.assertEqual(sub["next_delivery"], str(self.today + timedelta(weeks=2)))
        self.assertIn("/account/subscriptions?started=", res.json()["redirect_url"])
        order = Order.objects.get(subscription_id=sub["id"])
        self.assertEqual((order.status, order.shipping, order.total), ("paid", 0, Decimal("36.00")))
        self.assertIn("Filter", order.items.get().product_name)
        self.bean.refresh_from_db()
        self.assertEqual(self.bean.stock, 8)

    def test_validation(self):
        self.assertEqual(self.start(product_id=self.mug.id).status_code, 400)  # not coffee
        self.assertEqual(self.start(quantity=0).status_code, 400)
        self.assertEqual(self.start(quantity=6).status_code, 400)
        self.assertEqual(self.start(interval_weeks=3).status_code, 400)
        self.assertEqual(self.start(grind="powder").status_code, 400)
        self.assertEqual(self.client.post("/api/subscriptions/", {"product_id": self.bean.id}).status_code, 400)
        self.client.force_authenticate(None)
        self.assertEqual(self.start().status_code, 401)

    def test_skip_pause_resume_cancel(self):
        sid = self.start().json()["subscription"]["id"]
        url = f"/api/subscriptions/{sid}/"
        nxt = self.client.post(url + "skip/").json()["next_delivery"]
        self.assertEqual(nxt, str(self.today + timedelta(weeks=4)))
        self.assertEqual(self.client.post(url + "pause/").json()["status"], "paused")
        self.assertEqual(self.client.post(url + "skip/").status_code, 400)  # can't skip while paused
        self.assertEqual(self.client.post(url + "resume/").json()["status"], "active")
        res = self.client.post(url + "cancel/").json()
        self.assertEqual((res["status"], res["next_delivery"]), ("cancelled", None))
        self.assertEqual(self.client.post(url + "resume/").status_code, 400)
        self.assertEqual(self.client.patch(url, {"quantity": 3}).status_code, 400)

    def test_edit_cadence_size_grind_and_swap_coffee(self):
        other = Product.objects.create(category=self.bean.category, name="Other", slug="other", description="x",
                                       price=Decimal("30.00"), stock=5, roast_level=4)
        sid = self.start().json()["subscription"]["id"]
        res = self.client.patch(f"/api/subscriptions/{sid}/", {"product_id": other.id, "quantity": 1,
                                                               "interval_weeks": 4, "grind": "espresso"}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertEqual((res.json()["product"]["slug"], res.json()["price_per_delivery"]), ("other", "27.00"))
        self.assertEqual(self.client.patch(f"/api/subscriptions/{sid}/", {"product_id": self.mug.id}).status_code, 400)

    def test_subscriptions_are_private(self):
        sid = self.start().json()["subscription"]["id"]
        self.client.force_authenticate(get_user_model().objects.create_user("bob", "b@example.com", "pw-strong-123"))
        self.assertEqual(self.client.get("/api/subscriptions/").json(), [])
        self.assertEqual(self.client.post(f"/api/subscriptions/{sid}/cancel/").status_code, 404)

    def test_renewal_command(self):
        sid = self.start().json()["subscription"]["id"]
        paused_id = self.start(quantity=1).json()["subscription"]["id"]
        self.client.post(f"/api/subscriptions/{paused_id}/pause/")
        Subscription.objects.update(next_delivery=self.today)
        call_command("process_subscriptions", stdout=mock.MagicMock())
        self.assertEqual(Order.objects.filter(subscription_id=sid).count(), 2)
        self.assertEqual(Order.objects.filter(subscription_id=paused_id).count(), 1)
        self.assertEqual(Subscription.objects.get(id=sid).next_delivery, self.today + timedelta(weeks=2))

    def test_renewal_waits_when_out_of_stock(self):
        sid = self.start().json()["subscription"]["id"]
        Product.objects.filter(id=self.bean.id).update(stock=1)
        Subscription.objects.update(next_delivery=self.today)
        call_command("process_subscriptions", stdout=mock.MagicMock())
        self.assertEqual(Order.objects.filter(subscription_id=sid).count(), 1)
        self.assertEqual(Subscription.objects.get(id=sid).next_delivery, self.today)  # retried tomorrow


@override_settings(STRIPE_SECRET_KEY="sk_test_dummy")
class StripeSubscriptionTests(APITestCase):
    def setUp(self):
        cat = Category.objects.create(name="Coffee", slug="coffee")
        self.bean = Product.objects.create(category=cat, name="Bean", slug="bean", description="x",
                                           price=Decimal("20.00"), stock=10, roast_level=2)
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")
        self.client.force_authenticate(self.user)

    @mock.patch("store.subscriptions.stripe.checkout.Session.create")
    def test_checkout_session_is_recurring_and_webhooks_drive_lifecycle(self, create):
        create.return_value = mock.Mock(id="cs_1", url="https://checkout.stripe.test/cs_1")
        res = self.client.post("/api/subscriptions/", {**ADDRESS, "product_id": self.bean.id, "quantity": 1,
                                                       "interval_weeks": 4, "grind": "espresso"}, format="json")
        self.assertEqual(res.json()["redirect_url"], "https://checkout.stripe.test/cs_1")
        kwargs = create.call_args.kwargs
        self.assertEqual(kwargs["mode"], "subscription")
        price = kwargs["line_items"][0]["price_data"]
        self.assertEqual((price["unit_amount"], price["recurring"]), (1800, {"interval": "week", "interval_count": 4}))
        sub = Subscription.objects.get()
        self.assertEqual(sub.status, "pending")
        self.assertEqual(self.client.get("/api/subscriptions/").json(), [])  # pending is hidden
        self.assertEqual(Order.objects.count(), 0)

        subs.handle_stripe_event({"type": "checkout.session.completed", "data": {"object": {
            "mode": "subscription", "subscription": "sub_1", "metadata": {"subscription_id": str(sub.id)}}}})
        subs.handle_stripe_event({"type": "invoice.paid", "data": {"object": {"subscription": "sub_1"}}})
        sub.refresh_from_db()
        self.assertEqual((sub.status, sub.stripe_subscription_id), ("active", "sub_1"))
        self.assertEqual(Order.objects.filter(subscription=sub, status="paid").count(), 1)

        with mock.patch("store.subscriptions.stripe.Subscription.modify") as modify:
            self.client.post(f"/api/subscriptions/{sub.id}/pause/")
            modify.assert_called_with("sub_1", pause_collection={"behavior": "void"})

        subs.handle_stripe_event({"type": "customer.subscription.deleted", "data": {"object": {"id": "sub_1"}}})
        sub.refresh_from_db()
        self.assertEqual(sub.status, "cancelled")
