# Task Router - Entry Point for All Requests

## Purpose

This is the **single entry point** for all router-level user interactions. The main router **only delegates** to specialized sub-routers:

- **ROUTER.NEW.MD** - For new task requests (no plan-id exists)
- **ROUTER.RESUME.MD** - For reviewing/modifying existing analysis (plan-id exists, not yet executed)

**Note**: Router does NOT execute tasks or hand off to task-type handlers. Execution begins separately when user runs: `"Execute plan {plan-id}"`

---

## Delegation Protocol

### STEP R0: Determine Delegation Target

**Input**: User request

**Decision Logic**:

```typescript
// Check if request contains plan-id
if (request contains plan-id pattern "YYYYMMDD-HHmmss") {
  const planId = extractPlanId(request);
  
  // Router-level operations (analysis review/modification)
  if (request includes "review" OR "show" OR "modify" OR "update") {
    → DELEGATE TO: ROUTER.RESUME.MD
  }
  
  // Execution operations (not router responsibility)
  else if (request includes "execute" OR "start" OR "begin") {
    → NOT A ROUTER REQUEST
    → Load plan's router analysis
    → Extract task type
    → Inform user: "Delegating to task-types/{TASK_TYPE}.MD"
    → End router workflow
  }
  
  // Ambiguous "resume" - clarify intent
  else if (request includes "resume") {
    const status = loadPlanStatus(planId);
    
    if (status === "analysis_complete") {
      → Ask: "Execute (start) or Review (modify) the plan?"
    }
    else if (status === "in_progress" OR status === "paused") {
      → NOT A ROUTER REQUEST
      → Load implementation plan
      → Extract task type and current task
      → Inform user: "Delegating to task-types/{TASK_TYPE}.MD"
      → End router workflow
    }
  }
  
  // Default for plan-id: show analysis
  else {
    → DELEGATE TO: ROUTER.RESUME.MD
  }
}
else {
  // No plan-id = new request
  → DELEGATE TO: ROUTER.NEW.MD
}
```

---

## Delegation Patterns

| User Request | Plan ID? | Action | Delegate To |
|--------------|----------|--------|-------------|
| "Create a Todo Service" | ❌ No | new | **ROUTER.NEW.MD** |
| "Add shareTodo to Todo Service" | ❌ No | new | **ROUTER.NEW.MD** |
| "Refactor authentication module" | ❌ No | new | **ROUTER.NEW.MD** |
| "Review plan 20251103-143022" | ✅ Yes | review | **ROUTER.RESUME.MD** |
| "Show plan 20251103-143022" | ✅ Yes | show | **ROUTER.RESUME.MD** |
| "Modify plan 20251103-143022" | ✅ Yes | modify | **ROUTER.RESUME.MD** |
| "Execute plan 20251103-143022" | ✅ Yes | execute | **task-types/{TASK_TYPE}.MD** (not router) |
| "Resume plan 20251103-143022" (not started) | ✅ Yes | ambiguous | **Clarify Intent** |
| "Resume plan 20251103-143022" (started) | ✅ Yes | resume | **task-types/{TASK_TYPE}.MD** (not router) |

---

## Delegation Messages

### Delegate to ROUTER.NEW

```markdown
📋 **NEW TASK REQUEST DETECTED**

Analyzing your request...

{Load and execute ROUTER.NEW.MD}
```

---

### Delegate to ROUTER.RESUME

```markdown
📋 **EXISTING PLAN DETECTED**

**Plan ID**: {plan-id}

Loading plan analysis...

{Load and execute ROUTER.RESUME.MD}
```

---

### Redirect to Task-Type Handler

```markdown
📋 **EXECUTION REQUEST DETECTED**

**Plan ID**: {plan-id}

Router analysis phase is complete. Loading task-type handler...

{Load router analysis: {plan-id}.router-analysis.md}
{Extract task type from analysis}

**Task Type**: {TASK_TYPE}
**Handler**: task-types/{TASK_TYPE}.MD

{End router workflow - handler takes over}
```

---

### Clarification Needed

