# REFACTOR - Required Invariants

This file defines the required information that must be present in a user request before REFACTOR workflow can proceed.

**Read this file in STEP R4.5** of ROUTER.MD after user has confirmed the task breakdown.

---

## Purpose

Ensure the user request contains sufficient unambiguous information to refactor code without requiring clarification mid-workflow.

---

## Required Invariants

### Invariant 1: Component/Scope Specified

**Rule**: Request must identify what to refactor

**Validation**:
- Component name is explicitly stated (e.g., "TodoService", "validation logic", "TodoRepository")
- Scope is clear (single file, single service, specific function, etc.)
- NOT too broad ("the codebase", "everything")
- NOT too vague ("that code", "the service")

**Valid Examples**:
- ✅ "Refactor TodoService"
- ✅ "Refactor validation logic in TodoService"
- ✅ "Refactor TodoRepository.listTodos method"
- ✅ "Rename TodoService to TaskService"

**Invalid Examples**:
- ❌ "Refactor the code" (what code?)
- ❌ "Refactor everything" (too broad)
- ❌ "Refactor that service we created" (which service?)
- ❌ "Refactor the codebase" (scope too large)

**If FAIL**: Ask user to specify component/scope
```
Your request: "Refactor the code"
Missing: Component/scope specification

Please specify what to refactor:
Examples:
- "Refactor TodoService"
- "Refactor validation logic in TodoService"
- "Refactor listTodos method"
```

---

### Invariant 2: Refactor Type is Clear

**Rule**: Request should indicate what kind of refactoring

**Validation**:
- Refactor type is explicit or can be inferred
- Matches known refactor types: EXTRACT_LOGIC, RENAME, RESTRUCTURE, OPTIMIZE, SIMPLIFY, DRY
- If ambiguous, clarification needed

**Valid Examples** (explicit):
- ✅ "Extract validation logic from TodoService" (EXTRACT_LOGIC)
- ✅ "Rename TodoService to TaskService" (RENAME)
- ✅ "Optimize the listTodos query" (OPTIMIZE)
- ✅ "Simplify conditional logic in updateTodo" (SIMPLIFY)

**Valid Examples** (inferable):
- ✅ "Refactor TodoService to extract validation logic" (→ EXTRACT_LOGIC)
- ✅ "Remove duplicated validation code" (→ DRY)

**Ambiguous Examples**:
- ⚠️ "Refactor TodoService" (what type of refactor?)
- ⚠️ "Make TodoService better" (what improvement?)
- ⚠️ "Clean up TodoService" (clean up how?)

**If AMBIGUOUS**: Ask for clarification
```
Your request: "Refactor TodoService"
Ambiguity: Type of refactor not specified

What would you like to do?
- Extract logic to helper/utility
- Rename components
- Simplify complex logic
- Optimize performance
- Remove duplication
- Reorganize file structure

Please clarify: "Refactor TodoService to {action}"
```

---

### Invariant 3: Target Component Exists

**Rule**: The component to refactor must exist

**Validation**:
- For service refactor: check `server/service/{Entity}Service.ts`
- For repository refactor: check `server/repository/{Entity}Repository.ts`
- For file/module refactor: check file path exists
- For global rename: check component exists anywhere

**Valid**:
- ✅ Component file exists → Can refactor

**Invalid**:
- ❌ Component doesn't exist

**If FAIL**: Inform user component not found
```
Your request: "Refactor ProjectService"
Issue: ProjectService does not exist

File not found: server/service/ProjectService.ts

Did you mean:
- "Refactor TodoService" (exists)
- "Refactor TaskService" (exists)

Or check component name spelling
```

---

### Invariant 4: Refactor Scope is Reasonable

**Rule**: Refactor scope should be manageable and focused

**Validation**:
- Single component: ✅ OK
- Single service/repository: ✅ OK
- Multiple related files in same domain: ⚠️ OK with clarification
- Entire codebase: ❌ Too broad
- Multiple unrelated components: ❌ Should be separate refactors

