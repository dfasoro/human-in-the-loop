# Instructions for Cursor Agent

This package uses the Controller-Service-Repository pattern in a TypeScript/Node environment

- If you need to add or modify api models, follow the AGENTS.MD instructions in "/server/api-models/AGENTS.MD"

- If you need to add or modify data repositories, follow the instructions in "/server/repository/AGENTS.MD"

- If you need to add or modify helpers/utilities, follow the instructions in "/server/helpers/AGENTS.MD"

- If you need to add or modify routes/controllers, follow the instructions in "/server/routes/AGENTS.MD"

- If you need to add or modify services, follow the instructions in "/server/service/AGENTS.MD"

- If you need to add or modify database schemas, follow the instructions in "/server/db-schema/AGENTS.MD"

- Define constants in "constants.ts"

---

## 🔄 Agentic Workflow System

### Workflow Execution Model

This system uses a **multi-step workflow with input invariants** to ensure 100% accuracy. Each step:
1. **Validates Input Invariants** before execution
2. **Executes the step** following layer-specific AGENTS.MD instructions
3. **Performs Self-Confirmation** to verify correctness
4. **Requires Human Approval** at designated checkpoints
5. **Produces Artifacts** that become invariants for downstream steps
6. **Records Progress** in implementation plan for restartability

### Core Principles

- **Token Efficiency**: Read only what's necessary; reuse context across steps
- **100% Accuracy**: Invariants must be satisfied; self-confirmation prevents errors
- **Idempotent Steps**: Steps can be re-run if invariants change
- **Explicit Dependencies**: Each step declares its required inputs
- **Memory & Restartability**: All work is tracked, workflows can resume from interruption

---

## 📝 Implementation Plan System

### Purpose

Every workflow execution creates an **implementation plan** that tracks all tasks, enabling:
- ✅ Resume interrupted workflows
- ✅ Skip completed work
- ✅ Track progress across sessions
- ✅ Audit trail of what was done
- ✅ Parallel workflows without conflicts

### File Structure

```
implementation-plans/
├── {timestamp}-implementation-plan.md       # Task tracking
└── {timestamp}-implementation-notes.md      # Execution details
```

**Timestamp Format**: `YYYYMMDD-HHmmss` (e.g., `20251101-143022`)

### Implementation Plan Format

```markdown
# Implementation Plan: {Workflow Name}
{Implementation Details from Prompt}

**Plan ID**: {timestamp}
**Created**: {ISO datetime}
**Workflow**: Create {Entity} Service | Add {Operation} to {Entity} Service
**Status**: In Progress | Completed | Failed

---

## Tasks

### High-Level Tasks

- [ ] 1. Create Service Requirements
- [ ] 2. Decompose into Operation Requirements  
- [ ] 3. Create Base Service Structure
- [ ] 4. Implement Operations

### Detailed Tasks

#### Service Requirements (Task 1)
- [ ] 1.1 Create requirements/{entity}-requirements.md
- [ ] 1.2 Document entity name, fields, operations list
- [ ] 1.3 Present to human for approval
- [X] 1.4 Human approved ✅
  > Approved with 5 operations: createTodo, getTodoById, listTodos, updateTodo, deleteTodo

#### Operation Requirements (Task 2)
- [ ] 2.1 Create requirements/{entity}-createTodo-requirements.md
- [ ] 2.2 Create requirements/{entity}-getTodoById-requirements.md
- [ ] 2.3 Create requirements/{entity}-listTodos-requirements.md
- [ ] 2.4 Create requirements/{entity}-updateTodo-requirements.md
- [ ] 2.5 Create requirements/{entity}-deleteTodo-requirements.md
- [ ] 2.6 Present all operation requirements for batch approval
- [ ] 2.7 Human approved batch ✅

#### Base Service Structure (Task 3)
- [ ] 3.1 Create todosTable in schema.ts
- [ ] 3.2 Export Todo and TodoInsert types
- [ ] 3.3 Verify compilation

#### Implement Operations (Task 4)

##### Operation: createTodo (Task 4.1)
- [ ] 4.1.1 Update API models (CreateTodoRequest/Response)
- [ ] 4.1.2 Add createTodoForUser to repository
- [ ] 4.1.3 Add createTodoForUser to service
- [ ] 4.1.4 Create POST /todos route
- [ ] 4.1.5 Integration check

##### Operation: getTodoById (Task 4.2)
- [ ] 4.2.1 Update API models (reuse TodoResponse)
- [ ] 4.2.2 Add getTodoByIdForUser to repository
- [ ] 4.2.3 Add getTodoByIdForUser to service
- [ ] 4.2.4 Create GET /todos/[id] route
- [ ] 4.2.5 Integration check

... (continues for all operations)

---

## Notes

See {timestamp}-implementation-notes.md for detailed execution notes.

---

## Summary

**Total Tasks**: 47
**Completed**: 4
**Remaining**: 43
**Progress**: 8.5%
```

### Implementation Notes Format

```markdown
# Implementation Notes: {Workflow Name}

**Plan ID**: {timestamp}
**Created**: {ISO datetime}

---

## Task 1.4: Human Approval Received

**Timestamp**: 2025-11-01T14:32:15Z
**Status**: Completed ✅

Human approved service requirements with 5 operations.

---

## Task 3.1: Created todosTable

**Timestamp**: 2025-11-01T14:35:42Z
**Status**: Completed ✅

Created todosTable in schema.ts with UUID id, title, description, completed, dueDate, userId, timestamps.

---

## Task 4.1.2: Added createTodoForUser to Repository

**Timestamp**: 2025-11-01T14:38:21Z
**Status**: Completed ✅

Added createTodoForUser method to TodoRepository. Uses executeInsertForUser base method.

---
```

### Workflow Integration

#### Starting New Workflow

1. **Check for Plan ID**: User request includes plan ID?
   - **NO**: Create new plan → Generate timestamp ID
   - **YES**: Load existing plan → Resume from last incomplete task

2. **Create/Load Plan**:
   ```
   If NEW:
     - Create implementation-plans/{timestamp}-implementation-plan.md
     - Create implementation-plans/{timestamp}-implementation-notes.md
     - Write initial task structure
   
   If RESUME:
     - Read implementation-plans/{planId}-implementation-plan.md
     - Identify first incomplete task ([ ])
     - Continue from that task
   ```

