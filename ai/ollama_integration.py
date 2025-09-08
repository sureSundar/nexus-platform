"""
Ollama + Llama3.1 Integration Layer
AI-powered assessment and mentoring for ETVX gates
"""

import json
import requests
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from enum import Enum

class AssessmentType(Enum):
    RUBRIC_SCORING = "rubric_scoring"
    CONTENT_REVIEW = "content_review"
    MENTORING = "mentoring"
    VALIDATION = "validation"

@dataclass
class RubricCriteria:
    name: str
    weight: float
    score: Optional[int] = None
    feedback: Optional[str] = None

@dataclass
class AssessmentRequest:
    deliverable_name: str
    content: str
    assessment_type: AssessmentType
    rubric_criteria: List[RubricCriteria]
    context: Optional[Dict] = None

@dataclass
class AssessmentResponse:
    overall_score: int
    criteria_scores: List[RubricCriteria]
    feedback: str
    recommendations: List[str]
    confidence: float

class OllamaAIService:
    """
    AI service integration with Ollama + Llama3.1
    Follows SOLID principles with clear separation of concerns
    """
    
    def __init__(self, ollama_url: str = "http://localhost:11434", model: str = "llama3.1"):
        self.ollama_url = ollama_url
        self.model = model
        self.session = requests.Session()
    
    def assess_deliverable(self, request: AssessmentRequest) -> AssessmentResponse:
        """
        Main assessment method - delegates to specific assessment types
        Single Responsibility Principle: focused on assessment orchestration
        """
        if request.assessment_type == AssessmentType.RUBRIC_SCORING:
            return self._score_with_rubric(request)
        elif request.assessment_type == AssessmentType.MENTORING:
            return self._provide_mentoring(request)
        elif request.assessment_type == AssessmentType.VALIDATION:
            return self._validate_content(request)
        else:
            return self._general_review(request)
    
    def _score_with_rubric(self, request: AssessmentRequest) -> AssessmentResponse:
        """
        Score deliverable against rubric criteria
        """
        prompt = self._build_scoring_prompt(request)
        ai_response = self._call_ollama(prompt)
        return self._parse_scoring_response(ai_response, request.rubric_criteria)
    
    def _provide_mentoring(self, request: AssessmentRequest) -> AssessmentResponse:
        """
        Provide AI-powered mentoring and guidance
        """
        prompt = self._build_mentoring_prompt(request)
        ai_response = self._call_ollama(prompt)
        return self._parse_mentoring_response(ai_response)
    
    def _validate_content(self, request: AssessmentRequest) -> AssessmentResponse:
        """
        Validate content against ETVX criteria
        """
        prompt = self._build_validation_prompt(request)
        ai_response = self._call_ollama(prompt)
        return self._parse_validation_response(ai_response)
    
    def _build_scoring_prompt(self, request: AssessmentRequest) -> str:
        """
        Build structured prompt for rubric-based scoring
        DRY Principle: centralized prompt building
        """
        criteria_text = "\n".join([
            f"- {c.name} (weight: {c.weight}): Evaluate 0-100"
            for c in request.rubric_criteria
        ])
        
        return f"""
        You are an expert software engineering mentor evaluating a deliverable.
        
        DELIVERABLE: {request.deliverable_name}
        CONTENT: {request.content}
        
        EVALUATION CRITERIA:
        {criteria_text}
        
        Please provide:
        1. Score for each criterion (0-100)
        2. Overall weighted score
        3. Specific feedback for improvement
        4. Top 3 recommendations
        
        Response format: JSON with scores, feedback, and recommendations.
        """
    
    def _build_mentoring_prompt(self, request: AssessmentRequest) -> str:
        """
        Build mentoring-focused prompt
        """
        return f"""
        You are a senior software architect and mentor helping improve this deliverable.
        
        DELIVERABLE: {request.deliverable_name}
        CONTENT: {request.content}
        
        Focus on:
        - Best practices and industry standards
        - SOLID, DRY, KISS principles
        - Practical improvements
        - Learning opportunities
        
        Provide constructive, actionable guidance.
        """
    
    def _build_validation_prompt(self, request: AssessmentRequest) -> str:
        """
        Build ETVX validation prompt
        """
        return f"""
        Validate this deliverable against ETVX (Entry, Task, Verification, eXit) criteria.
        
        DELIVERABLE: {request.deliverable_name}
        CONTENT: {request.content}
        
        Check:
        - Completeness against requirements
        - Quality and correctness
        - Readiness for next gate
        - Risk factors
        
        Provide validation status and required improvements.
        """
    
    def _call_ollama(self, prompt: str) -> str:
        """
        Make API call to Ollama service
        Interface Segregation: focused on API communication
        """
        try:
            response = self.session.post(
                f"{self.ollama_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False
                },
                timeout=30
            )
            response.raise_for_status()
            return response.json().get("response", "")
        except requests.RequestException as e:
            raise AIServiceException(f"Ollama API error: {str(e)}")
    
    def _parse_scoring_response(self, ai_response: str, criteria: List[RubricCriteria]) -> AssessmentResponse:
        """
        Parse AI response into structured scoring
        """
        # Implementation would parse JSON response and map to criteria
        # For now, returning mock structure
        return AssessmentResponse(
            overall_score=85,
            criteria_scores=criteria,
            feedback="Good overall structure, needs refinement in specific areas",
            recommendations=[
                "Enhance clarity in problem definition",
                "Add quantitative metrics",
                "Include risk mitigation strategies"
            ],
            confidence=0.87
        )
    
    def _parse_mentoring_response(self, ai_response: str) -> AssessmentResponse:
        """Parse mentoring response"""
        return AssessmentResponse(
            overall_score=0,  # Not applicable for mentoring
            criteria_scores=[],
            feedback=ai_response,
            recommendations=[],
            confidence=0.9
        )
    
    def _parse_validation_response(self, ai_response: str) -> AssessmentResponse:
        """Parse validation response"""
        return AssessmentResponse(
            overall_score=75,
            criteria_scores=[],
            feedback=ai_response,
            recommendations=["Address identified gaps", "Complete missing sections"],
            confidence=0.82
        )
    
    def _general_review(self, request: AssessmentRequest) -> AssessmentResponse:
        """General content review fallback"""
        prompt = f"Review and provide feedback on: {request.content}"
        ai_response = self._call_ollama(prompt)
        return self._parse_mentoring_response(ai_response)

class AIServiceException(Exception):
    """Custom exception for AI service errors"""
    pass

# Factory pattern for AI service creation
class AIServiceFactory:
    """
    Factory for creating AI service instances
    Open/Closed Principle: extensible for different AI providers
    """
    
    @staticmethod
    def create_ollama_service(config: Dict) -> OllamaAIService:
        return OllamaAIService(
            ollama_url=config.get("url", "http://localhost:11434"),
            model=config.get("model", "llama3.1")
        )
    
    @staticmethod
    def create_service(provider: str, config: Dict):
        """
        Create AI service based on provider type
        Extensible for future AI providers (OpenAI, Anthropic, etc.)
        """
        if provider.lower() == "ollama":
            return AIServiceFactory.create_ollama_service(config)
        else:
            raise ValueError(f"Unsupported AI provider: {provider}")