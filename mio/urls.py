from django.contrib import admin
from django.contrib.auth import views as auth
from django.urls import path
from ledger.views import home, add_operation
urlpatterns = [
    path("", home, name="home"),
    path("operations/add/", add_operation, name="add_operation"),
    path("admin/", admin.site.urls),
    path("login/", auth.LoginView.as_view(), name="login"),
    path("logout/", auth.LogoutView.as_view(), name="logout"),
]