3. **Update Plan Throughout Execution**:
   - Before starting task: Mark as in progress (add ⏳ emoji)
   - After completing task: Mark complete [X], add 1-3 sentence summary
   - When discovering subtasks: Append to plan with sub-IDs
   - After human approval: Note approval in plan
   - On failure: Mark task as failed [!], note reason

#### Task ID Scheme

- **Top-level tasks**: 1, 2, 3, 4...
- **Sub-tasks**: 1.1, 1.2, 1.3...
- **Sub-sub-tasks**: 1.1.1, 1.1.2, 1.1.3...
- **Dynamic tasks**: Append to end of relevant section with next available ID

#### Resuming Workflow

**User Request**: "Resume workflow {planId}"

**Agent Actions**:
1. Load `implementation-plans/{planId}-implementation-plan.md`
2. Parse all tasks and their status
3. Find first `[ ]` (incomplete) task
4. Validate all prerequisite tasks are `[X]` (complete)
5. Resume execution from incomplete task
6. Continue updating plan as normal

**If all tasks complete**: Report success, no action needed

**If plan not found**: Error, ask user to verify plan ID

---

## 📋 Workflow: Create API Service (WITH MEMORY)

---

## 📋 Workflow: Create API Service

### Example: "Create a Todo Service"

This workflow creates a complete CRUD API service by decomposing it into individual operations and delegating to the "Add Operation" workflow.

### Workflow Steps

```
WORKFLOW: Create Todo Service
├─ STEP 1: Create Service Requirements Document
├─ STEP 2: Decompose into Operation Requirements
├─ STEP 3: Create Base Service Structure
└─ STEP 4: Iterate Through Operations
    └─ For each operation → Delegate to "Add Operation" workflow
```

**Key Principle**: The "Create Service" workflow orchestrates multiple "Add Operation" workflows, achieving DRY and SRP.

---

## STEP 0: Initialize Implementation Plan

**Purpose**: Create or load implementation plan for tracking and restartability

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
     **Status**: In Progress
     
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

**Human Approval Required**: ❌ NO

---

## STEP 1: Create Service Requirements Document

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
     - **IMPORTANT**: Follow Operation Design Principles (see below)
     - Each operation should have single, clear behavior
     - Avoid mode-switching parameters
     - Create separate operations for different behaviors
   - **User Scoping**: Is data user-specific? (yes/no)
   - **Relationships**: Links to other entities
   - **Global Constraints**: Entity-wide rules

**Output Artifacts**:
- `requirements/{entity}-requirements.md`

**After Completion, Update Implementation Plan**:

1. Mark subtasks complete in plan:
   ```markdown
   - [X] 1.1 Create requirements/{entity}-requirements.md
     > Created todo-requirements.md with 8 fields and 8 operations
   - [X] 1.2 Document entity, fields, operations
     > Documented Todo entity with user scoping and archive behavior
   - [X] 1.3 Present to human for approval
     > Presented requirements document
   ```

2. Add note to implementation notes file:
   ```markdown
   ## Task 1.3: Service Requirements Presented
   
   **Timestamp**: {ISO datetime}
   **Status**: Awaiting Approval ⏸️
   
   Created todo-requirements.md with Todo entity definition.
   ```

3. After human approval, mark final subtask complete:
   ```markdown
   - [X] 1.4 Human approval received ✅
     > Approved on {datetime}. Proceeding to operation requirements.
   ```

4. Mark high-level Task 1 complete:
   ```markdown
   - [X] 1. Create Service Requirements
   ```

**Self-Confirmation Checklist**:
- [ ] Entity name clearly defined
- [ ] All fields documented with types
- [ ] Operations list complete (CRUD + custom)
- [ ] User scoping explicitly stated
- [ ] Relationships documented
- [ ] **Implementation plan updated with completion status**
- [ ] **Implementation notes updated**

**Human Approval Required**: ✅ YES
- Agent MUST present service requirements to human
- Agent MUST wait for explicit approval before proceeding
- If changes requested, update requirements and re-confirm
- Agent MUST update plan after receiving approval

**Example Service Requirements Document**:
```markdown
# Todo Service Requirements

## Entity Name
Todo

## Business Requirements
Users can manage their personal todo items with full CRUD operations.

## Fields
- id: UUID (auto-generated, primary key)
- title: string (required, max 200 chars)
- description: string (optional, max 1000 chars)
- completed: boolean (default: false)
- dueDate: ISO datetime (optional)
- userId: UUID (required, foreign key to users)
- createdAt: timestamp (auto-generated)
- updatedAt: timestamp (auto-updated)

## Operations List
1. createTodo - Create a new todo
2. getTodoById - Get a single todo by ID
3. listTodos - List all active user's todos (can filter by completed, dueDate)
4. listArchivedTodos - List archived todos (separate operation per design principles)
5. updateTodo - Update an existing todo
6. deleteTodo - Soft delete a todo (marks as deleted)
7. archiveTodo - Archive a completed todo
8. unarchiveTodo - Restore an archived todo

**Note**: Separate operations for archived todos instead of `listTodos(includeArchived)` 
to follow Operation Design Principles - behavior should not change based on parameters.

## User Scoping
YES - All operations are user-scoped

## Relationships
- Todo belongs to User (via userId)

## Global Constraints
- Users can only access their own todos
- Deleted todos cannot be recovered
- Title cannot be empty
```

---

## 📐 Operation Design Principles

**CRITICAL**: Follow these principles when defining operations to ensure clean, maintainable APIs.

### Principle 1: Single Behavior per Operation

**Rule**: Input parameters MUST NOT fundamentally change the behavior of an operation.

**Why**: Operations with mode-switching parameters become unpredictable, hard to test, and violate SRP.

**✅ Good Examples**:

```
Operation: listTodos
Parameters: completed (filter), limit, offset
Behavior: Always returns a list of todos, filters refine results

Operation: listArchivedTodos  
Parameters: limit, offset
Behavior: Always returns archived todos specifically
```

**❌ Bad Examples**:

```
Operation: listTodos
Parameters: includeArchived (boolean)
Problem: Changes fundamental behavior - should be separate operation
Solution: Create "listArchivedTodos" operation

Operation: getTodo
Parameters: includeDeleted (boolean)
Problem: Resurrection behavior changes core operation
Solution: Create "getDeletedTodo" operation if needed

Operation: updateTodo
Parameters: force (boolean) - bypasses validation
Problem: Security and validation behavior changes
Solution: Never do this; validation must be consistent
```

