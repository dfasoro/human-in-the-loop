# Novel Workflow Design - Core Principles

## Architecture Pattern: Invariant-Driven Multi-Step Execution

### 1. **Input Invariants System**
- Each workflow step declares **required preconditions** (files, approvals, artifacts)
- Execution **halts** if invariants unsatisfied
- Creates deterministic, verifiable progress
- Enables **idempotent steps** (can re-run safely)

### 2. **Persistent Implementation Plans**
- Every workflow creates **timestamped markdown files** (plan + notes)
- Tracks task completion with checkboxes `[ ]` / `[X]`
- Hierarchical task IDs (1, 1.1, 1.1.1)
- **Resumability**: Load plan → find first `[ ]` → continue from there
- **Audit trail**: Notes file records every action with timestamps

### 3. **Two-Tier Workflow Architecture** (Key Innovation)

**Orchestration Tier** (Create Service):
- Defines **what** to build (requirements, operations list)
- Delegates implementation to lower tier
- Handles batch approvals
- Creates foundational structure

**Implementation Tier** (Add Operation):
- Defines **how** to build (models → repository → service → routes)
- Reusable for both standalone and delegated contexts
- Single implementation, multiple invocations (DRY)
- Can skip steps based on context (e.g., skip requirements if already approved)

### 4. **Self-Confirmation Protocol**
- Each step ends with **verification checklist**
- Agent validates its own outputs before proceeding
- Compilation checks mandatory
- Creates **Business Rules Verification Table**: maps requirements → code locations
- If verification fails, agent must fix before advancing

### 5. **Strategic Human Approval Gates**

**YES gates** (require approval):
- Service requirements (high-level design)
- Batch operation requirements (all ops together)
- Complex business logic
- Final integration (complete service)

**NO gates** (deterministic):
- Schema generation (derived from requirements)
- API models (deterministic from requirements)
- Repository/Service/Routes (follow patterns)

### 6. **Operation Design Principles** (API Design Philosophy)

**Core Rule**: Parameters MUST NOT change fundamental behavior

**Good**: `listTodos(completed=true)` - filter refines results
**Bad**: `listTodos(includeArchived=true)` - changes what operation does

**Create separate operations when**:
- Different authorization requirements
- Different data sources
- Different business logic
- Different response structures
- Different side effects

### 7. **Workflow State Management**

**Before Step**: 
- Load plan → Check if complete → Mark in-progress `[⏳]`

**During Step**: 
- Mark subtasks complete `[X]` with 1-3 sentence summary
- Add timestamped notes

**After Step**: 
- Mark high-level task complete
- Update progress percentage

**On Failure**: 
- Mark failed `[!]` → Log error → Report plan ID for resume

### 8. **Context-Aware Execution**

Implementation workflow detects:
- **Standalone mode**: Full workflow including requirements creation + human approval
- **Delegated mode**: Inherit parent plan ID, skip requirements (already approved), auto-continue after integration

### 9. **Token Efficiency Strategy**
- Read requirements **once**, cache for workflow
- Target reading (not entire files)
- Incremental context loading
- Template-driven code generation
- Validate only changed code

### 10. **Artifact Chain**

Each step produces **artifacts** that become **invariants** for downstream steps:

```
Requirements Doc → Schema → Models → Repository → Service → Routes
     ↓              ↓         ↓          ↓           ↓         ↓
  (approval)    (types)   (schemas)  (methods)   (methods)  (endpoints)
```

## Key Benefits

1. **100% Accuracy**: Invariants prevent invalid states
2. **Restartability**: Resume from any interruption
3. **DRY**: Single implementation workflow, N invocations
4. **SRP**: Orchestration vs Implementation separation
5. **Verifiable**: Business Rules Verification Table ensures completeness
6. **Human-Guided**: Strategic approval gates, not micro-approval
7. **Self-Correcting**: Agent validates own work via checklists
8. **Parallelizable**: Multiple workflows via unique plan IDs

## Novel Contributions

- **Invariant-driven execution** (not just sequential steps)
- **Persistent workflow memory** (markdown as state store)
- **Delegation pattern** (orchestrator calls implementer)
- **Context-aware skipping** (same workflow, different paths)
- **Systematic verification** (requirements-to-code traceability table)
- **Operation design principles** (behavior immutability from parameters)
- **Intelligent routing** (task type detection and coherence validation)

---

## 11. **Router-Based Task Management** (New Enhancement)

### Entry Point: ROUTER.MD

All user requests flow through a single router that:
- **Detects task type** (CREATE_SERVICE, ADD_OPERATION, REFACTOR, etc.)
- **Validates coherence** (ensures single logical root task)
- **Builds dependency graph** (explicit task hierarchy)
- **Gets user confirmation** (shows breakdown before execution)
- **Validates invariants** (ensures sufficient unambiguous information)
- **Stores analysis** (permanent memory of understanding)
- **Hands off to specialist** (delegates to appropriate handler)

### Task Type Handlers

Each task type has a specialized markdown instruction file:

**Implemented Handlers**:

