# Task Router - Entry Point for All Requests

## Purpose

This is the **single entry point** for all user task requests. The router:
1. **Detects task type** from user request
2. **Validates task coherence** (ensures single logical root)
3. **Builds dependency graph** for subtasks
4. **Gets user confirmation** of understanding
5. **Validates invariants** (required information present)
6. **Stores task breakdown** to memory
7. **Hands off** to specialized task handler

---

## Conditional Context Loading

To optimize token usage, this file references examples and detailed content in separate files:

**Read conditionally as needed**:
- `ROUTER.examples.md` - Example request patterns and scenarios
- `task-types/{TASKTYPE}.examples.md` - Handler-specific examples (when available)
- `task-types/{TASKTYPE}.invariant.md` - Required invariants for task type (read in STEP R4.5)

**Invariant files available**:
- `CREATE_SERVICE.invariant.md` - 5 invariants (entity name, validity, no conflicts, scope, domain model)
- `ADD_OPERATION.invariant.md` - 6 invariants (entity, operation name, service exists, no conflicts, REST conventions, batch rules)
- `REFACTOR.invariant.md` - 6 invariants (component, refactor type, exists, scope, pure refactor, rename names)
- `UNDETECTABLE.invariant.md` - 5 minimal invariants (not empty, understandable, implies goal, correctly classified, interactive)

**When to read**:
- Read `.examples.md` files when unclear about patterns or need reference
- Read `.invariant.md` files in STEP R4.5 (always required)
- Don't read if already familiar with patterns

---

## Supported Task Types

| Task Type | Description | Allow Batch | Handler |
|-----------|-------------|-------------|---------|
| `CREATE_SERVICE` | Create new API service from scratch | ❌ NO | `task-types/CREATE_SERVICE.MD` |
| `ADD_OPERATION` | Add operation to existing service | ✅ YES | `task-types/ADD_OPERATION.MD` |
| `REFACTOR` | Refactor existing code | ❌ NO | `task-types/REFACTOR.MD` |
| `UNDETECTABLE` | Intent cannot be determined | ❌ NO | `task-types/UNDETECTABLE.MD` |

**Allow Batch**: Whether multiple tasks of this type can be batched in a single request.

More task types can be added as separate `.MD` files.

---

## Router Execution Protocol

### STEP R1: Analyze User Request

**Input**: Raw user request

**Actions**:
1. Parse user request to understand intent
2. Identify primary task type
3. Identify entity/service names
4. Extract operation names (if applicable)
5. Identify any subtasks mentioned

**Classification Heuristics**:

```
Pattern: "Create {entity} Service"
→ Task Type: CREATE_SERVICE
→ Entity: {entity}

Pattern: "Add {operation} to {entity}"
→ Task Type: ADD_OPERATION
→ Entity: {entity}
→ Operation: {operation}

Pattern: "Refactor {component}"
→ Task Type: REFACTOR
→ Component: {component}

Pattern: "Create {entity} with {op1} and {op2}"
→ Task Type: CREATE_SERVICE
→ Entity: {entity}
→ Operations: [{op1}, {op2}]

Pattern: "Add {feature} and implement {other_feature}"
→ POTENTIALLY INCOHERENT - needs validation

Pattern: Cannot determine intent
→ Task Type: UNDETECTABLE
→ Fallback to generic task handling
```

**Output**:
- Detected task type (or UNDETECTABLE if intent unclear)
- Extracted entities/components (if identifiable)
- List of identified subtasks (if any)

---

### STEP R2: Validate Task Coherence

**Purpose**: Ensure request represents a single logical root task

**Coherence Rules**:

**✅ ACCEPT if**:
- Single root task with logically nested subtasks
- All subtasks share same domain entity
- All subtasks within same architectural layer
- Dependencies form valid DAG (no cycles)

**✅ ACCEPT BATCH if**:
- Multiple tasks of the **EXACT SAME TASK TYPE**
- Task type has **Allow Batch = YES** (see Supported Task Types table)
- All tasks share same entity/scope

**Task Types with Allow Batch = YES**:
- `ADD_OPERATION` - Can be batched: "Add shareTodo and archiveTodo to Todo Service"

**Task Types with Allow Batch = NO**:
- `CREATE_SERVICE` - Cannot be batched
- `REFACTOR` - Cannot be batched
- `UNDETECTABLE` - Cannot be batched

**❌ REJECT if**:
- Multiple root tasks of **DIFFERENT** task types
- Multiple root tasks of **SAME task type with Allow Batch = NO** (e.g., multiple CREATE_SERVICE)
- Subtasks span different services
- Subtasks span different architectural concerns
- Circular dependencies detected

**Batch Rules Summary**:
```
✅ "Add shareTodo and archiveTodo to Todo Service"
   → BATCH ALLOWED: Same task type (ADD_OPERATION), Allow Batch = YES, same entity

❌ "Create Todo Service and User Service"
   → BATCH REJECTED: Same task type (CREATE_SERVICE) but Allow Batch = NO

❌ "Add deleteTodo and implement observability"
   → BATCH REJECTED: Different task types (ADD_OPERATION vs not-yet-defined)

❌ "Create Todo Service and add shareTask to Task Service"
   → BATCH REJECTED: Different task types (CREATE_SERVICE vs ADD_OPERATION)
```

