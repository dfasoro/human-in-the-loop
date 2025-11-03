# Task Type NEW/RESUME Pattern Guide

## Overview

All task-type handlers must support two modes of operation:
- **NEW** - Starting execution with a fresh plan
- **RESUME** - Continuing execution from an interrupted plan

This enables human-in-the-loop design with review breakpoints and plan resumption.

---

## Architecture

```
task-types/
├── {TASK_TYPE}.MD                    # Main delegator (determines NEW vs RESUME)
├── {TASK_TYPE}.NEW.MD                # Fresh execution workflow
├── {TASK_TYPE}.RESUME.MD             # Resume execution workflow
├── {TASK_TYPE}.invariant.md          # Invariant definitions (unchanged)
└── {TASK_TYPE}.examples.md           # Examples (optional)
```

---

## File Responsibilities

### 1. {TASK_TYPE}.MD - Main Delegator

**Purpose**: Entry point that determines whether to delegate to NEW or RESUME

**Structure**:
```markdown
# {Task Type} Handler

## Purpose
{Brief description of what this task type handles}

## Delegation Protocol

### Input
- Plan ID (always provided by router or user)
- User request (optional, may be from router analysis)

### Decision Logic

```typescript
// Load plan from registry
const plan = loadPlan(planId);

// Check if implementation plan exists
if (plan.files.implementationPlan === null) {
  // No implementation plan yet created
  → DELEGATE TO: {TASK_TYPE}.NEW.MD
  → This is the first execution
}
else {
  // Implementation plan exists
  const implPlan = loadImplementationPlan(planId);
  
  // Check for incomplete tasks
  const incompleteTasks = findIncompleteTasks(implPlan);
  
  if (incompleteTasks.length > 0) {
    → DELEGATE TO: {TASK_TYPE}.RESUME.MD
    → Resume from first incomplete task
  }
  else {
    → ALL TASKS COMPLETE
    → Report success, no action needed
  }
}
```

### Delegation Patterns

| Scenario | Implementation Plan? | Incomplete Tasks? | Delegate To |
|----------|---------------------|-------------------|-------------|
| First execution | ❌ No | N/A | **{TASK_TYPE}.NEW.MD** |
| Interrupted execution | ✅ Yes | ✅ Yes | **{TASK_TYPE}.RESUME.MD** |
| Completed execution | ✅ Yes | ❌ No | **Report: Already Complete** |

## See Also
- {TASK_TYPE}.NEW.MD - Fresh execution workflow
- {TASK_TYPE}.RESUME.MD - Resume workflow
- {TASK_TYPE}.invariant.md - Required invariants
```

---

### 2. {TASK_TYPE}.NEW.MD - Fresh Execution

**Purpose**: Execute the task type workflow from the beginning

**Key Characteristics**:
- Receives plan-id from router (already generated)
- Loads router analysis to get task details
- Creates implementation plan
- Creates implementation notes
- Executes all workflow steps in order
- Updates plan registry as it progresses

**Structure**:
```markdown
# {Task Type} - NEW Execution

## Purpose
Execute {task type} workflow from the beginning with a new plan.

## Input Requirements
- ✅ Plan ID (from router)
- ✅ Router analysis file exists: {plan-id}.router-analysis.md
- ✅ Invariants validated (by router)
- ✅ User confirmed analysis

## Workflow Steps

### STEP 0: Initialize Implementation Plan

**Purpose**: Create implementation plan and notes files

**Input**: 
- Plan ID (from router)
- Router analysis

**Actions**:
1. Load router analysis from `{plan-id}.router-analysis.md`
2. Extract task details (task type, entity, subtasks)
3. Create `{plan-id}-implementation-plan.md`
4. Create `{plan-id}-implementation-notes.md`
5. Update plan registry:
   ```json
   {
     "files": {
       "routerAnalysis": "...",
       "implementationPlan": "{plan-id}-implementation-plan.md",
       "implementationNotes": "{plan-id}-implementation-notes.md"
     },
     "status": "in_progress"
   }
   ```

**Implementation Plan Structure**:
```markdown
# Implementation Plan: {Workflow Name}

