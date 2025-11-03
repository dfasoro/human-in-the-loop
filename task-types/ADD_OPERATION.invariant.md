# ADD_OPERATION - Required Invariants

This file defines the required information that must be present in a user request before ADD_OPERATION workflow can proceed.

**Read this file in STEP R4.5** of ROUTER.MD after user has confirmed the task breakdown.

---

## Purpose

Ensure the user request contains sufficient unambiguous information to add operation(s) without requiring clarification mid-workflow.

---

## Required Invariants

### Invariant 1: Entity/Service Name Specified

**Rule**: Request must identify which service to add operation to

**Validation**:
- Entity/Service name is explicitly stated
- Entity name is singular (e.g., "Todo Service" not "Todos Service")
- Entity name is a valid identifier

**Valid Examples**:
- ✅ "Add shareTodo operation to Todo Service"
- ✅ "Add assignTask to Task Service"
- ✅ "Add shareTodo and archiveTodo to Todo Service" (batch)

**Invalid Examples**:
- ❌ "Add shareTodo operation" (no service specified)
- ❌ "Add shareTodo to the service" (which service?)
- ❌ "Add operations to Todo Service" (which operations?)

**If FAIL**: Ask user to specify entity/service
```
Your request: "Add shareTodo operation"
Missing: Service/Entity name

Please rephrase as: "Add {operation} operation to {Entity} Service"
Example: "Add shareTodo operation to Todo Service"
```

---

### Invariant 2: Operation Name(s) Specified

**Rule**: Request must include clear operation name(s)

**Validation**:
- Operation name is explicitly stated
- Operation name follows naming convention (camelCase)
- Operation name is descriptive of action
- For batch: all operation names are listed

**Valid Examples**:
- ✅ "shareTodo" (camelCase, descriptive)
- ✅ "assignTask"
- ✅ "archiveTodo"
- ✅ "shareTodo and archiveTodo" (batch with both named)

**Invalid Examples**:
- ❌ "share" (too vague - share what?)
- ❌ "ShareTodo" (should be camelCase, not PascalCase)
- ❌ "share-todo" (kebab-case not valid)
- ❌ "share_todo" (snake_case discouraged)

**If FAIL**: Ask user to specify operation name(s)
```
Your request: "Add sharing to Todo Service"
Issue: Operation name not specified ("sharing" is concept, not operation)

Please rephrase as: "Add {operationName} operation to {Entity} Service"
Example: "Add shareTodo operation to Todo Service"
```

---

### Invariant 3: Target Service Exists

**Rule**: The service must already exist (or be in the process of creation)

**Validation**:
- Check if `requirements/{entity}-requirements.md` exists
- Check if `server/repository/{Entity}Repository.ts` exists
- Check if `server/service/{Entity}Service.ts` exists
- If none exist: service doesn't exist (FAIL unless delegated from CREATE_SERVICE)

**Valid**:
- ✅ Service files exist → Can add operation
- ✅ Context is DELEGATED from CREATE_SERVICE → Base schema will exist

**Invalid**:
- ❌ No service files exist AND not delegated → Service must be created first

**If FAIL**: Suggest creating service first
```
Your request: "Add shareTodo operation to Todo Service"
Issue: Todo Service does not exist

No service files found:
- requirements/todo-requirements.md ❌
- server/repository/TodoRepository.ts ❌
- server/service/TodoService.ts ❌

Did you mean:
"Create a Todo Service with shareTodo operation"

Or create service first:
1. "Create a Todo Service"
2. Then "Add shareTodo operation to Todo Service"
```

---

### Invariant 4: Operation Name Doesn't Conflict

**Rule**: Operation name should not already exist in the service

**Validation**:
- Check if operation requirements exist: `requirements/{entity}-{operation}-requirements.md`
- Check repository for method: `{operation}ForUser` or `{operation}`
- Check service for method: `{operation}ForUser` or `{operation}`
- Check routes for endpoint matching operation

**Valid**:
- ✅ No existing operation with this name → New operation
- ✅ Operation exists but user says "recreate" or "override" → Allow with warning

