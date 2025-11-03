# Task Router - NEW Plan Creation

## Purpose

This router handles **NEW user task requests** - when no plan-id exists. It performs complete analysis, validation, and creates a plan ID.

**This is delegated to by ROUTER.MD when no plan-id is detected in the user request.**

---

## When This Router Is Used

**Trigger Patterns**:
- "Create a {Entity} Service"
- "Add {operation} to {Service}"
- "Refactor {component}"
- Any request WITHOUT a plan-id

**NOT Used For**:
- "Execute plan {plan-id}" → Use task-type executor
- "Resume plan {plan-id}" → Use ROUTER.RESUME.MD
- Plan already exists → Use ROUTER.RESUME.MD

---

## Router Execution Protocol

### STEP R1: Analyze User Request

**Input**: Raw user request (no plan-id present)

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
- Task type has **Allow Batch = YES**
- All tasks share same entity/scope

**❌ REJECT if**:
- Multiple root tasks of **DIFFERENT** task types
- Multiple root tasks of **SAME task type with Allow Batch = NO**
- Subtasks span different services
- Circular dependencies detected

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
   
   1.2. {SUBTASK_2_TYPE}: {Operation2} [ID: 1.2]
        - Dependencies: [root]

### Execution Order

**Sequential** (all tasks execute in order):
1. root (must complete first)
2. Then 1.1 (after root)
3. Then 1.2 (after 1.1)

