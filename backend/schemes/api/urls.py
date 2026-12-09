from django.urls import path
from .views import SchemeView, SchemeDetailsView, ManageSchemesView, ManageSchemeDetailsView

urlpatterns = [
    path("", SchemeView.as_view()),
    path("manage/", ManageSchemesView.as_view()),
    path("manage/<int:pk>/", ManageSchemeDetailsView.as_view()),
    path("<int:pk>", SchemeDetailsView.as_view()),
]