| Task Type | Allow Batch | Handler |
|-----------|-------------|---------|
| `CREATE_SERVICE` | ❌ NO | `task-types/CREATE_SERVICE.MD` |
| `ADD_OPERATION` | ✅ YES | `task-types/ADD_OPERATION.MD` |
| `REFACTOR` | ❌ NO | `task-types/REFACTOR.MD` |
| `UNDETECTABLE` | ❌ NO | `task-types/UNDETECTABLE.MD` |

**Future Handlers** (extensible):
- `IMPLEMENT_AUTHENTICATION` - Add authentication layer
- `ADD_OBSERVABILITY` - Add logging/metrics/tracing
- `OPTIMIZE_QUERY` - Improve query performance
- etc.

### Coherence Validation

Router ensures requests are logically coherent:

**✅ Coherent Examples**:
```
"Create Todo Service with createTodo and updateTodo"
→ Root: CREATE_SERVICE, Subtasks: operations (same entity)

"Add shareTodo and archiveTodo to Todo Service"
→ Batch operations on same entity, same layer

"Refactor TodoService to extract validation logic"
→ Single component, clear scope
```

**❌ Incoherent Examples** (rejected or require override):
```
"Add deleteTodo and implement observability"
→ Different task types (ADD_OPERATION vs infrastructure)

"Create Todo Service and User Service"
→ Multiple CREATE_SERVICE (not delegatable, cannot be batched)

"Refactor TodoService and add authentication"
→ Different task types (REFACTOR vs new feature)

"Add shareTodo to Todo and assignTask to Task"
→ Batch operations but different entities (violates batch rules)
```

### Batch Task Rules

**Allowed**:
- Multiple tasks of **EXACT SAME TASK TYPE**
- Task type has **Allow Batch = YES** (see task types table)
- All tasks share same entity/scope
- Example: "Add shareTodo and archiveTodo to Todo Service" ✅

**Task Types**:
- `CREATE_SERVICE` - Allow Batch: ❌ NO
- `ADD_OPERATION` - Allow Batch: ✅ YES
- `REFACTOR` - Allow Batch: ❌ NO
- `UNDETECTABLE` - Allow Batch: ❌ NO

**Rejected**:
- Different task types: "Create Todo and add shareTodo" ❌
- Same type but Allow Batch = NO: "Create Todo Service and User Service" ❌
- Same type (Allow Batch = YES) but different entities: "Add shareTodo to Todo and assignTask to Task" ❌

### Task Dependency Graph

Router creates explicit dependency graph:

```markdown
1. CREATE_SERVICE: TodoService [root]
   - Dependencies: none
   
   1.1. ADD_OPERATION: createTodo
        - Dependencies: [root]
   
   1.2. ADD_OPERATION: updateTodo
        - Dependencies: [root]

Execution Order:
- Sequential: root (must complete first)
- Sequential: 1.1 (after root)
- Sequential: 1.2 (after 1.1)

Note: All tasks execute sequentially, never in parallel
```

### Progressive Disclosure & Invariants

User sees full breakdown before execution, then invariants are validated:

**Step 1: Breakdown Confirmation**
```markdown
📋 TASK ANALYSIS

Task Type: CREATE_SERVICE
Entity: Todo
Coherence: ✅ PASS

Breakdown:
- Service requirements → Human approval
- Operation requirements → Batch approval
- Base schema creation
- 5 operations (sequential)
- Final integration → Human approval

Estimated: 52 tasks, 15-25 minutes

🙋 Reply "confirmed" to proceed
```

**Step 2: Invariant Validation** (after user confirms)
```markdown
🔍 VALIDATING INVARIANTS

Checking task-types/CREATE_SERVICE.invariant.md:
✅ Entity name "Todo" specified
✅ Entity name is valid identifier
✅ No conflicting service exists
✅ Service scope is clear (standard CRUD)
✅ Entity represents domain model

Status: ✅ ALL PASS

Proceeding to handler...
```

**If invariants fail**: User must provide missing info or override

### Benefits

1. **Single Responsibility at Workflow Level**: Each workflow handles one logical root task
2. **Explicit Validation**: Prevents scope creep and incoherent requests
3. **User Clarity**: No surprises - user sees full plan before committing
4. **Invariant Checking**: Ensures sufficient unambiguous information before execution
5. **Controlled Batching**: Same-type tasks with Allow Batch = YES can be batched with strict rules
6. **Fallback Handling**: UNDETECTABLE type for requests that don't match known patterns
7. **Extensibility**: Add new task types without modifying router logic
8. **Memory**: Router analysis stored for audit trail
9. **Type Safety**: Each handler knows exactly what context it receives
10. **Token Optimization**: Examples and details in separate conditional files

### Implementation

**Pure Markdown Architecture**:
- No code implementation (yet)
- AI agents follow markdown instructions
- Each `.MD` file is a complete instruction set
- Handlers reference each other via file paths
- Router stores analysis in `implementation-plans/ROUTER-{timestamp}-analysis.md`
- Conditional context loading for token efficiency:
  - Examples in `.examples.md` files (read when needed)
  - Invariants in `.invariant.md` files (read in validation step)
  - Core instructions always loaded

