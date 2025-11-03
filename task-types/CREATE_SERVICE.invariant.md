# CREATE_SERVICE - Required Invariants

This file defines the required information that must be present in a user request before CREATE_SERVICE workflow can proceed.

**Read this file in STEP R4.5** of ROUTER.MD after user has confirmed the task breakdown.

---

## Purpose

Ensure the user request contains sufficient unambiguous information to create a service without requiring clarification mid-workflow.

---

## Required Invariants

### Invariant 1: Entity Name Specified

**Rule**: Request must include a clear entity name

**Validation**:
- Entity name is explicitly stated
- Entity name is singular (e.g., "Todo" not "Todos")
- Entity name is not a system keyword
- Entity name is a valid identifier (alphanumeric, no special chars except underscore)

**Valid Examples**:
- ✅ "Create a Todo Service"
- ✅ "Create a User Service"
- ✅ "Create a TaskItem Service"

**Invalid Examples**:
- ❌ "Create a service" (no entity specified)
- ❌ "Create a Todos Service" (plural)
- ❌ "Create a todo_items Service" (ambiguous - should be TodoItem)
- ❌ "Create a Task-Management Service" (hyphens not valid)

**If FAIL**: Ask user to specify entity name clearly
```
Your request: "Create a service"
Missing: Entity name

Please rephrase as: "Create a {Entity} Service"
Example: "Create a Todo Service"
```

---

### Invariant 2: Entity Name is Valid Identifier

**Rule**: Entity name must be a valid TypeScript identifier

**Validation**:
- Starts with letter (not number)
- Contains only alphanumeric characters (and underscore if needed)
- Is a single word or PascalCase compound word
- Not a reserved keyword (if, class, function, etc.)

**Valid Examples**:
- ✅ "Todo"
- ✅ "User"
- ✅ "TaskItem"
- ✅ "ProjectMember"

**Invalid Examples**:
- ❌ "task-item" (contains hyphen)
- ❌ "task.item" (contains dot)
- ❌ "class" (reserved keyword)
- ❌ "123Todo" (starts with number)

**If FAIL**: Ask user to provide valid identifier
```
Your request: "Create a task-item Service"
Issue: "task-item" contains invalid characters (hyphen)

Please rephrase as: "Create a TaskItem Service"
```

---

### Invariant 3: No Conflicting Service Exists

**Rule**: Service for this entity must not already exist

**Validation**:
- Check if `requirements/{entity}-requirements.md` exists
- Check if `server/repository/{Entity}Repository.ts` exists
- Check if `server/service/{Entity}Service.ts` exists

**Valid**:
- ✅ No files exist for this entity → New service

**Invalid**:
- ❌ Service already exists

**If FAIL**: Inform user and suggest alternatives
```
Your request: "Create a Todo Service"
Issue: Todo Service already exists

Found existing files:
- requirements/todo-requirements.md
- server/repository/TodoRepository.ts
- server/service/TodoService.ts

Did you mean:
1. "Add {operation} operation to Todo Service" (extend existing service)
2. "Recreate Todo Service" (delete and recreate - requires explicit confirmation)
3. "Refactor Todo Service" (improve existing service)
```

---

### Invariant 4: Service Scope is Clear

**Rule**: Request should indicate if this is a standard CRUD service or has special characteristics

**Validation**:
- If operations mentioned explicitly → List is provided
- If no operations mentioned → Assume standard CRUD (this is OK)
- If partial operations mentioned → Clarify if these are ONLY operations or examples

**Valid Examples**:
- ✅ "Create a Todo Service" (standard CRUD implied)
- ✅ "Create a Todo Service with createTodo and updateTodo operations" (explicit operations)
- ✅ "Create a read-only Todo Service with getTodoById and listTodos" (explicit scope)

**Ambiguous Examples**:
- ⚠️ "Create a Todo Service with sharing" (what does sharing mean? operation? feature?)

**If AMBIGUOUS**: Ask for clarification
```
Your request: "Create a Todo Service with sharing"
Ambiguity: What does "sharing" mean?

Please clarify:
1. "Create a Todo Service with shareTodo operation" (specific operation)
2. "Create a Todo Service with standard CRUD and shareTodo operation"
3. "Create a Todo Service" (standard CRUD, add sharing later)
```

---

### Invariant 5: Entity Represents a Domain Model

