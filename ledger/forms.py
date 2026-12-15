from django import forms
from .models import Operation

class OperationForm(forms.ModelForm):
    class Meta:
        model = Operation
        fields = ("date", "kind", "ticker", "quantity", "amount", "fee", "note")
        widgets = {"date": forms.DateInput(attrs={"type": "date"}, format="%Y-%m-%d"), "note": forms.Textarea(attrs={"rows": 2})}

    def clean(self):
        data = super().clean()
        kind = data.get("kind")
        ticker = (data.get("ticker") or "").strip().upper()
        quantity = data.get("quantity")
        if kind in (Operation.Kind.BUY, Operation.Kind.SELL, Operation.Kind.DIVIDEND):
            if not ticker:
                self.add_error("ticker", "Укажите тикер бумаги.")
        else:
            ticker = ""
        if kind in (Operation.Kind.BUY, Operation.Kind.SELL):
            if quantity is None or quantity <= 0:
                self.add_error("quantity", "Количество должно быть больше нуля.")
        else:
            data["quantity"] = 0
        data["ticker"] = ticker
        return data