```markdown
⚠️ **CLARIFICATION NEEDED**

**Plan ID**: {plan-id}
**Current Status**: analysis_complete

Your plan analysis is complete but not yet executed.

Did you mean:

1. **"Execute plan {plan-id}"** - Begin implementation (start execution)
2. **"Review plan {plan-id}"** - Review/modify the analysis

Please clarify your intent.
```

---

## Supported Task Types

Router delegates NEW requests to ROUTER.NEW.MD, which handles classification.

**Available task types**:

| Task Type | Description | Allow Batch | Handler |
|-----------|-------------|-------------|---------|
| `CREATE_SERVICE` | Create new service | ❌ NO | `task-types/CREATE_SERVICE.MD` |
| `ADD_OPERATION` | Add operation to service | ✅ YES | `task-types/ADD_OPERATION.MD` |
| `REFACTOR` | Refactor existing code | ❌ NO | `task-types/REFACTOR.MD` |
| `UNDETECTABLE` | Intent unclear | ❌ NO | `task-types/UNDETECTABLE.MD` |

**Note**: Task type classification and analysis happens in **ROUTER.NEW.MD**, not here.

More task types can be added as separate `.MD` files.

---

## Conditional Context Loading

Router sub-modules may reference additional files:

**Router Modules**:
- `ROUTER.NEW.MD` - Full analysis workflow for new requests
- `ROUTER.RESUME.MD` - Review/modification workflow for existing plans
- `ROUTER.examples.md` - Example patterns (loaded by ROUTER.NEW if needed)

**Task-Type Files** (loaded by task-type handlers, not router):
- `task-types/{TASKTYPE}.invariant.md` - Invariants validated by ROUTER.NEW
- `task-types/{TASKTYPE}.examples.md` - Task-specific examples

**Plan Files**:
- `implementation-plans/{plan-id}.router-analysis.md` - Generated by ROUTER.NEW
- `implementation-plans/plan-registry.json` - Plan tracking registry

---

## Error Handling

### Plan Not Found

```markdown
❌ **PLAN NOT FOUND**

Plan ID '{plan-id}' does not exist.

**Available actions**:
1. List all plans: "list plans"
2. Create new plan with a task request

**Note**: Check plan ID format (YYYYMMDD-HHmmss)
```

---

### Unknown Request Pattern

```markdown
⚠️ **REQUEST UNCLEAR**

I couldn't determine if this is:
- A new task request → Delegate to ROUTER.NEW
- A plan review → Needs plan-id
- An execution request → Needs plan-id

**Please clarify**:
- For new task: State your request clearly
- For existing plan: Include plan-id (YYYYMMDD-HHmmss)
- For help: Say "help" or "list plans"
```

---

## Self-Confirmation Checklist

After STEP R0 (delegation):

- [ ] Request analyzed
- [ ] Plan-id extracted (if present)
- [ ] Delegation target determined
- [ ] Appropriate message presented to user
- [ ] Workflow delegated or ended appropriately

---

## Important Notes

1. **Router ONLY delegates** - it does not analyze, validate, or execute tasks
2. **ROUTER.NEW.MD** handles all new request analysis (R1-R5)
3. **ROUTER.RESUME.MD** handles all plan review/modification
4. **Task-type handlers** handle all execution (NEW and RESUME)
5. **Router does NOT hand off** - user must explicitly execute plans
6. **Router does NOT know task-type details** - maintains SRP
7. **Plan registry** tracks all plans in `plan-registry.json`

---

## Workflow Overview

```
User Request
     ↓
ROUTER.MD (R0: Delegation only)
     ↓
     ├─→ No plan-id → ROUTER.NEW.MD (analysis)
     ├─→ Plan-id + "review" → ROUTER.RESUME.MD (review)
     └─→ Plan-id + "execute" → END (inform user about task-type handler)
```

**For detailed workflows**:
- New requests: See `ROUTER.NEW.MD`
- Plan review: See `ROUTER.RESUME.MD`
- Task execution: See `task-types/{TASK_TYPE}.MD`

---

**End of Router Delegation Instructions**
