from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from .models import Operation

class LedgerTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="one", password="test-password")
        self.other = get_user_model().objects.create_user(username="two", password="test-password")
        self.payload = {"date":"2026-01-01","kind":"BUY","ticker":" sber ","quantity":"2","amount":"500.00","fee":"1.00","note":""}

    def test_login_required(self):
        self.assertEqual(self.client.get(reverse("add_operation")).status_code, 302)

    def test_add_and_isolate(self):
        self.client.force_login(self.user)
        response = self.client.post(reverse("add_operation"), self.payload)
        self.assertRedirects(response, reverse("home"))
        op = Operation.objects.get()
        self.assertEqual(op.owner, self.user)
        self.assertEqual(op.ticker, "SBER")
        self.client.force_login(self.other)
        self.assertNotContains(self.client.get(reverse("home")), "SBER")

    def test_reject_invalid_trade(self):
        self.client.force_login(self.user)
        payload = dict(self.payload, quantity="0")
        self.assertEqual(self.client.post(reverse("add_operation"), payload).status_code, 200)
        self.assertFalse(Operation.objects.exists())

    def test_deposit(self):
        self.client.force_login(self.user)
        payload = dict(self.payload, kind="DEPOSIT", ticker="", quantity="0")
        self.assertRedirects(self.client.post(reverse("add_operation"), payload), reverse("home"))
        self.assertEqual(Operation.objects.get().ticker, "")
