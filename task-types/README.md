# Task Type Handlers

This directory contains specialized task type handlers that are invoked by the router (`ROUTER.MD`).

## Purpose

Each task type has its own markdown instruction file that defines:
- **Prerequisites**: What must be validated before execution
- **Workflow steps**: Detailed execution instructions
- **Context modes**: How to behave in different invocation scenarios
- **Integration points**: How to work with other handlers

## Architecture

```
User Request
     ↓
ROUTER.MD (analyzes, validates, routes)
     ↓
task-types/{TASK_TYPE}.MD (executes workflow)
     ↓
Implementation Complete
```

## Available Task Types

| Task Type | Allow Batch | Purpose |
|-----------|-------------|---------|
| `CREATE_SERVICE` | ❌ NO | Create complete API service from scratch |
| `ADD_OPERATION` | ✅ YES | Add operations to existing service |
| `REFACTOR` | ❌ NO | Improve code structure without changing functionality |
| `UNDETECTABLE` | ❌ NO | Handle requests with unclear intent |

---

### CREATE_SERVICE.MD
**Purpose**: Create a complete API service from scratch

**Allow Batch**: ❌ NO (each service must be created separately)

**When to use**:
- Building new REST API resource
- Need full CRUD operations
- Starting with zero existing code for this entity

**Example requests**:
- "Create a Todo Service"
- "Create a Project Service with basic operations"

**Output**:
- Requirements documents
- Database schema
- API models (Zod schemas)
- Repository with data access methods
- Service with business logic
- HTTP routes

---

### ADD_OPERATION.MD
**Purpose**: Add one or more operations to existing service

**Allow Batch**: ✅ YES (multiple operations to same entity can be batched)

**When to use**:
- Service already exists
- Need to add new endpoint/operation
- Extending functionality

**Example requests**:
- "Add shareTodo operation to Todo Service"
- "Add archiveTodo and unarchiveTodo to Todo Service" (batch)

**Context modes**:
- **Standalone**: Full workflow with approvals
- **Delegated**: Called by CREATE_SERVICE, skips requirements step

**Output**:
- Operation requirements (if standalone)
- Updated schema (if needed)
- Updated API models
- Updated repository
- Updated service
- New or updated routes

---

### REFACTOR.MD
**Purpose**: Improve code structure without changing functionality

**Allow Batch**: ❌ NO (each refactor must be separate)

**When to use**:
- Need to improve code quality
- Reduce duplication
- Simplify complex logic
- Optimize performance
- Reorganize files

**Example requests**:
- "Refactor TodoService to extract validation logic"
- "Rename TodoService to TaskService across codebase"
- "Optimize the listTodos query"

**Refactor types**:
- `EXTRACT_LOGIC` - Extract code to helpers
- `RENAME` - Rename components consistently
- `RESTRUCTURE` - Reorganize files
- `OPTIMIZE` - Improve performance
- `SIMPLIFY` - Reduce complexity
- `DRY` - Remove duplication

**Output**:
- Analysis document
- Design document (with approval)
- Test baseline
- Refactored code
- Updated tests
- Updated documentation
- Integration report

---

### UNDETECTABLE.MD
**Purpose**: Handle requests where intent cannot be determined from known patterns

**Allow Batch**: ❌ NO (generic handling, cannot be batched)

**Invariants**: `UNDETECTABLE.invariant.md` - Minimal requirements (not empty, understandable, shows intent)

**When to use**:
- Router cannot match request to known patterns
- User request is ambiguous or exploratory
- Novel task that doesn't fit existing types

**How it works**:
1. **Iterative Clarification**: Ask questions to understand intent
2. **Break Down Task**: Create actionable steps with user
3. **Map to Known Types**: Try to map to existing handlers if possible
4. **Execute or Hand Off**: Either delegate to known handler or execute custom workflow

**Example requests that trigger UNDETECTABLE**:
- "I need to add some functionality" (vague)
- "Make the system better" (unclear)
- "Implement that feature we discussed" (ambiguous reference)

