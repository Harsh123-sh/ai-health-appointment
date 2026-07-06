from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static


def home(request):
    return JsonResponse({
        "message": "AI Health Appointment Backend is running",
        "status": "success",
        "admin": "/admin/",
        "api": "/api/"
    })


urlpatterns = [
    path("", home),
    path("admin/", admin.site.urls),
    path("api/", include("appointments.urls")),
    path("api/auth/", include("accounts.urls")),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)