# Router Examples - Delegation Patterns

**Purpose**: Examples of how ROUTER.MD delegates requests to appropriate handlers.

**Note**: This file shows **delegation logic only**. For detailed analysis workflow examples, see `ROUTER.NEW.examples.md`.

---

## Router Architecture Overview

```
ROUTER.MD (Delegation only)
    ├─→ No plan-id? → ROUTER.NEW.MD (analysis)
    ├─→ Plan-id + "review"? → ROUTER.RESUME.MD (review)
    └─→ Plan-id + "execute"? → task-types/{TASK_TYPE}.MD (execution)
```

---

## Example 1: New Request → ROUTER.NEW

**User Request**: "Create a Todo Service"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Create a Todo Service"
**Plan-ID detected**: ❌ No

**Decision**: NEW request (no existing plan-id)

**Delegation Target**: ROUTER.NEW.MD

---

📋 **NEW TASK REQUEST DETECTED**

Analyzing your request...

{ROUTER.MD ends here - delegates to ROUTER.NEW.MD}
```

**What Happens Next**:
- ROUTER.NEW.MD takes over
- Runs analysis workflow (R1-R5)
- Generates plan-id: 20251103-143022
- Saves analysis and ends

**Router's Role**: Detected new request, delegated to ROUTER.NEW.MD

---

## Example 2: New Request with Operation → ROUTER.NEW

**User Request**: "Add shareTodo operation to Todo Service"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Add shareTodo operation to Todo Service"
**Plan-ID detected**: ❌ No

**Decision**: NEW request (no existing plan-id)

**Delegation Target**: ROUTER.NEW.MD

---

📋 **NEW TASK REQUEST DETECTED**

Analyzing your request...

{ROUTER.MD ends here - delegates to ROUTER.NEW.MD}
```

**What Happens Next**:
- ROUTER.NEW.MD classifies as ADD_OPERATION
- Validates coherence, builds graph, etc.
- Generates plan-id and saves

**Router's Role**: Detected new request, delegated to ROUTER.NEW.MD

---

## Example 3: Review Existing Plan → ROUTER.RESUME

**User Request**: "Review plan 20251103-143022"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Review plan 20251103-143022"
**Plan-ID detected**: ✅ Yes - 20251103-143022
**Action verb**: "review"

**Decision**: Review request for existing plan

**Delegation Target**: ROUTER.RESUME.MD

---

📋 **EXISTING PLAN DETECTED**

**Plan ID**: 20251103-143022

Loading plan analysis...

{ROUTER.MD ends here - delegates to ROUTER.RESUME.MD}
```

**What Happens Next**:
- ROUTER.RESUME.MD loads the plan
- Presents analysis to user
- Offers options (execute, modify, etc.)

**Router's Role**: Detected plan-id + review intent, delegated to ROUTER.RESUME.MD

---

## Example 4: Execute Plan → Task-Type Handler

**User Request**: "Execute plan 20251103-143022"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Execute plan 20251103-143022"
**Plan-ID detected**: ✅ Yes - 20251103-143022
**Action verb**: "execute"

**Decision**: Execution request (NOT router responsibility)

---

📋 **EXECUTION REQUEST DETECTED**

**Plan ID**: 20251103-143022

Router analysis phase is complete. Loading task-type handler...

{Load router analysis: 20251103-143022.router-analysis.md}
{Extract task type: CREATE_SERVICE}

**Task Type**: CREATE_SERVICE
**Handler**: task-types/CREATE_SERVICE.MD

{ROUTER.MD ends here - informs user, does NOT delegate}
```

**What Happens Next**:
- Task-type handler (CREATE_SERVICE.MD) takes over
- Execution workflow begins
- Router is not involved

**Router's Role**: Detected execution request, informed user of handler, ended workflow

---

## Example 5: Modify Existing Plan → ROUTER.RESUME

**User Request**: "Modify plan 20251103-143022"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Modify plan 20251103-143022"
**Plan-ID detected**: ✅ Yes - 20251103-143022
**Action verb**: "modify"

**Decision**: Modification request for existing plan

**Delegation Target**: ROUTER.RESUME.MD

---

📋 **EXISTING PLAN DETECTED**

**Plan ID**: 20251103-143022

Loading plan analysis...

{ROUTER.MD ends here - delegates to ROUTER.RESUME.MD}
```

**What Happens Next**:
- ROUTER.RESUME.MD loads plan
- User specifies what to modify
- Analysis is updated
- Plan registry updated

**Router's Role**: Detected plan-id + modify intent, delegated to ROUTER.RESUME.MD

---

## Example 6: Resume Execution → Task-Type Handler

**User Request**: "Resume plan 20251103-143022"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Resume plan 20251103-143022"
**Plan-ID detected**: ✅ Yes - 20251103-143022
**Action verb**: "resume" (ambiguous)

**Checking plan status**...

{Load plan-registry.json}
{Find plan 20251103-143022}
{Status: "in_progress"}

**Decision**: Execution resumption (NOT router responsibility)

---

📋 **RESUME EXECUTION DETECTED**

**Plan ID**: 20251103-143022
**Current Status**: in_progress

This plan is already in execution. Loading task-type RESUME workflow...

{Load implementation plan}
{Extract task type: CREATE_SERVICE}
{Identify current task: Task 4.3}

**Task Type**: CREATE_SERVICE
**Handler**: task-types/CREATE_SERVICE.RESUME.MD

Resuming from: Task 4.3 - {task description}

{ROUTER.MD ends here - informs user, does NOT delegate}
```