### Principle 2: Filter vs Behavior Change

**Filters** refine results within the same behavior:
- ✅ `completed=true` (filters todos by completion status)
- ✅ `priority=high` (filters todos by priority)
- ✅ `dueDate=2025-11-01` (filters todos by date)
- ✅ `search=groceries` (filters todos by text search)

**Behavior Changes** require separate operations:
- ❌ `includeArchived=true` → Should be `listArchivedTodos()`
- ❌ `type=deleted` → Should be `listDeletedTodos()`
- ❌ `mode=admin` → Should be `adminListTodos()`
- ❌ `format=csv` → Should be `exportTodosAsCsv()`

### Principle 3: When to Create Separate Operations

Create a separate operation when:

1. **Different Authorization**: Operation requires different permissions
   ```
   listTodos() - user sees own todos
   adminListAllTodos() - admin sees all users' todos
   ```

2. **Different Data Source**: Operation reads from different table/store
   ```
   listTodos() - reads from todos table
   listArchivedTodos() - reads from archived_todos table
   ```

3. **Different Business Logic**: Operation has fundamentally different rules
   ```
   createTodo() - standard validation
   createRecurringTodo() - additional recurrence logic
   ```

4. **Different Response Structure**: Operation returns different shape
   ```
   getTodo() - returns single todo
   getTodoWithHistory() - returns todo + change history
   ```

5. **Different Side Effects**: Operation triggers different actions
   ```
   updateTodo() - updates record
   updateAndNotifyTodo() - updates + sends notifications
   ```

### Principle 4: Operation Naming Clarity

Operation names should make behavior obvious:

**✅ Clear Names**:
- `listTodos` - lists active todos
- `listArchivedTodos` - lists archived todos
- `listDeletedTodos` - lists soft-deleted todos
- `searchTodos` - full-text search across todos
- `getTodoWithComments` - includes related data

**❌ Unclear Names**:
- `listTodos(includeArchived)` - behavior depends on parameter
- `getTodo(mode)` - unclear what modes exist
- `updateTodo(force)` - force what? Scary!

### Validation Checklist

When defining operations, ask:

- [ ] Does this parameter change what the operation fundamentally does?
- [ ] Would I need different tests for different parameter values?
- [ ] Does this parameter bypass security or validation?
- [ ] Would this be clearer as two separate operations?
- [ ] Is the operation name still accurate with this parameter?

**If you answered YES to any question above, create separate operations.**

---

## STEP 2: Decompose into Operation Requirements

**Purpose**: Break down service requirements into individual operation requirement documents

**Input Invariants**: REQUIRED
- ✅ Service requirements document exists and is human-approved
- ✅ Operations list is defined

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. `requirements/{entity}-requirements.md` exists
2. File contains "Operations List" section with at least one operation
3. Human has approved the service requirements
```

**Execution**:
For each operation in the Operations List:

**IMPORTANT**: Apply Operation Design Principles (see above) when creating operation requirements.

1. Create `requirements/{entity}-{operation}-requirements.md`
2. Document (following Operation Requirements format):
   - **Operation Name**: (e.g., createTodo)
   - **HTTP Method**: POST, GET, PUT, DELETE, PATCH
   - **Endpoint**: URL pattern
   - **Description**: What this operation does
   - **New Fields Needed**: Database changes (usually NONE for first operations)
   - **Input Parameters**: Path params, query params, body fields
   - **Output**: Response structure
   - **User Scoping**: Is operation user-scoped?
   - **Authorization**: Who can perform this
   - **Business Rules**: Validation and logic rules
   - **Side Effects**: Other actions triggered

3. Present ALL operation requirements to human for batch approval

**Output Artifacts**:
- `requirements/{entity}-createTodo-requirements.md`
- `requirements/{entity}-getTodoById-requirements.md`
- `requirements/{entity}-listTodos-requirements.md`
- `requirements/{entity}-updateTodo-requirements.md`
- `requirements/{entity}-deleteTodo-requirements.md`
- ... (one per operation)

**Self-Confirmation Checklist**:
- [ ] One requirement document per operation
- [ ] All operations from service requirements covered
- [ ] Each document follows operation requirements format
- [ ] No operations missed
- [ ] Documents reference service requirements

**Human Approval Required**: ✅ YES (Batch Approval)
- Agent presents ALL operation requirements together
- Human reviews and approves as a batch
- If changes needed, update specific operation requirements and re-present

**Example Operation Requirements Document**:
```markdown
# createTodo Operation Requirements

## Base Service
Entity: Todo (service requirements at requirements/todo-requirements.md)

## Operation Name
createTodo

## HTTP Method & Endpoint
POST /todos

## Description
Allow a user to create a new todo item. The user automatically becomes the owner.

## New Fields Needed (Database Changes)
NONE - Using existing fields from todo-requirements.md

## Input Parameters
- Body:
  - title: string (required, 1-200 chars)
  - description: string (optional, max 1000 chars)
  - dueDate: ISO datetime (optional)
  - completed: boolean (optional, default false)

## Output
- 201 Created
- Response body:
  ```json
  {
    "id": "todo-uuid",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "dueDate": "2025-11-01T10:00:00Z",
    "userId": "user-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T12:00:00Z"
  }
  ```

## User Scoping
YES - User creating the todo becomes the owner

## Authorization Rules
- User must be authenticated
- No additional permissions needed (users can always create their own todos)

## Business Rules
- title is required and cannot be empty
- title max length 200 characters
- description max length 1000 characters
- dueDate must be valid ISO 8601 if provided
- userId is automatically set from authenticated user (not in request body)
- completed defaults to false if not provided

## Side Effects
- Log: "User {userId} created todo {todoId}"
- (Future) Send notification if dueDate is within 24 hours
```

---

## STEP 3: Create Base Service Structure

**Purpose**: Create the foundational database schema before adding operations

**Input Invariants**: REQUIRED
- ✅ Service requirements exist and approved
- ✅ Operation requirements exist and approved (batch)
- ✅ Entity fields are defined

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. Service requirements at `requirements/{entity}-requirements.md`
2. At least one operation requirements document exists
3. All operation requirements approved by human
4. Service requirements contain "Fields" section
```

**Execution**:
1. Read service requirements (Fields section)
2. Navigate to `/server/db-schema/schema.ts`
3. Follow instructions in `/server/db-schema/AGENTS.MD`
4. Create base table definition:
   - Use `uuid('id').primaryKey().defaultRandom()` for id
   - Map all fields from service requirements to Drizzle types
   - Add `userId` foreign key if user-scoped
   - Add `createdAt` and `updatedAt` timestamps
