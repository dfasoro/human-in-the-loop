# Task Handler: CREATE_SERVICE

## Purpose
Create a complete API service from scratch with full CRUD operations.

## Prerequisites (Validated by Router)
- ✅ Task type confirmed: CREATE_SERVICE
- ✅ Entity name identified
- ✅ User confirmed breakdown
- ✅ Router analysis available

---

## Execution Flow

### Load Router Context

**Before starting workflow**:
1. Check if `implementation-plans/ROUTER-{timestamp}-analysis.md` exists
2. If exists: Read router analysis to get:
   - Entity name
   - Identified subtasks/operations
   - Execution order
   - User confirmation timestamp
3. If not exists: This is a direct invocation (router bypassed)

---

## Context Modes

### Standalone Mode
- Router invoked this handler directly
- Full workflow including all human approvals
- Service created from scratch

### Direct Mode (Router Bypassed)
- User directly requested "Create {Entity} Service" in a way that skipped router
- Full workflow including all human approvals
- Treat same as Standalone Mode

---

## Workflow Steps

This handler follows the **Create API Service** workflow documented in `/server/AGENTS.MD`.

### STEP 0: Initialize Implementation Plan

**Purpose**: Create implementation plan for tracking and restartability

**Input Invariants**: NONE (Starting point)

**Execution**:

1. **Check for Plan ID in user request**:
   - Extract plan ID from request (format: `YYYYMMDD-HHmmss`)
   - Examples: "Create a Todo Service", "Resume workflow 20251101-143022"

2. **If NO Plan ID (New Workflow)**:
   - Generate timestamp ID: `YYYYMMDD-HHmmss` (current time)
   - Create `implementation-plans/{timestamp}-implementation-plan.md`
   - Create `implementation-plans/{timestamp}-implementation-notes.md`
   - Write initial plan structure:
     ```markdown
     # Implementation Plan: Create {Entity} Service
     
     **Plan ID**: {timestamp}
     **Created**: {ISO datetime}
     **Workflow**: Create {Entity} Service
     **Task Type**: CREATE_SERVICE
     **Status**: In Progress
     **Router Analysis**: {router-timestamp if exists, else "N/A"}
     
     ---
     
     ## Tasks
     
     ### High-Level Tasks
     - [ ] 1. Create Service Requirements
     - [ ] 2. Decompose into Operation Requirements
     - [ ] 3. Create Base Service Structure
     - [ ] 4. Implement Operations
     - [ ] 5. Final Integration Report
     
     (Detailed tasks will be added as workflow progresses)
     ```
   - Report plan ID to user: "📋 Plan ID: {timestamp}"
   - Continue to STEP 1

3. **If Plan ID Provided (Resume Workflow)**:
   - Load `implementation-plans/{planId}-implementation-plan.md`
   - Parse all tasks and their completion status
   - Identify first incomplete task `[ ]`
   - Verify prerequisites are complete
   - Report: "📋 Resuming from Task {task-id}: {task-description}"
   - **Jump to that task** (skip already completed steps)
   - If all tasks complete: Report success, exit workflow

4. **If Plan ID Invalid**:
   - Report error: "❌ Plan ID '{planId}' not found"
   - List available plans in `implementation-plans/` directory
   - Exit workflow

**Output Artifacts**:
- `implementation-plans/{timestamp}-implementation-plan.md` (created or loaded)
- `implementation-plans/{timestamp}-implementation-notes.md` (created or loaded)
- Plan ID communicated to user

**Self-Confirmation Checklist**:
- [ ] Plan ID generated (new) or loaded (resume)
- [ ] Plan files exist in implementation-plans/ directory
- [ ] Plan structure is valid markdown with task checkboxes
- [ ] User is informed of plan ID
- [ ] Router analysis referenced (if exists)

**Human Approval Required**: ❌ NO

---

### STEP 1: Create Service Requirements Document

**Purpose**: Document high-level service requirements and identify operations

**Input Invariants**: REQUIRED
- ✅ Implementation plan exists and is initialized

**Execution**:

**First, update implementation plan**:
- Mark Task 1 as in progress: `- [⏳] 1. Create Service Requirements`
- Expand Task 1 with detailed subtasks:
  ```markdown
  #### Service Requirements (Task 1)
  - [ ] 1.1 Create requirements/{entity}-requirements.md
  - [ ] 1.2 Document entity, fields, operations
  - [ ] 1.3 Present to human for approval
  - [ ] 1.4 Human approval received ✅
  ```

**Then, execute**:
1. Create `requirements/{entity}-requirements.md` file
2. Document:
   - **Entity Name**: (e.g., Todo)
   - **Business Requirements**: What the entity does
   - **Fields**: List all fields with types and constraints
   - **Operations List**: High-level list of operations (CREATE, READ, UPDATE, DELETE, LIST, custom operations)
     - **IMPORTANT**: Follow Operation Design Principles from `/server/AGENTS.MD`
     - Each operation should have single, clear behavior
     - Avoid mode-switching parameters
     - Create separate operations for different behaviors
   - **User Scoping**: Is data user-specific? (yes/no)
   - **Relationships**: Links to other entities
   - **Global Constraints**: Entity-wide rules

