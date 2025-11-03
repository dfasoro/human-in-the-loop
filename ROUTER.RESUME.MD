# Task Router - RESUME Plan Analysis

## Purpose

This router handles **RESUMING or REVIEWING existing plan analysis** - when a plan-id exists but execution hasn't started or needs re-analysis.

**This is delegated to by ROUTER.MD when user wants to review/modify an existing router analysis.**

---

## When This Router Is Used

**Trigger Patterns**:
- "Review plan {plan-id}"
- "Show plan {plan-id}"
- "Modify analysis {plan-id}"
- "Update plan {plan-id}"
- Any router-level interaction with existing plan

**NOT Used For**:
- "Execute plan {plan-id}" → Use task-type NEW executor
- "Resume plan {plan-id}" → Use task-type RESUME executor (if execution already started)
- New requests → Use ROUTER.NEW.MD

---

## Router Resume Protocol

### STEP RR1: Load Existing Plan

**Input**: Plan ID from user request

**Actions**:

1. **Load plan registry**:
   ```
   Read: implementation-plans/plan-registry.json
   ```

2. **Find plan entry**:
   - Search for plan with matching planId
   - Extract file paths and metadata

3. **Load router analysis**:
   ```
   Read: implementation-plans/{plan-id}.router-analysis.md
   ```

4. **Check plan status**:
   - `analysis_complete` - Router finished, not yet executed
   - `in_progress` - Execution started (wrong router, redirect to task-type RESUME)
   - `paused` - Execution paused (wrong router, redirect to task-type RESUME)
   - `completed` - Already done (inform user)
   - `failed` - Previously failed (offer re-analysis)

**Validation**:
```typescript
// Agent must verify:
1. Plan ID exists in registry
2. Router analysis file exists and is readable
3. Status is appropriate for router-level interaction
```

**Output**:
- Loaded router analysis
- Plan metadata
- Current status

---

### STEP RR2: Present Current Analysis

**Purpose**: Show user the current router analysis

**Presentation Format**:

```markdown
📋 **PLAN ANALYSIS REVIEW**

**Plan ID**: {plan-id}
**Created**: {ISO datetime}
**Status**: {status}

---

## Original Request

"{original user request}"

---

## Current Analysis

**Task Type**: {TASK_TYPE}
**Primary Entity**: {Entity}
**Coherence**: {PASS/FAIL/WARNING}
**Invariants**: {ALL_PASS/PARTIAL_PASS/FAILED/OVERRIDDEN}

---

## Task Hierarchy

{Show hierarchy from analysis}

---

## Execution Order

{Show execution order from analysis}

---

## Options

What would you like to do?

1. **"Execute plan {plan-id}"** - Begin execution with this analysis
2. **"Modify {aspect}"** - Change something in the analysis
3. **"Re-analyze"** - Start router analysis from scratch
4. **"Cancel plan {plan-id}"** - Discard this plan
5. **"Export analysis"** - Get the analysis as a document

---

💡 **Tip**: If analysis looks good, proceed with "Execute plan {plan-id}"
```

**Wait for user response**

---

### STEP RR3: Handle User Action

**Purpose**: Execute the user's chosen action

**Actions Based on User Response**:

#### 1. Execute Plan
```
User: "Execute plan {plan-id}"

→ Confirm readiness
→ End router workflow
→ User will invoke task-type NEW executor next
```

#### 2. Modify Analysis
```
User: "Modify {aspect}" or "Change {something}"

→ Identify what needs modification:
  - Task type
  - Entity name
  - Subtasks
  - Coherence assessment
  - Invariants

→ Re-run relevant router steps:
  - If task type changed: Re-run R1, R2, R3, R4.5, R5
  - If subtasks changed: Re-run R3, R4, R4.5, R5
  - If invariants need re-check: Re-run R4.5, R5

→ Update router analysis file
→ Update plan registry (updatedAt timestamp)
→ Present updated analysis
→ Get user confirmation
```

#### 3. Re-analyze
```
User: "Re-analyze"

→ Keep same plan-id
→ Delete old router analysis
→ Run ROUTER.NEW workflow (R1-R5)
→ Overwrite {plan-id}.router-analysis.md
→ Update plan registry
→ Present new analysis
```

#### 4. Cancel Plan
```
User: "Cancel plan {plan-id}"

→ Confirm cancellation
→ Update plan registry status to "cancelled"
→ Optionally archive or delete analysis files
→ Confirm to user
```

#### 5. Export Analysis
```
User: "Export analysis"

→ Read router analysis file
→ Format for display or download
→ Present to user
→ Return to options menu
```

---

### STEP RR4: Update and Save Changes

**Purpose**: Persist any modifications made to the analysis

**Actions** (if modifications were made):

1. **Update router analysis file**:
   - Overwrite `implementation-plans/{plan-id}.router-analysis.md`
   - Include modification timestamp
   - Add modification log entry

