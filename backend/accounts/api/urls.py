from django.urls import path
from .views import LoginView,RegisterView,ProfileEditView,ManageResidentsView,ManageResidentDetailsView,ManageOfficialsView,ManageOfficialDetailsView,ChangePasswordView

urlpatterns = [
     path("change-password/", ChangePasswordView.as_view()),
     path("login",LoginView.as_view()),
     path("register",RegisterView.as_view()),
     path("profileEdit",ProfileEditView.as_view()),
     path("manage-residents/", ManageResidentsView.as_view()),
     path("manage-residents/<int:pk>/", ManageResidentDetailsView.as_view()),
     path("manage-officials/", ManageOfficialsView.as_view()),
     path("manage-officials/<int:pk>/", ManageOfficialDetailsView.as_view())
]
