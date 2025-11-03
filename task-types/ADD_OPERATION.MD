# Task Handler: ADD_OPERATION

## Purpose
Add one or more operations to an existing service.

## Prerequisites (Validated by Router)
- ✅ Task type confirmed: ADD_OPERATION
- ✅ Entity name identified
- ✅ Operation name(s) identified
- ✅ User confirmed breakdown

---

## Execution Flow

### Load Router Context

**Before starting workflow**:
1. Check if `implementation-plans/ROUTER-{timestamp}-analysis.md` exists
2. If exists: Read router analysis to get:
   - Entity name
   - Operation name(s)
   - Execution order (sequential vs parallel for batch)
   - User confirmation timestamp
3. If not exists: This is a direct invocation or delegated from CREATE_SERVICE

---

## Context Modes

### Standalone Mode
- Router invoked this handler directly
- User explicitly requested to add operation(s)
- Full workflow including operation requirements creation and approval
- Service must already exist

### Delegated Mode
- Called by CREATE_SERVICE handler as subtask
- Operation requirements already exist and approved
- Skip STEP A1 (requirements)
- Start at STEP A2 (schema update)
- No final approval needed (parent handles)

### Direct Mode (Router Bypassed)
- User directly requested "Add {operation} to {Entity}"
- Treat same as Standalone Mode
- Full workflow with approvals

---

## Workflow Steps

This handler follows the **Add Operation to Existing Service** workflow documented in `/server/AGENTS.MD`.

### STEP A0: Initialize/Resume Implementation Plan

**Purpose**: Create or load implementation plan for tracking this operation addition

**Input Invariants**: NONE (Starting point for standalone) OR inherited from parent workflow

**Execution**:

1. **Check Context**:
   - Is this a standalone request? (e.g., "Add shareTodo operation to Todo Service")
   - Or delegated from "Create Service" workflow? (operation is part of service creation)

2. **If STANDALONE (New Plan)**:
   - Check for Plan ID in user request
   - **If NO Plan ID**: Generate timestamp ID: `YYYYMMDD-HHmmss`
   - Create `implementation-plans/{timestamp}-implementation-plan.md`
   - Create `implementation-plans/{timestamp}-implementation-notes.md`
   - Write initial plan structure:
     ```markdown
     # Implementation Plan: Add {Operation} to {Entity} Service
     
     **Plan ID**: {timestamp}
     **Created**: {ISO datetime}
     **Workflow**: Add {Operation} to {Entity} Service
     **Task Type**: ADD_OPERATION
     **Status**: In Progress
     **Router Analysis**: {router-timestamp if exists, else "N/A"}
     
     ---
     
     ## Tasks
     
     ### High-Level Tasks
     - [ ] A1. Create Operation Requirements
     - [ ] A2. Update Database Schema (if needed)
     - [ ] A3. Update API Models
     - [ ] A4. Update Repository
     - [ ] A5. Update Service
     - [ ] A6. Update Routes
     - [ ] A7. Integration Check
     
     (Detailed tasks will be added as workflow progresses)
     ```
   - Report plan ID to user: "📋 Plan ID: {timestamp}"
   - Continue to STEP A1

3. **If STANDALONE (Resume)**:
   - Load `implementation-plans/{planId}-implementation-plan.md`
   - Parse all tasks and their completion status
   - Identify first incomplete task `[ ]`
   - Report: "📋 Resuming from Task A{n}: {task-description}"
   - **Jump to that task** (skip already completed steps)
   - If all tasks complete: Report success, exit workflow

4. **If DELEGATED (Sub-workflow)**:
   - **Inherit parent plan ID** from "Create Service" workflow
   - Load parent's `implementation-plans/{parentPlanId}-implementation-plan.md`
   - Find current operation's task section (e.g., Task 4.1 for createTodo)
   - Mark operation task as in progress: `- [⏳] 4.1 Operation: createTodo`
   - Expand with detailed subtasks if not already present:
     ```markdown
     ##### Operation: createTodo (Task 4.1)
     - [ ] 4.1.1 Skip A1 (requirements exist)
     - [ ] 4.1.2 Update database schema (A2)
     - [ ] 4.1.3 Update API models (A3)
     - [ ] 4.1.4 Update repository (A4)
     - [ ] 4.1.5 Update service (A5)
     - [ ] 4.1.6 Update routes (A6)
     - [ ] 4.1.7 Integration check (A7)
     ```
   - Continue to STEP A2 (skip A1 - requirements already exist)