5. Export table and inferred types

**Output Artifacts**:
- Table definition in `schema.ts`
- Exported types: `{Entity}`, `{Entity}Insert`

**Self-Confirmation Checklist**:
- [ ] Table name follows convention: `{entity}Table`
- [ ] ID is UUID, not serial
- [ ] All fields from service requirements present
- [ ] Field types match service requirements
- [ ] `userId` foreign key added (if user-scoped)
- [ ] Timestamps present (`createdAt`, `updatedAt`)
- [ ] Both `{Entity}` and `{Entity}Insert` types exported
- [ ] No compilation errors in schema.ts

**Human Approval Required**: ❌ NO (Deterministic from service requirements)

**Note**: This step only creates the base schema. Additional fields for custom operations are added during their individual "Add Operation" workflows in STEP 4.

---

## STEP 4: Iterate Through Operations

**Purpose**: Implement each operation individually using the "Add Operation" workflow

**Input Invariants**: REQUIRED
- ✅ Service requirements exist and approved
- ✅ All operation requirements exist and approved
- ✅ Base service structure created (schema exists)

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. Base schema `{entity}Table` exists in schema.ts
2. Types `{Entity}` and `{Entity}Insert` are exported
3. Operation requirements documents exist for all operations
4. All operation requirements are human-approved
```

**Execution**:
For each operation in the Operations List (in order):

1. **Read operation requirements**: `requirements/{entity}-{operation}-requirements.md`
2. **Delegate to "Add Operation to Existing Service" workflow** (Steps A1-A7):
   - **Skip STEP A1** (operation requirements already exist and approved)
   - **Start at STEP A2**: Update Database Schema (if needed)
   - **Continue through A3-A6**: Models, Repository, Service, Routes
   - **Complete with A7**: Integration check

3. After each operation completes:
   - Mark operation as complete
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

**Self-Confirmation Checklist**:
- [ ] All operations from service requirements implemented
- [ ] Each operation followed "Add Operation" workflow
- [ ] Each operation's integration check passed
- [ ] Naming conventions consistent across all operations
- [ ] User scoping consistent across all operations
- [ ] TypeScript compiles with no errors
- [ ] All files follow project patterns

**Human Approval Required**: ✅ YES (Final)
- After ALL operations complete
- Present comprehensive integration report
- Show full service implementation
- Human can test complete service

**Example Execution Flow**:
```
Create Todo Service
├─ Service Requirements ✅ (Human Approved)
├─ Operation Requirements ✅ (Batch Human Approved)
│   ├─ createTodo
│   ├─ getTodoById
│   ├─ listTodos
│   ├─ updateTodo
│   └─ deleteTodo
├─ Base Schema Created ✅
└─ Operations Implementation:
    ├─ Operation 1: createTodo
    │   ├─ A2: Schema (no changes)
    │   ├─ A3: Models (CreateTodoRequest/Response)
    │   ├─ A4: Repository (createTodoForUser)
    │   ├─ A5: Service (createTodoForUser)
    │   ├─ A6: Routes (POST /todos)
    │   └─ A7: Integration ✅
    ├─ Operation 2: getTodoById
    │   ├─ A2: Schema (no changes)
    │   ├─ A3: Models (TodoResponse - reuse)
    │   ├─ A4: Repository (getTodoByIdForUser)
    │   ├─ A5: Service (getTodoByIdForUser)
    │   ├─ A6: Routes (GET /todos/{id})
    │   └─ A7: Integration ✅
    ├─ Operation 3: listTodos
    │   └─ ... (continues for all operations)
    ├─ Operation 4: updateTodo
    │   └─ ...
    └─ Operation 5: deleteTodo
        └─ ...