**Invalid**:
- ❌ Operation already exists

**If FAIL**: Inform user of conflict
```
Your request: "Add createTodo operation to Todo Service"
Issue: createTodo operation already exists

Found existing:
- requirements/todo-createTodo-requirements.md
- Repository method: createTodoForUser
- Service method: createTodoForUser
- Route: POST /todos

Did you mean:
1. "Update createTodo operation" (modify existing)
2. "Add {differentOperation} to Todo Service" (different operation)

Or use "override: recreate" to delete and recreate
```

---

### Invariant 5: Operation Name Follows REST Conventions

**Rule**: Operation name should follow REST/CRUD patterns

**Validation**:
- Standard operations: create, get, list, update, delete, patch
- Custom operations: verb + noun (shareTodo, assignTask, archiveTodo)
- Avoid: noun-only (todo, share), unclear verbs (do, handle, process)

**Valid Examples**:
- ✅ createTodo, getTodoById, listTodos, updateTodo, deleteTodo (standard)
- ✅ shareTodo, archiveTodo, unarchiveTodo, assignTask (custom, clear)
- ✅ markTodoComplete, toggleTodoComplete (custom, descriptive)

**Questionable Examples**:
- ⚠️ "todo" (what action?)
- ⚠️ "handleTodo" (handle how?)
- ⚠️ "processTodo" (process how?)
- ⚠️ "doSomething" (too vague)

**If QUESTIONABLE**: Ask for clarification
```
Your request: "Add handleTodo operation to Todo Service"
Issue: "handleTodo" is vague (handle how?)

Please specify the action more clearly:
Examples:
- "updateTodo" (update existing todo)
- "completeTodo" (mark as complete)
- "shareTodo" (share with another user)
- "archiveTodo" (move to archive)

What does "handle" mean in your context?
```

---

### Invariant 6: Batch Operations Same Entity (if batch)

**Rule**: For batch requests, all operations must be for the same entity

**Validation**:
- Extract all operation names
- Extract all entity references
- Ensure all entities are the same

**Valid**:
- ✅ "Add shareTodo and archiveTodo to Todo Service" (both for Todo)

**Invalid**:
- ❌ "Add shareTodo to Todo Service and assignTask to Task Service" (different entities)

**If FAIL**: Reject batch
```
Your request: "Add shareTodo to Todo Service and assignTask to Task Service"
Issue: Batch operations must be for the same entity

Detected:
- shareTodo → Todo Service
- assignTask → Task Service (different entity)

Please submit as separate requests:
1. "Add shareTodo operation to Todo Service"
2. "Add assignTask operation to Task Service"
```

---

## Invariant Validation Checklist

Run these checks in order:

```markdown
## Invariant Validation Report

**Task Type**: ADD_OPERATION
**User Request**: "{original request}"

### Checks

- [ ] Invariant 1: Entity/Service name specified
  - Entity: {extracted or "NOT FOUND"}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 2: Operation name(s) specified
  - Operation(s): {extracted or "NOT FOUND"}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 3: Target service exists
  - Service files found: {list or "NONE"}
  - Context: {STANDALONE / DELEGATED}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 4: Operation name doesn't conflict
  - Existing operation: {YES / NO}
  - Status: ✅ PASS / ❌ FAIL (conflicts: {list})

- [ ] Invariant 5: Operation follows REST conventions
  - Assessment: {standard / custom-clear / questionable}
  - Status: ✅ PASS / ⚠️ QUESTIONABLE

- [ ] Invariant 6: Batch operations same entity (if batch)
  - Batch: {YES / NO}
  - All same entity: {YES / NO / N/A}
  - Status: ✅ PASS / ❌ FAIL / N/A

### Overall Status

**Status**: ✅ ALL PASS / ❌ FAILED / ⚠️ NEEDS CLARIFICATION

{If failed or ambiguous, include specific guidance}
```

---

## Example Validations

### Example 1: Valid Single Operation

