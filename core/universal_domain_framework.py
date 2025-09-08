"""
NEXUS Universal Domain Framework
Adaptive ETVX methodology for ANY domain - software, civil, health, parenting, etc.
"""

from typing import Dict, List, Optional, Any
from dataclasses import dataclass, field
from enum import Enum
import json
import xml.etree.ElementTree as ET
from abc import ABC, abstractmethod

class DomainType(Enum):
    SOFTWARE = "software"
    CIVIL_MOVEMENT = "civil_movement"
    COMMUNITY = "community"
    HEALTH = "health"
    PARENTING = "parenting"
    HOME_IMPROVEMENT = "home_improvement"
    WORK_PRODUCTIVITY = "work_productivity"
    EDUCATION = "education"
    BUSINESS = "business"
    PERSONAL_DEVELOPMENT = "personal_development"

class CollaborationMode(Enum):
    COMPETITIVE = "competitive"        # Leaderboards, rankings
    COLLABORATIVE = "collaborative"   # Shared goals, team efforts
    HYBRID = "hybrid"                 # Mix of both
    SOLO = "solo"                     # Individual journey

@dataclass
class DomainMetrics:
    """Universal metrics that adapt to any domain"""
    impact_scale: str = "local"       # local, regional, global
    time_horizon: str = "short"       # short (days), medium (months), long (years)
    complexity_level: int = 1         # 1-10 scale
    stakeholder_count: int = 1        # Number of people affected
    resource_intensity: str = "low"   # low, medium, high
    risk_level: str = "low"          # low, medium, high, critical

@dataclass
class UniversalDomain:
    """
    Universal domain configuration
    Adapts ETVX methodology to any field
    """
    id: str
    name: str
    domain_type: DomainType
    description: str
    collaboration_mode: CollaborationMode
    metrics: DomainMetrics
    gate_templates: List[str] = field(default_factory=list)
    success_criteria: List[str] = field(default_factory=list)
    ai_prompts: Dict[str, str] = field(default_factory=dict)
    xml_schema_path: Optional[str] = None
    xsl_template_path: Optional[str] = None

class DomainTemplate(ABC):
    """Abstract base for domain-specific templates"""
    
    @abstractmethod
    def get_gate_structure(self) -> List[Dict[str, Any]]:
        """Return domain-specific gate structure"""
        pass
    
    @abstractmethod
    def get_deliverable_templates(self) -> List[Dict[str, Any]]:
        """Return domain-specific deliverable templates"""
        pass
    
    @abstractmethod
    def get_success_metrics(self) -> List[str]:
        """Return domain-specific success metrics"""
        pass

class SoftwareDomainTemplate(DomainTemplate):
    """Software development domain template"""
    
    def get_gate_structure(self) -> List[Dict[str, Any]]:
        return [
            {"name": "Problem & Discovery", "deliverables": ["problem_statement", "user_research", "market_analysis"]},
            {"name": "Requirements & Architecture", "deliverables": ["requirements", "system_design", "tech_stack"]},
            {"name": "Development & Testing", "deliverables": ["mvp", "tests", "documentation"]},
            {"name": "Deployment & Launch", "deliverables": ["deployment", "monitoring", "user_feedback"]},
            {"name": "Growth & Maintenance", "deliverables": ["analytics", "improvements", "scaling_plan"]}
        ]
    
    def get_deliverable_templates(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": "problem_statement",
                "label": "Problem Statement", 
                "type": "textarea",
                "prompt": "Clearly define the software problem you're solving",
                "validation_criteria": ["clarity", "feasibility", "market_need"]
            }
        ]
    
    def get_success_metrics(self) -> List[str]:
        return ["user_adoption", "performance", "code_quality", "time_to_market"]

