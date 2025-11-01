# Memory & Restartability System Guide

## 🎯 Overview

The agentic workflow system now includes **full memory and restartability**, enabling workflows to:
- ✅ **Resume from interruptions** (crashes, timeouts, manual stops)
- ✅ **Track all progress** with detailed task lists
- ✅ **Skip completed work** when resuming
- ✅ **Audit trail** of every action taken
- ✅ **Parallel workflows** without conflicts (unique plan IDs)

---

## 🚀 Quick Start

### Starting a New Workflow

```
USER: "Create a Todo Service"

AGENT:
📋 Plan ID: 20251101-143022
✅ Created implementation plan
✅ Starting workflow...

STEP 1: Create Service Requirements...
```

The agent automatically:
1. Generates a unique Plan ID (timestamp-based)
2. Creates two tracking files:
   - `implementation-plans/20251101-143022-implementation-plan.md` (task checklist)
   - `implementation-plans/20251101-143022-implementation-notes.md` (detailed log)
3. Updates these files as work progresses

### Resuming a Workflow

```
USER: "Resume workflow 20251101-143022"

AGENT:
📋 Loading plan 20251101-143022...
📋 Progress: 46.2% (24/52 tasks complete)
📋 Resuming from Task 4.3.1: Creating list models for listTodos operation

Continuing workflow...
```

The agent:
1. Loads the existing plan
2. Identifies the first incomplete task
3. Validates prerequisites are complete
4. Continues from where it left off

---

## 📋 Implementation Plan Structure

### Plan ID Format

**Format**: `YYYYMMDD-HHmmss`
- Example: `20251101-143022`
- Timestamp: November 1, 2025 at 14:30:22 (2:30:22 PM)

### Task ID Scheme

- **Top-level**: `1`, `2`, `3`, `4`, `5`
- **Sub-tasks**: `1.1`, `1.2`, `1.3`
- **Sub-sub-tasks**: `1.1.1`, `1.1.2`, `1.1.3`
- **Dynamic tasks**: Appended as discovered (e.g., `4.7`, `4.8`)

### Task Status Indicators

| Symbol | Meaning | Description |
|--------|---------|-------------|
| `[ ]` | Pending | Task not started |
| `[⏳]` | In Progress | Currently executing |
| `[X]` | Complete | Successfully finished |
| `[!]` | Failed | Error occurred |
| `[⏸️]` | Paused | Awaiting human input |

### Completion Summaries

Each completed task includes a concise summary (1-3 sentences):

```markdown
- [X] 1.1 Create requirements/todo-requirements.md
  > Created todo-requirements.md with 8 fields and 6 operations
```

---

## 📝 Files Generated

### Implementation Plan File

**Location**: `implementation-plans/{timestamp}-implementation-plan.md`

**Contents**:
- Workflow metadata (name, timestamp, status)
- High-level tasks (major milestones)
- Detailed tasks (specific actions with IDs)
- Task statuses (checkboxes)
- Completion summaries
- Progress summary (total, completed, percentage)

**Example**:
```markdown
# Implementation Plan: Create Todo Service

**Plan ID**: 20251101-143022
**Created**: 2025-11-01T14:30:22Z
**Workflow**: Create Todo Service
**Status**: In Progress

## Tasks

### High-Level Tasks
- [X] 1. Create Service Requirements
- [X] 2. Decompose into Operation Requirements
- [⏳] 3. Create Base Service Structure
- [ ] 4. Implement Operations
- [ ] 5. Final Integration Report

### Detailed Tasks

#### Service Requirements (Task 1)
- [X] 1.1 Create requirements/todo-requirements.md
  > Created with 8 fields and 6 operations
- [X] 1.2 Document entity, fields, operations
  > Documented Todo entity with user scoping
...

## Summary
**Total Tasks**: 52
**Completed**: 10
**Remaining**: 42
**Progress**: 19.2%
```

### Implementation Notes File

**Location**: `implementation-plans/{timestamp}-implementation-notes.md`

**Contents**:
- Chronological log of task completions
- Timestamp for each action
- Detailed summaries (1-3 sentences per task)
- Error messages and failures
- Human approval events

**Example**:
```markdown
# Implementation Notes: Create Todo Service

**Plan ID**: 20251101-143022
**Created**: 2025-11-01T14:30:22Z

---

## Task 1.1: Created Service Requirements Document

**Timestamp**: 2025-11-01T14:30:45Z
**Status**: Completed ✅

Created `requirements/todo-requirements.md` with complete Todo entity definition.
8 fields, 6 operations, user-scoped.

---

## Task 1.4: Human Approval Received

**Timestamp**: 2025-11-01T14:32:15Z
**Status**: Completed ✅

Human approved service requirements. Proceeding to operation requirements.

---
```

