# UNDETECTABLE - Required Invariants

This file defines the required information that must be present in a user request before UNDETECTABLE workflow can proceed.

**Read this file in STEP R4.5** of ROUTER.MD after user has confirmed the task breakdown.

---

## Purpose

Ensure that even though intent cannot be determined from known patterns, there is enough information in the request to begin a meaningful clarification conversation with the user.

**Note**: UNDETECTABLE has minimal invariants since its purpose is to handle unclear requests. The real work happens in iterative clarification (STEP U1).

---

## Required Invariants

### Invariant 1: Request is Not Empty

**Rule**: User request must contain some content (not empty or whitespace only)

**Validation**:
- Request string is not empty
- Request contains at least one word
- Request is not just whitespace, punctuation, or special characters

**Valid Examples**:
- ✅ "I need to add some functionality"
- ✅ "Make the system better"
- ✅ "???" (even unclear is valid - shows user wants something)
- ✅ "Help me with the todo thing"

**Invalid Examples**:
- ❌ "" (empty string)
- ❌ "   " (only whitespace)
- ❌ "..." (only punctuation)

**If FAIL**: Request clarification
```
Your request appears to be empty or contains no meaningful content.

Please describe what you'd like to accomplish.

Examples:
- "Create a new service for managing todos"
- "Add functionality to existing Todo service"
- "Improve the performance of the system"
- Or describe your goal in your own words
```

---

### Invariant 2: Request is in Understandable Language

**Rule**: Request should be in a language the system can process (English) and contain recognizable words

**Validation**:
- Request contains words that are recognizable (not random characters)
- Request appears to be attempting communication
- Request is not binary/hex/encoded data

**Valid Examples**:
- ✅ "I need help with todos" (clear English)
- ✅ "add feature" (minimal but understandable)
- ✅ "todo sharing pls" (informal but understandable)
- ✅ "implement xyz" (some unclear terms but has structure)

**Invalid Examples**:
- ❌ "asdfghjkl" (keyboard mashing)
- ❌ "01010101" (binary)
- ❌ "xvz qwp zrt" (no recognizable words)

**If FAIL**: Request clarification
```
I couldn't understand your request. It doesn't appear to contain recognizable words.

Please describe what you'd like to accomplish in English.

Example: "Create a service for managing user tasks"
```

---

### Invariant 3: Request Implies an Action or Goal

**Rule**: Request should imply some action, goal, or desired outcome (even if vague)

**Validation**:
- Contains action words (add, create, make, fix, improve, etc.) OR
- Contains nouns suggesting entities/features (service, todo, feature, etc.) OR
- Contains question words (how, what, where, etc.) OR
- Context suggests user wants to accomplish something

**Valid Examples**:
- ✅ "I need to add some functionality" (action: add)
- ✅ "todos" (noun suggesting entity)
- ✅ "make it better" (action: make, goal: better)
- ✅ "help" (implies request for assistance)
- ✅ "sharing feature" (noun: feature, concept: sharing)
- ✅ "how do I..." (question word)

**Ambiguous Examples** (still valid, will clarify in U1):
- ⚠️ "the thing we discussed" (vague but implies goal)
- ⚠️ "you know what I mean" (assumes context but shows intent)
- ⚠️ "that feature" (vague reference but implies feature work)

**Invalid Examples**:
- ❌ "hello" (greeting, no action)
- ❌ "testing testing 123" (test, no real request)
- ❌ "ignore this" (explicitly not a request)

**If FAIL**: Request clarification
```
Your request doesn't seem to indicate what you'd like to accomplish.

Please describe your goal:
- What do you want to create, modify, or improve?
- What problem are you trying to solve?
- What feature or functionality do you need?
```

---

### Invariant 4: Router Could Not Match to Known Patterns (Meta-Invariant)