class HealthDomainTemplate(DomainTemplate):
    """Health & wellness domain template"""
    
    def get_gate_structure(self) -> List[Dict[str, Any]]:
        return [
            {"name": "Health Assessment", "deliverables": ["current_state", "goals", "risk_factors"]},
            {"name": "Plan Development", "deliverables": ["action_plan", "timeline", "resources"]},
            {"name": "Implementation", "deliverables": ["daily_tracking", "progress_logs", "adjustments"]},
            {"name": "Evaluation", "deliverables": ["results_analysis", "habit_formation", "next_steps"]},
            {"name": "Maintenance", "deliverables": ["long_term_plan", "support_system", "monitoring"]}
        ]
    
    def get_deliverable_templates(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": "current_state",
                "label": "Current Health Assessment",
                "type": "structured_form",
                "prompt": "Document your current health status, habits, and challenges",
                "validation_criteria": ["completeness", "honesty", "measurability"]
            }
        ]
    
    def get_success_metrics(self) -> List[str]:
        return ["health_improvements", "habit_consistency", "goal_achievement", "wellbeing_score"]

class ParentingDomainTemplate(DomainTemplate):
    """Parenting & family domain template"""
    
    def get_gate_structure(self) -> List[Dict[str, Any]]:
        return [
            {"name": "Family Situation", "deliverables": ["family_dynamics", "challenges", "values"]},
            {"name": "Strategy Planning", "deliverables": ["parenting_approach", "rules", "communication_plan"]},
            {"name": "Implementation", "deliverables": ["daily_routines", "discipline_tracking", "quality_time"]},
            {"name": "Assessment", "deliverables": ["child_development", "relationship_quality", "adjustments"]},
            {"name": "Evolution", "deliverables": ["growth_milestones", "new_strategies", "family_traditions"]}
        ]
    
    def get_deliverable_templates(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": "family_dynamics",
                "label": "Family Dynamics Assessment",
                "type": "structured_form", 
                "prompt": "Describe your family structure, relationships, and current dynamics",
                "validation_criteria": ["insight", "honesty", "actionability"]
            }
        ]
    
    def get_success_metrics(self) -> List[str]:
        return ["child_happiness", "behavioral_improvements", "family_harmony", "development_milestones"]

class CommunityDomainTemplate(DomainTemplate):
    """Community initiative domain template"""
    
    def get_gate_structure(self) -> List[Dict[str, Any]]:
        return [
            {"name": "Community Need", "deliverables": ["needs_assessment", "stakeholder_map", "impact_vision"]},
            {"name": "Initiative Planning", "deliverables": ["action_plan", "resource_mobilization", "partnerships"]},
            {"name": "Mobilization", "deliverables": ["community_engagement", "volunteer_recruitment", "awareness_campaign"]},
            {"name": "Execution", "deliverables": ["program_delivery", "impact_tracking", "feedback_collection"]},
            {"name": "Sustainability", "deliverables": ["long_term_plan", "knowledge_transfer", "community_ownership"]}
        ]
    
    def get_deliverable_templates(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": "needs_assessment",
                "label": "Community Needs Assessment",
                "type": "research_document",
                "prompt": "Research and document the community problem you want to address",
                "validation_criteria": ["evidence_based", "community_input", "priority_ranking"]
            }
        ]
    
    def get_success_metrics(self) -> List[str]:
        return ["community_participation", "problem_reduction", "sustainability", "stakeholder_satisfaction"]

