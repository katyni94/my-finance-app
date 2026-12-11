from decimal import Decimal
from django.conf import settings
from django.db import migrations, models
import django.core.validators
import django.db.models.deletion
class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [migrations.CreateModel(name="Operation", fields=[
        ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
        ("date", models.DateField(verbose_name="Дата")),
        ("kind", models.CharField(choices=[("BUY","Покупка"),("SELL","Продажа"),("DIVIDEND","Дивиденды"),("DEPOSIT","Пополнение"),("WITHDRAWAL","Вывод")], max_length=12, verbose_name="Операция")),
        ("ticker", models.CharField(blank=True, max_length=30, verbose_name="Тикер")),
        ("quantity", models.DecimalField(decimal_places=6, default=0, max_digits=18, validators=[django.core.validators.MinValueValidator(Decimal("0"))], verbose_name="Количество")),
        ("amount", models.DecimalField(decimal_places=2, max_digits=18, validators=[django.core.validators.MinValueValidator(Decimal("0.01"))], verbose_name="Сумма операции, ₽ (без комиссии)")),
        ("fee", models.DecimalField(decimal_places=2, default=0, max_digits=18, validators=[django.core.validators.MinValueValidator(Decimal("0"))], verbose_name="Комиссия, ₽")),
        ("note", models.TextField(blank=True, verbose_name="Комментарий")),
        ("owner", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to=settings.AUTH_USER_MODEL))
    ], options={"ordering":["-date","-id"],"verbose_name":"Операция","verbose_name_plural":"Операции"})]
