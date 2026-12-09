from django.urls import path
from .views import NoticeView, NoticeDetailsView, NoticeTricker, ManageNoticesView, ManageNoticeDetailsView

urlpatterns = [
    path("", NoticeView.as_view()),
    path("tricker", NoticeTricker.as_view()),
    path("manage/", ManageNoticesView.as_view()),
    path("manage/<int:pk>/", ManageNoticeDetailsView.as_view()),
    path("<int:pk>", NoticeDetailsView.as_view()),
]
