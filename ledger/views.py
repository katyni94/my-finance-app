from django.contrib.auth.decorators import login_required
from django.shortcuts import render
from .models import Operation
@login_required
def home(request):
    operations = Operation.objects.filter(owner=request.user)
    return render(request, "home.html", {"operations": operations[:100]})
