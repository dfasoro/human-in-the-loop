# Task Handler: UNDETECTABLE

## Purpose
Handle requests where intent cannot be determined from known task patterns. Uses iterative clarification to understand user goals and break down into actionable steps.

## Prerequisites (From Router)
- ✅ Task type identified as: UNDETECTABLE
- ✅ Router unable to match to known patterns
- ✅ User request captured

---

## Context

This handler is invoked when:
1. User request doesn't match any known task patterns
2. Intent is ambiguous or unclear
3. Request is novel or exploratory
4. Router defaults to UNDETECTABLE as fallback

**Allow Batch**: ❌ NO (UNDETECTABLE tasks cannot be batched)

---

## Execution Flow

### Load Router Context

**Before starting workflow**:
1. Read `implementation-plans/ROUTER-{timestamp}-analysis.md` (if exists)
2. Extract:
   - Original user request
   - Why task type was UNDETECTABLE
   - Any partial analysis router performed

---

## Workflow Steps

### STEP U0: Initialize Plan

**Purpose**: Create implementation plan for tracking this exploratory task

**Input Invariants**: NONE (Starting point)

**Execution**:

1. **Check for Plan ID in user request**:
   - Extract plan ID from request (format: `YYYYMMDD-HHmmss`)

2. **If NO Plan ID (New Workflow)**:
   - Generate timestamp ID: `YYYYMMDD-HHmmss` (current time)
   - Create `implementation-plans/{timestamp}-implementation-plan.md`
   - Create `implementation-plans/{timestamp}-implementation-notes.md`
   - Write initial plan structure:
     ```markdown
     # Implementation Plan: Generic Task - {Brief Description}
     
     **Plan ID**: {timestamp}
     **Created**: {ISO datetime}
     **Workflow**: Generic Task (UNDETECTABLE)
     **Task Type**: UNDETECTABLE
     **Status**: In Progress - Understanding Requirements
     **Router Analysis**: {router-timestamp if exists, else "N/A"}
     
     **Original Request**: "{user request}"
     
     ---
     
     ## Tasks
     
     ### High-Level Tasks
     - [ ] U1. Understand and clarify requirements
     - [ ] U2. Break down into actionable steps
     - [ ] U3. Map to known task types (if possible)
     - [ ] U4. Execute or hand off to appropriate handlers
     
     (Tasks will be expanded as requirements become clear)
     ```
   - Report plan ID to user: "📋 Plan ID: {timestamp}"
   - Continue to STEP U1

3. **If Plan ID Provided (Resume)**:
   - Load existing plan
   - Parse all tasks and their completion status
   - Identify first incomplete task
   - Resume from that point

**Output Artifacts**:
- Implementation plan
- Implementation notes
- Plan ID communicated to user

**Human Approval Required**: ❌ NO

---

### STEP U1: Understand and Clarify Requirements

**Purpose**: Iteratively clarify what user wants to accomplish

**Input Invariants**: REQUIRED
- ✅ Implementation plan exists
- ✅ Original user request captured

**Execution**:

1. **Update implementation plan**:
   - Mark Task U1 as in progress: `- [⏳] U1. Understand and clarify requirements`

2. **Analyze original request**:
   - What is user trying to accomplish?
   - What keywords or concepts are present?
   - Is this related to existing domain (services, operations, refactoring)?
   - Is this something new or exploratory?

3. **Ask clarifying questions**:
   
   Present questions to help understand intent:
   
   ```markdown
   🔍 **UNDERSTANDING YOUR REQUEST**
   
   Your request: "{original request}"
   
   To help me understand what you need, please clarify:
   
   **Question 1**: What is the main goal you're trying to achieve?
   Examples:
   - Create something new (service, feature, component)
   - Modify something existing (add functionality, change behavior)
   - Improve something (performance, structure, quality)
   - Other: {please describe}
   
   **Question 2**: What part of the system does this relate to?
   Examples:
   - Specific service (Todo, User, Task, etc.)
   - Infrastructure (logging, auth, observability)
   - General codebase improvements
   - Something new/not yet in system
   
   **Question 3**: Is this similar to any of these task types?
   - CREATE_SERVICE: Building a new REST API service
   - ADD_OPERATION: Adding endpoints to existing service
   - REFACTOR: Improving existing code structure
   - None of the above
   
   **Question 4**: Are there any specific requirements or constraints?
   
   Please provide as much detail as you can.
   ```

