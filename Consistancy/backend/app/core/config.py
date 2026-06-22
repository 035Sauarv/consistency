from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    EMAIL_USERNAME: str
    EMAIL_PASSWORD: str

    RAZORPAY_KEY_ID: str
    RAZORPAY_KEY_SECRET: str

    class Config:
        env_file = ".env"


settings = Settings()