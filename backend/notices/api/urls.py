from django.urls import path
from .views import NoticeView,NoticeDetailsView,NoticeTricker
urlpatterns = [
    path("",NoticeView.as_view()),
    path("tricker",NoticeTricker.as_view()),
    path("<int:pk>",NoticeDetailsView.as_view())
]
