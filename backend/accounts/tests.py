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