**Plan ID**: {plan-id}
**Task Type**: {TASK_TYPE}
**Entity**: {Entity}
**Created**: {ISO datetime}
**Status**: In Progress

---

## Router Analysis

Router analysis available at: {plan-id}.router-analysis.md

---

## Tasks

### High-Level Tasks
- [ ] 1. {First major step}
- [ ] 2. {Second major step}
- [ ] 3. {Third major step}
...

### Detailed Tasks

#### {First Major Step} (Task 1)
- [ ] 1.1 {Subtask}
- [ ] 1.2 {Subtask}
...

---

## Progress

**Total Tasks**: {count}
**Completed**: 0
**Remaining**: {count}
**Progress**: 0%
```

**Output**: 
- Implementation plan created
- Plan registry updated
- Ready to begin STEP 1

---

### STEP 1-N: Execute Workflow Steps

{Define each step of the workflow}

**Pattern for Each Step**:

1. **Before Execution**:
   - Mark task as in progress in plan: `[⏳]`
   - Verify input invariants

2. **During Execution**:
   - Perform step actions
   - Update plan with subtask completions
   - Add entries to notes file

3. **After Execution**:
   - Mark task complete: `[X]`
   - Add completion summary
   - Update progress percentage
   - If human approval required: Mark as paused `[⏸️]`, wait

---

### STEP FINAL: Complete Workflow

**Actions**:
1. Mark all tasks complete
2. Update plan status to "completed"
3. Update plan registry:
   ```json
   {
     "status": "completed",
     "completedAt": "{ISO datetime}"
   }
   ```
4. Report to user

---

## Self-Confirmation Checklist

- [ ] Router analysis loaded successfully
- [ ] Implementation plan created with all tasks
- [ ] Plan registry updated
- [ ] Each step verified before execution
- [ ] Plan updated after each step
- [ ] Human approvals obtained where required
- [ ] Final status set to completed
```

---

### 3. {TASK_TYPE}.RESUME.MD - Resume Execution

**Purpose**: Continue an interrupted workflow from the last checkpoint

**Key Characteristics**:
- Loads existing implementation plan
- Identifies first incomplete task
- Validates prerequisites are complete
- Continues from checkpoint
- Does NOT re-execute completed tasks

**Structure**:
```markdown
# {Task Type} - RESUME Execution

## Purpose
Resume interrupted {task type} workflow from last checkpoint.

## Input Requirements
- ✅ Plan ID
- ✅ Router analysis exists
- ✅ Implementation plan exists: {plan-id}-implementation-plan.md
- ✅ Implementation plan has incomplete tasks

## Resume Protocol

### STEP R0: Load and Validate Plan

**Actions**:
1. Load plan registry entry
2. Verify status is "in_progress" or "paused"
3. Load implementation plan
4. Load router analysis (for context)
5. Parse all tasks and their statuses

**Validation**:
```typescript
// Must verify:
1. Implementation plan file exists
2. Plan is not "completed" or "failed"
3. At least one task is incomplete [ ]
4. Plan structure is valid
```

---

### STEP R1: Identify Resume Point

**Actions**:
1. Find first task marked as incomplete `[ ]`
2. Verify all prerequisite tasks are complete `[X]`
3. If task was in progress `[⏳]`, determine safe restart point
4. Load any partial state (if applicable)

**Resume Point Determination**:
```typescript
// Scan tasks in order
for (const task of tasks) {
  if (task.status === '[ ]') {
    // Check prerequisites
    const prereqs = getPrerequisites(task.id);
    const allComplete = prereqs.every(p => p.status === '[X]');
    
    if (allComplete) {
      → RESUME FROM: task
      break;
    }
    else {
      → ERROR: Prerequisites not complete
      → HALT and report issue
    }
  }
}
```

**Report to User**:
```markdown
📋 **RESUMING PLAN**