**Output Artifacts**:
- `requirements/{entity}-requirements.md`

**After Completion, Update Implementation Plan**:

1. Mark subtasks complete in plan
2. Add note to implementation notes file
3. After human approval, mark final subtask complete
4. Mark high-level Task 1 complete

**Self-Confirmation Checklist**:
- [ ] Entity name clearly defined
- [ ] All fields documented with types
- [ ] Operations list complete (CRUD + custom)
- [ ] User scoping explicitly stated
- [ ] Relationships documented
- [ ] Implementation plan updated with completion status
- [ ] Implementation notes updated

**Human Approval Required**: ✅ YES
- Agent MUST present service requirements to human
- Agent MUST wait for explicit approval before proceeding
- If changes requested, update requirements and re-confirm
- Agent MUST update plan after receiving approval

**For complete details**, see `/server/AGENTS.MD` - STEP 1

---

### STEP 2: Decompose into Operation Requirements

**Purpose**: Break down service requirements into individual operation requirement documents

**Input Invariants**: REQUIRED
- ✅ Service requirements document exists and is human-approved
- ✅ Operations list is defined

**Execution**:
For each operation in the Operations List:

1. Create `requirements/{entity}-{operation}-requirements.md`
2. Document (following Operation Requirements format)
3. Present ALL operation requirements to human for batch approval

**Output Artifacts**:
- One requirements document per operation

**Human Approval Required**: ✅ YES (Batch Approval)

**For complete details**, see `/server/AGENTS.MD` - STEP 2

---

### STEP 3: Create Base Service Structure

**Purpose**: Create the foundational database schema before adding operations

**Input Invariants**: REQUIRED
- ✅ Service requirements exist and approved
- ✅ Operation requirements exist and approved (batch)
- ✅ Entity fields are defined

**Execution**:
1. Read service requirements (Fields section)
2. Navigate to `/server/db-schema/schema.ts`
3. Follow instructions in `/server/db-schema/AGENTS.MD`
4. Create base table definition
5. Export table and inferred types

**Output Artifacts**:
- Table definition in `schema.ts`
- Exported types: `{Entity}`, `{Entity}Insert`

**Human Approval Required**: ❌ NO (Deterministic from service requirements)

**For complete details**, see `/server/AGENTS.MD` - STEP 3

---

### STEP 4: Iterate Through Operations

**Purpose**: Implement each operation individually using the "Add Operation" workflow

**Input Invariants**: REQUIRED
- ✅ Service requirements exist and approved
- ✅ All operation requirements exist and approved
- ✅ Base service structure created (schema exists)

**Execution**:
For each operation in the Operations List (in order):

1. **Read operation requirements**: `requirements/{entity}-{operation}-requirements.md`
2. **Delegate to "Add Operation" workflow** (task-types/ADD_OPERATION.MD):
   - **Context**: DELEGATED mode
   - **Skip STEP A1** (operation requirements already exist and approved)
   - **Start at STEP A2**: Update Database Schema (if needed)
   - **Continue through A3-A7**: Models, Repository, Service, Routes, Integration
3. After each operation completes:
   - Mark operation as complete in plan
   - Continue to next operation
4. After ALL operations complete:
   - Present final integration report
   - Show complete service with all operations

**Output Artifacts**:
- Updated schema (if operations needed additional fields)
- `/server/api-models/{entity}Models.ts` (accumulated models for all operations)
- `/server/repository/{Entity}Repository.ts` (accumulated methods for all operations)
- `/server/service/{Entity}Service.ts` (accumulated methods for all operations)
- Route files for all operations

**Human Approval Required**: ✅ YES (Final)
- After ALL operations complete
- Present comprehensive integration report
- Show full service implementation
- Human can test complete service

**For complete details**, see `/server/AGENTS.MD` - STEP 4

---

## Integration with Router

When router hands off to this handler:

1. Router analysis exists at `implementation-plans/ROUTER-{timestamp}-analysis.md`
2. Handler reads router analysis to get:
   - Entity name
   - List of operations (if specified)
   - User confirmation
3. Handler proceeds with normal workflow
4. Reference router analysis in implementation plan for audit trail

---

## Key Principles

1. **Orchestration Role**: This workflow orchestrates, delegates implementation to ADD_OPERATION
2. **DRY**: Single implementation workflow, reused for each operation
3. **Memory**: All progress tracked in implementation plans
4. **Restartability**: Can resume from any interruption
5. **Batch Approvals**: Operation requirements approved together
6. **Strategic Gates**: Only critical points require human approval

---

## References

- **Full workflow details**: `/server/AGENTS.MD` - "Workflow: Create API Service"
- **Operation Design Principles**: `/server/AGENTS.MD` - "Operation Design Principles"
- **Implementation Plan System**: `/server/AGENTS.MD` - "Implementation Plan System"
- **Add Operation Handler**: `task-types/ADD_OPERATION.MD`

---

**End of CREATE_SERVICE Handler**

