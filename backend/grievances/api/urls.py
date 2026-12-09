from django.urls import path
from .views import GrievanceView,GrievanceDetailsView,GrievanceUpdateView,ManageGrievanceView,ManageGrievanceDetailsView,MyGrievancesView

urlpatterns = [
    path("mine/", MyGrievancesView.as_view()),
    path("",GrievanceView.as_view()),
    path("<int:pk>",GrievanceDetailsView.as_view()),
    path("post-update",GrievanceUpdateView.as_view()),
    path("<int:pk>/updates/", GrievanceUpdateView.as_view()),

    path("manage-grievance",ManageGrievanceView.as_view()),
    path("manage-grievance/<int:pk>/details",ManageGrievanceDetailsView.as_view())
]