**For detailed examples**, see `ROUTER.examples.md`

**Validation Output**:
- Coherence status: PASS / FAIL / WARNING
- Rejection reason (if FAIL)
- Warning message (if WARNING)

---

### STEP R3: Build Task Dependency Graph

**Purpose**: Create explicit task hierarchy and execution order

**Structure**:
```markdown
## Task Breakdown

**Root Task**: {TASK_TYPE} - {Description}
**Entity/Component**: {Name}
**Coherence**: ✅ PASS

### Task Hierarchy

1. {ROOT_TASK_TYPE}: {Entity} [ID: root]
   - Dependencies: none
   - Handler: task-types/{TASK_TYPE}.MD
   
   1.1. {SUBTASK_1_TYPE}: {Operation1} [ID: 1.1]
        - Dependencies: [root]
        - Handler: task-types/{SUBTASK_TYPE}.MD
   
   1.2. {SUBTASK_2_TYPE}: {Operation2} [ID: 1.2]
        - Dependencies: [root]
        - Handler: task-types/{SUBTASK_TYPE}.MD

### Execution Order

**Sequential** (all tasks execute in order):
1. root (must complete first)
2. Then 1.1 (after root)
3. Then 1.2 (after 1.1)

**Note**: Tasks are always executed sequentially, never in parallel.

**Total Estimated Tasks**: ~{number}
```

**For complete examples with breakdown details**, see `ROUTER.examples.md`

**Example 1 - Simple Service Creation** (abbreviated):
```markdown
## Task Breakdown

**Root Task**: CREATE_SERVICE - Create Todo Service
**Entity**: Todo
**Coherence**: ✅ PASS

### Task Hierarchy

1. CREATE_SERVICE: TodoService [ID: root]
   - Dependencies: none
   - Handler: task-types/CREATE_SERVICE.MD
   - Subtasks:
     - Service requirements
     - Base schema creation
     - Default CRUD operations

### Execution Order

**Sequential** (all tasks execute in order):
1. root

**Total Estimated Tasks**: ~50-60 (depending on operation count)
```

---

### STEP R4: Present Breakdown for Confirmation

**Purpose**: Get explicit user approval before execution

**Presentation Format**:

```markdown
📋 **TASK ANALYSIS**

I understand your request as:

**Task Type**: {TASK_TYPE}
**Primary Entity**: {Entity}
**Coherence Check**: ✅ PASS

---

## Breakdown

{Task Hierarchy from STEP R3}

---

## Execution Plan

{Execution Order from STEP R3}

---

⏱️ **Estimated Duration**: {estimate based on task count}
📊 **Estimated Total Tasks**: {number}

---

🙋 **Confirmation Required**

Does this breakdown match your intent?

**Options**:
- Reply "**confirmed**" to proceed
- Reply "**change: {description}**" to modify
- Reply "**reject**" to cancel

**Override**: If task was marked incoherent but you want to proceed anyway, 
reply "**confirmed - override**"
```

**Example**:
```markdown
📋 **TASK ANALYSIS**

I understand your request as:

**Task Type**: CREATE_SERVICE
**Primary Entity**: Todo
**Coherence Check**: ✅ PASS

---

## Breakdown

**Root Task**: CREATE_SERVICE - TodoService
  ├─ Service requirements (with human approval)
  ├─ Base schema creation
  └─ Operations implementation:
      ├─ createTodo
      ├─ getTodoById
      ├─ listTodos
      ├─ updateTodo
      └─ deleteTodo

---

## Execution Plan

**Phase 1** (Sequential):
1. Create service requirements → Human approval
2. Decompose to operation requirements → Batch human approval
3. Create base schema

**Phase 2** (Sequential - operations):
4. Implement createTodo
5. Implement getTodoById
6. Implement listTodos
7. Implement updateTodo
8. Implement deleteTodo

**Phase 3** (Final):
9. Integration report → Human approval

---

⏱️ **Estimated Duration**: 15-25 minutes (with approvals)
📊 **Estimated Total Tasks**: ~52

---

🙋 **Confirmation Required**

Does this breakdown match your intent?

Reply "**confirmed**" to proceed.
```

---

### STEP R5: Store Task Understanding to Memory

**Purpose**: Create permanent record of router analysis

**Memory Format**:

```markdown
## Router Analysis [{ISO timestamp}]

**Plan ID**: {Will be generated by handler}
**User Request**: "{original request}"
**Detected Task Type**: {TASK_TYPE}
**Primary Entity/Component**: {Name}
**Coherence Check**: {PASS/FAIL/WARNING}

---

### Task Hierarchy

{Copy from STEP R3}

---

### Execution Order

{Copy from STEP R3}

---

### User Confirmation

**Status**: CONFIRMED
**Timestamp**: {ISO timestamp}
**User Response**: "{user's confirmation message}"

---

### Handler Assignment

**Primary Handler**: task-types/{TASK_TYPE}.MD
**Allow Batch**: {YES / NO}
**Delegated Handlers**: {List if applicable}

---

**Router handoff complete. Primary handler will continue execution.**
```