**Plan ID**: {plan-id}
**Task Type**: {TASK_TYPE}
**Last Updated**: {timestamp from plan}

---

## Progress

**Completed Tasks**: {count}
**Remaining Tasks**: {count}
**Progress**: {percentage}%

---

## Resume Point

**Resuming from**: Task {task-id} - {task description}

**Completed tasks** (will be skipped):
- ✅ Task 1: {description}
- ✅ Task 2: {description}
...

**Remaining tasks**:
- ⏹️ Task {n}: {description} ← STARTING HERE
- ⬜ Task {n+1}: {description}
...

---

Continuing execution...
```

---

### STEP R2: Resume Execution

**Actions**:
1. Jump to the identified resume point (task)
2. Execute that task and all subsequent tasks
3. Follow same pattern as NEW execution for each task
4. Update plan throughout

**Important**:
- Do NOT re-execute completed tasks
- Do NOT modify completed task entries (preserve history)
- Continue updating plan as normal from resume point forward

---

### STEP R3: Complete Workflow

Same as NEW execution final step.

---

## Error Handling

### Prerequisites Not Complete
```markdown
❌ **RESUME ERROR**

Cannot resume from Task {task-id} because prerequisites are not complete.

**Incomplete Prerequisites**:
- ❌ Task {prereq-id}: {description}

**Resolution**:
- Review plan manually
- Complete missing prerequisites
- Try resume again
```

### Plan Corrupted
```markdown
❌ **PLAN CORRUPTED**

Implementation plan for {plan-id} cannot be parsed.

**Options**:
1. Review plan file manually
2. Restore from backup (if available)
3. Restart with new plan
```

### Already Complete
```markdown
✅ **PLAN ALREADY COMPLETE**

Plan {plan-id} has already been fully executed.

**Completed**: {ISO datetime}
**Total Tasks**: {count}
**Status**: Completed ✅

No action needed.
```
```

---

## Task Type Examples

See the following implementations:
- `task-types/CREATE_SERVICE.MD` - Delegator
- `task-types/CREATE_SERVICE.NEW.MD` - Fresh execution
- `task-types/CREATE_SERVICE.RESUME.MD` - Resume execution

---

## Benefits of This Pattern

1. **Clear Separation**: NEW vs RESUME logic is isolated
2. **Maintainability**: Each file has single responsibility
3. **Testability**: Each mode can be tested independently
4. **Human-in-Loop**: Natural breakpoints at plan boundaries
5. **Resilience**: Plans can be interrupted and resumed reliably
6. **Auditability**: Complete history preserved in plan files

---

## Migration Guide

To migrate existing task-type handlers:

1. **Rename current handler**: 
   - `{TASK_TYPE}.MD` → `{TASK_TYPE}.NEW.MD`

2. **Create new main handler**:
   - Create `{TASK_TYPE}.MD` with delegation logic

3. **Create resume handler**:
   - Create `{TASK_TYPE}.RESUME.MD` with resume logic

4. **Update STEP 0**:
   - Modify to accept plan-id (not generate it)
   - Load router analysis instead of creating it

5. **Test both modes**:
   - Test NEW: Fresh execution
   - Test RESUME: Interrupt and resume

---

## Checklist for New Task Types

When creating a new task type:

- [ ] Create `{TASK_TYPE}.MD` delegator
- [ ] Create `{TASK_TYPE}.NEW.MD` fresh execution
- [ ] Create `{TASK_TYPE}.RESUME.MD` resume execution
- [ ] Create `{TASK_TYPE}.invariant.md` invariants
- [ ] Add to router's supported types table
- [ ] Add classification heuristics to ROUTER.NEW.MD
- [ ] Test NEW execution path
- [ ] Test RESUME execution path
- [ ] Test error handling
- [ ] Document in README

---

**End of Task Type Pattern Guide**

