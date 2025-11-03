# Terminology Update & UNDETECTABLE Task Type - Summary

**Date**: 2025-11-02

---

## Changes Made

### 1. Terminology Change: "Delegatable" → "Allow Batch" ✅

**Rationale**: "Allow Batch" is clearer and more descriptive than "delegatable"

**Updated Throughout**:
- `ROUTER.MD` - All references updated
- `ROUTER.examples.md` - All examples updated
- `design-pattern-v1.md` - Design principles updated
- `task-types/README.md` - Handler documentation updated

**Old Terminology**:
```
- Delegatable task types
- Non-delegatable task types
- "Task type is delegatable"
```

**New Terminology**:
```
- Allow Batch = YES
- Allow Batch = NO
- "Task type has Allow Batch = YES"
```

---

### 2. Task Types Table Enhanced ✅

Added "Allow Batch" column to all task type tables:

**Before**:
```markdown
| Task Type | Description | Handler |
|-----------|-------------|---------|
| CREATE_SERVICE | ... | ... |
```

**After**:
```markdown
| Task Type | Description | Allow Batch | Handler |
|-----------|-------------|-------------|---------|
| CREATE_SERVICE | Create new API service | ❌ NO | task-types/CREATE_SERVICE.MD |
| ADD_OPERATION | Add operations to service | ✅ YES | task-types/ADD_OPERATION.MD |
| REFACTOR | Refactor existing code | ❌ NO | task-types/REFACTOR.MD |
| UNDETECTABLE | Intent unclear | ❌ NO | task-types/UNDETECTABLE.MD |
```

**Current Allow Batch Settings**:
- `CREATE_SERVICE`: ❌ NO (each service separate)
- `ADD_OPERATION`: ✅ YES (operations on same entity can batch)
- `REFACTOR`: ❌ NO (each refactor separate)
- `UNDETECTABLE`: ❌ NO (generic handling, no batching)

---

### 3. UNDETECTABLE Task Type Added ✅

**Purpose**: Fallback handler for requests where intent cannot be determined

**When Used**:
- Router cannot match request to known task patterns
- User request is ambiguous or exploratory
- Novel task that doesn't fit existing types

**Handler Created**: `task-types/UNDETECTABLE.MD`

**Workflow Steps**:
```
U0: Initialize Plan
U1: Understand and Clarify Requirements (iterative Q&A with user)
U2: Break Down into Actionable Steps (with user confirmation)
U3: Map to Known Task Types (if possible)
U4: Execute or Hand Off (either delegate to known handler or custom execution)
```

**Key Features**:
1. **Iterative Clarification**: Asks questions until intent is clear
2. **User-Driven**: User guides the understanding process
3. **Smart Mapping**: Tries to map to known task types after clarification
4. **Flexible**: Can either hand off to known handlers or execute custom workflow
5. **Documented**: Thorough documentation of custom approaches

**Example Flow**:
```
User: "I need to add some functionality"
↓
UNDETECTABLE Handler:
1. Ask clarifying questions
2. User clarifies: "sharing functionality for todos"
3. Map to ADD_OPERATION (shareTodo, listSharedTodos, unshareTodo)
4. Hand off to ADD_OPERATION handler
```

---

### 4. Router Fallback Behavior Updated ✅

**Before**: Router would error with "Unknown Task Type"

**After**: Router defaults to UNDETECTABLE and continues

**Updated in ROUTER.MD**:

**Error Handling Section**:
```markdown
### Unknown Task Type (Fallback to UNDETECTABLE)

When intent cannot be determined from known patterns, router defaults to UNDETECTABLE task type.

⚠️ **TASK TYPE: UNDETECTABLE**

I couldn't identify your intent from known task patterns.

**Proceeding with generic task handling**:
I'll work with you to understand your request and break it down into actionable steps.

Continuing to STEP R3 with UNDETECTABLE task type...
```

**Key Points**:
- No longer halts with error
- Gracefully falls back to UNDETECTABLE
- User experience is smooth - system adapts to unclear requests
- Can still achieve goals through iterative clarification

---

## Files Updated

### Modified Files (6):
1. `ROUTER.MD` - Terminology + UNDETECTABLE fallback + table update
2. `ROUTER.examples.md` - All examples updated with new terminology
3. `design-pattern-v1.md` - Design principles updated + benefit numbering fixed
4. `task-types/README.md` - Documentation updated + UNDETECTABLE section added
5. `task-types/CREATE_SERVICE.MD` - Table reference (no direct changes needed)
6. `task-types/ADD_OPERATION.MD` - Table reference (no direct changes needed)