**Request**: "Add shareTodo operation to Todo Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity "Todo" specified
- ✅ Invariant 2: Operation "shareTodo" specified
- ✅ Invariant 3: Todo Service exists (found service files)
- ✅ Invariant 4: No conflict (shareTodo doesn't exist)
- ✅ Invariant 5: Follows convention (custom-clear: verb + noun)
- ✅ Invariant 6: N/A (not batch)

Status: ✅ ALL PASS - Proceed to STEP R5
```

---

### Example 2: Valid Batch Operations

**Request**: "Add shareTodo and archiveTodo to Todo Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity "Todo" specified
- ✅ Invariant 2: Operations "shareTodo" and "archiveTodo" specified
- ✅ Invariant 3: Todo Service exists
- ✅ Invariant 4: No conflicts (neither operation exists)
- ✅ Invariant 5: Both follow convention (custom-clear)
- ✅ Invariant 6: Batch all same entity (Todo)

Status: ✅ ALL PASS - Proceed to STEP R5
```

---

### Example 3: Missing Entity

**Request**: "Add shareTodo operation"

**Validation**:
```markdown
- ❌ Invariant 1: Entity not specified
- ✅ Invariant 2: Operation "shareTodo" specified
- ⏭️ Invariant 3: Skipped (no entity to check)
- ⏭️ Invariant 4: Skipped (no entity to check)
- ✅ Invariant 5: Follows convention
- ✅ Invariant 6: N/A (not batch)

Status: ❌ FAILED

Missing: Entity/Service name

Recommendation:
Please rephrase as: "Add shareTodo operation to {Entity} Service"
Examples:
- "Add shareTodo operation to Todo Service"
- "Add shareTodo operation to Task Service"
```

---

### Example 4: Service Doesn't Exist

**Request**: "Add shareTodo operation to Project Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity "Project" specified
- ✅ Invariant 2: Operation "shareTodo" specified
- ❌ Invariant 3: Project Service does NOT exist
  - requirements/project-requirements.md ❌
  - server/repository/ProjectRepository.ts ❌
  - Context: STANDALONE (not delegated)

Status: ❌ FAILED

Issue: Project Service does not exist

Did you mean:
"Create a Project Service with shareTodo operation"

Or create service first, then add operation
```

---

### Example 5: Vague Operation Name

**Request**: "Add sharing to Todo Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity "Todo" specified
- ⚠️ Invariant 2: Operation unclear ("sharing" is concept, not operation name)
- ✅ Invariant 3: Todo Service exists
- ⏭️ Invariant 4: Skipped (no clear operation to check)
- ⚠️ Invariant 5: Doesn't follow convention (noun, not verb+noun)

Status: ⚠️ NEEDS CLARIFICATION

Ambiguity: "sharing" is concept, not operation name

Please specify operation name:
- "shareTodo" (share a todo with user)
- "shareTodoWithTeam" (share with team)
- "makeTodoPublic" (make publicly visible)

What does "sharing" mean in your context?
```

---

### Example 6: Batch Different Entities

**Request**: "Add shareTodo to Todo Service and assignTask to Task Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entities "Todo" and "Task" specified
- ✅ Invariant 2: Operations "shareTodo" and "assignTask" specified
- ✅ Invariant 3: Both services exist
- ✅ Invariant 4: No conflicts for either operation
- ✅ Invariant 5: Both follow convention
- ❌ Invariant 6: Batch operations different entities (Todo vs Task)

Status: ❌ FAILED

Issue: Batch operations must be for same entity

Please submit as separate requests:
1. "Add shareTodo operation to Todo Service"
2. "Add assignTask operation to Task Service"
```

---

## Override Protocol

User can override invariant failures with explicit confirmation:

**User says**: "override: {explanation}"

**Router response**:
```markdown
✅ OVERRIDE ACCEPTED

Overridden Invariants:
- {Invariant X}: {reason for override}

⚠️ WARNING: Proceeding with overridden invariants may cause issues

Proceeding to STEP R5...
```

---

**End of Invariants**