---

## 🔄 Workflow Lifecycle

### 1. Initialization (STEP 0)

**New Workflow**:
```
USER: "Create a Todo Service"

AGENT:
1. Generate Plan ID: 20251101-143022
2. Create plan file: implementation-plans/20251101-143022-implementation-plan.md
3. Create notes file: implementation-plans/20251101-143022-implementation-notes.md
4. Report Plan ID to user
5. Continue to STEP 1
```

**Resume Workflow**:
```
USER: "Resume workflow 20251101-143022"

AGENT:
1. Load plan file: implementation-plans/20251101-143022-implementation-plan.md
2. Parse all task statuses
3. Find first incomplete task [ ]
4. Validate prerequisites
5. Jump to that task
```

### 2. Task Execution Pattern

**Before Starting Task**:
1. Load implementation plan
2. Check if already complete [X] → Skip
3. Mark as in progress [⏳]
4. Expand with detailed subtasks (if needed)

**During Task Execution**:
1. As each subtask completes → Mark [X] with summary
2. Add entry to implementation notes
3. If awaiting human input → Mark [⏸️]

**After Task Completion**:
1. Mark all subtasks [X]
2. Mark high-level task [X]
3. Update progress percentage
4. Write completion note
5. Save both files

**On Failure**:
1. Mark task [!]
2. Add detailed error to notes
3. Halt workflow
4. Report to human with Plan ID for resume

### 3. Resumption Logic

**Agent Actions When Resuming**:

```
1. Load Plan File
   └─ Parse task statuses

2. Find First Incomplete Task
   └─ Search for first [ ] checkbox

3. Validate Prerequisites
   └─ Ensure all prior tasks are [X]

4. Resume from That Task
   └─ Skip all [X] tasks, start at [ ]

5. Continue Normally
   └─ Update plan as workflow progresses
```

**Example**:
```
Tasks:
- [X] 1. Create Service Requirements       ← Skip
- [X] 2. Decompose Operations             ← Skip
- [X] 3. Base Schema                      ← Skip
- [ ] 4. Implement Operations             ← RESUME HERE
  - [X] 4.1 createTodo                    ← Skip
  - [X] 4.2 getTodoById                   ← Skip
  - [ ] 4.3 listTodos                     ← Start here
  - [ ] 4.4 updateTodo
  - [ ] 4.5 deleteTodo

Agent: "Resuming from Task 4.3: Implement listTodos operation"
```

---

## 🛠️ Usage Examples

### Example 1: Full Workflow with Interruption

**Session 1 (Initial Work)**:
```
USER: "Create a Todo Service"

AGENT:
📋 Plan ID: 20251101-143022
✅ STEP 0: Plan initialized
✅ STEP 1: Service requirements created
⏸️  Awaiting human approval...

USER: "Approved"

AGENT:
✅ STEP 1: Complete
✅ STEP 2: Operation requirements created
⏸️  Awaiting batch approval...

USER: "Approved"

AGENT:
✅ STEP 2: Complete
✅ STEP 3: Base schema created
🔄 STEP 4: Implementing operations...
  ✅ 4.1 createTodo complete
  ✅ 4.2 getTodoById complete
  🔄 4.3 listTodos in progress...

[Connection timeout / Crash / Manual stop]
```

**Session 2 (Resume)**:
```
USER: "Resume workflow 20251101-143022"

AGENT:
📋 Loading plan 20251101-143022...
📋 Found 24/52 tasks complete (46.2%)
📋 Resuming from Task 4.3.1: Creating list models

🔄 STEP 4.3: Continuing listTodos implementation...
  ✅ 4.3.1 List models created
  ✅ 4.3.2 Repository method added
  ✅ 4.3.3 Service method added
  ✅ 4.3.4 Route created
  ✅ 4.3.5 Integration check passed
✅ Task 4.3 complete

🔄 Continuing with remaining operations...
  ✅ 4.4 updateTodo complete
  ✅ 4.5 deleteTodo complete
  ✅ 4.6 toggleComplete complete

✅ STEP 4: All operations implemented
✅ STEP 5: Final integration report
⏸️  Awaiting final approval...

USER: "Approved"

AGENT:
✅ Workflow Complete!
📋 Plan ID: 20251101-143022
📊 52/52 tasks complete (100%)
```

### Example 2: Checking Progress

```bash
# View current plan status
cat implementation-plans/20251101-143022-implementation-plan.md

# Check progress summary
grep "Progress:" implementation-plans/20251101-143022-implementation-plan.md

# View detailed notes
cat implementation-plans/20251101-143022-implementation-notes.md

# List all plans
ls -lt implementation-plans/*.md | grep plan
```

### Example 3: Multiple Parallel Workflows