### New Files (2):
1. `task-types/UNDETECTABLE.MD` - Complete handler for unclear requests
2. `task-types/UNDETECTABLE.invariant.md` - Invariants for UNDETECTABLE type

### Summary Files:
1. `TERMINOLOGY-UPDATE-SUMMARY.md` - This file
2. Previous: `ROUTER-ENHANCEMENTS-SUMMARY.md` - Still valid

---

## Batch Rules (Clarified)

**Allow Batch = YES** means:
- Multiple tasks of EXACT SAME type can be batched
- All tasks must share same entity/scope
- Example: "Add shareTodo and archiveTodo to Todo Service" ✅

**Allow Batch = NO** means:
- Each task must be submitted separately
- No batching allowed even if same type
- Examples:
  - "Create Todo Service and User Service" ❌
  - "Refactor TodoService and UserService" ❌

**Batch Rules for ADD_OPERATION (Allow Batch = YES)**:
- ✅ "Add shareTodo and archiveTodo to Todo Service" (same entity)
- ❌ "Add shareTodo to Todo and assignTask to Task" (different entities)

---

## Benefits of Changes

### 1. Clearer Terminology
- "Allow Batch" is self-explanatory
- No confusion about what "delegatable" means
- Easier for new users to understand

### 2. Better UX for Unclear Requests
- System no longer errors on unclear requests
- Gracefully falls back to iterative clarification
- Users can still accomplish goals even with vague initial requests
- Reduces frustration

### 3. Extensibility
- Future task types easy to classify (Allow Batch = YES or NO)
- UNDETECTABLE provides safety net for edge cases
- Can learn from UNDETECTABLE patterns to create new task types

### 4. Consistency
- All task type tables now have same structure
- Clear visual indicator (✅/❌) for batch capability
- Easy to scan and understand at a glance

---

## Usage Examples

### Example 1: Clear Request with Batch
```
User: "Add shareTodo and archiveTodo to Todo Service"

Router:
✅ Task Type: ADD_OPERATION (batch)
✅ Allow Batch: YES
✅ Same entity: Todo
✅ Coherence: PASS

Proceeding with batch ADD_OPERATION...
```

### Example 2: Unclear Request → UNDETECTABLE
```
User: "I need to add some functionality"

Router:
⚠️ Task Type: UNDETECTABLE
Intent cannot be determined from known patterns

Proceeding with generic task handling...

UNDETECTABLE Handler:
Q: What functionality do you want to add?
A: Sharing todos with other users

Q: Which service?
A: Todo service

Q: What specific operations?
A: Share, unshare, list shared todos

✅ Mapped to: ADD_OPERATION (batch)
Handing off to ADD_OPERATION handler...
```

### Example 3: Invalid Batch Attempt
```
User: "Create Todo Service and User Service"

Router:
❌ Task Type: CREATE_SERVICE (multiple)
❌ Allow Batch: NO
❌ Coherence: FAIL

Rejection: CREATE_SERVICE has Allow Batch = NO and cannot be batched.

Recommendation:
Submit as separate requests:
1. "Create Todo Service"
2. "Create User Service"
```

---

## Future Improvements

### For UNDETECTABLE Handler:
1. **Pattern Learning**: Track common UNDETECTABLE patterns
2. **Auto-suggestions**: Suggest task types based on keywords
3. **Quick mappings**: Build library of common clarifications
4. **New task type identification**: Identify patterns that should become new task types

### For Allow Batch:
1. **Smart batch suggestions**: "These could be batched together"
2. **Batch optimization**: Reorder batched tasks for efficiency
3. **Partial batch**: Allow some tasks to batch while others execute separately

---

## Backward Compatibility

All changes are **backward compatible**:
- Existing workflows unchanged
- Task handlers work identically
- Only terminology and fallback behavior updated
- No breaking changes to any workflows

---

## Testing Checklist

- [x] Terminology consistent across all files
- [x] Task types table has "Allow Batch" column
- [x] UNDETECTABLE handler complete with all steps
- [x] Router fallback to UNDETECTABLE works
- [x] Examples updated with new terminology
- [x] Design pattern document updated
- [x] README files updated

---

## Summary

**Changes**:
1. ✅ "Delegatable" → "Allow Batch" (clearer terminology)
2. ✅ Enhanced task types table with Allow Batch column
3. ✅ Added UNDETECTABLE task type for unclear requests
4. ✅ Router defaults to UNDETECTABLE instead of erroring

**Impact**:
- Clearer communication
- Better handling of edge cases
- More graceful user experience
- Easier to extend with new task types

**Files Changed**: 7 files (6 modified, 1 new)

**Backward Compatible**: ✅ Yes

---

**End of Summary**

