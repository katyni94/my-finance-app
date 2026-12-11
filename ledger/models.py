from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal
class Operation(models.Model):
    class Kind(models.TextChoices):
        BUY = "BUY", "Покупка"
        SELL = "SELL", "Продажа"
        DIVIDEND = "DIVIDEND", "Дивиденды"
        DEPOSIT = "DEPOSIT", "Пополнение"
        WITHDRAWAL = "WITHDRAWAL", "Вывод"
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    date = models.DateField("Дата")
    kind = models.CharField("Операция", max_length=12, choices=Kind.choices)
    ticker = models.CharField("Тикер", max_length=30, blank=True)
    quantity = models.DecimalField("Количество", max_digits=18, decimal_places=6, default=0, validators=[MinValueValidator(Decimal("0"))])
    amount = models.DecimalField("Сумма операции, ₽ (без комиссии)", max_digits=18, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    fee = models.DecimalField("Комиссия, ₽", max_digits=18, decimal_places=2, default=0, validators=[MinValueValidator(Decimal("0"))])
    note = models.TextField("Комментарий", blank=True)
    class Meta:
        ordering = ["-date", "-id"]
        verbose_name = "Операция"
        verbose_name_plural = "Операции"
    def __str__(self):
        return f"{self.date} {self.get_kind_display()} {self.ticker}"
