from django.contrib import admin
from django.contrib.auth import views as auth
from django.urls import path
from ledger.views import home
urlpatterns = [path("", home, name="home"), path("admin/", admin.site.urls), path("login/", auth.LoginView.as_view(), name="login"), path("logout/", auth.LogoutView.as_view(), name="logout")]
