"""
ETVX Gate Validation Implementation
Entry, Task, Verification & Validation, eXit criteria validation
"""

from typing import Dict, List, Optional, Tuple
from datetime import datetime
import json
from enum import Enum

from ..core.platform_architecture import Gate, Deliverable, DeliverableStatus
from ..ai.ollama_integration import OllamaAIService, AssessmentRequest, AssessmentType

class ValidationResult(Enum):
    PASS = "pass"
    FAIL = "fail"
    CONDITIONAL = "conditional"

class ETVXValidatorImpl:
    """
    Concrete implementation of ETVX validation
    Single Responsibility: focused on validation logic
    """
    
    def __init__(self, ai_service: OllamaAIService):
        self.ai_service = ai_service
        self.validation_rules = self._load_validation_rules()
    
    def validate_entry_criteria(self, gate: Gate) -> bool:
        """
        Validate Entry criteria for gate
        Checks prerequisites and dependencies
        """
        entry_checks = []
        
        # Check previous gate completion (if not first gate)
        if gate.sequence > 1:
            entry_checks.append(self._check_previous_gate_completion(gate))
        
        # Check required inputs are available
        entry_checks.append(self._check_required_inputs(gate))
        
        # Check resource availability
        entry_checks.append(self._check_resource_availability(gate))
        
        # AI-powered entry validation
        ai_validation = self._ai_validate_entry_criteria(gate)
        entry_checks.append(ai_validation)
        
        return all(entry_checks)
    
    def validate_exit_criteria(self, gate: Gate) -> bool:
        """
        Validate eXit criteria for gate
        Ensures all deliverables meet quality standards
        """
        exit_checks = []
        
        # Check all deliverables are submitted and approved
        exit_checks.append(self._check_deliverable_completeness(gate))
        
        # Check quality thresholds met
        exit_checks.append(self._check_quality_thresholds(gate))
        
        # Check acceptance criteria met
        exit_checks.append(self._check_acceptance_criteria(gate))
        
        # AI-powered exit validation
        ai_validation = self._ai_validate_exit_criteria(gate)
        exit_checks.append(ai_validation)
        
        return all(exit_checks)
    
    def can_progress_to_next_gate(self, current_gate: Gate) -> bool:
        """
        Determine if project can advance to next gate
        Comprehensive validation check
        """
        # Must pass exit criteria
        if not self.validate_exit_criteria(current_gate):
            return False
        
        # Check for blocking issues
        if self._has_blocking_issues(current_gate):
            return False
        
        # Risk assessment check
        if not self._acceptable_risk_level(current_gate):
            return False
        
        return True
    
    def _check_previous_gate_completion(self, gate: Gate) -> bool:
        """Check if previous gate is properly completed"""
        # In real implementation, this would query the project repository
        # For now, returning True as placeholder
        return True
    
    def _check_required_inputs(self, gate: Gate) -> bool:
        """Check if all required inputs for gate are available"""
        required_inputs = self.validation_rules.get(gate.phase, {}).get("required_inputs", [])
        
        # Check if required deliverables from previous gates are available
        # Implementation would verify deliverable existence and approval status
        return True  # Placeholder
    
    def _check_resource_availability(self, gate: Gate) -> bool:
        """Check if necessary resources are available for gate execution"""
        # Check team availability, budget allocation, tools access
        return True  # Placeholder
    
    def _check_deliverable_completeness(self, gate: Gate) -> bool:
        """Check if all required deliverables are complete and approved"""
        if not gate.deliverables:
            return False
        
        # All deliverables must be approved
        approved_count = sum(
            1 for d in gate.deliverables 
            if d.status == DeliverableStatus.APPROVED
        )
        
        required_count = len(gate.deliverables)
        completion_rate = approved_count / required_count if required_count > 0 else 0
        
        # Require 100% completion for exit
        return completion_rate >= 1.0
    
    def _check_quality_thresholds(self, gate: Gate) -> bool:
        """Check if quality thresholds are met across deliverables"""
        if not gate.deliverables:
            return False
        
        # Calculate average score across all deliverables
        scored_deliverables = [d for d in gate.deliverables if d.score is not None]
        
        if not scored_deliverables:
            return False
        
        average_score = sum(d.score for d in scored_deliverables) / len(scored_deliverables)
        
        # Require minimum 80% average score
        min_threshold = self.validation_rules.get(gate.phase, {}).get("min_quality_score", 80)
        return average_score >= min_threshold
    
    def _check_acceptance_criteria(self, gate: Gate) -> bool:
        """Check if acceptance criteria are met"""
        # Verify specific acceptance criteria for the gate phase
        acceptance_criteria = self.validation_rules.get(gate.phase, {}).get("acceptance_criteria", [])
        
        # AI-powered acceptance criteria validation
        for criteria in acceptance_criteria:
            if not self._validate_single_criteria(gate, criteria):
                return False
        
        return True
    
    def _validate_single_criteria(self, gate: Gate, criteria: str) -> bool:
        """Validate a single acceptance criteria using AI"""
        validation_prompt = f"""
        Validate if this gate meets the acceptance criteria: {criteria}
        
        Gate: {gate.name} ({gate.phase})
        Deliverables: {len(gate.deliverables)} items
        Status: {gate.status.value}
        
        Return: YES/NO with brief explanation
        """
        
        try:
            ai_response = self.ai_service._call_ollama(validation_prompt)
            return ai_response.strip().upper().startswith("YES")
        except Exception:
            # Default to False if AI validation fails
            return False
    
    def _ai_validate_entry_criteria(self, gate: Gate) -> bool:
        """AI-powered entry criteria validation"""
        validation_prompt = f"""
        Evaluate if this gate is ready to begin (Entry criteria check):
        
        Gate: {gate.name} ({gate.phase})
        Sequence: {gate.sequence}
        Entry Criteria: {', '.join(gate.entry_criteria)}
        
        Consider:
        - Prerequisites from previous phases
        - Resource availability
        - Team readiness
        - Risk factors
        
        Return: READY/NOT_READY with reasons
        """
        
        try:
            ai_response = self.ai_service._call_ollama(validation_prompt)
            return "READY" in ai_response.upper() and "NOT_READY" not in ai_response.upper()
        except Exception:
            return False
    
    def _ai_validate_exit_criteria(self, gate: Gate) -> bool:
        """AI-powered exit criteria validation"""
        deliverable_summary = self._create_deliverable_summary(gate)
        
        validation_prompt = f"""
        Evaluate if this gate is ready to close (Exit criteria check):
        
        Gate: {gate.name} ({gate.phase})
        Exit Criteria: {', '.join(gate.exit_criteria)}
        
        Deliverables Summary:
        {deliverable_summary}
        
        Consider:
        - Completeness of deliverables
        - Quality standards met
        - Risk mitigation complete
        - Stakeholder acceptance
        
        Return: READY_TO_EXIT/NOT_READY with detailed assessment
        """
        
        try:
            ai_response = self.ai_service._call_ollama(validation_prompt)
            return "READY_TO_EXIT" in ai_response.upper()
        except Exception:
            return False
    
    def _create_deliverable_summary(self, gate: Gate) -> str:
        """Create summary of gate deliverables for AI analysis"""
        if not gate.deliverables:
            return "No deliverables found"
        
        summary_lines = []
        for d in gate.deliverables:
            status_emoji = {
                DeliverableStatus.APPROVED: "✅",
                DeliverableStatus.SUBMITTED: "⏳",
                DeliverableStatus.UNDER_REVIEW: "🔍", 
                DeliverableStatus.NEEDS_REVISION: "⚠️",
                DeliverableStatus.DRAFT: "📝"
            }.get(d.status, "❓")
            
            score_text = f"(Score: {d.score}%)" if d.score else "(No score)"
            summary_lines.append(f"{status_emoji} {d.label} - {d.status.value} {score_text}")
        
        return "\n".join(summary_lines)
    
    def _has_blocking_issues(self, gate: Gate) -> bool:
        """Check for issues that would block progression"""
        # Check for deliverables with critical issues
        for deliverable in gate.deliverables:
            if deliverable.score is not None and deliverable.score < 50:
                return True  # Critical quality issue
            
            if deliverable.status == DeliverableStatus.NEEDS_REVISION:
                return True  # Pending revisions
        
        return False
    
    def _acceptable_risk_level(self, gate: Gate) -> bool:
        """Assess if risk level is acceptable for progression"""
        # AI-powered risk assessment
        risk_prompt = f"""
        Assess risk level for progressing past this gate:
        
        Gate: {gate.name} ({gate.phase})
        Deliverables: {len(gate.deliverables)} items
        Average Score: {self._calculate_average_score(gate)}%
        
        Rate risk level: LOW/MEDIUM/HIGH
        Consider technical, business, timeline, and quality risks.
        """
        
        try:
            ai_response = self.ai_service._call_ollama(risk_prompt)
            # Allow progression for LOW and MEDIUM risk
            return "HIGH" not in ai_response.upper()
        except Exception:
            return True  # Default to allowing progression if AI fails
    
    def _calculate_average_score(self, gate: Gate) -> float:
        """Calculate average score across gate deliverables"""
        scored_items = [d.score for d in gate.deliverables if d.score is not None]
        return sum(scored_items) / len(scored_items) if scored_items else 0.0
    
    def _load_validation_rules(self) -> Dict:
        """Load validation rules for each gate phase"""
        return {
            "ideation_discovery": {
                "min_quality_score": 75,
                "required_inputs": [],
                "acceptance_criteria": [
                    "Problem statement is clear and validated",
                    "Market opportunity is quantified", 
                    "Stakeholders are identified and engaged",
                    "Competitive landscape is mapped",
                    "Initial solution concepts are feasible"
                ]
            },
            "requirements_planning": {
                "min_quality_score": 80,
                "required_inputs": ["problem_statement", "stakeholder_map"],
                "acceptance_criteria": [
                    "Functional requirements are complete and testable",
                    "Non-functional requirements are quantified",
                    "Risk assessment is thorough with mitigation plans",
                    "Project timeline is realistic and approved",
                    "Budget and resources are allocated"
                ]
            },
            "design_architecture": {
                "min_quality_score": 85,
                "required_inputs": ["prd", "frd", "nfrd"],
                "acceptance_criteria": [
                    "Architecture supports all requirements",
                    "Design follows established patterns and principles",
                    "Security and performance considerations addressed",
                    "Technical debt and scalability planned",
                    "UI/UX designs are validated with users"
                ]
            },
            "development_delivery": {
                "min_quality_score": 90,
                "required_inputs": ["arch_diagram", "hld", "lld"],
                "acceptance_criteria": [
                    "Code quality meets standards (coverage, complexity)",
                    "All tests pass (unit, integration, system)",
                    "Performance benchmarks are met",
                    "Security scans pass without critical issues",
                    "Documentation is complete and accurate"
                ]
            },
            "demo_validation": {
                "min_quality_score": 85,
                "required_inputs": ["code_submission", "automated_tests"],
                "acceptance_criteria": [
                    "System demonstrates all required functionality",
                    "User acceptance criteria are satisfied",
                    "Performance meets specified requirements",
                    "Deployment procedures are validated",
                    "User documentation is complete"
                ]
            },
            "postmortem_reporting": {
                "min_quality_score": 80,
                "required_inputs": ["demo_video", "deployment_doc"],
                "acceptance_criteria": [
                    "Project retrospective is comprehensive",
                    "Lessons learned are documented",
                    "ROI analysis is validated",
                    "Sustainability plan is defined",
                    "Knowledge transfer is complete"
                ]
            }
        }