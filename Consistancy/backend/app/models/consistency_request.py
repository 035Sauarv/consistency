from pydantic import BaseModel
from typing import List, Optional


class ConsistencyRequest(BaseModel):
    consistency_type: str

    departments: Optional[List[str]] = []
    units: Optional[List[str]] = []
    entities: Optional[List[str]] = []
    states: Optional[List[str]] = []