```
Session A:
USER: "Create a Todo Service"
AGENT: 📋 Plan ID: 20251101-143022

Session B:
USER: "Create a Project Service"
AGENT: 📋 Plan ID: 20251101-150315

Both workflows run independently with separate plan IDs!
```

---

## 📊 Progress Tracking

### Real-Time Progress Summary

Every plan file includes a progress summary:

```markdown
## Summary

**Total Tasks**: 52
**Completed**: 24
**Remaining**: 28
**Progress**: 46.2%
**Current Task**: 4.3.1 - Creating list models for listTodos operation
```

This is updated after every task completion.

### Task Hierarchy

Plans show both high-level milestones and granular subtasks:

```markdown
### High-Level Tasks (Milestones)
- [X] 1. Create Service Requirements         ← Milestone
- [X] 2. Decompose into Operation Requirements
- [⏳] 3. Create Base Service Structure      ← Current milestone
- [ ] 4. Implement Operations
- [ ] 5. Final Integration Report

### Detailed Tasks
#### Base Service Structure (Task 3)
- [X] 3.1 Create todosTable in schema.ts     ← Granular task
- [⏳] 3.2 Export Todo and TodoInsert types  ← Current task
- [ ] 3.3 Verify compilation
```

---

## 🔍 Audit Trail

### Implementation Notes Log

Every action is logged with:
- **Task ID**
- **Timestamp** (ISO 8601)
- **Status** (Completed ✅, Failed ❌, Awaiting ⏸️)
- **Summary** (1-3 sentences)

**Example**:
```markdown
## Task 4.1.5: Integration Check for createTodo

**Timestamp**: 2025-11-01T14:45:48Z
**Status**: Completed ✅

Verified complete flow from request to response.
Business Rules Verification Table created.
All invariants satisfied.
```

### Business Rules Verification

Integration checks include detailed verification tables:

```markdown
Business Rules Verification:
| Business Rule | Code Location | Verified |
|---------------|---------------|----------|
| title max 200 chars | todoModels.ts:CreateTodoRequestSchema | ✅ |
| userId auto-set | TodoRepository.createTodoForUser | ✅ |
| User scoping enforced | executeInsertForUser | ✅ |
```

---

## 🎯 Best Practices

### For Users

1. **Always note the Plan ID** when starting a workflow
2. **Use the Plan ID** to resume interrupted workflows
3. **Check progress** before resuming (`cat` the plan file)
4. **Don't delete plan files** - they're your audit trail
5. **Archive completed plans** periodically

### For Agents

1. **Always create plan at STEP 0**
2. **Update plan after every subtask**
3. **Check completion status** before executing tasks
4. **Skip completed tasks** when resuming
5. **Validate prerequisites** before starting a task
6. **Write concise summaries** (1-3 sentences max)
7. **Log all human approvals** in notes
8. **Mark failures clearly** [!] with error details

---

## 🔧 Troubleshooting

### "Plan not found" Error

```
USER: "Resume workflow 20251101-999999"

AGENT: ❌ Plan ID '20251101-999999' not found

Available plans:
- 20251101-143022 (Create Todo Service) - In Progress
- 20251101-150315 (Create Project Service) - Completed
```

**Solution**: Use a valid Plan ID from the list.

### Workflow Already Complete

```
USER: "Resume workflow 20251101-143022"

AGENT:
📋 Loading plan 20251101-143022...
✅ All tasks complete (52/52)
📊 Status: Completed

No action needed. Workflow already finished.
```

**Solution**: Start a new workflow or choose a different Plan ID.

### Corrupted Plan File

If a plan file is corrupted:
1. Check the implementation notes file (has more detail)
2. Manually review the last completed task
3. Start a new workflow from last known good state
4. Move corrupted file to archive for debugging

---

## 📚 Related Documentation

- **`server/AGENTS.MD`**: Complete workflow system documentation
- **`implementation-plans/README.md`**: Directory structure and conventions
- **`implementation-plans/EXAMPLE-*.md`**: Example plan and notes files

---

## 🎉 Benefits

### For Users
- ✅ **No lost work** - Resume anytime
- ✅ **Visibility** - See exactly what's done
- ✅ **Confidence** - Audit trail of all actions
- ✅ **Control** - Can restart from specific points

### For Agents
- ✅ **Stateful** - Remember progress across sessions
- ✅ **Efficient** - Skip completed work
- ✅ **Reliable** - Handle interruptions gracefully
- ✅ **Debuggable** - Clear logs for troubleshooting

### For System
- ✅ **Resilient** - Survives crashes/timeouts
- ✅ **Scalable** - Multiple workflows in parallel
- ✅ **Maintainable** - Easy to understand progress
- ✅ **Auditable** - Complete history of all actions

