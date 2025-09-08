"""
ETVX Platform Core Architecture
Following SOLID, DRY, KISS, OOAD principles
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Optional, Any, Protocol
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
import uuid

# Domain Models - Core business entities
class GateStatus(Enum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    PENDING_REVIEW = "pending_review"
    APPROVED = "approved"
    REJECTED = "rejected"

class DeliverableStatus(Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    APPROVED = "approved"
    NEEDS_REVISION = "needs_revision"

@dataclass
class Deliverable:
    """
    Core deliverable entity
    Single Responsibility: represents one deliverable item
    """
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    label: str = ""
    type: str = "textarea"  # textarea, file, structured
    content: Optional[str] = None
    file_path: Optional[str] = None
    status: DeliverableStatus = DeliverableStatus.DRAFT
    score: Optional[int] = None
    feedback: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = field(default_factory=dict)

@dataclass
class Gate:
    """
    ETVX Gate entity
    Encapsulates gate logic and validation rules
    """
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    phase: str = ""
    sequence: int = 0
    status: GateStatus = GateStatus.NOT_STARTED
    deliverables: List[Deliverable] = field(default_factory=list)
    entry_criteria: List[str] = field(default_factory=list)
    exit_criteria: List[str] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)

@dataclass
class Project:
    """
    Project entity containing all gates and deliverables
    """
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    description: str = ""
    gates: List[Gate] = field(default_factory=list)
    current_gate_id: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = field(default_factory=dict)

# Repository Interfaces - Dependency Inversion Principle
class DeliverableRepository(Protocol):
    """Interface for deliverable data access"""
    def save(self, deliverable: Deliverable) -> None: ...
    def find_by_id(self, deliverable_id: str) -> Optional[Deliverable]: ...
    def find_by_gate(self, gate_id: str) -> List[Deliverable]: ...
    def update(self, deliverable: Deliverable) -> None: ...

class GateRepository(Protocol):
    """Interface for gate data access"""
    def save(self, gate: Gate) -> None: ...
    def find_by_id(self, gate_id: str) -> Optional[Gate]: ...
    def find_by_project(self, project_id: str) -> List[Gate]: ...
    def update(self, gate: Gate) -> None: ...

class ProjectRepository(Protocol):
    """Interface for project data access"""
    def save(self, project: Project) -> None: ...
    def find_by_id(self, project_id: str) -> Optional[Project]: ...
    def find_all(self) -> List[Project]: ...
    def update(self, project: Project) -> None: ...

# Service Interfaces - Interface Segregation Principle
class ETVXValidator(Protocol):
    """Interface for ETVX validation logic"""
    def validate_entry_criteria(self, gate: Gate) -> bool: ...
    def validate_exit_criteria(self, gate: Gate) -> bool: ...
    def can_progress_to_next_gate(self, current_gate: Gate) -> bool: ...

class AIAssessor(Protocol):
    """Interface for AI-powered assessment"""
    def assess_deliverable(self, deliverable: Deliverable) -> Dict[str, Any]: ...
    def provide_mentoring(self, deliverable: Deliverable) -> str: ...
    def validate_content(self, content: str, criteria: List[str]) -> bool: ...

class WorkflowEngine(Protocol):
    """Interface for workflow management"""
    def advance_gate(self, project_id: str, gate_id: str) -> bool: ...
    def submit_deliverable(self, deliverable_id: str) -> bool: ...
    def review_deliverable(self, deliverable_id: str) -> Dict[str, Any]: ...

# Core Services - Business Logic Layer
class ETVXGateService:
    """
    Core service for gate management
    Single Responsibility: manages gate lifecycle
    Open/Closed: extensible for new gate types
    """
    
    def __init__(
        self, 
        gate_repo: GateRepository,
        deliverable_repo: DeliverableRepository,
        validator: ETVXValidator,
        ai_assessor: AIAssessor
    ):
        self._gate_repo = gate_repo
        self._deliverable_repo = deliverable_repo
        self._validator = validator
        self._ai_assessor = ai_assessor
    
    def create_gate(self, name: str, phase: str, sequence: int) -> Gate:
        """Create new gate with ETVX structure"""
        gate = Gate(name=name, phase=phase, sequence=sequence)
        self._gate_repo.save(gate)
        return gate
    
    def add_deliverable_to_gate(self, gate_id: str, deliverable: Deliverable) -> bool:
        """Add deliverable to gate"""
        gate = self._gate_repo.find_by_id(gate_id)
        if not gate:
            return False
        
        gate.deliverables.append(deliverable)
        gate.updated_at = datetime.utcnow()
        self._gate_repo.update(gate)
        self._deliverable_repo.save(deliverable)
        return True
    
    def validate_gate_entry(self, gate_id: str) -> bool:
        """Validate if gate entry criteria are met"""
        gate = self._gate_repo.find_by_id(gate_id)
        if not gate:
            return False
        
        return self._validator.validate_entry_criteria(gate)
    
    def validate_gate_exit(self, gate_id: str) -> bool:
        """Validate if gate exit criteria are met"""
        gate = self._gate_repo.find_by_id(gate_id)
        if not gate:
            return False
        
        return self._validator.validate_exit_criteria(gate)
    
    def assess_deliverable_with_ai(self, deliverable_id: str) -> Dict[str, Any]:
        """Use AI to assess deliverable quality"""
        deliverable = self._deliverable_repo.find_by_id(deliverable_id)
        if not deliverable:
            return {"error": "Deliverable not found"}
        
        assessment = self._ai_assessor.assess_deliverable(deliverable)
        
        # Update deliverable with AI feedback
        deliverable.score = assessment.get("score")
        deliverable.feedback = assessment.get("feedback")
        deliverable.updated_at = datetime.utcnow()
        self._deliverable_repo.update(deliverable)
        
        return assessment

class ProjectOrchestrator:
    """
    High-level service orchestrating project workflow
    Liskov Substitution: can work with any implementation of dependencies
    """
    
    def __init__(
        self,
        project_repo: ProjectRepository,
        gate_service: ETVXGateService,
        workflow_engine: WorkflowEngine
    ):
        self._project_repo = project_repo
        self._gate_service = gate_service
        self._workflow_engine = workflow_engine
    
    def create_project(self, name: str, description: str) -> Project:
        """Create new project with initial gate structure"""
        project = Project(name=name, description=description)
        
        # Initialize standard ETVX gates
        gates = self._create_standard_gates()
        project.gates = gates
        if gates:
            project.current_gate_id = gates[0].id
        
        self._project_repo.save(project)
        return project
    
    def _create_standard_gates(self) -> List[Gate]:
        """Create standard 5-phase gate structure (DRY principle)"""
        gate_definitions = [
            ("Ideation & Discovery", "ideation_discovery", 1),
            ("Requirements & Planning", "requirements_planning", 2),
            ("Design & Architecture", "design_architecture", 3),
            ("Development & Delivery", "development_delivery", 4),
            ("Demo & Validation", "demo_validation", 5),
            ("Postmortem & Reporting", "postmortem_reporting", 6)
        ]
        
        return [
            self._gate_service.create_gate(name, phase, seq)
            for name, phase, seq in gate_definitions
        ]
    
    def advance_project_to_next_gate(self, project_id: str) -> bool:
        """Advance project to next gate if criteria met"""
        project = self._project_repo.find_by_id(project_id)
        if not project or not project.current_gate_id:
            return False
        
        current_gate = next(
            (g for g in project.gates if g.id == project.current_gate_id), 
            None
        )
        
        if not current_gate:
            return False
        
        # Validate current gate exit criteria
        if not self._gate_service.validate_gate_exit(current_gate.id):
            return False
        
        # Find next gate
        next_gate = next(
            (g for g in project.gates if g.sequence == current_gate.sequence + 1),
            None
        )
        
        if not next_gate:
            return False  # Already at final gate
        
        # Update project to next gate
        project.current_gate_id = next_gate.id
        project.updated_at = datetime.utcnow()
        self._project_repo.update(project)
        
        return True
    
    def get_project_status(self, project_id: str) -> Dict[str, Any]:
        """Get comprehensive project status"""
        project = self._project_repo.find_by_id(project_id)
        if not project:
            return {"error": "Project not found"}
        
        current_gate = next(
            (g for g in project.gates if g.id == project.current_gate_id),
            None
        )
        
        return {
            "project_id": project.id,
            "name": project.name,
            "current_gate": current_gate.name if current_gate else None,
            "gates": [
                {
                    "name": g.name,
                    "status": g.status.value,
                    "deliverable_count": len(g.deliverables),
                    "completed_deliverables": len([d for d in g.deliverables if d.status == DeliverableStatus.APPROVED])
                }
                for g in project.gates
            ],
            "overall_progress": self._calculate_overall_progress(project)
        }
    
    def _calculate_overall_progress(self, project: Project) -> float:
        """Calculate overall project completion percentage"""
        if not project.gates:
            return 0.0
        
        total_deliverables = sum(len(gate.deliverables) for gate in project.gates)
        if total_deliverables == 0:
            return 0.0
        
        completed_deliverables = sum(
            len([d for d in gate.deliverables if d.status == DeliverableStatus.APPROVED])
            for gate in project.gates
        )
        
        return (completed_deliverables / total_deliverables) * 100

# Factory for creating platform services
class PlatformServiceFactory:
    """
    Factory for creating platform services with proper dependency injection
    Dependency Inversion: depends on abstractions, not concretions
    """
    
    def __init__(self, repositories: Dict[str, Any], ai_services: Dict[str, Any]):
        self.repositories = repositories
        self.ai_services = ai_services
    
    def create_gate_service(self) -> ETVXGateService:
        """Create gate service with injected dependencies"""
        return ETVXGateService(
            gate_repo=self.repositories["gate"],
            deliverable_repo=self.repositories["deliverable"],
            validator=self.ai_services["validator"],
            ai_assessor=self.ai_services["assessor"]
        )
    
    def create_project_orchestrator(self) -> ProjectOrchestrator:
        """Create project orchestrator with injected dependencies"""
        return ProjectOrchestrator(
            project_repo=self.repositories["project"],
            gate_service=self.create_gate_service(),
            workflow_engine=self.ai_services["workflow"]
        )