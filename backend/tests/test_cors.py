"""The public site must be allowed to call the API from the browser."""

from __future__ import annotations

import unittest

from fastapi.testclient import TestClient

from app.main import app


class CorsTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_tripime_origin_is_allowed_on_public_api(self) -> None:
        for path in ("/api/health", "/api/packages", "/api/website/deals", "/api/auth/session"):
            response = self.client.get(path, headers={"Origin": "https://tripime.com"})
            self.assertEqual(response.status_code, 200, path)
            self.assertEqual(response.headers.get("access-control-allow-origin"), "https://tripime.com", path)
            self.assertEqual(response.headers.get("access-control-allow-credentials"), "true", path)

    def test_www_origin_is_allowed(self) -> None:
        response = self.client.get("/api/packages", headers={"Origin": "https://www.tripime.com"})
        self.assertEqual(response.headers.get("access-control-allow-origin"), "https://www.tripime.com")

    def test_preflight_from_tripime_succeeds(self) -> None:
        response = self.client.options(
            "/api/packages",
            headers={
                "Origin": "https://tripime.com",
                "Access-Control-Request-Method": "GET",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers.get("access-control-allow-origin"), "https://tripime.com")

    def test_unknown_origin_is_not_reflected(self) -> None:
        response = self.client.get("/api/packages", headers={"Origin": "https://evil.example"})
        self.assertNotEqual(response.headers.get("access-control-allow-origin"), "https://evil.example")