4. **Record user responses**:
   - Capture all clarification responses in implementation notes
   - Update understanding as user provides information

5. **Iterate until clear**:
   - Continue asking questions until requirements are clear
   - Build up understanding incrementally

**Output Artifacts**:
- Clarification Q&A in implementation notes
- Updated understanding of requirements

**After Completion, Update Implementation Plan**:
- Mark U1 subtasks complete with summary
- Mark U1 complete

**Human Approval Required**: ✅ YES (interactive clarification)

---

### STEP U2: Break Down into Actionable Steps

**Purpose**: Convert clarified requirements into concrete tasks

**Input Invariants**: REQUIRED
- ✅ Requirements clarified in U1
- ✅ User intent understood

**Execution**:

1. **Update implementation plan**:
   - Mark Task U2 as in progress

2. **Based on clarified requirements, create task breakdown**:
   
   ```markdown
   ## Task Breakdown (from clarification)
   
   **Goal**: {What user wants to accomplish}
   **Scope**: {What parts of system involved}
   **Approach**: {High-level approach}
   
   ### Proposed Steps
   
   1. {Step 1 description}
      - {Substep 1.1}
      - {Substep 1.2}
   
   2. {Step 2 description}
      - {Substep 2.1}
      - {Substep 2.2}
   
   3. {Step 3 description}
      - {Substep 3.1}
   
   ### Estimated Effort
   
   **Tasks**: ~{number}
   **Complexity**: {Low / Medium / High}
   **Time**: {estimate}
   ```

3. **Present breakdown to user for confirmation**:
   ```markdown
   📋 **TASK BREAKDOWN**
   
   Based on our clarification, here's what I understand:
   
   {Task breakdown from above}
   
   Does this match what you want to accomplish?
   
   **Options**:
   - Reply "**confirmed**" to proceed
   - Reply "**change: {description}**" to modify
   - Reply "**reject**" to restart clarification
   ```

4. **Wait for user confirmation**

**Output Artifacts**:
- Task breakdown document
- User confirmation

**After Completion, Update Implementation Plan**:
- Mark U2 complete with approved breakdown

**Human Approval Required**: ✅ YES (user must confirm breakdown)

---

### STEP U3: Map to Known Task Types (if possible)

**Purpose**: Determine if clarified task can be mapped to known task types

**Input Invariants**: REQUIRED
- ✅ Task breakdown confirmed by user

**Execution**:

1. **Update implementation plan**:
   - Mark Task U3 as in progress

2. **Analyze confirmed task breakdown**:
   - Does this map to CREATE_SERVICE?
   - Does this map to ADD_OPERATION?
   - Does this map to REFACTOR?
   - Does this map to combination of known types?
   - Or is this truly novel/custom work?

3. **If maps to known type(s)**:
   ```markdown
   ✅ **MAPPED TO KNOWN TASK TYPE**
   
   Your clarified request maps to: {TASK_TYPE(s)}
   
   I can hand this off to the specialized handler(s):
   - {Task 1}: {TASK_TYPE_1}
   - {Task 2}: {TASK_TYPE_2}
   
   This will follow the standard workflow for these task types.
   
   Proceeding with handoff...
   ```
   
   - Update plan with mapping
   - Proceed to STEP U4 (handoff)

4. **If does NOT map to known types**:
   ```markdown
   ℹ️ **CUSTOM TASK - NO DIRECT MAPPING**
   
   Your task doesn't map to existing task types.
   
   This is custom work that I'll handle directly following the breakdown we confirmed.
   
   Proceeding with custom execution...
   ```
   
   - Update plan to note custom execution
   - Proceed to STEP U4 (custom execution)

**Output Artifacts**:
- Mapping analysis (to known types or custom)

