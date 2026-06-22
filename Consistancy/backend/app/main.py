from fastapi import FastAPI
from app.routes import upload, discovery,selection,consistency,auth,user_mapping
from app.database.database import engine

from app.models.user import User
from app.database.database import Base
from fastapi.middleware.cors import CORSMiddleware
from app.routes import payment
from app.routes import subscription

app = FastAPI(
    title="Consistency Engine",
    version="1.0.0"
)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    # "http://127.0.0.1:8000/payment/create-order"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




Base.metadata.create_all(
    bind=engine
)

app.include_router(upload.router)
app.include_router(discovery.router)
app.include_router(selection.router)
app.include_router(consistency.router)
app.include_router(auth.router)
app.include_router(user_mapping.router)
app.include_router(payment.router)
app.include_router(subscription.router)
@app.get("/")
def home():
    return {"message": "Consistency Engine Running"}