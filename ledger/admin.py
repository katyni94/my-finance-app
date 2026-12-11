from django.contrib import admin
from .models import Operation
@admin.register(Operation)
class OperationAdmin(admin.ModelAdmin):
    list_display = ("date", "owner", "kind", "ticker", "quantity", "amount", "fee")
    list_filter = ("kind", "date")
    search_fields = ("ticker",)
