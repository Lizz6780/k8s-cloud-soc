from pydantic import BaseModel

class FalcoAlert(BaseModel):
    severity: str
    mitre_id: str
    stage: str
    user: str
    command: str
    pod: str
    namespace: str
