# Router NEW Examples - Analysis Workflow

**Purpose**: Examples of how ROUTER.NEW.MD analyzes new requests and generates plan-ids.

**Note**: These examples show the **analysis workflow (R1-R5)** executed by ROUTER.NEW.MD.

---

## Example 1: Simple Service Creation

**User Request**: "Create a Todo Service"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: "Create {entity} Service"
Task Type: CREATE_SERVICE
Entity: Todo
Operations: Not specified (will use defaults)
Subtasks: None explicitly mentioned
```

### STEP R2: Validate Coherence

```
✅ PASS
- Single root task: CREATE_SERVICE
- Clear entity: Todo
- No conflicting subtasks
- No circular dependencies
```

### STEP R3: Build Dependency Graph

```markdown
## Task Breakdown

**Root Task**: CREATE_SERVICE - Create Todo Service
**Entity**: Todo
**Coherence**: ✅ PASS

### Task Hierarchy

1. CREATE_SERVICE: TodoService [ID: root]
   - Dependencies: none
   - Handler: task-types/CREATE_SERVICE.MD

### Execution Order

**Sequential**: 
1. root

**Total Estimated Tasks**: ~50-60
```

**Note**: Router does NOT know implementation details (service requirements, schema, etc.). Task-type handler owns that.

### STEP R4: Present for Confirmation

```markdown
📋 **TASK ANALYSIS**

I understand your request as:

**Task Type**: CREATE_SERVICE
**Primary Entity**: Todo
**Coherence Check**: ✅ PASS

---

## Breakdown

Root Task: CREATE_SERVICE - TodoService

---

⏱️ **Estimated Duration**: 15-25 minutes
📊 **Estimated Total Tasks**: ~50-60

---

🙋 **Confirmation Required**

Does this breakdown match your intent?

Reply "**confirmed**" to proceed.
```

User: "confirmed"

### STEP R4.5: Validate Invariants

```markdown
{Loads: task-types/CREATE_SERVICE.invariant.md}

## Invariant Validation Report

**Task Type**: CREATE_SERVICE

### Checks

- ✅ Invariant 1: Entity name specified
  - Entity: "Todo"
  - Status: ✅ PASS

- ✅ Invariant 2: Entity name is valid identifier
  - Validation: "Todo" is valid TypeScript identifier
  - Status: ✅ PASS

- ✅ Invariant 3: No conflicting service exists
  - Checked files: None found
  - Status: ✅ PASS

- ✅ Invariant 4: Service scope is clear
  - Scope: Standard service creation
  - Status: ✅ PASS

- ✅ Invariant 5: Entity represents domain model
  - Assessment: "Todo" is valid domain model
  - Status: ✅ PASS

### Overall Status: ✅ ALL PASS
```

### STEP R5: Generate Plan ID and Save

```markdown
Plan ID: 20251103-143022

Files created:
- implementation-plans/20251103-143022.router-analysis.md
- Updated: plan-registry.json

---

✅ **ROUTER ANALYSIS COMPLETE**

**Plan ID**: 20251103-143022
**Task Type**: CREATE_SERVICE
**Primary Entity**: Todo
**Invariants**: ✅ ALL PASS

📄 **Analysis saved to**: 
`implementation-plans/20251103-143022.router-analysis.md`

---

🎯 **Ready for Execution**

When you're ready to begin, say:
```
Execute plan 20251103-143022
```

**Router phase complete.** This is your review breakpoint.
```

---

## Example 2: Add Single Operation

**User Request**: "Add shareTodo operation to Todo Service"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: "Add {operation} to {entity} Service"
Task Type: ADD_OPERATION
Entity: Todo
Operation: shareTodo
Subtasks: None
```

### STEP R2: Validate Coherence

```
✅ PASS
- Single root task: ADD_OPERATION
- Clear entity: Todo
- Clear operation: shareTodo
- No conflicting subtasks
```

### STEP R3: Build Dependency Graph

```markdown
## Task Breakdown

**Root Task**: ADD_OPERATION - Add shareTodo to Todo Service
**Entity**: Todo
**Operation**: shareTodo
**Coherence**: ✅ PASS

### Task Hierarchy

1. ADD_OPERATION: shareTodo [ID: root]
   - Dependencies: none (service must exist)
   - Handler: task-types/ADD_OPERATION.MD

### Execution Order

**Sequential**: 
1. root

**Total Estimated Tasks**: ~10-15
```