Final Integration Report ✅ (Human Approval)
```

---

## Why This Approach is Better

### DRY (Don't Repeat Yourself)
- ✅ Single "Add Operation" workflow used for ALL operations
- ✅ No duplicate step definitions
- ✅ Changes to operation workflow apply everywhere

### SRP (Single Responsibility Principle)
- ✅ "Create Service" workflow orchestrates
- ✅ "Add Operation" workflow implements
- ✅ Clear separation of concerns

### Benefits
1. **Consistency**: All operations follow exact same pattern
2. **Maintainability**: Update workflow once, affects all operations
3. **Flexibility**: Easy to add custom operations later
4. **Granularity**: Each operation documented individually
5. **Reusability**: Same workflow for new services and extensions
6. **Testability**: Each operation can be tested independently
7. **Rollback**: Can regenerate individual operations without rebuilding service

---

## 📋 Workflow: Add Operation to Existing Service (WITH MEMORY)

### Example: "Add shareTodo operation to Todo Service"

This workflow adds a single new operation to an existing service. It can be triggered:
- **Standalone**: User explicitly requests a new operation
- **Delegated**: Called by "Create Service" workflow for each operation

### Workflow Steps

```
WORKFLOW: Add shareTodo Operation
├─ STEP A0: Initialize/Resume Implementation Plan
├─ STEP A1: Create Operation Requirements (if standalone)
├─ STEP A2: Update Database Schema (if needed)
├─ STEP A3: Update API Models
├─ STEP A4: Update Repository
├─ STEP A5: Update Service
├─ STEP A6: Update Routes
└─ STEP A7: Integration Check
```

**Key Principle**: This workflow is reusable for both standalone additions and as a sub-workflow.

---

## STEP A0: Initialize/Resume Implementation Plan (Add Operation)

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
     **Status**: In Progress
     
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
   - Continue to STEP A1 (or A2 if A1 should be skipped)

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
- [ ] Starting point determined (A1 or later)
- [ ] User informed of plan ID (if standalone)

**Human Approval Required**: ❌ NO

---

## STEP A1: Create Operation Requirements Document

**Purpose**: Document the new operation's requirements

**Input Invariants**: REQUIRED
- ✅ Base service already exists (schema, repository, service, routes)
- ✅ Entity name is known (e.g., Todo)
- ✅ High-level description of operation (e.g., "Share a todo with another user")

**Pre-Execution Validation**:
```typescript
// Agent must verify base service exists:
1. requirements/{entity}-requirements.md exists
2. server/db-schema/schema.ts contains {entity}Table
3. server/repository/{Entity}Repository.ts exists
4. server/service/{Entity}Service.ts exists
5. At least one route file exists for the entity
```

**Execution**:
1. Verify base service exists (all files present)
2. Create `requirements/{entity}-{operation}-requirements.md`
3. Document:
   - **Operation Name**: (e.g., shareTodo)
   - **HTTP Method**: (GET, POST, PUT, DELETE, etc.)
   - **Endpoint**: (e.g., POST /todos/{id}/share)
   - **Description**: What the operation does
   - **New Fields Needed**: Any new database fields required
   - **Input Parameters**: URL params, query params, body fields
   - **Output**: Response structure
   - **User Scoping**: Is operation user-scoped?
   - **Authorization**: Who can perform this operation?
   - **Business Rules**: Validation and logic rules
   - **Side Effects**: What else happens (notifications, logs, etc.)?

**Output Artifacts**:
- `requirements/{entity}-{operation}-requirements.md`

**After Completion, Update Implementation Plan**:

**If STANDALONE**:
1. Mark subtasks complete in plan:
   ```markdown
   - [X] A1.1 Verify base service exists
     > Verified Todo service has schema, repository, service, and routes
   - [X] A1.2 Create requirements/{entity}-{operation}-requirements.md
     > Created todo-shareTodo-requirements.md with POST endpoint
   - [X] A1.3 Present to human for approval
     > Presented operation requirements
   ```

2. Add note to implementation notes file:
   ```markdown
   ## Task A1.3: Operation Requirements Presented
   
   **Timestamp**: {ISO datetime}
   **Status**: Awaiting Approval ⏸️
   
   Created shareTodo operation requirements for Todo service.
   ```

3. After human approval, mark final subtask complete:
   ```markdown
   - [X] A1.4 Human approval received ✅
     > Approved on {datetime}. Proceeding to schema update.
   ```

4. Mark high-level Task A1 complete:
   ```markdown
   - [X] A1. Create Operation Requirements
   ```

**If DELEGATED** (Skip A1):
- Mark subtask complete in parent plan:
  ```markdown
  - [X] 4.1.1 Skip A1 (requirements exist)
    > Requirements already created and approved in STEP 2
  ```

**Self-Confirmation Checklist**:
- [ ] Base service existence verified
- [ ] Operation name clearly defined
- [ ] HTTP method and endpoint specified
- [ ] All input parameters documented
- [ ] Output structure defined
- [ ] Authorization rules clear
- [ ] Business rules complete
- [ ] New database fields identified (if any)
- [ ] **Implementation plan updated with completion status**
- [ ] **Implementation notes updated (if standalone)**

**Human Approval Required**: ✅ YES (if standalone) | ⏭️ SKIP (if delegated, approval already received)
- Agent MUST present operation requirements to human (if standalone)
- Agent MUST wait for explicit approval (if standalone)
- If changes requested, update and re-confirm
- Agent MUST update plan after receiving approval
- If delegated, skip this step entirely (requirements approved in STEP 2)

---

## STEP A2: Update Database Schema (Conditional)

**Purpose**: Add new tables or fields required by the operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is human-approved
- ✅ Operation requirements specify new database fields/tables
- ✅ Base entity schema already exists

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. `requirements/{entity}-{operation}-requirements.md` exists
2. Section "New Fields Needed" is present and not empty
3. Base schema table `{entity}Table` exists in schema.ts
```

**Execution**:
1. Read operation requirements (New Fields Needed section)
2. Navigate to `/server/db-schema/schema.ts`
3. Follow instructions in `/server/db-schema/AGENTS.MD`
4. Determine if modifying existing table OR creating new table:
   - **Modify existing table**: Add new columns to `{entity}Table`
   - **Create new table**: Add new table definition (e.g., `todoSharesTable`)
5. Use proper Drizzle types and constraints
6. Export new types if new table created

**Output Artifacts**:
- Updated or new table definition in `schema.ts`
- New exported types (if new table)

**Self-Confirmation Checklist**:
- [ ] All fields from requirements added
- [ ] IDs are UUIDs (not serial)
- [ ] Foreign keys properly reference existing tables
- [ ] Constraints match requirements (unique, not null, etc.)
- [ ] Types exported correctly
- [ ] No compilation errors
- [ ] Existing schema not broken (other tables still compile)

**Human Approval Required**: ❌ NO (Deterministic from requirements)

**Skip Condition**: If operation requirements specify "No database changes needed", SKIP this step entirely.

---

## STEP A3: Update API Models

**Purpose**: Add request/response schemas for the new operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Base API models file exists (`/server/api-models/{entity}Models.ts`)
- ✅ Input/Output structures defined in requirements

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. `requirements/{entity}-{operation}-requirements.md` exists
2. Base models file `/server/api-models/{entity}Models.ts` exists
3. Operation requirements specify Input Parameters and Output sections
```

**Execution**:
1. Read operation requirements (Input Parameters, Output)
2. Open existing `/server/api-models/{entity}Models.ts`
3. Follow instructions in `/server/api-models/AGENTS.MD`
4. Add Zod schemas for the new operation:
   - Request schema: `{Operation}{Entity}RequestSchema`
   - Response schema: `{Operation}{Entity}ResponseSchema` (if not using existing)
5. Every field MUST have `.describe()` annotation
6. Apply validation rules from requirements
7. Export both schema and inferred type

**Output Artifacts**:
- Updated file: `/server/api-models/{entity}Models.ts` (new schemas added)

**Self-Confirmation Checklist**:
- [ ] New operation schemas added to existing file
- [ ] Every field has `.describe()` annotation
- [ ] Validation rules from requirements applied
- [ ] Naming follows convention: `{Operation}{Entity}RequestSchema`
- [ ] Both schema and type exported
- [ ] No compilation errors
- [ ] Existing schemas not modified/broken

**Human Approval Required**: ❌ NO (Deterministic from requirements)

---

## STEP A4: Update Repository

**Purpose**: Add repository method for the new operation's data access

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Base repository exists (`/server/repository/{Entity}Repository.ts`)
- ✅ Database schema updated (if needed)

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. `requirements/{entity}-{operation}-requirements.md` exists
2. Base repository `/server/repository/{Entity}Repository.ts` exists
3. Required types/tables exist in schema (new or existing)
4. BaseRepository has necessary methods
```