**Valid**:
- ✅ "Refactor TodoService" (single service)
- ✅ "Extract validation from TodoService and TaskService" (related, same type)
- ✅ "Rename TodoService to TaskService across codebase" (global but single change)

**Invalid**:
- ❌ "Refactor all services" (too broad, unclear)
- ❌ "Refactor TodoService and add authentication" (mixed concerns)

**If INVALID**: Suggest narrowing scope
```
Your request: "Refactor all services"
Issue: Scope too broad

Please specify:
- Single service: "Refactor TodoService"
- Specific aspect: "Extract validation logic from all services"
- Or submit separate refactor requests for each service
```

---

### Invariant 5: Refactor Doesn't Mix with Other Task Types

**Rule**: Refactor request should not include non-refactor tasks

**Validation**:
- Request is pure refactor (improve existing code, no new features)
- NOT mixed with: adding operations, creating services, adding features
- Focus on code quality, not functionality changes

**Valid**:
- ✅ "Refactor TodoService to extract validation" (pure refactor)
- ✅ "Optimize listTodos query" (pure optimization)
- ✅ "Rename TodoService to TaskService" (pure rename)

**Invalid**:
- ❌ "Refactor TodoService and add shareTodo operation" (mixed: refactor + add operation)
- ❌ "Clean up code and implement observability" (mixed concerns)

**If INVALID**: Separate into distinct requests
```
Your request: "Refactor TodoService and add shareTodo operation"
Issue: Mixed task types (REFACTOR + ADD_OPERATION)

These should be coherence-checked at R2 and rejected, but as backup:

Please submit separately:
1. "Refactor TodoService"
2. "Add shareTodo operation to Todo Service"
```

---

### Invariant 6: For RENAME - Both Old and New Names Clear

**Rule**: Rename refactors must specify both names clearly

**Validation**:
- Old name (what to rename from) is specified
- New name (what to rename to) is specified
- New name is valid identifier
- New name doesn't conflict with existing components

**Valid**:
- ✅ "Rename TodoService to TaskService" (both names clear)
- ✅ "Rename createTodo to addTodo" (both names clear)

**Invalid**:
- ❌ "Rename TodoService" (to what?)
- ❌ "Rename to TaskService" (rename what?)
- ❌ "Rename TodoService to Task Service" (new name has space)

**If FAIL**: Ask for missing name
```
Your request: "Rename TodoService"
Missing: New name (what to rename to)

Please specify: "Rename TodoService to {NewName}"
Example: "Rename TodoService to TaskService"
```

---

## Invariant Validation Checklist

Run these checks in order:

```markdown
## Invariant Validation Report

**Task Type**: REFACTOR
**User Request**: "{original request}"

### Checks

- [ ] Invariant 1: Component/scope specified
  - Component: {extracted or "NOT FOUND"}
  - Scope: {description}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 2: Refactor type is clear
  - Type: {EXTRACT_LOGIC / RENAME / OPTIMIZE / etc. or "AMBIGUOUS"}
  - Status: ✅ PASS / ⚠️ AMBIGUOUS

- [ ] Invariant 3: Target component exists
  - Component path: {path or "NOT FOUND"}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 4: Refactor scope is reasonable
  - Scope assessment: {single / multiple-related / too-broad}
  - Status: ✅ PASS / ⚠️ CLARIFY / ❌ FAIL

- [ ] Invariant 5: Pure refactor (no mixed tasks)
  - Assessment: {pure refactor / mixed concerns}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 6: For RENAME - both names clear
  - Old name: {name or "N/A"}
  - New name: {name or "N/A" or "MISSING"}
  - Status: ✅ PASS / ❌ FAIL / N/A

### Overall Status

**Status**: ✅ ALL PASS / ❌ FAILED / ⚠️ NEEDS CLARIFICATION

{If failed or ambiguous, include specific guidance}
```

