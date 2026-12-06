from django.contrib import admin
from .models import Grievance,GrievanceUpdates
# Register your models here.

from django.contrib import admin
from .models import Grievance



class GrievanceAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "reference_id",
        "title",
        "category",
        "status",
        
    )

    

    search_fields = (
        "reference_id",
        "title",
        "description",
        "location",
    )

    list_filter = ("category", "status")
admin.site.register(Grievance,GrievanceAdmin)
admin.site.register(GrievanceUpdates)