**Execution**:
1. Read operation requirements (business rules, data access needs)
2. Open existing `/server/repository/{Entity}Repository.ts`
3. Follow instructions in `/server/repository/AGENTS.MD`
4. Add new method(s) to repository class:
   - Use descriptive method name (e.g., `shareTodoWithUser`)
   - If user-scoped, name MUST include "ForUser"
   - Use appropriate `execute*ForUser` base methods
   - Return proper types
5. Update interface `I{Entity}Repository` with new method signature
6. Handle any special queries (joins, checks, etc.)

**Output Artifacts**:
- Updated file: `/server/repository/{Entity}Repository.ts`
- Updated interface with new method

**Self-Confirmation Checklist**:
- [ ] New method added to repository class
- [ ] Interface updated with new method signature
- [ ] User-scoped method uses `*ForUser` base methods
- [ ] Method name includes "ForUser" if user-scoped
- [ ] Proper TypeScript return types
- [ ] Business rules enforced at data layer (if applicable)
- [ ] No compilation errors
- [ ] Existing methods not modified/broken

**Human Approval Required**: ❌ NO (Deterministic from requirements + schema)

---

## STEP A5: Update Service

**Purpose**: Add service method implementing business logic for the new operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Base service exists (`/server/service/{Entity}Service.ts`)
- ✅ Repository method added
- ✅ API models added

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. `requirements/{entity}-{operation}-requirements.md` exists
2. Base service `/server/service/{Entity}Service.ts` exists
3. Repository interface has new method
4. Request/Response types exist in API models
```

**Execution**:
1. Read operation requirements (business rules, side effects)
2. Open existing `/server/service/{Entity}Service.ts`
3. Follow instructions in `/server/service/AGENTS.MD`
4. Add new method to service class:
   - Implement all business rules from requirements
   - Call repository method(s)
   - If user-scoped, name MUST include "ForUser"
   - Handle side effects (notifications, logging)
   - Use helpers for non-service logic
   - Map data types appropriately
5. Update interface `I{Entity}Service` with new method
6. Ensure proper error handling

**Output Artifacts**:
- Updated file: `/server/service/{Entity}Service.ts`
- Updated interface

**Self-Confirmation Checklist**:
- [ ] New method added to service class
- [ ] Interface updated with new method signature
- [ ] All business rules from requirements implemented
- [ ] User-scoped method name includes "ForUser"
- [ ] User-scoped method accepts `userId: string`
- [ ] Repository called correctly
- [ ] Side effects handled (if any)
- [ ] Helpers used for non-service logic
- [ ] Proper error handling
- [ ] No compilation errors
- [ ] Existing methods not modified/broken

**Human Approval Required**: ⚠️ CONDITIONAL
- If custom/complex business logic: ✅ YES
- If simple repository passthrough: ❌ NO

---

## STEP A6: Update Routes

**Purpose**: Add HTTP endpoint for the new operation

**Input Invariants**: REQUIRED
- ✅ Operation requirements document exists and is approved
- ✅ Service method exists
- ✅ API models (Zod schemas) exist
- ✅ Base routes exist for the entity

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. `requirements/{entity}-{operation}-requirements.md` exists
2. Service interface has new method
3. Request schema exists for validation
4. At least one existing route file for entity exists
5. HTTP method and endpoint specified in requirements
```

**Execution**:
1. Read operation requirements (HTTP method, endpoint, input/output)
2. Determine correct route file:
   - Collection operation (e.g., POST /todos): `/routes/{entities}/+server.ts`
   - Item operation (e.g., POST /todos/{id}/share): `/routes/{entities}/[id]/{subpath}/+server.ts`
3. Follow instructions in `/server/routes/AGENTS.MD`
4. Add new HTTP method handler:
   - Extract parameters (path, query, body)
   - Validate request with Zod schema
   - Extract userId from auth context
   - Call service method
   - Return appropriate status code and response
5. Handle errors appropriately

**Output Artifacts**:
- New or updated route file

**Self-Confirmation Checklist**:
- [ ] Correct route file location
- [ ] HTTP method matches requirements
- [ ] Request validated with Zod schema
- [ ] userId extracted from auth context
- [ ] Service method called correctly
- [ ] Response status code correct (201 for create, 200 for read, 204 for update/delete)
- [ ] Error handling present
- [ ] No compilation errors
- [ ] Existing routes not modified/broken

**Human Approval Required**: ❌ NO (Deterministic from service + requirements)

---

## STEP A7: Integration Check

**Purpose**: Verify the new operation is correctly integrated across all layers

**Input Invariants**: REQUIRED
- ✅ All previous steps (A1-A6) completed
- ✅ Operation requirements exist and approved
- ✅ All layers updated

**Pre-Execution Validation**:
```typescript
// Agent must verify:
1. Operation requirements file exists
2. If schema changes: new tables/fields exist in schema.ts
3. API models updated with new schemas
4. Repository has new method
5. Service has new method
6. Route handler exists
```

**Execution**:
1. Read operation requirements document
2. Trace the operation through all layers:
   - **Route** → **Service** → **Repository** → **Database**
3. Verify naming consistency across layers
4. Check user scoping consistency
5. Verify TypeScript compilation
6. Check that all business rules are implemented
7. Verify all side effects are handled
8. Create integration trace diagram

9. **Create Business Rules Verification Table**

   For each business rule in the operation requirements, verify it has corresponding code enforcement:

   **Template:**
   ```
   | Business Rule (from Requirements) | Code Location | Verified |
   |-----------------------------------|---------------|----------|
   | [Copy rule from requirements]     | [File:method] | ✅/❌    |
   ```

   **Process:**
   - a. Open operation requirements document
   - b. Copy each rule from "Business Rules" section
   - c. Search codebase for enforcement (Models/Service/Repository)
   - d. Mark ✅ if enforced, ❌ if missing
   - e. **If any ❌ exists**: Implement the missing rule before proceeding

   **Common locations for rules:**
   - **Validation rules** (format, length, required) → API Models (Zod schemas)
   - **Authorization rules** (who can access/modify) → Repository (database queries) or Service (logic checks)
   - **Business logic** (status transitions, calculations) → Service layer
   - **Data constraints** (uniqueness, references) → Database schema or Repository
   - **Side effects** (notifications, logging) → Service layer

   **Example:**
   ```
   | Business Rule | Code Location | Verified |
   |---------------|---------------|----------|
   | title max 200 chars | taskModels.ts:65 | ✅ |
   | Manager can only assign to direct reports | TaskRepository.assignTaskToUser:435 | ✅ |
   | userId must exist in users table | TaskRepository.assignTaskToUser:429 | ✅ |
   ```

