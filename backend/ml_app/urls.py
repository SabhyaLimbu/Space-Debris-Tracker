from django.urls import path
from .views import TrainModelView
from .views import predict_risk
from .views import satellite_list
from .views import cosmos_debris



urlpatterns = [
    path("train/", TrainModelView.as_view(), name="train-model"),
    path('predict/', predict_risk),
      path("satellites/", satellite_list),
      path("cosmos_debris/", cosmos_debris),

]