**What Happens Next**:
- Task-type RESUME handler takes over
- Finds incomplete tasks
- Continues execution

**Router's Role**: Detected resume request with in_progress status, informed user of handler, ended

---

## Example 7: Ambiguous Resume → Clarification

**User Request**: "Resume plan 20251103-143022"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Resume plan 20251103-143022"
**Plan-ID detected**: ✅ Yes - 20251103-143022
**Action verb**: "resume" (ambiguous)

**Checking plan status**...

{Load plan-registry.json}
{Find plan 20251103-143022}
{Status: "analysis_complete"}

**Decision**: Unclear intent - plan not yet started

---

⚠️ **CLARIFICATION NEEDED**

**Plan ID**: 20251103-143022
**Current Status**: analysis_complete

Your plan analysis is complete but not yet executed.

Did you mean:

1. **"Execute plan 20251103-143022"** - Begin implementation (start execution)
2. **"Review plan 20251103-143022"** - Review/modify the analysis

Please clarify your intent.

{ROUTER.MD ends here - waiting for user clarification}
```

**What Happens Next**:
- User clarifies: "execute" or "review"
- Router processes clarified request

**Router's Role**: Detected ambiguous intent, requested clarification

---

## Example 8: Show Plan → ROUTER.RESUME

**User Request**: "Show plan 20251103-143022"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Show plan 20251103-143022"
**Plan-ID detected**: ✅ Yes - 20251103-143022
**Action verb**: "show"

**Decision**: Display request for existing plan

**Delegation Target**: ROUTER.RESUME.MD

---

📋 **EXISTING PLAN DETECTED**

**Plan ID**: 20251103-143022

Loading plan analysis...

{ROUTER.MD ends here - delegates to ROUTER.RESUME.MD}
```

**What Happens Next**:
- ROUTER.RESUME.MD loads and displays plan
- Offers options (execute, modify, etc.)

**Router's Role**: Detected plan-id + show intent, delegated to ROUTER.RESUME.MD

---

## Example 9: Plan Not Found → Error

**User Request**: "Review plan 20251199-999999"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "Review plan 20251199-999999"
**Plan-ID detected**: ✅ Yes - 20251199-999999
**Action verb**: "review"

**Decision**: Review request, load plan...

{Load plan-registry.json}
{Search for plan 20251199-999999}
{Result: NOT FOUND}

---

❌ **PLAN NOT FOUND**

Plan ID '20251199-999999' does not exist.

**Available actions**:
1. List all plans: "list plans"
2. Create new plan with a task request

**Note**: Check plan ID format (YYYYMMDD-HHmmss)

{ROUTER.MD ends here - error handled}
```

**What Happens Next**:
- User either lists plans or creates new one

**Router's Role**: Detected invalid plan-id, presented error, ended

---

## Example 10: Unknown Pattern → ROUTER.NEW (Default)

**User Request**: "I need help with todos"

**Router Processing** (ROUTER.MD):

```markdown
📋 **DELEGATION ANALYSIS**

**Request**: "I need help with todos"
**Plan-ID detected**: ❌ No

**Decision**: No plan-id, treat as NEW request

**Delegation Target**: ROUTER.NEW.MD

---

📋 **NEW TASK REQUEST DETECTED**

Analyzing your request...

{ROUTER.MD ends here - delegates to ROUTER.NEW.MD}
```

**What Happens Next**:
- ROUTER.NEW.MD attempts to classify
- May determine as UNDETECTABLE
- Requests clarification

**Router's Role**: Detected unclear request without plan-id, delegated to ROUTER.NEW.MD

---

## Summary: Router Delegation Rules

| Request Pattern | Plan-ID? | Keyword | Delegates To |
|----------------|----------|---------|--------------|
| "Create X" | ❌ No | create | ROUTER.NEW.MD |
| "Add Y to X" | ❌ No | add | ROUTER.NEW.MD |
| "Refactor Z" | ❌ No | refactor | ROUTER.NEW.MD |
| "Review plan {id}" | ✅ Yes | review | ROUTER.RESUME.MD |
| "Show plan {id}" | ✅ Yes | show | ROUTER.RESUME.MD |
| "Modify plan {id}" | ✅ Yes | modify | ROUTER.RESUME.MD |
| "Execute plan {id}" | ✅ Yes | execute | task-types/{TYPE}.MD |
| "Resume plan {id}" (not started) | ✅ Yes | resume | Clarify Intent |
| "Resume plan {id}" (started) | ✅ Yes | resume | task-types/{TYPE}.MD |
| {anything else} | ❌ No | - | ROUTER.NEW.MD |

---

## Key Points

1. **ROUTER.MD only delegates** - it does not analyze, validate, or execute
2. **No plan-id = NEW** - always goes to ROUTER.NEW.MD
3. **Plan-id + review/show/modify = RESUME** - goes to ROUTER.RESUME.MD
4. **Plan-id + execute/resume (started) = Task-Type** - not router's job
5. **Router has no task-type knowledge** - it only routes based on patterns

---

## For Detailed Analysis Examples

See `ROUTER.NEW.examples.md` for:
- Task type classification
- Coherence validation
- Dependency graph building
- Invariant validation
- Plan generation

**This file covers delegation only.**

---

**End of Router Delegation Examples**
