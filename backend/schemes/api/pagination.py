from rest_framework.pagination import PageNumberPagination

class SchemesPagination(PageNumberPagination):
    page_size = 10
    page_query_param ="page"
    page_size_query_param = "page_size"
    max_page_size = 100
    last_page_strings = ("last",)