# Router-Based Task Management System

## Quick Overview

This system uses a **router-based architecture** to intelligently handle all development tasks. Instead of manually selecting workflows, the router automatically detects what you want to do, validates it makes sense, shows you a breakdown, and then hands off to the right specialist.

---

## How It Works

```
Your Request → ROUTER → Task Analysis → Your Confirmation → Specialized Handler → Done ✅
```

### Step 1: You Make a Request
Examples:
- "Create a Todo Service"
- "Add shareTodo operation to Todo Service"  
- "Refactor TodoService to extract validation logic"

### Step 2: Router Analyzes
The router:
- 🔍 Detects what type of task you want (CREATE_SERVICE, ADD_OPERATION, REFACTOR, etc.)
- ✅ Validates it's logically coherent (not mixing unrelated concerns)
- 📋 Builds a dependency graph (what needs to happen and in what order)
- 📊 Estimates effort (number of tasks, time)

### Step 3: Router Shows Breakdown
```markdown
📋 TASK ANALYSIS

Task Type: CREATE_SERVICE
Entity: Todo
Coherence: ✅ PASS

Breakdown:
1. Service requirements → Human approval
2. Operation requirements → Batch approval  
3. Base schema creation
4. Implement 5 operations
5. Final integration → Human approval

Estimated: 52 tasks, 15-25 minutes

🙋 Reply "confirmed" to proceed
```

### Step 4: You Confirm
- Say "**confirmed**" to proceed
- Say "**change: {what to change}**" to modify
- Say "**reject**" to cancel

### Step 5: Specialized Handler Executes
Router hands off to the right handler:
- `CREATE_SERVICE.MD` for service creation
- `ADD_OPERATION.MD` for adding operations
- `REFACTOR.MD` for refactoring

The handler follows detailed instructions and keeps you updated.

---

## What Makes This Smart?

### 1. Coherence Validation

The router prevents you from mixing unrelated tasks:

**✅ Coherent (Allowed)**:
```
"Create Todo Service with createTodo and updateTodo"
→ One service, related operations

"Add shareTodo and archiveTodo to Todo Service"  
→ Same entity, same layer

"Refactor TodoService to extract validation"
→ Single component, clear scope
```

**❌ Incoherent (Rejected)**:
```
"Add deleteTodo and implement observability"
→ Feature + Infrastructure (different layers)

"Create Todo Service and User Service"
→ Two separate services (should be separate requests)

"Refactor TodoService and add authentication"
→ Maintenance + New Feature (different concerns)
```

**Why?** Keeping tasks coherent ensures:
- Clear scope boundaries
- Single responsibility per session
- Easier to resume if interrupted
- Better audit trail

### 2. Dependency Graph

The router maps out exactly what needs to happen:

```markdown
1. CREATE_SERVICE: TodoService [root]
   └─ Must complete first
   
   1.1. ADD_OPERATION: createTodo
        └─ Depends on: root (needs base schema)
   
   1.2. ADD_OPERATION: updateTodo
        └─ Depends on: root

Execution Order:
- Sequential: 1 (root)
- Parallel: 1.1, 1.2 (after root completes)
```

This means:
- You know what's happening when
- Parallel work is identified (future optimization)
- Dependencies are explicit
- Resume points are clear

### 3. Progressive Disclosure

You see the full plan **before** any work starts:
- No surprises
- No scope creep
- You approve the plan, not individual steps
- Clear expectations

---

## Supported Task Types

### CREATE_SERVICE
**What**: Create a complete API service from scratch

**Example**: "Create a Todo Service"

**What happens**:
1. Creates service requirements (you approve)
2. Creates operation requirements for all CRUD operations (you approve)
3. Creates database schema
4. Implements all operations (models, repository, service, routes)
5. Integration check (you approve)

**Output**: Complete working service with all layers

**Handler**: `task-types/CREATE_SERVICE.MD`

---

### ADD_OPERATION
**What**: Add one or more operations to existing service

**Example**: "Add shareTodo operation to Todo Service"

**What happens**:
1. Creates operation requirements (you approve)
2. Updates database schema (if needed)
3. Updates API models (Zod schemas)
4. Updates repository (data access)
5. Updates service (business logic)
6. Updates routes (HTTP endpoints)
7. Integration check (you approve)

