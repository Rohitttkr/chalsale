from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    
    # APIs
    path('api/search/', views.search_proxy, name='search'),
    path('api/stream/', views.get_stream_url, name='stream'),
    path('api/like/', views.toggle_like, name='like'),
    path('api/data/', views.get_user_data, name='user_data'),
]