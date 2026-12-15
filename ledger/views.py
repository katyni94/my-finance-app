from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect
from django.utils import timezone
from django.views.decorators.cache import never_cache
from .models import Operation
from .forms import OperationForm

@never_cache
@login_required
def home(request):
    operations = Operation.objects.filter(owner=request.user)
    return render(request, "home.html", {"operations": operations[:100]})

@never_cache
@login_required
def add_operation(request):
    form = OperationForm(request.POST if request.method == "POST" else None, initial={"date": timezone.localdate(), "quantity": 0, "fee": 0})
    if request.method == "POST" and form.is_valid():
        operation = form.save(commit=False)
        operation.owner = request.user
        operation.save()
        return redirect("home")
    return render(request, "operation.html", {"form": form})
