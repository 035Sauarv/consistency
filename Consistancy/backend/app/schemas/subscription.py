from pydantic import BaseModel

class SubscriptionRequestCreate(BaseModel):
    utr_number: str