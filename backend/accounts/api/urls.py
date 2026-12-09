from django.urls import path
from .views import LoginView,RegisterView,ProfileEditView,ManageResidentsView,ManageResidentDetailsView

urlpatterns = [
     path("login",LoginView.as_view()),
     path("register",RegisterView.as_view()),
     path("profileEdit",ProfileEditView.as_view()),
     path("manage-residents/", ManageResidentsView.as_view()),
     path("manage-residents/<int:pk>/", ManageResidentDetailsView.as_view())
]