**After Completion, Update Implementation Plan**:
- Mark U3 complete with mapping result

**Human Approval Required**: ❌ NO

---

### STEP U4: Execute or Hand Off

**Purpose**: Either hand off to known handlers or execute custom work

**Input Invariants**: REQUIRED
- ✅ Task breakdown confirmed
- ✅ Mapping analysis complete

**Execution**:

**Path A: Hand Off to Known Handlers**

If task maps to known types:

1. For each identified task type:
   - Create appropriate context for handler
   - Invoke handler: `task-types/{TASK_TYPE}.MD`
   - Provide all clarified requirements
   - Track progress in implementation plan

2. After all handlers complete:
   - Present integration report
   - Confirm with user

**Path B: Custom Execution**

If task is custom (doesn't map):

1. **Follow the confirmed task breakdown**:
   - Execute each step sequentially
   - Use existing patterns and tools where applicable
   - Follow general best practices:
     - Create requirements documents if needed
     - Update code incrementally
     - Test/verify at each step
     - Get human approval at key points

2. **Document custom approach**:
   - Record all decisions in implementation notes
   - Explain any novel patterns used
   - Note any deviations from standard workflows

3. **Iterate with user**:
   - Show progress at each major step
   - Get feedback and adjust as needed
   - Handle any issues or roadblocks

**Output Artifacts**:
- Completed work (via handlers or custom)
- Implementation notes with full details

**After Completion, Update Implementation Plan**:
- Mark all U4 subtasks complete
- Mark U4 complete
- Update plan status to "Completed"

**Human Approval Required**: ✅ YES (at key points and final completion)

---

## Key Principles

1. **Iterative Clarification**: Don't assume - ask questions until clear
2. **User-Driven**: User guides the understanding process
3. **Map When Possible**: Prefer known task types over custom handling
4. **Document Everything**: UNDETECTABLE tasks need thorough documentation
5. **Flexible**: Adapt to whatever user needs
6. **Transparent**: Always show user what you understand and plan to do

---

## Example Flow

### Example: Unclear Request

**User Request**: "I need to add some functionality to the system"

**STEP U0**: Create plan with UNDETECTABLE type

**STEP U1**: Clarify requirements
```
Q: What functionality do you want to add?
A: I want users to be able to share their todos with other users

Q: Is this for the existing Todo service?
A: Yes, the Todo service

Q: What specifically should users be able to do?
A: Share a todo, see shared todos, unshare a todo

Q: Anything else?
A: No, that's it
```

**STEP U2**: Create breakdown
```
Goal: Add sharing functionality to Todo Service
Scope: Todo Service

Proposed Steps:
1. Add shareTodo operation
2. Add listSharedTodos operation
3. Add unshareTodo operation

User confirms: "confirmed"
```

**STEP U3**: Map to known types
```
✅ MAPPED: This maps to ADD_OPERATION (batch)

Three ADD_OPERATION tasks:
- shareTodo to Todo Service
- listSharedTodos to Todo Service
- unshareTodo to Todo Service
```

**STEP U4**: Hand off to ADD_OPERATION handler
```
Executing ADD_OPERATION for shareTodo...
Executing ADD_OPERATION for listSharedTodos...
Executing ADD_OPERATION for unshareTodo...

All complete!
```

---

## Integration with Router

When router cannot determine intent:
1. Router sets task type to UNDETECTABLE
2. Router analysis includes: "Intent unclear - requires clarification"
3. Router hands off to this handler
4. Handler takes over with iterative clarification

---

## Future Enhancements

This handler will be improved over time to:
- Learn from common UNDETECTABLE patterns
- Suggest new task types to add
- Build library of custom patterns
- Auto-detect more intents

For now, it provides a safety net for requests that don't fit existing patterns.

---

## References

- **Router Entry Point**: `/ROUTER.MD` - How UNDETECTABLE type is detected
- **Known Task Types**: `/task-types/` - Handlers this can map to
- **Design Pattern**: `/design-pattern-v1.md` - Architecture principles

---

**End of UNDETECTABLE Handler**