**Rule**: Verify that UNDETECTABLE classification was appropriate (router genuinely couldn't match)

**Validation**:
- Check that router analysis marked this as UNDETECTABLE
- Confirm no known task type patterns matched
- Ensure this isn't misclassified (should have been CREATE_SERVICE, ADD_OPERATION, or REFACTOR)

**Valid (Correctly Classified as UNDETECTABLE)**:
- ✅ "I need to add some functionality" (too vague, no entity/operation specified)
- ✅ "Make the system better" (no specific task type)
- ✅ "Implement that feature we discussed" (ambiguous reference)
- ✅ "How do I..." (question, not direct task request)

**Invalid (Misclassified, should be known type)**:
- ❌ "Create a Todo Service" → Should be CREATE_SERVICE
- ❌ "Add shareTodo to Todo Service" → Should be ADD_OPERATION
- ❌ "Refactor TodoService" → Should be REFACTOR

**If FAIL (Misclassified)**: Re-route to correct handler
```
On review, this request matches known task type: {TASK_TYPE}

Re-routing to appropriate handler: task-types/{TASK_TYPE}.MD

(This should rarely happen - indicates router classification logic needs improvement)
```

---

### Invariant 5: User is Available for Interactive Clarification

**Rule**: Verify this is an interactive session where user can respond to questions

**Validation**:
- Session is interactive (not batch/automated)
- User can respond to clarifying questions
- Not a fire-and-forget request

**Valid**:
- ✅ Interactive chat session
- ✅ User present and available
- ✅ Standard conversational mode

**Invalid**:
- ❌ Batch processing mode
- ❌ Automated script execution
- ❌ Non-interactive context

**If FAIL**: Cannot proceed with UNDETECTABLE
```
UNDETECTABLE tasks require interactive clarification with user.

This session appears to be non-interactive (batch/automated).

For non-interactive sessions:
- Provide explicit task type: "CREATE_SERVICE for Todo"
- Or provide more specific details in request
- Or switch to interactive mode
```

---

## Invariant Validation Checklist

Run these checks in order:

```markdown
## Invariant Validation Report

**Task Type**: UNDETECTABLE
**User Request**: "{original request}"

### Checks

- [ ] Invariant 1: Request is not empty
  - Content present: {YES / NO}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 2: Request is in understandable language
  - Recognizable words: {YES / NO}
  - Status: ✅ PASS / ❌ FAIL

- [ ] Invariant 3: Request implies action or goal
  - Action/goal detected: {YES / NO / AMBIGUOUS}
  - Status: ✅ PASS / ⚠️ AMBIGUOUS / ❌ FAIL

- [ ] Invariant 4: Router correctly classified as UNDETECTABLE
  - No known patterns matched: {YES / NO}
  - Status: ✅ PASS / ❌ FAIL (misclassified)

- [ ] Invariant 5: User available for interactive clarification
  - Interactive session: {YES / NO}
  - Status: ✅ PASS / ❌ FAIL

### Overall Status

**Status**: ✅ ALL PASS / ⚠️ NEEDS CLARIFICATION / ❌ FAILED

{If failed, include specific guidance}
```

---

## Example Validations

### Example 1: Valid UNDETECTABLE Request

**Request**: "I need to add some functionality"

**Validation**:
```markdown
- ✅ Invariant 1: Not empty ("I need to add some functionality")
- ✅ Invariant 2: Understandable English with recognizable words
- ✅ Invariant 3: Implies action (add) and goal (functionality)
- ✅ Invariant 4: Router correctly couldn't match (too vague for known patterns)
- ✅ Invariant 5: Interactive session

Status: ✅ ALL PASS - Proceed to STEP R5

Note: This is appropriately UNDETECTABLE - needs clarification of:
- What functionality?
- For which service/entity?
- What specific operations?
```

---

### Example 2: Empty Request

**Request**: "   " (whitespace only)

**Validation**:
```markdown
- ❌ Invariant 1: Request is empty (only whitespace)
- ⏭️ Invariant 2: Skipped (no content to validate)
- ⏭️ Invariant 3: Skipped (no content)
- ✅ Invariant 4: N/A (empty request)
- ✅ Invariant 5: Interactive session

Status: ❌ FAILED

Missing: Actual request content

Recommendation:
Please describe what you'd like to accomplish.

Examples:
- "Create a service for managing todos"
- "Add functionality to existing service"
- "Improve the performance"
```

---

### Example 3: Misclassified Request

**Request**: "Create a Todo Service"

**Validation**:
```markdown
- ✅ Invariant 1: Not empty
- ✅ Invariant 2: Understandable English
- ✅ Invariant 3: Clear action (Create) and entity (Todo Service)
- ❌ Invariant 4: This matches CREATE_SERVICE pattern!
  - Pattern: "Create {entity} Service"
  - Entity: Todo
  - Should be: CREATE_SERVICE, not UNDETECTABLE

Status: ❌ FAILED (Misclassified)

Issue: This request matches known task type CREATE_SERVICE

Re-routing to: task-types/CREATE_SERVICE.MD

(This indicates router classification logic needs review)
```

---

### Example 4: Keyboard Mashing

**Request**: "asdfghjkl qwertyuiop"

**Validation**:
```markdown
- ✅ Invariant 1: Not empty
- ❌ Invariant 2: No recognizable words (appears to be keyboard mashing)
- ⏭️ Invariant 3: Skipped (no understandable content)
- ✅ Invariant 4: Router correctly couldn't match
- ✅ Invariant 5: Interactive session

Status: ❌ FAILED

Issue: Request contains no recognizable words

Recommendation:
Please describe your request in English with real words.

Example: "Create a service for managing tasks"
```

---

### Example 5: Vague but Valid

**Request**: "the sharing thing"

**Validation**:
```markdown
- ✅ Invariant 1: Not empty
- ✅ Invariant 2: Recognizable English words
- ⚠️ Invariant 3: Implies concept (sharing) but very vague
- ✅ Invariant 4: Router correctly couldn't match (too vague)
- ✅ Invariant 5: Interactive session

Status: ✅ ALL PASS (though very ambiguous)

Note: Will require extensive clarification in U1:
- What sharing? (entity, feature, operation?)
- Where? (which service?)
- What specifically? (operation details)

Proceeding to STEP R5...
```

---

## Override Protocol

User can override invariant failures with explicit confirmation (rare for UNDETECTABLE):

**User says**: "override: {explanation}"

**Router response**:
```markdown
✅ OVERRIDE ACCEPTED

Overridden Invariants:
- {Invariant X}: {reason for override}

⚠️ WARNING: Proceeding with overridden invariants

Note: UNDETECTABLE requires interactive clarification.
Even with override, you'll need to answer clarifying questions.

Proceeding to STEP R5...
```

---

## Key Differences from Other Invariants

### UNDETECTABLE vs Other Task Types:

**Other Task Types** (CREATE_SERVICE, ADD_OPERATION, REFACTOR):
- Check for specific required information (entity name, operation name, etc.)
- Validate details needed to execute workflow
- Ensure unambiguous information present

**UNDETECTABLE**:
- Minimal requirements (not empty, understandable, shows intent)
- Accepts vague/ambiguous requests (that's the point!)
- Focuses on ability to START clarification conversation
- Details gathered through iterative Q&A, not up-front invariants

**Philosophy**: UNDETECTABLE invariants answer:
"Is there enough here to have a conversation?" 
NOT
"Is there enough here to execute a workflow?"

---

## Special Cases

### Case 1: Question Requests

**Request**: "How do I create a service?"

**Handling**:
- ✅ Passes invariants (action/goal implied by question)
- UNDETECTABLE is appropriate (this is a help/guidance request, not direct task)
- Handler will provide guidance and clarify if user wants actual implementation

---

### Case 2: Contextual References

**Request**: "that feature we discussed yesterday"

**Handling**:
- ✅ Passes invariants (implies goal/feature)
- UNDETECTABLE is appropriate (ambiguous reference)
- Handler will ask: "What feature?" "What aspect?" "What do you want to do with it?"

---

### Case 3: Very Short Requests

**Request**: "todos"

**Handling**:
- ✅ Passes invariants (noun suggesting entity)
- UNDETECTABLE is appropriate (no action specified)
- Handler will ask: "What about todos?" "Create? Modify? Refactor?"

---

## Important Notes

1. **Low Bar by Design**: UNDETECTABLE has intentionally low invariant requirements
2. **Clarification is the Workflow**: Real validation happens in U1 through conversation
3. **Safety Net**: This is a fallback - being too strict defeats the purpose
4. **User Experience**: Better to accept and clarify than reject and frustrate
5. **Learning Opportunity**: Track UNDETECTABLE patterns to identify new task types

---

**End of Invariants**