**Storage Location**: 
- Create file: `implementation-plans/ROUTER-{timestamp}-analysis.md`
- Include invariant validation report
- This will be referenced by the handler's implementation plan

---

### STEP R6: Hand Off to Task Handler

**Note**: This step only occurs if STEP R4.5 invariants are satisfied (or overridden)

**Purpose**: Transfer control to specialized handler

**Handoff Protocol**:

```markdown
📋 **HANDOFF TO TASK HANDLER**

**Task Type**: {TASK_TYPE}
**Handler**: task-types/{TASK_TYPE}.MD
**Router Analysis**: implementation-plans/ROUTER-{timestamp}-analysis.md

---

**Context Provided to Handler**:
- Task type: {TASK_TYPE}
- Entity/Component: {Name}
- Subtasks identified: {List}
- User confirmation: ✅ Received
- Execution order: {Sequential/Parallel info}

---

**Handler Instructions**:

The specialized handler should:
1. Load router analysis from memory
2. Create implementation plan (STEP 0)
3. Execute workflow steps according to task type
4. Follow execution order specified in router analysis
5. Report progress back to user

---

**Execution now continues with**: task-types/{TASK_TYPE}.MD
```

**Agent Action**: Load and follow instructions in `task-types/{TASK_TYPE}.MD`

---

## Error Handling

### Unknown Task Type (Fallback to UNDETECTABLE)

When intent cannot be determined from known patterns, router defaults to UNDETECTABLE task type.

```markdown
⚠️ **TASK TYPE: UNDETECTABLE**

I couldn't identify your intent from known task patterns.

**Your request**: "{original request}"

**Known task types**:
- CREATE_SERVICE: "Create a {Entity} Service"
- ADD_OPERATION: "Add {operation} to {Entity} Service"
- REFACTOR: "Refactor {component}"

**Proceeding with generic task handling**:

I'll work with you to understand your request and break it down into actionable steps.

Continuing to STEP R3 with UNDETECTABLE task type...
```

**Note**: UNDETECTABLE tasks use a generic handler that will iteratively clarify intent with user.

### Incoherent Task (REJECT)

```markdown
❌ **TASK INCOHERENT**

Your request contains multiple independent tasks that should be completed separately.

**Your request**: "{original request}"

**Detected tasks**:
1. {Task 1 description} (Task Type: {TYPE})
2. {Task 2 description} (Task Type: {TYPE})

**Why rejected**: {Specific reason}

**Recommendation**:
Please submit these as separate requests:
1. "{suggested request 1}"
2. "{suggested request 2}"

**Override**: If you believe these tasks should be completed together, 
reply "override: {explanation}" and I'll proceed.
```

### Ambiguous Request

```markdown
⚠️ **REQUEST AMBIGUOUS**

I need clarification about your request.

**Your request**: "{original request}"

**Ambiguity**: {What's unclear}

**Options I detected**:
1. {Interpretation 1}
2. {Interpretation 2}

**Please clarify** which interpretation matches your intent, or rephrase your request.
```

---

## Router Self-Confirmation Checklist

After STEP R4 (before proceeding to R4.5):

- [ ] Task type identified
- [ ] Primary entity/component extracted
- [ ] All subtasks identified
- [ ] Coherence validation performed
- [ ] Dependency graph constructed
- [ ] Execution order determined (always sequential)
- [ ] Task estimates calculated
- [ ] Presentation formatted clearly
- [ ] User confirmation received

After STEP R4.5 (before handoff):

- [ ] Invariant file(s) read
- [ ] All invariants validated
- [ ] Validation report created
- [ ] If failed: user informed and response received
- [ ] Ready for handoff

---

## Extension: Adding New Task Types

To add a new task type:

1. **Create handler file**: `task-types/{NEW_TYPE}.MD`
2. **Add to supported types table** (top of this file)
3. **Add classification heuristic** (STEP R1)
4. **Add coherence rules** (STEP R2 - if needed)
5. **Update handoff protocol** (STEP R6)

Example: Adding `IMPLEMENT_AUTHENTICATION`:

```markdown
Pattern: "Add authentication" or "Implement auth"
→ Task Type: IMPLEMENT_AUTHENTICATION
→ Handler: task-types/IMPLEMENT_AUTHENTICATION.MD
```

---

## Important Notes

1. **Router does NOT execute tasks** - it only analyzes, validates, and routes
2. **All execution** happens in specialized task handlers
3. **Router can be bypassed** if user explicitly invokes a handler (e.g., "Run CREATE_SERVICE for Todo")
4. **Router analysis** is stored for audit trail and handler context
5. **Coherence validation** can be overridden by user with explicit confirmation

---

**End of Router Instructions**

