# Change Request 001: Universal Challenge Quadruplet System

**Version:** 1.0  
**Date:** August 15, 2025  
**Requestor:** User Requirements Analysis  
**Impact:** High - Core Platform Architecture  
**Status:** Approved for Implementation  

## 1. Change Request Summary

### 1.1 Background
Current NEXUS Platform has static challenge structures and localStorage-based dummy challenges. This CR establishes requirements for a universal, database-driven challenge system using the quadruplet methodology.

### 1.2 Requested Changes
Replace current challenge system with Universal Challenge Quadruplet System enabling any domain, idea, problem, or UI/UX solution approach through systematic XSD→XML→XSL→JSON→React flow.

## 2. Detailed Requirements

### 2.1 Universal XSD Schema Framework
**CR-001-001**: Create universal XSD schema that can declare and define:
- ✅ Any domain (healthcare, education, technology, business, science, etc.)
- ✅ Any idea (from concept to implementation)  
- ✅ Any problem (technical, social, research, creative)
- ✅ Any UI/UX solution approach (web, mobile, desktop, AR/VR)

**Acceptance Criteria:**
- Single XSD schema handles all challenge types
- Domain-agnostic structure with extensible elements
- Supports ETVX gate methodology universally
- Validates challenge completeness and consistency

### 2.2 XML Challenge Instantiation
**CR-001-002**: XML must instantiate challenges with all possible data elements:
- Gates and ETVX criteria
- Deliverables and milestones
- Stakeholders and roles
- Timeline and dependencies
- Domain-specific metadata
- Resource requirements
- Quality metrics

**Acceptance Criteria:**
- XML validates against universal XSD
- Contains complete challenge definition
- Supports all 12 lifecycle phases (5.1-5.12)
- Enables full challenge reconstruction

### 2.3 XSL Transformation Engine
**CR-001-003**: XSL transforms XML to presentation layer:
- **Primary Path**: XSD→XML→XSL→React (direct transformation)
- **Compatibility Path**: XSD→XML→XSL→JSON→React (when needed)
- **Purpose**: Declares, defines, instantiates, presents the challenge

**Acceptance Criteria:**
- Direct XML to React component transformation
- JSON compatibility layer when XSL→React not applicable
- Dynamic challenge presentation
- Domain-specific UI adaptation

### 2.4 React Component Generation
**CR-001-004**: Dynamic React component generation for challenge tabs:
- **Scope**: Challenge tabs only (IDE/editor remain fixed)
- **Generation**: Real-time from quadruplet system
- **Customization**: Domain-specific layouts and interactions

**Acceptance Criteria:**
- Challenge-specific tab generation
- Domain-appropriate UI components
- Real-time updates from data changes
- Seamless integration with fixed IDE components

## 3. Database & Storage Requirements

### 3.1 Challenge Lifecycle Management
**CR-001-005**: Support 12-stage challenge lifecycle in database:
- Store lifecycle phase (5.1-5.12) per challenge
- Track progression through systematic methodology
- Enable phase-specific functionality in ChallengeViewer.jsx

### 3.2 Quadruplet Storage
**CR-001-006**: Store complete quadruplet in database:
- XSD schema definitions
- XML challenge instances  
- XSL transformation rules
- JSON compatibility configurations
- Generated React components (cached)

## 4. RBAC System Requirements

### 4.1 Core Access Control
**CR-001-007**: Implement comprehensive RBAC system:

**Admin Role (suresundar):**
- Visibility: ALL challenges (draft through published)
- Permissions: Full CRUD on all challenges
- Capabilities: Approve, publish, archive any challenge

**Creator Role:**
- Visibility: Own challenges (all states) + others (published only)
- Permissions: Full CRUD on own challenges
- Capabilities: Create, edit, submit for approval

**Additional Roles** (to be designed):
- Reviewer Role: Review and approve challenges
- Collaborator Role: Edit specific challenges with permission
- Viewer Role: Read-only access to published challenges

### 4.2 Challenge Visibility States
**CR-001-008**: Define challenge visibility system:
- **Draft**: Private to creator and admin
- **Review**: Visible to reviewers and admin
- **Published**: Public visibility (based on RBAC)
- **Archived**: Admin visibility only

## 5. Implementation Priority

### Phase 1: Foundation (High Priority)
- Universal XSD schema design
- Basic XML instantiation
- Database schema updates
- Core RBAC implementation

### Phase 2: Transformation (Medium Priority)  
- XSL transformation engine
- React component generation
- ChallengeViewer.jsx lifecycle integration

### Phase 3: Enhancement (Lower Priority)
- JSON compatibility layer
- Advanced RBAC roles
- Performance optimization

## 6. Impact Analysis

### 6.1 Affected Components
- **Database**: Major schema changes
- **ChallengeViewer.jsx**: Lifecycle phase integration
- **NexusIDE.jsx**: Challenge loading mechanism  
- **ChallengeFileExplorer.jsx**: Dynamic structure loading
- **Authentication/Authorization**: RBAC implementation

### 6.2 Breaking Changes
- Current localStorage challenges will be deprecated
- Static file structures replaced with database-driven
- Challenge creation workflow completely revised

### 6.3 Migration Requirements
- Data migration for existing challenges
- User role assignment
- Backward compatibility considerations

## 7. Approval & Next Steps

**Status**: Approved for systematic implementation  
**Next Gate**: Architecture Design (following ETVX methodology)  
**Implementation Approach**: Systematic, following NEXUS methodology  

**Dependencies:**
- Complete requirements documentation updates (PRD/FRD/NFRD)
- User Stories creation for quadruplet workflow
- Architecture design approval

---

**Approval Signatures:**
- Requirements Analysis: ✅ Approved (Aug 15, 2025)
- Technical Architecture: Pending design phase
- Implementation Team: Pending architecture approval