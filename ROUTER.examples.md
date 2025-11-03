# Router Examples - Request Patterns and Scenarios

This file contains detailed examples for the router. **Read this file only when you need clarification on patterns** or want to see comprehensive examples.

---

## Example 1: Simple Service Creation

**User Request**: "Create a Todo Service"

**Router Analysis**:

```markdown
## Task Breakdown

**Root Task**: CREATE_SERVICE - Create Todo Service
**Entity**: Todo
**Coherence**: ✅ PASS (single task, clear entity)

### Task Hierarchy

1. CREATE_SERVICE: TodoService [ID: root]
   - Dependencies: none
   - Handler: task-types/CREATE_SERVICE.MD
   - Subtasks:
     - Service requirements (with human approval)
     - Operation requirements for CRUD operations (with batch approval)
     - Base schema creation
     - Default CRUD operations (createTodo, getTodoById, listTodos, updateTodo, deleteTodo)
     - Final integration (with human approval)

### Execution Order

**Sequential**:
1. root (all substeps execute in order)

**Total Estimated Tasks**: ~50-60 (depending on operation count)
```

---

## Example 2: Service with Specific Operations

**User Request**: "Create a Todo Service with createTodo and updateTodo operations"

**Router Analysis**:

```markdown
## Task Breakdown

**Root Task**: CREATE_SERVICE - Create Todo Service with specified operations
**Entity**: Todo
**Coherence**: ✅ PASS (single service, operations are logical subtasks)

### Task Hierarchy

1. CREATE_SERVICE: TodoService [ID: root]
   - Dependencies: none
   - Handler: task-types/CREATE_SERVICE.MD
   
   1.1. ADD_OPERATION: createTodo [ID: 1.1]
        - Dependencies: [root] (requires base schema)
        - Handler: task-types/ADD_OPERATION.MD (delegated)
        - Context: DELEGATED (will skip requirements step)
   
   1.2. ADD_OPERATION: updateTodo [ID: 1.2]
        - Dependencies: [root, 1.1]
        - Handler: task-types/ADD_OPERATION.MD (delegated)
        - Context: DELEGATED (will skip requirements step)

### Execution Order

**Sequential**:
1. root (service requirements + base schema)
2. 1.1 (createTodo - after root)
3. 1.2 (updateTodo - after 1.1)

**Total Estimated Tasks**: ~35-40
```

---

## Example 3: Add Single Operation

**User Request**: "Add shareTodo operation to Todo Service"

**Router Analysis**:

```markdown
## Task Breakdown

**Root Task**: ADD_OPERATION - Add shareTodo to Todo Service
**Entity**: Todo
**Operation**: shareTodo
**Coherence**: ✅ PASS (single operation, existing service)

### Task Hierarchy

1. ADD_OPERATION: shareTodo [ID: root]
   - Dependencies: none (service already exists)
   - Handler: task-types/ADD_OPERATION.MD
   - Context: STANDALONE (full workflow with approvals)

### Execution Order

**Sequential**:
1. root (all ADD_OPERATION steps A1-A7)

**Total Estimated Tasks**: ~7
```

---

## Example 4: Batch Operations (ALLOWED)

**User Request**: "Add shareTodo and archiveTodo to Todo Service"

**Router Analysis**:

```markdown
## Task Breakdown

**Root Tasks**: ADD_OPERATION (batch) - Multiple operations to Todo Service
**Entity**: Todo
**Operations**: shareTodo, archiveTodo
**Coherence**: ✅ PASS (batch allowed - same task type, Allow Batch = YES, same entity)

### Task Hierarchy

1. ADD_OPERATION: shareTodo [ID: 1]
   - Dependencies: none (service exists)
   - Handler: task-types/ADD_OPERATION.MD
   - Context: STANDALONE
   
2. ADD_OPERATION: archiveTodo [ID: 2]
   - Dependencies: [1] (execute after shareTodo)
   - Handler: task-types/ADD_OPERATION.MD
   - Context: STANDALONE

### Execution Order

**Sequential**:
1. shareTodo (complete A1-A7)
2. archiveTodo (complete A1-A7 after 1)

**Why sequential?**: Even though operations are independent, all tasks execute sequentially.

**Total Estimated Tasks**: ~14
```

---

## Example 5: Refactor Request

**User Request**: "Refactor TodoService to extract validation logic"

**Router Analysis**:

```markdown
## Task Breakdown

**Root Task**: REFACTOR - Extract validation from TodoService
**Component**: TodoService
**Refactor Type**: EXTRACT_LOGIC
**Coherence**: ✅ PASS (single component, clear scope)

### Task Hierarchy

1. REFACTOR: TodoService validation extraction [ID: root]
   - Dependencies: none
   - Handler: task-types/REFACTOR.MD
   - Refactor Type: EXTRACT_LOGIC

### Execution Order

**Sequential**:
1. root (RF1-RF7 steps)

**Total Estimated Tasks**: ~7
```

---

## Example 6: Batch Different Task Types (REJECTED)

**User Request**: "Create Todo Service and add shareTodo"

**Router Analysis**:

```markdown
❌ TASK INCOHERENT

**Your request**: "Create Todo Service and add shareTodo"

**Detected tasks**:
1. CREATE_SERVICE: Todo (Task Type: CREATE_SERVICE)
2. ADD_OPERATION: shareTodo (Task Type: ADD_OPERATION)

**Why rejected**: Different task types in batch (CREATE_SERVICE vs ADD_OPERATION)

**Recommendation**:
The operation "shareTodo" should be part of the service creation process.
Rephrase as: "Create Todo Service with shareTodo operation"

OR submit as two separate requests:
1. "Create Todo Service"
2. "Add shareTodo operation to Todo Service"
```