### STEP R4: Present for Confirmation

User confirms.

### STEP R4.5: Validate Invariants

```markdown
{Loads: task-types/ADD_OPERATION.invariant.md}

## Invariant Validation Report

**Task Type**: ADD_OPERATION

### Checks

- ✅ Invariant 1: Entity name specified
  - Entity: "Todo"
  - Status: ✅ PASS

- ✅ Invariant 2: Operation name specified
  - Operation: "shareTodo"
  - Status: ✅ PASS

- ✅ Invariant 3: Service exists
  - Check: TodoService files exist
  - Status: ✅ PASS

- ✅ Invariant 4: No operation conflicts
  - Check: shareTodo doesn't exist
  - Status: ✅ PASS

- ✅ Invariant 5: REST conventions followed
  - Operation name: Valid
  - Status: ✅ PASS

### Overall Status: ✅ ALL PASS
```

### STEP R5: Generate Plan ID and Save

```
Plan ID: 20251103-143523
Analysis saved to: 20251103-143523.router-analysis.md
```

---

## Example 3: Batch Operations (Allowed)

**User Request**: "Add shareTodo and archiveTodo operations to Todo Service"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: Multiple operations, same task type
Task Type: ADD_OPERATION (batch)
Entity: Todo
Operations: [shareTodo, archiveTodo]
```

### STEP R2: Validate Coherence

```
✅ ACCEPT BATCH

Validation:
- Same task type: ADD_OPERATION ✅
- Task type allows batch: YES ✅ (from task types table)
- Same entity: Todo ✅
- No cross-entity dependencies ✅

PASS: Batch allowed
```

### STEP R3: Build Dependency Graph

```markdown
## Task Breakdown

**Root Task**: ADD_OPERATION (Batch) - Add operations to Todo Service
**Entity**: Todo
**Operations**: shareTodo, archiveTodo
**Coherence**: ✅ PASS (batch allowed)

### Task Hierarchy

1. ADD_OPERATION: shareTodo [ID: 1]
   - Dependencies: none
   - Handler: task-types/ADD_OPERATION.MD

2. ADD_OPERATION: archiveTodo [ID: 2]
   - Dependencies: [1] (sequential execution)
   - Handler: task-types/ADD_OPERATION.MD

### Execution Order

**Sequential**: 
1. shareTodo
2. archiveTodo (after 1)

**Total Estimated Tasks**: ~20-30
```

Continues to R4, R4.5, R5...

---

## Example 4: Multiple Services (Rejected)

**User Request**: "Create Todo Service and User Service"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: Multiple services
Task Type: CREATE_SERVICE (multiple)
Entities: [Todo, User]
```

### STEP R2: Validate Coherence

```
❌ REJECT

Validation:
- Same task type: CREATE_SERVICE ✅
- Task type allows batch: NO ❌ (from task types table)
- Multiple root tasks detected ❌

FAIL: Batch not allowed for CREATE_SERVICE
```

### Present Rejection

```markdown
❌ **TASK INCOHERENT**

**Your request**: "Create Todo Service and User Service"

**Detected tasks**:
1. CREATE_SERVICE: Todo
2. CREATE_SERVICE: User

**Why rejected**: 
- Same task type (CREATE_SERVICE) but Allow Batch = NO
- Multiple CREATE_SERVICE tasks must be done separately
- Each service requires separate approval workflow

**Recommendation**:
Submit as separate requests:
1. "Create Todo Service"
2. "Create User Service"
```

**Router workflow ends** - no plan-id generated.

---

## Example 5: Mixed Task Types (Rejected)

**User Request**: "Add deleteTodo and implement observability"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: Mixed intents
Task Types: [ADD_OPERATION, IMPLEMENT_OBSERVABILITY]
```

### STEP R2: Validate Coherence

```
❌ REJECT

Validation:
- Different task types: ADD_OPERATION vs IMPLEMENT_OBSERVABILITY ❌
- Different scopes: entity-level vs system-level ❌
- Different layers: feature vs infrastructure ❌

