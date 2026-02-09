from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase


class AuthTests(APITestCase):
    def test_register_returns_tokens_and_user(self):
        res = self.client.post("/api/auth/register/", {
            "username": "newbie", "email": "newbie@example.com", "first_name": "New", "password": "a-strong-pass-123",
        })
        self.assertEqual(res.status_code, 201)
        self.assertIn("access", res.json())
        self.assertEqual(res.json()["user"]["username"], "newbie")

    def test_register_rejects_duplicate_email_and_weak_password(self):
        get_user_model().objects.create_user("a", "taken@example.com", "pw-strong-123")
        res = self.client.post("/api/auth/register/", {"username": "b", "email": "TAKEN@example.com", "password": "123"})
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.json())
        self.assertIn("password", res.json())

    def test_login_and_me(self):
        get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")
        token = self.client.post("/api/auth/login/", {"username": "ada", "password": "pw-strong-123"}).json()["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(self.client.get("/api/auth/me/").json()["username"], "ada")

    def test_me_requires_auth_and_bad_login_fails(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
        self.assertEqual(self.client.post("/api/auth/login/", {"username": "x", "password": "y"}).status_code, 401)

    def test_user_cannot_make_themselves_staff(self):
        user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")
        self.client.force_authenticate(user)
        self.client.patch("/api/auth/me/", {"is_staff": True})
        user.refresh_from_db()
        self.assertFalse(user.is_staff)


from django.core import mail
from django.core.cache import cache


class ProfileAndPasswordTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset throttling between tests
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123", first_name="Ada")

    def test_update_profile_but_not_username(self):
        self.client.force_authenticate(self.user)
        res = self.client.patch("/api/auth/me/", {"first_name": "Augusta", "username": "hacker"})
        self.assertEqual(res.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual((self.user.first_name, self.user.username), ("Augusta", "ada"))

    def test_profile_email_must_be_unique(self):
        get_user_model().objects.create_user("bob", "bob@example.com", "pw-strong-123")
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.patch("/api/auth/me/", {"email": "BOB@example.com"}).status_code, 400)
        self.assertEqual(self.client.patch("/api/auth/me/", {"email": "ada@example.com"}).status_code, 200)

    def test_change_password_checks_current_and_strength(self):
        self.client.force_authenticate(self.user)
        url = "/api/auth/password/change/"
        self.assertEqual(self.client.post(url, {"current_password": "wrong", "new_password": "new-strong-456"}).status_code, 400)
        self.assertEqual(self.client.post(url, {"current_password": "pw-strong-123", "new_password": "123"}).status_code, 400)
        self.assertEqual(self.client.post(url, {"current_password": "pw-strong-123", "new_password": "new-strong-456"}).status_code, 204)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("new-strong-456"))

    def test_password_reset_flow(self):
        res = self.client.post("/api/auth/password/reset/", {"email": "ADA@example.com"})
        self.assertEqual(res.status_code, 202)
        self.assertEqual(len(mail.outbox), 1)
        link = next(line for line in mail.outbox[0].body.splitlines() if "reset-password" in line)
        params = dict(p.split("=", 1) for p in link.split("?", 1)[1].split("&"))
        url = "/api/auth/password/reset/confirm/"
        self.assertEqual(self.client.post(url, {**params, "new_password": "123"}).status_code, 400)
        self.assertEqual(self.client.post(url, {**params, "new_password": "brand-new-789"}).status_code, 204)
        # token is single-use: password hash changed, so it no longer validates
        self.assertEqual(self.client.post(url, {**params, "new_password": "another-one-000"}).status_code, 400)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("brand-new-789"))

    def test_password_reset_does_not_reveal_unknown_emails(self):
        res = self.client.post("/api/auth/password/reset/", {"email": "nobody@example.com"})
        self.assertEqual(res.status_code, 202)
        self.assertEqual(len(mail.outbox), 0)


class AddressTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user("ada", "ada@example.com", "pw-strong-123")
        self.client.force_authenticate(self.user)

    def addr(self, **kw):
        data = {"full_name": "Ada L", "address": "1 Way", "city": "London", "postal_code": "N1", "country": "UK", **kw}
        return self.client.post("/api/auth/addresses/", data).json()

    def test_first_address_is_default_and_default_moves(self):
        a = self.addr(label="Home")
        self.assertTrue(a["is_default"])
        b = self.addr(label="Work", is_default=True)
        listing = self.client.get("/api/auth/addresses/").json()
        self.assertEqual([x["id"] for x in listing if x["is_default"]], [b["id"]])
        self.client.delete(f"/api/auth/addresses/{b['id']}/")
        self.assertTrue(self.client.get(f"/api/auth/addresses/{a['id']}/").json()["is_default"])

    def test_addresses_are_private(self):
        a = self.addr()
        other = get_user_model().objects.create_user("bob", "bob@example.com", "pw-strong-123")
        self.client.force_authenticate(other)
        self.assertEqual(self.client.get("/api/auth/addresses/").json(), [])
        self.assertEqual(self.client.get(f"/api/auth/addresses/{a['id']}/").status_code, 404)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/auth/addresses/").status_code, 401)