---

## Example 7: Multiple Non-Delegatable Tasks (REJECTED)

**User Request**: "Create Todo Service and User Service"

**Router Analysis**:

```markdown
❌ TASK INCOHERENT

**Your request**: "Create Todo Service and User Service"

**Detected tasks**:
1. CREATE_SERVICE: Todo (Task Type: CREATE_SERVICE)
2. CREATE_SERVICE: User (Task Type: CREATE_SERVICE)

**Why rejected**: 
- Same task type (CREATE_SERVICE) but Allow Batch = NO
- Multiple CREATE_SERVICE tasks must be done separately
- Each service is independent and requires separate approval workflow

**Batch Rule**: CREATE_SERVICE has Allow Batch = NO and cannot be batched.

**Recommendation**:
Submit as separate requests:
1. "Create Todo Service"
2. "Create User Service"
```

---

## Example 8: Mixed Concerns (REJECTED)

**User Request**: "Add deleteTodo and implement observability"

**Router Analysis**:

```markdown
❌ TASK INCOHERENT

**Your request**: "Add deleteTodo and implement observability"

**Detected tasks**:
1. ADD_OPERATION: deleteTodo (Feature layer)
2. IMPLEMENT_OBSERVABILITY: system-wide (Infrastructure layer)

**Why rejected**: 
- Different task types (ADD_OPERATION vs IMPLEMENT_OBSERVABILITY)
- Different architectural layers (feature vs infrastructure)
- Different scopes (single entity vs entire system)

**Recommendation**:
Submit as separate requests:
1. "Add deleteTodo operation to Todo Service"
2. "Implement observability for the system"
```

---

## Example 9: Ambiguous Request

**User Request**: "Add that sharing feature we discussed"

**Router Analysis**:

```markdown
⚠️ REQUEST AMBIGUOUS

**Your request**: "Add that sharing feature we discussed"

**Ambiguity**: 
- Entity/Service not specified (which service?)
- Operation name not specified (what operation?)
- Detected intent: likely ADD_OPERATION but details missing

**Options I detected**:
1. Add shareTodo operation to Todo Service
2. Add shareTask operation to Task Service
3. Add share{Something} to {Some}Service

**Please clarify**:
Rephrase with specific entity and operation name:
Format: "Add {operationName} operation to {Entity} Service"

Example: "Add shareTodo operation to Todo Service"
```

---

## Example 10: Complex Refactor Request

**User Request**: "Rename TodoService to TaskService across the entire codebase"

**Router Analysis**:

```markdown
## Task Breakdown

**Root Task**: REFACTOR - Rename TodoService to TaskService
**Component**: TodoService (all files)
**Refactor Type**: RENAME
**Scope**: Global (entire codebase)
**Coherence**: ✅ PASS (single component rename, clear scope)

### Task Hierarchy

1. REFACTOR: TodoService → TaskService rename [ID: root]
   - Dependencies: none
   - Handler: task-types/REFACTOR.MD
   - Refactor Type: RENAME
   - Scope: All occurrences in codebase

### Execution Order

**Sequential**:
1. root (RF1-RF7 steps with global rename)

**Total Estimated Tasks**: ~10-12 (more analysis needed for global rename)

**Note**: This is a high-impact change affecting multiple files.
```

---

## Example 11: Batch Operations Different Entities (REJECTED)

**User Request**: "Add shareTodo to Todo Service and assignTask to Task Service"

**Router Analysis**:

```markdown
❌ TASK INCOHERENT

**Your request**: "Add shareTodo to Todo Service and assignTask to Task Service"

**Detected tasks**:
1. ADD_OPERATION: shareTodo to TodoService (Entity: Todo)
2. ADD_OPERATION: assignTask to TaskService (Entity: Task)

**Why rejected**: 
- Same task type (ADD_OPERATION) which has Allow Batch = YES
- BUT different entities (Todo vs Task)
- Batch operations must share the same entity/scope

**Batch Rule**: Batch operations with Allow Batch = YES require same entity/scope.

**Recommendation**:
Submit as separate requests:
1. "Add shareTodo operation to Todo Service"
2. "Add assignTask operation to Task Service"
```

---

## Example 12: Override Scenario

**User Request**: "Add deleteTodo and implement observability"

**Router Analysis**:

```markdown
❌ TASK INCOHERENT

(Shows rejection with recommendations)

**USER**: "override: I want both done in same session because I'm testing observability with delete operations"

**Router Response**:
✅ OVERRIDE ACCEPTED

**Override Reason**: User explicitly requested both tasks in same session with justification

⚠️ **Warning**: This violates standard coherence rules. Tasks will be executed sequentially:
1. ADD_OPERATION: deleteTodo
2. IMPLEMENT_OBSERVABILITY: system observability

**Proceeding to STEP R3 with override warning...**
```

---

## Batch Task Types Reference

### Allow Batch = YES (Can be Batched)
- **ADD_OPERATION**: Multiple operations on same entity
  - ✅ "Add shareTodo and archiveTodo to Todo Service"
  - ❌ "Add shareTodo to Todo and assignTask to Task Service" (different entities)

### Allow Batch = NO (Cannot be Batched)
- **CREATE_SERVICE**: Each service must be created separately
  - ❌ "Create Todo Service and User Service"
  
- **REFACTOR**: Each refactor must be separate (different scopes)
  - ❌ "Refactor TodoService and UserService" (unless they're the same refactor type and truly related)

- **UNDETECTABLE**: Generic handling, cannot be batched
  - ❌ Multiple UNDETECTABLE tasks not supported

### Future Task Types
As new task types are added, specify Allow Batch = YES or NO in the task types table.

---

**End of Examples**

