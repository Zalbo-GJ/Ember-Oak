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
