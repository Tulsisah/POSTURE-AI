from pydantic import BaseModel
from typing import List, Optional

class Issue(BaseModel):
    issueName: str
    severity: str
    confidenceScore: float

class Recommendation(BaseModel):
    type: str
    name: str
    duration: Optional[str] = None
    sets: Optional[str] = None

class AnalysisResponse(BaseModel):
    overallScore: int
    detectedIssues: List[Issue]
    recommendations: List[Recommendation]
    angles: dict
    landmarks: Optional[List[dict]] = None
    engine: Optional[str] = "rules"
    mlConfidence: Optional[float] = None