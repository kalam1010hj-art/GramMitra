from django.urls import path
from .views import (UtitlityView, UtilityDetailsView, utilityScheduleView,
                    UtilityScheduleDetailsView, ManageUtilitiesView,
                    ManageUtilityDetailsView, ManageScheduleView, ManageScheduleDetailsView)

urlpatterns = [
    # Existing public routes remain compatible with the homepage.
    path("", UtitlityView.as_view()),
    path("<int:pk>", UtilityDetailsView.as_view()),
    path("schedule", utilityScheduleView.as_view()),
    path("schedule/<int:pk>", UtilityScheduleDetailsView.as_view()),
    # Dashboard routes require an authenticated admin.
    path("manage/", ManageUtilitiesView.as_view()),
    path("manage/<int:pk>/", ManageUtilityDetailsView.as_view()),
    path("manage/schedules/", ManageScheduleView.as_view()),
    path("manage/schedules/<int:pk>/", ManageScheduleDetailsView.as_view()),
]