---

## Example Validations

### Example 1: Valid Extract Logic

**Request**: "Refactor TodoService to extract validation logic"

**Validation**:
```markdown
- ✅ Invariant 1: Component "TodoService" specified, scope "validation logic"
- ✅ Invariant 2: Type is EXTRACT_LOGIC (clear from "extract")
- ✅ Invariant 3: TodoService exists at server/service/TodoService.ts
- ✅ Invariant 4: Scope reasonable (single service, specific logic)
- ✅ Invariant 5: Pure refactor (no new features)
- ✅ Invariant 6: N/A (not a rename)

Status: ✅ ALL PASS - Proceed to STEP R5
```

---

### Example 2: Valid Rename

**Request**: "Rename TodoService to TaskService across the codebase"

**Validation**:
```markdown
- ✅ Invariant 1: Component "TodoService" specified, scope "across codebase"
- ✅ Invariant 2: Type is RENAME (clear from "rename")
- ✅ Invariant 3: TodoService exists
- ✅ Invariant 4: Scope reasonable (global rename, single change type)
- ✅ Invariant 5: Pure refactor
- ✅ Invariant 6: Old name "TodoService", new name "TaskService" both clear and valid

Status: ✅ ALL PASS - Proceed to STEP R5
```

---

### Example 3: Ambiguous Refactor Type

**Request**: "Refactor TodoService"

**Validation**:
```markdown
- ✅ Invariant 1: Component "TodoService" specified
- ⚠️ Invariant 2: Type AMBIGUOUS (no action specified)
- ✅ Invariant 3: TodoService exists
- ✅ Invariant 4: Scope reasonable (single service)
- ✅ Invariant 5: Appears to be pure refactor
- ✅ Invariant 6: N/A

Status: ⚠️ NEEDS CLARIFICATION

Ambiguity: What kind of refactoring?

Options:
- Extract validation logic to helper
- Simplify complex methods
- Optimize performance
- Remove duplicated code
- Reorganize file structure

Please clarify: "Refactor TodoService to {action}"
```

---

### Example 4: Component Doesn't Exist

**Request**: "Refactor ProjectService to extract validation"

**Validation**:
```markdown
- ✅ Invariant 1: Component "ProjectService" specified
- ✅ Invariant 2: Type is EXTRACT_LOGIC
- ❌ Invariant 3: ProjectService does NOT exist
  - Expected: server/service/ProjectService.ts
  - Found: File not found

Status: ❌ FAILED

Issue: ProjectService not found

Available services:
- TodoService
- TaskService
- UserService

Did you mean one of these?
Or check spelling of component name
```

---

### Example 5: Mixed Concerns

**Request**: "Refactor TodoService and add shareTodo operation"

**Validation**:
```markdown
- ✅ Invariant 1: Component "TodoService" specified
- ⚠️ Invariant 2: Type appears to be refactor but mixed with add operation
- ✅ Invariant 3: TodoService exists
- ✅ Invariant 4: Scope seems reasonable for refactor part
- ❌ Invariant 5: NOT pure refactor (includes ADD_OPERATION)

Status: ❌ FAILED

Issue: Mixed task types (should be caught in R2 coherence check)

Please submit separately:
1. "Refactor TodoService" (specify what to refactor)
2. "Add shareTodo operation to Todo Service"
```

---

### Example 6: Rename Missing New Name

**Request**: "Rename TodoService"

**Validation**:
```markdown
- ✅ Invariant 1: Component "TodoService" specified
- ✅ Invariant 2: Type is RENAME
- ✅ Invariant 3: TodoService exists
- ✅ Invariant 4: Scope reasonable
- ✅ Invariant 5: Pure refactor
- ❌ Invariant 6: New name MISSING

Status: ❌ FAILED

Missing: New name for rename

Please specify: "Rename TodoService to {NewName}"
Example: "Rename TodoService to TaskService"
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