**Output Artifacts**:
- Integration report (operation trace through all layers)
- Business Rules Verification Table

**After Completion, Update Implementation Plan**:

**If STANDALONE**:
1. Mark all integration check subtasks complete:
   ```markdown
   - [X] A7.1 Trace operation through all layers
     > Verified flow: Route → Service → Repository → Database
   - [X] A7.2 Verify naming consistency
     > All methods follow {operation}{Entity}ForUser pattern
   - [X] A7.3 Create Business Rules Verification Table
     > All 5 business rules have code enforcement
   - [X] A7.4 Present integration report
     > Presented complete report to human
   ```

2. Add note to implementation notes:
   ```markdown
   ## Task A7.4: Integration Check Complete
   
   **Timestamp**: {ISO datetime}
   **Status**: Awaiting Approval ⏸️
   
   Operation shareTodo fully integrated. All layers traced. Business rules verified.
   ```

3. After human approval, mark final subtask and workflow complete:
   ```markdown
   - [X] A7.5 Human approval received ✅
     > Approved on {datetime}. Operation deployment ready.
   - [X] A7. Integration Check
   ```

4. Update plan status:
   ```markdown
   **Status**: Completed
   **Progress**: 100%
   ```

**If DELEGATED**:
1. Mark operation complete in parent plan:
   ```markdown
   - [X] 4.1.7 Integration check (A7)
     > createTodo operation fully integrated and verified
   - [X] 4.1 Operation: createTodo
   ```

2. Add note to parent implementation notes:
   ```markdown
   ## Task 4.1.7: Integration Check for createTodo
   
   **Timestamp**: {ISO datetime}
   **Status**: Completed ✅
   
   createTodo operation complete. All layers integrated, business rules verified. Continuing to next operation.
   ```

**Self-Confirmation Checklist**:
- [ ] Operation requirements exist and approved
- [ ] Database changes applied (if needed)
- [ ] API models added
- [ ] Repository method exists and accessible via interface
- [ ] Service method exists and accessible via interface
- [ ] Route handler exists at correct endpoint
- [ ] Naming conventions consistent
- [ ] User scoping consistent across layers
- [ ] TypeScript compiles with no errors
- [ ] **Business Rules Verification Table created**
- [ ] **All business rules have code enforcement (no ❌ in table)**
- [ ] All invariants satisfied
- [ ] **Implementation plan updated with completion status**
- [ ] **Implementation notes updated**

**Human Approval Required**: ✅ YES (if standalone) | ❌ NO (if delegated, continue to next operation)
- Present integration report
- Show operation trace
- Show Business Rules Verification Table
- Confirm implementation is complete
- Human can test or request changes (if standalone)
- If delegated, no approval needed, just mark complete and continue

---

## 🔐 Invariant Validation Rules

### Before Each Step Execution

Agent MUST:
1. **Check file existence** for all required invariant files
2. **Parse and validate** invariant file contents
3. **Verify human approval** if required by previous step
4. **HALT execution** if any invariant is not satisfied
5. **Report missing invariants** to human with clear guidance

### Self-Confirmation Protocol

After each step, agent MUST:
1. **Execute all checklist items** from self-confirmation checklist
2. **Verify outputs** match expected artifacts
3. **Test compilation** (TypeScript must compile)
4. **Document any deviations** from plan
5. **Request human review** if self-confirmation fails

---

## 📊 Token Efficiency Guidelines

1. **Requirements document**: Read once, cache for workflow
2. **Schema reading**: Only read table definitions, not entire file
3. **Incremental context**: Each step only needs immediate dependencies
4. **Reuse patterns**: Template-driven generation for repetitive code
5. **Targeted validation**: Validate only changed/new code, not entire codebase

---

## 🎯 Workflow Comparison

| Aspect | Create Service Workflow | Add Operation Workflow |
|--------|------------------------|------------------------|
| **Trigger** | "Create a Todo Service" | "Add shareTodo operation" |
| **Scope** | Full service (orchestration) | Single operation (implementation) |
| **Steps** | 4 orchestration steps | 7 implementation steps (A1-A7) |
| **Step 1** | Service requirements | Operation requirements |
| **Step 2** | Decompose to operations | Update schema (conditional) |
| **Step 3** | Create base schema | Update API models |
| **Step 4** | **Delegate to Add Operation** | Update repository |
| **Step 5** | N/A | Update service |
| **Step 6** | N/A | Update routes |
| **Step 7** | N/A | Integration check |
| **Relationship** | **Orchestrates** Add Operation | **Implements** each operation |
| **Reusability** | Calls Add Operation N times | Called by Create Service |
| **Prerequisites** | None (starting fresh) | Base schema must exist |
| **Output** | Complete service (all operations) | Single working operation |
| **Duration** | Longer (N operations) | Shorter (1 operation) |
| **DRY** | ✅ Reuses Add Operation | ✅ Single implementation |
| **SRP** | ✅ Orchestration only | ✅ Implementation only |

---

## 📐 General Pattern: Implementation Plan Updates

**EVERY STEP must follow this pattern**:

### Before Step Execution
1. Load implementation plan
2. Check if step is already complete (has [X])
3. If complete: Skip to next step
4. If incomplete: Mark as in progress [⏳]
5. Add/expand detailed subtasks if not already present

### During Step Execution
1. As each subtask completes, mark [X] with 1-3 sentence summary
2. Add entries to implementation notes file
3. If human interaction required, mark as awaiting [⏸️]

### After Step Completion
1. Mark all subtasks as [X]
2. Mark high-level task as [X]
3. Update progress percentage in plan summary
4. Write completion note to notes file
5. Save both plan and notes files

### On Failure
1. Mark task as failed [!]
2. Add detailed error to notes file
3. Halt workflow
4. Report to human with plan ID for resume

---

## 🎓 Agent Execution Instructions

### For "Create {Entity} Service":

This is now an **orchestration workflow** that delegates to "Add Operation" workflow:

**STEP 0**: Initialize or resume implementation plan
   - Generate plan ID or load existing
   - Create/verify plan files
   - Identify starting point
   - Report plan ID to user: "📋 Plan ID: {timestamp}"

1. **STEP 1**: Create service requirements document
   - Update plan with detailed subtasks
   - Execute step
   - Update plan after each subtask
   - Wait for human approval ✅
   - Mark complete in plan
   