5. **If Plan ID Invalid**:
   - Report error: "❌ Plan ID '{planId}' not found"
   - List available plans
   - Exit workflow

**Output Artifacts**:
- `implementation-plans/{timestamp}-implementation-plan.md` (created, loaded, or inherited)
- `implementation-plans/{timestamp}-implementation-notes.md` (created, loaded, or inherited)
- Plan ID communicated to user (if standalone)

**Self-Confirmation Checklist**:
- [ ] Context determined (standalone vs. delegated)
- [ ] Plan ID generated, loaded, or inherited
- [ ] Plan files exist or parent plan accessible
- [ ] Starting point determined (A1 or A2)
- [ ] User informed of plan ID (if standalone)

**Human Approval Required**: ❌ NO

---

### STEP A1: Create Operation Requirements Document

**Purpose**: Document the new operation's requirements

**Context**: ONLY in standalone mode; SKIP in delegated mode

**Input Invariants**: REQUIRED
- ✅ Base service already exists (schema, repository, service, routes)
- ✅ Entity name is known (e.g., Todo)
- ✅ High-level description of operation (e.g., "Share a todo with another user")

**Pre-Execution Validation**:
- Verify base service exists (all required files present)

**Execution**:
1. Verify base service exists
2. Create `requirements/{entity}-{operation}-requirements.md`
3. Document operation details (name, HTTP method, endpoint, parameters, etc.)

**Output Artifacts**:
- `requirements/{entity}-{operation}-requirements.md`

**Human Approval Required**: ✅ YES (if standalone) | ⏭️ SKIP (if delegated)

**For complete details**, see `/server/AGENTS.MD` - STEP A1

---

### STEP A2: Update Database Schema (Conditional)

**Purpose**: Add new tables or fields required by the operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is human-approved
- ✅ Base entity schema already exists

**Execution**:
1. Read operation requirements (New Fields Needed section)
2. If no database changes needed: SKIP this step
3. If changes needed:
   - Navigate to `/server/db-schema/schema.ts`
   - Follow instructions in `/server/db-schema/AGENTS.MD`
   - Add new columns or tables as needed
   - Export new types if created

**Output Artifacts**:
- Updated or new table definition in `schema.ts`
- New exported types (if new table)

**Human Approval Required**: ❌ NO (Deterministic from requirements)

**Skip Condition**: If operation requirements specify "No database changes needed"

**For complete details**, see `/server/AGENTS.MD` - STEP A2

---

### STEP A3: Update API Models

**Purpose**: Add request/response schemas for the new operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Base API models file exists or will be created

**Execution**:
1. Read operation requirements (Input Parameters, Output)
2. Open or create `/server/api-models/{entity}Models.ts`
3. Follow instructions in `/server/api-models/AGENTS.MD`
4. Add Zod schemas for the new operation
5. Every field MUST have `.describe()` annotation
6. Export both schema and inferred type

**Output Artifacts**:
- Updated file: `/server/api-models/{entity}Models.ts` (new schemas added)

**Human Approval Required**: ❌ NO (Deterministic from requirements)

**For complete details**, see `/server/AGENTS.MD` - STEP A3

---

### STEP A4: Update Repository

**Purpose**: Add repository method for the new operation's data access

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Database schema updated (if needed)

**Execution**:
1. Read operation requirements (business rules, data access needs)
2. Open or create `/server/repository/{Entity}Repository.ts`
3. Follow instructions in `/server/repository/AGENTS.MD`
4. Add new method(s) to repository class
5. Update interface `I{Entity}Repository` with new method signature
6. Use appropriate `execute*ForUser` base methods if user-scoped

**Output Artifacts**:
- Updated file: `/server/repository/{Entity}Repository.ts`
- Updated interface with new method

**Human Approval Required**: ❌ NO (Deterministic from requirements + schema)

**For complete details**, see `/server/AGENTS.MD` - STEP A4

---

### STEP A5: Update Service

**Purpose**: Add service method implementing business logic for the new operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Repository method added
- ✅ API models added