FAIL: Cannot batch different task types
```

### Present Rejection

```markdown
❌ **TASK INCOHERENT**

**Your request**: "Add deleteTodo and implement observability"

**Detected tasks**:
1. ADD_OPERATION: deleteTodo (Entity: Todo)
2. IMPLEMENT_OBSERVABILITY: system-wide

**Why rejected**: 
- Different task types
- Different architectural layers
- Cannot be batched

**Recommendation**:
Submit as separate requests:
1. "Add deleteTodo operation to Todo Service"
2. "Implement observability"
```

**Router workflow ends** - no plan-id generated.

---

## Example 6: Ambiguous Request

**User Request**: "Add that sharing feature we discussed"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: Unclear
Task Type: Possibly ADD_OPERATION
Entity: Unknown
Operation: Unknown ("sharing feature")
```

### Present Ambiguity

```markdown
⚠️ **REQUEST AMBIGUOUS**

**Your request**: "Add that sharing feature we discussed"

**Ambiguity**: 
- Entity/Service not specified
- Operation name not clear
- Context missing

**Please clarify**:
Provide entity and operation name.

Format: "Add {operationName} operation to {Entity} Service"

Example: "Add shareTodo operation to Todo Service"
```

**Router workflow pauses** - waiting for clarification.

User clarifies → Restart from R1

---

## Example 7: Refactor Request

**User Request**: "Refactor authentication module"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: "Refactor {component}"
Task Type: REFACTOR
Component: authentication module
```

### STEP R2: Validate Coherence

```
✅ PASS
- Single refactor task
- Clear component
- No subtasks
```

### STEP R3-R5

Continues with analysis, generates plan-id.

**Note**: Router doesn't know what refactoring entails (extraction, renaming, etc.). Task-type handler owns that.

---

## Example 8: Undetectable Intent

**User Request**: "Help me with the system"

**ROUTER.NEW.MD Processing**:

### STEP R1: Analyze Request

```
Pattern detected: None
Task Type: UNDETECTABLE
Intent: Unclear
```

### STEP R2: Validate Coherence

```
⚠️ WARNING
- Cannot determine clear task type
- Default to UNDETECTABLE
- Will require interactive clarification
```

### STEP R3-R5

Continues with UNDETECTABLE task type, generates plan-id.

Execution will use UNDETECTABLE handler which will clarify with user.

---

## Example 9: Invariant Failure

**User Request**: "Create Todo Service"

**ROUTER.NEW.MD Processing**:

R1-R4 proceed normally, user confirms.

### STEP R4.5: Validate Invariants

```markdown
{Loads: task-types/CREATE_SERVICE.invariant.md}

## Invariant Validation Report

**Task Type**: CREATE_SERVICE

### Checks

- ✅ Invariant 1: Entity name specified
  - Status: ✅ PASS

- ❌ Invariant 3: No conflicting service exists
  - Found: TodoService.ts already exists
  - Status: ❌ FAIL

### Overall Status: ❌ FAILED
```

### Handle Failure

```markdown
❌ **INVARIANT VALIDATION FAILED**

**Issue**: Conflicting service already exists

**Details**:
- TodoService.ts found in server/service/
- Cannot create service that already exists

**Options**:
1. Use different entity name: "Create Task Service"
2. Add operations to existing: "Add {operation} to Todo Service"
3. Override (not recommended): Reply "override"

Please choose an option.
```

**Router workflow pauses** - waiting for user decision.

---

## Key Points

1. **ROUTER.NEW.MD handles full analysis** (R1-R5)
2. **No task-type implementation knowledge** - only classifications
3. **Coherence validation** - ensures requests are single logical units
4. **Invariant validation** - ensures required information present
5. **Plan ID generation** - creates unique identifier
6. **Review breakpoint** - ends after saving, waits for user execution

---

## For Delegation Examples

See `ROUTER.examples.md` for:
- How ROUTER.MD delegates to ROUTER.NEW.MD
- How ROUTER.MD handles plan-ids
- Routing patterns and decisions

**This file covers analysis workflow only.**

---

**End of Router NEW Analysis Examples**