**Rule**: Entity should be a valid domain model, not a utility or infrastructure concept

**Validation**:
- Entity represents a business object (Todo, User, Project, etc.)
- NOT a utility (Helper, Util, Manager)
- NOT infrastructure (Logger, Database, Cache)

**Valid Examples**:
- ✅ "Create a Todo Service"
- ✅ "Create a User Service"
- ✅ "Create a Project Service"

**Invalid Examples**:
- ❌ "Create a Helper Service" (Helper is not a domain model)
- ❌ "Create a Logger Service" (Logger is infrastructure, not domain)
- ❌ "Create a Util Service" (Util is not a domain model)

**If FAIL**: Explain and suggest alternatives
```
Your request: "Create a Logger Service"
Issue: "Logger" is infrastructure/utility, not a domain model

The CREATE_SERVICE workflow is for domain entities (business objects).

For infrastructure:
- Add logging via "Implement observability" (future task type)
- Create helper/utility using different pattern
```

---

## Invariant Validation Checklist

Run these checks in order:

```markdown
## Invariant Validation Report

**Task Type**: CREATE_SERVICE
**User Request**: "{original request}"

### Checks

- [ ] Invariant 1: Entity name specified
  - Entity name: {extracted or "NOT FOUND"}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 2: Entity name is valid identifier
  - Validation: {result}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 3: No conflicting service exists
  - Checked files: {list}
  - Status: ✅ PASS / ❌ FAIL (conflicts: {list})

- [ ] Invariant 4: Service scope is clear
  - Scope: {standard CRUD / explicit operations / ambiguous}
  - Status: ✅ PASS / ⚠️ AMBIGUOUS

- [ ] Invariant 5: Entity represents domain model
  - Assessment: {domain model / utility / infrastructure}
  - Status: ✅ PASS / ❌ FAIL

### Overall Status

**Status**: ✅ ALL PASS / ❌ FAILED / ⚠️ NEEDS CLARIFICATION

{If failed or ambiguous, include specific guidance}
```

---

## Example Validations

### Example 1: Valid Request

**Request**: "Create a Todo Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity name "Todo" specified
- ✅ Invariant 2: "Todo" is valid identifier
- ✅ Invariant 3: No conflicting service found
- ✅ Invariant 4: Standard CRUD scope (no operations specified, assume default)
- ✅ Invariant 5: "Todo" is a valid domain model

Status: ✅ ALL PASS - Proceed to STEP R5
```

---

### Example 2: Missing Entity

**Request**: "Create a service for managing items"

**Validation**:
```markdown
- ❌ Invariant 1: Entity name not clearly specified ("items" is vague)
- ⏭️ Invariant 2: Skipped (no entity to validate)
- ⏭️ Invariant 3: Skipped (no entity to check)
- ✅ Invariant 4: Scope seems to be standard CRUD
- ⏭️ Invariant 5: Skipped (no entity to validate)

Status: ❌ FAILED

Missing Information: Clear entity name

Recommendation:
Please specify entity name: "Create a {Entity} Service"
Examples:
- "Create a TodoItem Service"
- "Create a Task Service"
- "Create a Item Service" (if Item is the entity)
```

---

### Example 3: Conflicting Service

**Request**: "Create a Todo Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity name "Todo" specified
- ✅ Invariant 2: "Todo" is valid identifier
- ❌ Invariant 3: Conflicting service exists
  - Found: requirements/todo-requirements.md
  - Found: server/repository/TodoRepository.ts
  - Found: server/service/TodoService.ts

Status: ❌ FAILED

Issue: Todo Service already exists

Did you mean:
1. "Add {operation} operation to Todo Service"
2. "Refactor Todo Service"

Or use "override: recreate" to delete and recreate (WARNING: destructive)
```

---

### Example 4: Infrastructure Entity

**Request**: "Create a Logger Service"

**Validation**:
```markdown
- ✅ Invariant 1: Entity name "Logger" specified
- ✅ Invariant 2: "Logger" is valid identifier
- ✅ Invariant 3: No conflicting service
- ✅ Invariant 4: Standard CRUD scope assumed
- ❌ Invariant 5: "Logger" is infrastructure, not domain model

Status: ❌ FAILED

Issue: CREATE_SERVICE is for domain entities (business objects), not infrastructure

For logging/observability:
- Use "Implement observability" task type (future)
- Or create helper/utility (different pattern)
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