**Output**: New operation(s) added across all layers

**Handler**: `task-types/ADD_OPERATION.MD`

---

### REFACTOR
**What**: Improve code structure without changing functionality

**Example**: "Refactor TodoService to extract validation logic"

**What happens**:
1. Analyzes current implementation
2. Designs refactored structure (you approve)
3. Creates/verifies tests
4. Applies refactoring
5. Verifies tests still pass
6. Updates documentation
7. Integration check (you approve)

**Output**: Improved code with same behavior

**Handler**: `task-types/REFACTOR.MD`

**Refactor types**:
- Extract logic to helpers
- Rename components
- Reorganize files
- Optimize performance
- Simplify complexity
- Remove duplication (DRY)

---

## Example Sessions

### Example 1: Create Service

```
YOU: Create a Todo Service

ROUTER:
📋 TASK ANALYSIS
Task Type: CREATE_SERVICE
Entity: Todo
Coherence: ✅ PASS

Breakdown:
- Service requirements → You approve
- 5 operation requirements → You approve batch
- Base schema
- Implement 5 operations
- Final integration → You approve

Estimated: 52 tasks, 15-25 minutes

Reply "confirmed" to proceed

YOU: confirmed

ROUTER: ✅ Handing off to CREATE_SERVICE handler...

CREATE_SERVICE HANDLER:
📋 Plan ID: 20251102-140000
✅ STEP 0: Plan initialized
🔄 STEP 1: Creating service requirements...
[Shows requirements document]
🙋 Please review and reply "approved"

YOU: approved

CREATE_SERVICE HANDLER:
✅ STEP 1: Complete
🔄 STEP 2: Creating operation requirements...
[Shows all 5 operation requirements]
🙋 Please review and reply "approved"

YOU: approved

CREATE_SERVICE HANDLER:
✅ STEP 2: Complete
✅ STEP 3: Base schema created
🔄 STEP 4: Implementing operations...
  ✅ createTodo complete
  ✅ getTodoById complete
  ✅ listTodos complete
  ✅ updateTodo complete
  ✅ deleteTodo complete
✅ STEP 4: All operations complete

📊 FINAL INTEGRATION REPORT
[Shows complete service structure]
🙋 Please review and reply "approved"

YOU: approved

✅ Todo Service complete!
📋 Plan ID: 20251102-140000
📊 52/52 tasks complete (100%)
```

---

### Example 2: Add Operation

```
YOU: Add shareTodo operation to Todo Service

ROUTER:
📋 TASK ANALYSIS
Task Type: ADD_OPERATION
Entity: Todo
Operation: shareTodo
Coherence: ✅ PASS

Breakdown:
- Operation requirements → You approve
- Update schema (new todo_shares table)
- Update models, repository, service, routes
- Integration check → You approve

Estimated: 7 tasks, 5-10 minutes

Reply "confirmed" to proceed

YOU: confirmed

ADD_OPERATION HANDLER:
📋 Plan ID: 20251102-141500
✅ STEP A0: Plan initialized
🔄 STEP A1: Creating operation requirements...
[Shows shareTodo requirements]
🙋 Please review and reply "approved"

YOU: approved

ADD_OPERATION HANDLER:
✅ STEP A1: Complete
✅ STEP A2: Schema updated (todo_shares table added)
✅ STEP A3: Models updated
✅ STEP A4: Repository updated
✅ STEP A5: Service updated
✅ STEP A6: Routes updated
✅ STEP A7: Integration check complete

📊 OPERATION TRACE
POST /todos/{id}/share
→ TodoService.shareTodoForUser()
→ TodoRepository.shareTodoWithUserForUser()
→ DB (todos, todo_shares)

✅ Business Rules Verified (5/5)

🙋 Please review and reply "approved"

YOU: approved

✅ shareTodo operation complete!
```

---

### Example 3: Incoherent Request

```
YOU: Add deleteTodo and implement observability

ROUTER:
❌ TASK INCOHERENT

Your request contains multiple independent tasks:

1. ADD_OPERATION: deleteTodo (Feature layer)
2. IMPLEMENT_OBSERVABILITY: logging/metrics (Infrastructure layer)

Why rejected: Different architectural layers, should be separate sessions

Recommendation:
Submit as separate requests:
1. "Add deleteTodo operation to Todo Service"
2. "Implement observability for the system"

Override: Reply "override: {explanation}" if you want to proceed anyway

YOU: No, that makes sense. Let me do them separately.

YOU: Add deleteTodo operation to Todo Service

ROUTER:
📋 TASK ANALYSIS
Task Type: ADD_OPERATION
...
```