2. **Update plan registry**:
   ```json
   {
     "planId": "{plan-id}",
     "updatedAt": "{new ISO datetime}",
     "metadata": {
       "modificationsCount": {increment},
       "lastModification": "{what was changed}"
     }
   }
   ```

3. **Report to user**:
   ```markdown
   ✅ **ANALYSIS UPDATED**
   
   **Plan ID**: {plan-id}
   **Last Modified**: {ISO datetime}
   **Changes**: {summary of what changed}
   
   📄 **Updated analysis saved to**: 
   `implementation-plans/{plan-id}.router-analysis.md`
   
   ---
   
   🎯 **Ready for Execution**
   
   When ready to begin, say:
   ```
   Execute plan {plan-id}
   ```
   ```

**Storage Artifacts**:
- Updated `implementation-plans/{plan-id}.router-analysis.md`
- Updated `implementation-plans/plan-registry.json`

---

## Self-Confirmation Checklist

### After STEP RR1 (Load):
- [ ] Plan ID found in registry
- [ ] Router analysis file loaded successfully
- [ ] Status appropriate for router interaction
- [ ] All metadata extracted

### After STEP RR2 (Present):
- [ ] Analysis presented clearly
- [ ] All key information shown
- [ ] Options clearly stated
- [ ] User response received

### After STEP RR3 (Action):
- [ ] User action identified
- [ ] Appropriate steps executed
- [ ] Validation performed (if modifications)
- [ ] User confirmation received (if needed)

### After STEP RR4 (Save):
- [ ] Files updated if modifications made
- [ ] Plan registry updated
- [ ] Timestamps current
- [ ] User notified of changes

---

## Special Cases

### Plan Already Executing

If plan status is `in_progress` or `paused`:

```markdown
⚠️ **PLAN ALREADY EXECUTING**

**Plan ID**: {plan-id}
**Status**: {in_progress/paused}

This plan has already started execution. Router-level modifications are not available.

**Options**:
1. **"Resume plan {plan-id}"** - Continue execution from last checkpoint
2. **"Show progress {plan-id}"** - View execution progress
3. **"Cancel execution {plan-id}"** - Stop and reset to analysis phase

---

💡 Use task-type RESUME functionality for execution-level interactions.
```

### Plan Already Completed

If plan status is `completed`:

```markdown
✅ **PLAN COMPLETED**

**Plan ID**: {plan-id}
**Completed**: {ISO datetime}

This plan has already been successfully executed.

**Options**:
1. **"View results {plan-id}"** - See implementation artifacts
2. **"Create similar plan"** - Use this as template for new plan
3. **"Archive plan {plan-id}"** - Move to archive

---

💡 Completed plans cannot be modified or re-executed.
```

### Plan Failed

If plan status is `failed`:

```markdown
❌ **PLAN FAILED**

**Plan ID**: {plan-id}
**Failed At**: {ISO datetime}
**Error**: {error message from notes}

This plan encountered an error during execution.

**Options**:
1. **"Re-analyze {plan-id}"** - Create new analysis with same plan-id
2. **"Resume plan {plan-id}"** - Attempt to continue from failure point
3. **"Create new plan"** - Start fresh with new plan-id

---

💡 Review the failure details before deciding how to proceed.
```

---

## Error Handling

### Plan Not Found
```markdown
❌ **PLAN NOT FOUND**

Plan ID '{plan-id}' does not exist.

**Available plans**:
{List recent plans from registry}

**Options**:
1. Check plan ID spelling
2. List all plans: "list plans"
3. Create new plan with your request
```

### File Corruption
```markdown
❌ **ANALYSIS FILE CORRUPTED**

The router analysis file for plan '{plan-id}' cannot be read.

**Options**:
1. **"Re-analyze {plan-id}"** - Recreate analysis (if original request available)
2. **"Cancel plan {plan-id}"** - Discard and start new
3. Contact support with plan-id
```

### Invalid Status Transition
```markdown
⚠️ **INVALID OPERATION**

Cannot perform '{requested-action}' on plan with status '{current-status}'.

**Current Status**: {status}
**Allowed Actions**: {list valid actions for this status}
```

---

## Modification Log

When analysis is modified, append to the router analysis file:

```markdown
---

## Modification History

### Modification 1
**Timestamp**: {ISO datetime}
**Changed**: {what was modified}
**Reason**: {user's explanation or "User requested"}
**Changed By**: Human review

### Modification 2
**Timestamp**: {ISO datetime}
**Changed**: {what was modified}
**Reason**: {explanation}
**Changed By**: Human review
```

---

## End of RESUME Router Workflow

**This router ends when**:
- User chooses to execute plan → They will invoke task-type executor
- User is satisfied with review → Workflow complete
- User cancels plan → Plan marked cancelled
- User needs to create new plan → Redirect to ROUTER.NEW

**No automatic handoff to task handlers.**

