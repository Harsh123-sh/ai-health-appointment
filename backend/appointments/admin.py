from django.contrib import admin
from .models import (
    Department,
    Doctor,
    DoctorAvailability,
    Patient,
    Appointment,
    ChatSession,
    ChatMessage,
)


admin.site.register(Department)
admin.site.register(Doctor)
admin.site.register(DoctorAvailability)
admin.site.register(Patient)
admin.site.register(Appointment)
admin.site.register(ChatSession)
admin.site.register(ChatMessage)