2. **STEP 2**: Decompose into operation requirements
   - Create one requirements document per operation
   - Present ALL operation requirements for batch approval ✅
   - Wait for human approval
   
3. **STEP 3**: Create base service structure
   - Create database schema from service requirements
   - No human approval needed (deterministic)
   
4. **STEP 4**: Iterate through operations
   - For EACH operation in the Operations List:
     - Read operation requirements (`requirements/{entity}-{operation}-requirements.md`)
     - **DELEGATE to "Add Operation" workflow**:
       - Skip A1 (requirements already exist and approved)
       - Execute A2-A7 (schema, models, repository, service, routes, integration)
     - Mark operation complete
   - After ALL operations:
     - Present final integration report ✅
     - Wait for human approval

**Key Points**:
- ✅ Reuses "Add Operation" workflow for each operation
- ✅ No duplicate code or logic
- ✅ Each operation follows identical pattern
- ✅ Easy to add more operations later

### For "Add {operation} to {Entity} Service":

This is the **implementation workflow** (can be used standalone OR called by "Create Service"):

**STEP A0**: Initialize or resume implementation plan
   - Determine context (standalone vs. delegated)
   - **If standalone**: Generate plan ID or load existing, report to user: "📋 Plan ID: {timestamp}"
   - **If delegated**: Inherit parent plan ID, expand operation task section
   - Identify starting point (A1 or A2)

1. **Pre-check**: Verify base service exists
   - Schema, types must be present
   - If standalone: HALT if service doesn't exist
   - If called by Create Service: proceed (base schema created in STEP 3)

2. **STEP A1**: Create operation requirements (if standalone)
   - **If delegated**: **SKIP** (already done in STEP 2), mark 4.x.1 complete
   - **If standalone**: Create requirements, update plan, wait for approval ✅, mark A1 complete

3. **STEP A2**: Update database schema (conditional)
   - Update plan: Mark task in progress
   - Skip if no changes needed, mark as skipped
   - Add fields/tables only if required by operation
   - Update plan: Mark task complete with summary

4. **STEP A3-A6**: Implement operation
   - **For each step**: Update plan before, mark in progress, execute, mark complete
   - A3: Update API models
   - A4: Update repository (add method)
   - A5: Update service (add method)
   - A6: Update routes (add endpoint)
   - Validate invariants before each step
   - Run self-confirmation after each step

5. **STEP A7**: Integration check
   - Trace operation through all layers
   - Verify naming consistency
   - **Create Business Rules Verification Table**
   - Ensure all business rules have code enforcement (no ❌ in table)
   - Present integration report
   - If standalone: wait for human approval ✅
   - If called by Create Service: mark complete and continue

**Key Points**:
- ✅ Works both standalone and as sub-workflow
- ✅ Skips A1 when called by Create Service
- ✅ Provides granular integration check per operation
- ✅ Can be re-run for individual operations

### Execution Flow Diagram (With Memory)

```
"Create Todo Service"
│
├─ STEP 0: Initialize Plan
│   ├─ Generate Plan ID: 20251101-143022
│   ├─ Create implementation-plans/20251101-143022-implementation-plan.md
│   ├─ Create implementation-plans/20251101-143022-implementation-notes.md
│   └─ Report: "📋 Plan ID: 20251101-143022"
│
├─ STEP 1: Service Requirements ✅
│   ├─ Update plan: Mark Task 1 in progress [⏳]
│   ├─ Execute: Create requirements document
│   ├─ Update plan: Mark Task 1.1, 1.2, 1.3 complete [X]
│   ├─ Human Approval ✅
│   └─ Update plan: Mark Task 1.4, Task 1 complete [X]
│
├─ STEP 2: Operation Requirements ✅
│   ├─ Update plan: Mark Task 2 in progress [⏳]
│   ├─ Execute: Create all operation requirements
│   ├─ Update plan: Mark Task 2.1-2.5 complete [X]
│   ├─ Batch Human Approval ✅
│   └─ Update plan: Mark Task 2.6, 2.7, Task 2 complete [X]
│
├─ STEP 3: Base Schema Created ✅
│   ├─ Update plan: Mark Task 3 in progress [⏳]
│   ├─ Execute: Create todosTable
│   └─ Update plan: Mark Task 3.1-3.3, Task 3 complete [X]
│
└─ STEP 4: Iterate Operations
    │
    ├─ createTodo → DELEGATE
    │   ├─ Update plan: Mark Task 4.1 in progress [⏳]
    │   ├─ Execute: A2-A7 (Skip A1)
    │   ├─ Update plan: Mark Task 4.1.1-4.1.5 complete [X]
    │   └─ Update plan: Mark Task 4.1 complete [X]
    │
    ├─ getTodoById → DELEGATE
    │   └─ (Same pattern, update plan throughout)
    │
    ├─ ... (continues for all operations)
    │
    └─ Final Integration Report ✅
        ├─ Update plan: Mark Task 5 in progress [⏳]
        ├─ Human Approval ✅
        ├─ Update plan: Mark Task 5 complete [X]
        └─ Update plan: Status = "Completed"

Plan Summary Updated:
- Total Tasks: 47
- Completed: 47
- Progress: 100%
```

### Resumption Example

**Scenario**: Workflow interrupted at Task 4.3 (listTodos operation)

```
USER: "Resume workflow 20251101-143022"

AGENT:
1. Load implementation-plans/20251101-143022-implementation-plan.md
2. Parse task statuses:
   - Task 1: [X] Complete
   - Task 2: [X] Complete
   - Task 3: [X] Complete
   - Task 4.1: [X] Complete (createTodo)
   - Task 4.2: [X] Complete (getTodoById)
   - Task 4.3: [ ] Incomplete (listTodos) ← RESUME HERE
   - Task 4.4: [ ] Incomplete (updateTodo)
   - Task 4.5: [ ] Incomplete (deleteTodo)

3. Report: "📋 Resuming from Task 4.3: Implement listTodos operation"

4. Continue workflow:
   ├─ listTodos → DELEGATE → Add Operation Workflow
   │   └─ Execute A2-A7, update plan
   ├─ updateTodo → DELEGATE
   │   └─ Execute A2-A7, update plan
   └─ deleteTodo → DELEGATE
       └─ Execute A2-A7, update plan

5. Complete workflow normally
```

**Never skip steps. Never proceed without invariants satisfied. Always validate before executing. Always update implementation plan.**