**Invariants Philosophy**:
- **Low bar by design**: Accepts vague requests (that's the point!)
- Checks: Not empty, understandable language, implies goal, correctly classified, interactive session
- Real validation happens through clarification conversation in handler

**Output**:
- Clarification Q&A
- Task breakdown (confirmed by user)
- Either hands off to known handler OR custom execution following confirmed steps

**Note**: This is a fallback handler that will be improved over time as patterns are discovered.

---

## Handler Structure

Each handler follows this structure:

### 1. Purpose
Clear statement of what this handler does

### 2. Prerequisites (Validated by Router)
What the router has already validated before handing off

### 3. Execution Flow
How to load router context and initialize

### 4. Context Modes
Different behaviors based on invocation:
- **Standalone**: Direct user request through router
- **Delegated**: Called by another handler as subtask
- **Direct**: Router bypassed (treat as standalone)

### 5. Workflow Steps
Detailed step-by-step instructions:
- STEP 0: Initialize plan
- STEP 1-N: Execute workflow
- Each step includes:
  - Purpose
  - Input invariants
  - Execution instructions
  - Output artifacts
  - Self-confirmation checklist
  - Human approval requirement

### 6. Integration Points
How this handler works with:
- Router analysis
- Other handlers (delegation)
- Implementation plans
- Existing workflows

### 7. Key Principles
Core principles specific to this task type

### 8. References
Links to related documentation

---

## Adding New Task Types

To add a new task type handler:

1. **Create handler file**: `task-types/{NEW_TYPE}.MD`
   
2. **Define structure**:
   ```markdown
   # Task Handler: {NEW_TYPE}
   
   ## Purpose
   {What this handler does}
   
   ## Prerequisites (Validated by Router)
   - ✅ {Prerequisite 1}
   - ✅ {Prerequisite 2}
   
   ## Execution Flow
   {How to initialize and load context}
   
   ## Context Modes
   {Standalone, Delegated, Direct}
   
   ## Workflow Steps
   
   ### STEP X0: Initialize Plan
   {Standard initialization}
   
   ### STEP X1: {First Action}
   {Detailed instructions}
   
   ...more steps...
   
   ## Key Principles
   {Handler-specific principles}
   
   ## References
   {Links to related docs}
   ```

3. **Update ROUTER.MD**:
   - Add to supported types table
   - Add classification heuristic
   - Add coherence rules (if needed)

4. **Update this README**:
   - Add to "Available Task Types" section
   - Document when to use it
   - Provide example requests
   - Describe output

5. **Test with sample requests**:
   - Verify router detects task type
   - Verify coherence validation works
   - Verify handler executes correctly

---

## Handler Best Practices

### 1. Clear Prerequisites
Always state what must be validated before execution begins.

### 2. Context Awareness
Support multiple invocation modes (standalone, delegated, direct).

### 3. Idempotency
Steps should be safe to re-run if needed.

### 4. Restartability
Use implementation plans to track progress and enable resumption.

### 5. Self-Confirmation
Each step includes checklist to verify own work.

### 6. Strategic Approvals
Only require human approval at critical decision points.

### 7. Clear Output
Always document what artifacts are produced.

### 8. Integration
Clearly document how to work with other handlers.

---

## Example Flow

### User Request: "Create a Todo Service"

```
1. ROUTER.MD receives request
   ├─ Analyzes: Task type = CREATE_SERVICE
   ├─ Validates: Coherence = PASS
   ├─ Builds: Dependency graph
   ├─ Presents: Breakdown to user
   ├─ Gets: User confirmation
   ├─ Stores: Router analysis
   └─ Hands off to: task-types/CREATE_SERVICE.MD

2. CREATE_SERVICE.MD receives handoff
   ├─ Loads: Router analysis
   ├─ Initializes: Implementation plan
   ├─ Executes: STEP 1 (Service requirements)
   ├─ Gets: Human approval
   ├─ Executes: STEP 2 (Operation requirements)
   ├─ Gets: Batch approval
   ├─ Executes: STEP 3 (Base schema)
   └─ Executes: STEP 4 (Operations)
       ├─ Delegates to: task-types/ADD_OPERATION.MD
       │   └─ Context: DELEGATED (skips requirements)
       ├─ For each operation:
       │   └─ ADD_OPERATION completes A2-A7
       └─ Final integration report
   
3. Workflow complete ✅
```

---

## Related Documentation

- **Entry Point**: `/ROUTER.MD` - Request analysis and routing
- **Full Workflows**: `/server/AGENTS.MD` - Complete workflow details
- **Design Pattern**: `/design-pattern-v1.md` - Architecture principles
- **Memory System**: `/MEMORY-RESTARTABILITY-GUIDE.md` - Implementation plans
- **Quick Reference**: `/WORKFLOW-GUIDE.md` - User-facing guide

---

## Future Enhancements

Potential task types to add (specify Allow Batch when implementing):

| Task Type | Allow Batch | Purpose |
|-----------|-------------|---------|
| `IMPLEMENT_AUTHENTICATION` | ❌ NO | Add authentication layer |
| `ADD_OBSERVABILITY` | ❌ NO | Add logging, metrics, tracing |
| `OPTIMIZE_QUERY` | ✅ YES? | Improve database query performance (possibly batchable) |
| `ADD_VALIDATION` | ❌ NO | Add input validation layer |
| `IMPLEMENT_CACHING` | ❌ NO | Add caching layer |
| `ADD_PAGINATION` | ✅ YES? | Add pagination to operations (possibly batchable) |
| `MIGRATE_SCHEMA` | ❌ NO | Database migration workflow |
| `ADD_TESTS` | ✅ YES? | Add test coverage (possibly batchable) |
| `GENERATE_DOCS` | ❌ NO | Generate API documentation |

**Note**: Allow Batch determination depends on whether multiple instances of the task type can logically be batched with same entity/scope.

Each new handler follows the same structure and integrates with the router.

---

**End of README**