**Total Estimated Tasks**: ~{number}
```

---

### STEP R4: Present Breakdown for Confirmation

**Purpose**: Get explicit user approval before proceeding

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

⏱️ **Estimated Duration**: {estimate}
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

**Wait for user confirmation before proceeding to R4.5**

---

### STEP R4.5: Validate Task-Type Invariants

**Purpose**: Ensure all required information for the detected task type is present

**Actions**:

1. **Load task-type invariant file**:
   ```
   Read: task-types/{TASK_TYPE}.invariant.md
   ```

2. **Validate each invariant** specified for the task type:
   - Check that all required information is present
   - Verify data format and validity
   - Confirm no conflicts with existing codebase
   - Validate scope and constraints

3. **Create validation report**:
   ```markdown
   ## Invariant Validation Report
   
   **Task Type**: {TASK_TYPE}
   **Timestamp**: {ISO timestamp}
   
   ### Checks
   
   - ✅ Invariant 1: {Name}
     - {Details}
     - Status: ✅ PASS / ❌ FAIL
   
   - ✅ Invariant 2: {Name}
     - {Details}
     - Status: ✅ PASS / ❌ FAIL
   
   ### Overall Status
   
   **Status**: ✅ ALL PASS / ⚠️ PARTIAL PASS / ❌ FAILED
   **Ready for Execution**: YES / NO
   ```

4. **Handle validation results**:

   **If ALL PASS**:
   - Continue to R5 (Generate Plan ID and Store)
   
   **If ANY FAIL**:
   - Present validation report to user
   - Explain what information is missing/invalid
   - Request clarification or additional information
   - Options:
     - User provides missing information → Re-validate → Continue
     - User requests "override" → Mark as overridden → Continue with warning
     - User cancels → End workflow

**For detailed invariant definitions**, see:
- `task-types/CREATE_SERVICE.invariant.md`
- `task-types/ADD_OPERATION.invariant.md`
- `task-types/REFACTOR.invariant.md`
- `task-types/UNDETECTABLE.invariant.md`

---

### STEP R5: Generate Plan ID and Store Analysis to Memory

**Purpose**: Generate unique plan ID and create permanent record

**Actions**:

1. **Generate Plan ID**:
   ```
   Format: YYYYMMDD-HHmmss
   Example: 20251103-143022
   Use current timestamp in UTC
   ```

2. **Create Router Analysis File**:
   - Filename: `implementation-plans/{plan-id}.router-analysis.md`
   
   **Content**:
   ```markdown
   # Router Analysis
   
   **Plan ID**: {plan-id}
   **Created**: {ISO datetime}
   **User Request**: "{original request}"
   **Detected Task Type**: {TASK_TYPE}
   **Primary Entity/Component**: {Name}
   **Coherence Check**: {PASS/FAIL/WARNING}
   
   ---
   
   ## Task Hierarchy
   
   {Copy from STEP R3}
   
   ---
   
   ## Execution Order
   
   {Copy from STEP R3}
   
   ---
   
   ## User Confirmation
   
   **Status**: CONFIRMED
   **Timestamp**: {ISO timestamp}
   **User Response**: "{user's confirmation message}"
   
   ---
   
   ## Invariant Validation
   
   {Copy validation report from STEP R4.5}
   
   ---
   
   ## Handler Assignment
   
   **Primary Handler**: task-types/{TASK_TYPE}.MD
   **Allow Batch**: {YES / NO}
   **Task Type File**: 
     - For NEW execution: task-types/{TASK_TYPE}.NEW.MD
     - For RESUME: task-types/{TASK_TYPE}.RESUME.MD
   
   ---
   
   ## Next Steps
   
   **Human Action Required**:
   
   To begin execution, use:
   ```
   "Execute plan {plan-id}"
   ```
   
   Or to resume after interruption:
   ```
   "Resume plan {plan-id}"
   ```
   
   **Router Phase Complete** ✅
   
   This analysis is now committed to memory. Execution will begin when you're ready.
   ```

3. **Update Plan Registry**:
   ```json
   {
     "planId": "{plan-id}",
     "taskType": "{TASK_TYPE}",
     "entity": "{Entity}",
     "status": "analysis_complete",
     "createdAt": "{ISO datetime}",
     "updatedAt": "{ISO datetime}",
     "files": {
       "routerAnalysis": "implementation-plans/{plan-id}.router-analysis.md",
       "implementationPlan": null,
       "implementationNotes": null
     },
     "userRequest": "{original request}",
     "metadata": {
       "coherenceStatus": "{PASS/FAIL/WARNING}",
       "invariantsStatus": "{ALL_PASS/PARTIAL_PASS/FAILED/OVERRIDDEN}",
       "allowBatch": {true/false},
       "subtaskCount": {number}
     }
   }
   ```

4. **Report to User**:
   ```markdown
   ✅ **ROUTER ANALYSIS COMPLETE**
   
   **Plan ID**: {plan-id}
   **Task Type**: {TASK_TYPE}
   **Primary Entity**: {Name}
   **Invariants**: ✅ ALL PASS
   
   📄 **Analysis saved to**: 
   `implementation-plans/{plan-id}.router-analysis.md`
   
   ---
   
   🎯 **Ready for Execution**
   
   When you're ready to begin, say:
   ```
   Execute plan {plan-id}
   ```
   
   Or review the analysis first, make any changes, and execute later.
   
   **Router phase complete.** This is your review breakpoint.
   ```

**Storage Artifacts**:
- `implementation-plans/{plan-id}.router-analysis.md`
- `implementation-plans/plan-registry.json` (updated)

---

## Self-Confirmation Checklist

### After STEP R4 (before R4.5):
- [ ] Task type identified
- [ ] Primary entity/component extracted
- [ ] All subtasks identified
- [ ] Coherence validation performed
- [ ] Dependency graph constructed
- [ ] Execution order determined
- [ ] Task estimates calculated
- [ ] Presentation formatted clearly
- [ ] User confirmation received

### After STEP R4.5 (before R5):
- [ ] Invariant file(s) read
- [ ] All invariants validated
- [ ] Validation report created
- [ ] If failed: user informed and response received
- [ ] Ready to generate plan ID

### After STEP R5 (completion):
- [ ] Plan ID generated in YYYYMMDD-HHmmss format
- [ ] Router analysis file created
- [ ] Plan registry updated
- [ ] User notified of plan ID and next steps
- [ ] Router workflow complete

---

## Error Handling

### Unknown Task Type
- Default to UNDETECTABLE
- Continue with generic analysis
- Mark in router analysis

### Incoherent Task
- Present rejection with explanation
- Suggest splitting into separate requests
- Allow override if user insists

### Invariant Validation Failure
- Present clear report of what's missing
- Request specific information
- Allow override with warning
- Do not proceed without resolution

### User Cancellation
- Save partial analysis (if desired)
- End workflow gracefully
- No plan ID generated

---

## End of NEW Router Workflow

**This router ends here. No handoff to task handlers.**

Execution begins separately when user runs: `"Execute plan {plan-id}"`