**Execution**:
1. Read operation requirements (business rules, side effects)
2. Open or create `/server/service/{Entity}Service.ts`
3. Follow instructions in `/server/service/AGENTS.MD`
4. Add new method to service class
5. Implement all business rules from requirements
6. Update interface `I{Entity}Service` with new method

**Output Artifacts**:
- Updated file: `/server/service/{Entity}Service.ts`
- Updated interface

**Human Approval Required**: ⚠️ CONDITIONAL
- If custom/complex business logic: ✅ YES
- If simple repository passthrough: ❌ NO

**For complete details**, see `/server/AGENTS.MD` - STEP A5

---

### STEP A6: Update Routes

**Purpose**: Add HTTP endpoint for the new operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Service method exists
- ✅ API models (Zod schemas) exist

**Execution**:
1. Read operation requirements (HTTP method, endpoint, input/output)
2. Determine correct route file location
3. Follow instructions in `/server/routes/AGENTS.MD`
4. Add new HTTP method handler
5. Validate request with Zod schema
6. Call service method
7. Return appropriate response

**Output Artifacts**:
- New or updated route file

**Human Approval Required**: ❌ NO (Deterministic from service + requirements)

**For complete details**, see `/server/AGENTS.MD` - STEP A6

---

### STEP A7: Integration Check

**Purpose**: Verify the new operation is correctly integrated across all layers

**Input Invariants**: REQUIRED
- ✅ All previous steps (A1-A6) completed
- ✅ Operation requirements exist and approved
- ✅ All layers updated

**Execution**:
1. Read operation requirements document
2. Trace the operation through all layers: **Route** → **Service** → **Repository** → **Database**
3. Verify naming consistency across layers
4. Check user scoping consistency
5. Verify TypeScript compilation
6. Check that all business rules are implemented
7. **Create Business Rules Verification Table**:
   - Map each business rule to code location
   - Verify all rules have enforcement
   - Mark ✅ if enforced, ❌ if missing
   - If any ❌ exists: Implement missing rule before proceeding
8. Create integration trace diagram

**Output Artifacts**:
- Integration report (operation trace through all layers)
- Business Rules Verification Table

**After Completion**:

**If STANDALONE**:
- Present integration report
- Wait for human approval
- Mark workflow complete after approval

**If DELEGATED**:
- Mark operation complete in parent plan
- Add note to parent implementation notes
- Continue to next operation (no approval needed)

**Human Approval Required**: ✅ YES (if standalone) | ❌ NO (if delegated)

**For complete details**, see `/server/AGENTS.MD` - STEP A7

---

## Batch Operation Handling

When adding multiple operations in one request:

1. Router identifies batch: multiple operations, same entity
2. Router marks as coherent (same layer)
3. Handler receives list of operations
4. **Sequential execution** (operations done one by one):
   - Execute A0-A7 for first operation
   - Execute A0-A7 for second operation
   - Continue for all operations
5. **Note**: Future enhancement could parallelize if truly independent

---

## Integration with Router

When router hands off to this handler:

1. Router analysis exists at `implementation-plans/ROUTER-{timestamp}-analysis.md`
2. Handler reads router analysis to get:
   - Entity name
   - Operation name(s)
   - Batch vs single
   - User confirmation
3. Handler proceeds with normal workflow
4. Reference router analysis in implementation plan

---

## Integration with CREATE_SERVICE

When CREATE_SERVICE delegates to this handler:

1. Context mode: DELEGATED
2. Parent plan ID inherited
3. Operation requirements already exist and approved
4. Skip STEP A1 entirely
5. Start at STEP A2
6. After A7: mark complete in parent plan, continue to next operation
7. No standalone approval gates (parent handles final approval)

---

## Key Principles

1. **Reusable**: Works standalone or delegated
2. **Context-Aware**: Behavior changes based on invocation mode
3. **Idempotent**: Can re-run if needed
4. **Granular**: Each operation tracked separately
5. **Memory**: All progress tracked in implementation plans
6. **Restartability**: Can resume from any interruption

---

## References

- **Full workflow details**: `/server/AGENTS.MD` - "Workflow: Add Operation to Existing Service"
- **Operation Design Principles**: `/server/AGENTS.MD` - "Operation Design Principles"
- **Implementation Plan System**: `/server/AGENTS.MD` - "Implementation Plan System"
- **Business Rules Verification**: `/server/AGENTS.MD` - STEP A7

---

**End of ADD_OPERATION Handler**