class UniversalDomainFactory:
    """
    Factory for creating domain-specific NEXUS configurations
    Universal adapter pattern
    """
    
    _templates = {
        DomainType.SOFTWARE: SoftwareDomainTemplate(),
        DomainType.HEALTH: HealthDomainTemplate(),
        DomainType.PARENTING: ParentingDomainTemplate(),
        DomainType.COMMUNITY: CommunityDomainTemplate(),
        # Add more domain templates as needed
    }
    
    @classmethod
    def create_domain(cls, domain_type: DomainType, **kwargs) -> UniversalDomain:
        """Create a domain configuration with appropriate templates"""
        template = cls._templates.get(domain_type)
        if not template:
            raise ValueError(f"Unsupported domain type: {domain_type}")
        
        return UniversalDomain(
            id=f"nexus_{domain_type.value}",
            name=kwargs.get("name", domain_type.value.replace("_", " ").title()),
            domain_type=domain_type,
            description=kwargs.get("description", f"NEXUS framework for {domain_type.value}"),
            collaboration_mode=kwargs.get("collaboration_mode", CollaborationMode.SOLO),
            metrics=kwargs.get("metrics", DomainMetrics()),
            gate_templates=[gate["name"] for gate in template.get_gate_structure()],
            success_criteria=template.get_success_metrics(),
            ai_prompts=cls._generate_ai_prompts(domain_type)
        )
    
    @classmethod
    def _generate_ai_prompts(cls, domain_type: DomainType) -> Dict[str, str]:
        """Generate domain-specific AI prompts"""
        domain_contexts = {
            DomainType.SOFTWARE: "software development and engineering best practices",
            DomainType.HEALTH: "health and wellness optimization strategies", 
            DomainType.PARENTING: "child development and family dynamics",
            DomainType.COMMUNITY: "community organizing and social impact",
            DomainType.HOME_IMPROVEMENT: "home renovation and project management",
            DomainType.WORK_PRODUCTIVITY: "workplace efficiency and professional development"
        }
        
        context = domain_contexts.get(domain_type, "general problem-solving")
        
        return {
            "assessment": f"As an expert in {context}, evaluate this deliverable for quality and completeness",
            "mentoring": f"Provide guidance and best practices advice from a {context} perspective",
            "validation": f"Validate this against {context} standards and requirements"
        }
    
    @classmethod
    def get_available_domains(cls) -> List[DomainType]:
        """Get list of all supported domain types"""
        return list(cls._templates.keys())
    
    @classmethod
    def add_domain_template(cls, domain_type: DomainType, template: DomainTemplate):
        """Add new domain template (extensibility)"""
        cls._templates[domain_type] = template

class CollaborativeFeatures:
    """
    Competitive + Collaborative features for NEXUS
    """
    
    def __init__(self):
        self.leaderboards = {}
        self.teams = {}
        self.shared_knowledge = {}
    
    def create_competition(self, domain: str, criteria: List[str]) -> str:
        """Create competitive leaderboard for domain"""
        competition_id = f"comp_{domain}_{len(self.leaderboards)}"
        self.leaderboards[competition_id] = {
            "domain": domain,
            "criteria": criteria,
            "participants": [],
            "rankings": []
        }
        return competition_id
    
    def create_collaborative_space(self, domain: str, goal: str) -> str:
        """Create collaborative workspace for shared goals"""
        team_id = f"team_{domain}_{len(self.teams)}"
        self.teams[team_id] = {
            "domain": domain,
            "shared_goal": goal,
            "members": [],
            "shared_deliverables": [],
            "collective_progress": 0
        }
        return team_id
    
    def share_knowledge(self, domain: str, deliverable: Dict, contributor: str):
        """Share successful deliverables as templates"""
        if domain not in self.shared_knowledge:
            self.shared_knowledge[domain] = []
        
        self.shared_knowledge[domain].append({
            "deliverable": deliverable,
            "contributor": contributor,
            "rating": 0,
            "usage_count": 0
        })

# Example usage and domain demonstration
def demonstrate_universal_nexus():
    """Demonstrate NEXUS adaptability across domains"""
    
    # Software Project
    software_domain = UniversalDomainFactory.create_domain(
        DomainType.SOFTWARE,
        name="Mobile App Development",
        collaboration_mode=CollaborationMode.COMPETITIVE
    )
    
    # Health Initiative  
    health_domain = UniversalDomainFactory.create_domain(
        DomainType.HEALTH,
        name="30-Day Fitness Challenge",
        collaboration_mode=CollaborationMode.COLLABORATIVE
    )
    
    # Parenting Journey
    parenting_domain = UniversalDomainFactory.create_domain(
        DomainType.PARENTING,
        name="Positive Discipline Implementation",
        collaboration_mode=CollaborationMode.SOLO
    )
    
    # Community Project
    community_domain = UniversalDomainFactory.create_domain(
        DomainType.COMMUNITY,
        name="Neighborhood Clean-Up Initiative", 
        collaboration_mode=CollaborationMode.HYBRID
    )
    
    return [software_domain, health_domain, parenting_domain, community_domain]

if __name__ == "__main__":
    domains = demonstrate_universal_nexus()
    print("NEXUS Universal Domains Configured:")
    for domain in domains:
        print(f"- {domain.name} ({domain.domain_type.value}): {len(domain.gate_templates)} gates")