---

## Key Features

### ✅ Intelligent Detection
Router automatically figures out what you want to do

### ✅ Validation Before Execution  
Catches problematic requests before any work starts

### ✅ Clear Communication
Shows you exactly what will happen before starting

### ✅ Memory & Restartability
All work tracked, can resume from interruptions

### ✅ Extensible
Easy to add new task types without changing router

### ✅ Context-Aware
Handlers know if standalone or delegated

### ✅ Audit Trail
Router analysis stored permanently

---

## When Router Helps Most

### Prevents:
- ❌ Mixing unrelated tasks in one session
- ❌ Unclear scope boundaries
- ❌ Unexpected work
- ❌ Scope creep
- ❌ Incoherent requests

### Enables:
- ✅ Clear task boundaries
- ✅ Explicit dependencies
- ✅ User understanding before commitment
- ✅ Proper task organization
- ✅ Better resumability

---

## Files Created by Router

### Router Analysis File
**Location**: `implementation-plans/ROUTER-{timestamp}-analysis.md`

**Contents**:
- Your original request
- Detected task type
- Coherence validation result
- Task breakdown
- Dependency graph
- Execution order
- Your confirmation
- Handler assignment

**Purpose**: Permanent record of router's understanding

### Implementation Plan
**Location**: `implementation-plans/{timestamp}-implementation-plan.md`

**Contents**: (Created by handler after router handoff)
- Task checklist
- Progress tracking
- Completion status

**Purpose**: Track execution progress

---

## Advanced: Direct Handler Invocation

You can bypass the router if you want:

```
YOU: Run CREATE_SERVICE for Todo

HANDLER: 
📋 Direct invocation detected (no router analysis)
📋 Plan ID: 20251102-142000
Proceeding with CREATE_SERVICE workflow...
```

**When to use**: 
- You're very familiar with the system
- Want to skip router validation
- Debugging a specific handler

**Normal flow (through router) is recommended for most users**

---

## Future Enhancements

### Planned Task Types
- `IMPLEMENT_AUTHENTICATION` - Add auth layer
- `ADD_OBSERVABILITY` - Add logging/metrics/tracing
- `OPTIMIZE_QUERY` - Improve query performance  
- `ADD_PAGINATION` - Add pagination to operations
- `MIGRATE_SCHEMA` - Database migrations
- `ADD_TESTS` - Add test coverage
- `GENERATE_DOCS` - Generate API docs

### Planned Features
- **Parallel execution**: Run independent operations concurrently
- **Dependency visualization**: Graph view of task dependencies
- **Time estimates**: More accurate duration predictions
- **Conflict detection**: Warn about overlapping work
- **Smart suggestions**: "You might also want to..."

---

## Related Documentation

- **Router Entry Point**: `/ROUTER.MD` - Full router instructions
- **Task Handlers**: `/task-types/` - Specialized handler instructions
- **Design Pattern**: `/design-pattern-v1.md` - Architecture principles
- **Full Workflows**: `/server/AGENTS.MD` - Complete workflow details
- **Memory System**: `/MEMORY-RESTARTABILITY-GUIDE.md` - Implementation plans
- **Quick Start**: `/WORKFLOW-GUIDE.md` - User-facing guide

---

## Questions?

**Q: What if router misunderstands my request?**  
A: The router shows you its understanding before starting. If it's wrong, say "change: {correction}" and it will re-analyze.

**Q: Can I override coherence validation?**  
A: Yes, reply "confirmed - override" with an explanation. Use sparingly.

**Q: What if I want to add a new task type?**  
A: Create `task-types/{NEW_TYPE}.MD` and update `ROUTER.MD`. See `/task-types/README.md` for details.

**Q: Does router work with existing workflows?**  
A: Yes! Existing workflows in `/server/AGENTS.MD` are now wrapped by task handlers. Everything is backward compatible.

**Q: Can I use both router and direct invocation?**  
A: Yes! Router is recommended for clarity, but you can directly invoke handlers if preferred.

---

**End of Guide**

