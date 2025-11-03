# Task Handler: REFACTOR

## Purpose
Refactor existing code to improve structure, performance, or maintainability without changing functionality.

## Prerequisites (Validated by Router)
- ✅ Task type confirmed: REFACTOR
- ✅ Component identified
- ✅ Refactor scope defined
- ✅ User confirmed breakdown

---

## Refactor Types

| Type | Description | Example |
|------|-------------|---------|
| `EXTRACT_LOGIC` | Extract logic to helper/utility | "Extract validation from service to helper" |
| `RENAME` | Rename components consistently | "Rename TodoService to TaskService" |
| `RESTRUCTURE` | Change file organization | "Move all models to shared models file" |
| `OPTIMIZE` | Improve performance | "Optimize query in listTodos" |
| `SIMPLIFY` | Reduce complexity | "Simplify conditional logic in updateTodo" |
| `DRY` | Remove duplication | "Extract common validation into shared function" |

---

## Execution Flow

### Load Router Context

**Before starting workflow**:
1. Check if `implementation-plans/ROUTER-{timestamp}-analysis.md` exists
2. If exists: Read router analysis to get:
   - Component name
   - Refactor type
   - Refactor scope
   - User confirmation timestamp
3. If not exists: This is a direct invocation

---

## Workflow Steps

### STEP RF0: Initialize Refactor Plan

**Purpose**: Create implementation plan for tracking refactor work

**Input Invariants**: NONE (Starting point)

**Execution**:

1. **Check for Plan ID in user request**:
   - Extract plan ID from request (format: `YYYYMMDD-HHmmss`)
   
2. **If NO Plan ID (New Workflow)**:
   - Generate timestamp ID: `YYYYMMDD-HHmmss` (current time)
   - Determine refactor type from request
   - Create `implementation-plans/{timestamp}-implementation-plan.md`
   - Create `implementation-plans/{timestamp}-implementation-notes.md`
   - Write initial plan structure:
     ```markdown
     # Implementation Plan: Refactor {Component}
     
     **Plan ID**: {timestamp}
     **Created**: {ISO datetime}
     **Workflow**: Refactor {Component}
     **Task Type**: REFACTOR
     **Refactor Type**: {Type}
     **Component**: {Component}
     **Status**: In Progress
     **Router Analysis**: {router-timestamp if exists, else "N/A"}
     
     ---
     
     ## Tasks
     
     ### High-Level Tasks
     - [ ] RF1. Analyze current implementation
     - [ ] RF2. Design refactored structure
     - [ ] RF3. Create/verify tests
     - [ ] RF4. Apply refactoring
     - [ ] RF5. Verify tests pass
     - [ ] RF6. Update documentation
     - [ ] RF7. Integration check
     
     (Detailed tasks will be added as workflow progresses)
     ```
   - Report plan ID to user: "📋 Plan ID: {timestamp}"
   - Continue to STEP RF1

3. **If Plan ID Provided (Resume)**:
   - Load `implementation-plans/{planId}-implementation-plan.md`
   - Parse all tasks and their completion status
   - Identify first incomplete task `[ ]`
   - Report: "📋 Resuming from Task RF{n}: {task-description}"
   - Jump to that task
   - If all tasks complete: Report success, exit workflow

4. **If Plan ID Invalid**:
   - Report error: "❌ Plan ID '{planId}' not found"
   - List available plans
   - Exit workflow

**Output Artifacts**:
- `implementation-plans/{timestamp}-implementation-plan.md`
- `implementation-plans/{timestamp}-implementation-notes.md`
- Plan ID communicated to user

**Self-Confirmation Checklist**:
- [ ] Plan ID generated or loaded
- [ ] Refactor type identified
- [ ] Component scope clear
- [ ] Plan files exist
- [ ] User informed of plan ID

**Human Approval Required**: ❌ NO

---

### STEP RF1: Analyze Current Implementation

**Purpose**: Understand existing code structure before refactoring

**Input Invariants**: REQUIRED
- ✅ Implementation plan exists and is initialized
- ✅ Target component identified

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF1 as in progress: `- [⏳] RF1. Analyze current implementation`
   - Expand with detailed subtasks

2. **Read target component files**:
   - Identify all files in scope
   - Read current implementation
   - Document structure

3. **Document current state**:
   - File locations and responsibilities
   - Current patterns used
   - Dependencies (what depends on this component)
   - Dependents (what this component depends on)

4. **Identify issues**:
   - Code smells
   - Duplication
   - Complexity hotspots
   - Performance bottlenecks
   - Naming inconsistencies

5. **Note test coverage**:
   - Existing tests (if any)
   - Test coverage percentage (if measurable)
   - Missing test scenarios

6. **Create analysis document**:
   ```markdown
   # Refactor Analysis: {Component}
   
   **Component**: {Component}
   **Refactor Type**: {Type}
   **Date**: {ISO datetime}
   
   ## Current Structure
   
   **Files in scope**:
   - {file1}: {purpose}
   - {file2}: {purpose}
   
   ## Current Implementation
   
   {High-level description}
   
   ## Dependencies
   
   **This component depends on**:
   - {dependency1}
   - {dependency2}
   
   **Components that depend on this**:
   - {dependent1}
   - {dependent2}
   
   ## Issues Identified
   
   1. {Issue 1}
   2. {Issue 2}
   
   ## Test Coverage
   
   - Existing tests: {yes/no}
   - Coverage: {percentage or "unknown"}
   - Missing scenarios: {list}
   
   ## Refactor Scope
   
   **What will change**:
   - {change1}
   - {change2}
   
   **What will NOT change**:
   - {unchanged1}
   - {unchanged2}
   ```

**Output Artifacts**:
- Analysis document (added to implementation notes)

**After Completion, Update Implementation Plan**:
- Mark subtasks complete
- Mark RF1 complete
- Add summary to plan

**Self-Confirmation Checklist**:
- [ ] All files in scope identified
- [ ] Current structure documented
- [ ] Dependencies mapped
- [ ] Issues clearly identified
- [ ] Test coverage assessed
- [ ] Scope boundaries clear
- [ ] Implementation plan updated

**Human Approval Required**: ❌ NO

---

### STEP RF2: Design Refactored Structure

**Purpose**: Plan the improved structure before making changes

**Input Invariants**: REQUIRED
- ✅ Analysis document exists (from RF1)
- ✅ Current implementation understood

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF2 as in progress

2. **Design new structure**:
   Based on refactor type:
   
   **EXTRACT_LOGIC**:
   - Identify logic to extract
   - Design helper/utility function signature
   - Determine new file location
   
   **RENAME**:
   - List all occurrences of old name
   - Define new name
   - Map rename changes
   
   **RESTRUCTURE**:
   - Design new file organization
   - Define new module boundaries
   - Plan file moves
   
   **OPTIMIZE**:
   - Identify optimization opportunities
   - Design improved algorithm/query
   - Estimate performance gain
   
   **SIMPLIFY**:
   - Identify complex logic
   - Design simpler alternative
   - Ensure equivalent behavior
   
   **DRY**:
   - Identify duplicated code
   - Design shared abstraction
   - Plan extraction location

3. **Document proposed changes**:
   ```markdown
   # Refactor Design: {Component}
   
   **Refactor Type**: {Type}
   **Date**: {ISO datetime}
   
   ## Proposed Structure
   
   {Description of new structure}
   
   ## Changes Required
   
   ### File Changes
   
   **New files**:
   - {new_file1}: {purpose}
   
   **Modified files**:
   - {modified_file1}: {what changes}
   
   **Deleted files**:
   - {deleted_file1}: {reason}
   
   ### Code Changes
   
   **Extractions**:
   - Extract {code} from {source} to {destination}
   
   **Renames**:
   - Rename {old_name} to {new_name} (N occurrences)
   
   **Moves**:
   - Move {code} from {source} to {destination}
   
   ### Breaking Changes
   
   {List any breaking changes, or "NONE"}
   
   ### Migration Plan
   
   1. {Step 1}
   2. {Step 2}
   
   ## Expected Benefits
   
   - {Benefit 1}
   - {Benefit 2}
   
   ## Risks
   
   - {Risk 1}: {Mitigation}
   - {Risk 2}: {Mitigation}
   ```

4. **Present design to human for approval**

**Output Artifacts**:
- Refactor design document

**After Completion, Update Implementation Plan**:
- Mark RF2 subtasks complete
- Add approval received marker
- Mark RF2 complete

**Self-Confirmation Checklist**:
- [ ] New structure clearly defined
- [ ] All changes documented
- [ ] Breaking changes identified
- [ ] Migration plan exists
- [ ] Benefits articulated
- [ ] Risks assessed with mitigations
- [ ] Implementation plan updated

**Human Approval Required**: ✅ YES
- Agent MUST present refactor design to human
- Agent MUST wait for explicit approval before proceeding
- If changes requested, update design and re-confirm

---

### STEP RF3: Create/Verify Tests

**Purpose**: Ensure tests exist before refactoring to verify behavior preservation

**Input Invariants**: REQUIRED
- ✅ Refactor design exists and approved
- ✅ Current implementation analyzed

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF3 as in progress

2. **Check existing tests**:
   - Search for test files for target component
   - Review test coverage
   - Identify gaps

3. **Create missing tests** (if needed):
   - Add tests for current behavior
   - Ensure tests cover main use cases
   - Add tests for edge cases
   - Focus on behavior that must be preserved

4. **Verify tests pass with current implementation**:
   - Run tests
   - All tests MUST pass before refactoring
   - If tests fail: Fix implementation or tests first

5. **Document test baseline**:
   ```markdown
   # Test Baseline for Refactor
   
   **Component**: {Component}
   **Date**: {ISO datetime}
   
   ## Test Files
   
   - {test_file1}: {coverage}
   - {test_file2}: {coverage}
   
   ## Test Results (Before Refactor)
   
   **Total tests**: {number}
   **Passing**: {number}
   **Failing**: {number}
   **Coverage**: {percentage}
   
   ## Baseline Status
   
   ✅ All tests passing - safe to refactor
   OR
   ❌ Tests failing - must fix before refactoring
   ```

**Output Artifacts**:
- New or updated test files (if created)
- Test baseline document

**After Completion, Update Implementation Plan**:
- Mark RF3 subtasks complete
- Note test status
- Mark RF3 complete

**Self-Confirmation Checklist**:
- [ ] Existing tests identified
- [ ] Test coverage assessed
- [ ] Missing tests created (if needed)
- [ ] All tests pass with current implementation
- [ ] Test baseline documented
- [ ] Implementation plan updated

**Human Approval Required**: ❌ NO (but tests must pass)

**Important**: If tests don't exist and are too complex to create, document this risk and get explicit human approval to proceed without tests.

---

### STEP RF4: Apply Refactoring

**Purpose**: Make the actual code changes according to design

**Input Invariants**: REQUIRED
- ✅ Refactor design exists and approved
- ✅ Tests exist and pass (baseline)
- ✅ Migration plan defined

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF4 as in progress
   - Break down into specific file changes

2. **Apply changes incrementally**:
   
   **Follow migration plan order** (from RF2)
   
   For each change:
   - Make the code change
   - Update imports/references
   - Verify compilation after each change
   - Run tests after each change (optional but recommended)
   
3. **Refactor type-specific actions**:
   
   **EXTRACT_LOGIC**:
   - Create new helper/utility file
   - Move logic to new location
   - Update original file to call helper
   - Update all imports
   
   **RENAME**:
   - Use search/replace for consistency
   - Update file names (if applicable)
   - Update class/function/variable names
   - Update all references
   - Update tests
   - Update documentation
   
   **RESTRUCTURE**:
   - Create new file structure
   - Move files to new locations
   - Update all imports
   - Update build configuration (if needed)
   
   **OPTIMIZE**:
   - Replace inefficient code with optimized version
   - Preserve exact behavior
   - Add comments explaining optimization
   
   **SIMPLIFY**:
   - Replace complex logic with simpler version
   - Ensure equivalent behavior
   - Add comments if simplification isn't obvious
   
   **DRY**:
   - Create shared abstraction
   - Replace duplicated code with calls to shared code
   - Update all instances

4. **Verify compilation after all changes**:
   - TypeScript must compile with no errors
   - Fix any compilation errors before proceeding

**Output Artifacts**:
- Modified/created/deleted files according to design

**After Completion, Update Implementation Plan**:
- Mark each file change complete
- Mark RF4 complete
- Note any deviations from plan

**Self-Confirmation Checklist**:
- [ ] All planned changes applied
- [ ] Code compiles successfully
- [ ] No TypeScript errors
- [ ] Imports/references updated
- [ ] No breaking changes (or documented if unavoidable)
- [ ] Implementation plan updated

**Human Approval Required**: ❌ NO (already approved in RF2)

---

### STEP RF5: Verify Tests Pass

**Purpose**: Confirm refactoring preserved behavior

**Input Invariants**: REQUIRED
- ✅ Refactoring applied (RF4 complete)
- ✅ Test baseline exists (from RF3)
- ✅ Code compiles

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF5 as in progress

2. **Run all tests**:
   - Execute full test suite
   - Record results

3. **Compare to baseline**:
   - Same number of tests should pass
   - No new failures
   - Behavior preserved

4. **If tests fail**:
   - **DO NOT PROCEED**
   - Analyze failures:
     - Bug in refactored code? → Fix refactoring
     - Test needs update? → Update test
     - Breaking change? → Revert or get approval
   - Re-run tests until all pass

5. **If tests pass**:
   - Document results
   - Proceed to RF6

6. **Create test verification report**:
   ```markdown
   # Test Verification After Refactor
   
   **Component**: {Component}
   **Date**: {ISO datetime}
   
   ## Test Results (After Refactor)
   
   **Total tests**: {number}
   **Passing**: {number} (same as baseline: ✅/❌)
   **Failing**: {number} (should be 0)
   **Coverage**: {percentage}
   
   ## Comparison to Baseline
   
   **Status**: ✅ All tests pass - behavior preserved
   OR
   **Status**: ❌ Tests failing - refactoring broke behavior
   
   ## Failures Analysis (if any)
   
   {Details of failures and resolutions}
   ```

**Output Artifacts**:
- Test verification report

**After Completion, Update Implementation Plan**:
- Mark RF5 complete
- Note test status
- If failures occurred: note how they were resolved

**Self-Confirmation Checklist**:
- [ ] All tests executed
- [ ] Test results match baseline (all passing)
- [ ] No new failures introduced
- [ ] Behavior preserved
- [ ] Test verification documented
- [ ] Implementation plan updated

**Human Approval Required**: ❌ NO (but all tests must pass to proceed)

---

### STEP RF6: Update Documentation

**Purpose**: Update documentation to reflect refactored code

**Input Invariants**: REQUIRED
- ✅ Refactoring complete and verified (RF4, RF5)
- ✅ Tests passing

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF6 as in progress

2. **Identify documentation to update**:
   - README files
   - AGENTS.MD files (if patterns changed)
   - Requirements documents (if affected)
   - Inline code comments
   - API documentation
   - Architecture diagrams

3. **Update each document**:
   - Reflect new file structure
   - Update code examples
   - Update references to renamed components
   - Add notes about refactoring if helpful
   - Update diagrams if applicable

4. **Create refactor summary**:
   ```markdown
   # Refactor Summary: {Component}
   
   **Date**: {ISO datetime}
   **Refactor Type**: {Type}
   **Status**: Complete ✅
   
   ## What Changed
   
   {High-level summary of changes}
   
   ## Files Affected
   
   **New files**:
   - {file1}
   
   **Modified files**:
   - {file1}
   
   **Deleted files**:
   - {file1}
   
   ## Migration Notes
   
   {Any notes for developers using this component}
   
   ## Benefits Achieved
   
   - {Benefit 1}
   - {Benefit 2}
   ```

**Output Artifacts**:
- Updated documentation files
- Refactor summary document

**After Completion, Update Implementation Plan**:
- Mark each documentation update complete
- Mark RF6 complete

**Self-Confirmation Checklist**:
- [ ] All relevant documentation identified
- [ ] Documentation updated to match code
- [ ] Code examples still work
- [ ] References to renamed components updated
- [ ] Refactor summary created
- [ ] Implementation plan updated

**Human Approval Required**: ❌ NO

---

### STEP RF7: Integration Check

**Purpose**: Final verification that refactoring is complete and successful

**Input Invariants**: REQUIRED
- ✅ All previous steps (RF1-RF6) completed
- ✅ Tests passing
- ✅ Documentation updated

**Execution**:

1. **Update implementation plan**:
   - Mark Task RF7 as in progress

2. **Verify refactor completeness**:
   - All planned changes applied
   - No TODO/FIXME comments left
   - No dead code remaining
   - All files compile
   - All tests pass

3. **Check for regressions**:
   - Browse through modified files
   - Verify logic preservation
   - Check for unintended side effects
   - Verify imports are correct

4. **Validate against design**:
   - Compare implementation to RF2 design
   - Ensure all design goals achieved
   - Verify expected benefits realized

5. **Create integration report**:
   ```markdown
   # Refactor Integration Report: {Component}
   
   **Refactor Type**: {Type}
   **Status**: Complete ✅
   **Date**: {ISO datetime}
   
   ## Refactor Summary
   
   {One paragraph summary of what was done}
   
   ## Changes Applied
   
   **Files modified**: {count}
   **Files created**: {count}
   **Files deleted**: {count}
   **Lines changed**: {approximate count}
   
   ## Verification
   
   - ✅ All tests passing
   - ✅ Code compiles successfully
   - ✅ Documentation updated
   - ✅ No breaking changes (or documented)
   - ✅ Design goals achieved
   
   ## Benefits Achieved
   
   - {Benefit 1}
   - {Benefit 2}
   
   ## Before/After Comparison
   
   **Before**: {brief description}
   **After**: {brief description}
   **Improvement**: {what's better}
   
   ## Next Steps (if any)
   
   {Any follow-up work, or "None"}
   ```

6. **Present integration report to human**

**Output Artifacts**:
- Integration report

**After Completion, Update Implementation Plan**:
- Mark RF7 subtasks complete
- Mark RF7 complete
- After human approval: mark workflow complete
- Update plan status to "Completed"

**Self-Confirmation Checklist**:
- [ ] All design goals achieved
- [ ] All changes applied successfully
- [ ] Tests passing
- [ ] Documentation updated
- [ ] No regressions introduced
- [ ] Code compiles cleanly
- [ ] Integration report complete
- [ ] Implementation plan updated

**Human Approval Required**: ✅ YES
- Agent MUST present integration report to human
- Show before/after comparison
- Confirm refactoring complete
- Get final approval

---

## Refactor Principles

1. **Tests First**: Ensure tests exist before refactoring
2. **Small Steps**: Make incremental changes
3. **Verify Frequently**: Check tests after each change
4. **No Behavior Changes**: Refactoring should not change functionality
5. **Document Decisions**: Explain why refactoring was done
6. **Preserve History**: Don't lose information
7. **Seek Approval**: Get human approval for design before implementing

---

## Integration with Router

When router hands off to this handler:

1. Router analysis exists at `implementation-plans/ROUTER-{timestamp}-analysis.md`
2. Handler reads router analysis to get:
   - Component name
   - Refactor type (if identified)
   - Scope
   - User confirmation
3. Handler proceeds with normal workflow
4. Reference router analysis in implementation plan

---

## Key Principles

1. **Safety First**: Tests must pass before and after
2. **Incremental**: Change in small, verifiable steps
3. **Reversible**: Keep changes small enough to revert if needed
4. **Documented**: Record what changed and why
5. **Approved**: Get human approval at key checkpoints
6. **Memory**: All progress tracked in implementation plans
7. **Restartability**: Can resume from any interruption

---

## References

- **Implementation Plan System**: `/server/AGENTS.MD` - "Implementation Plan System"
- **Testing Best Practices**: (To be documented)
- **Code Quality Guidelines**: (To be documented)

---

**End of REFACTOR Handler**

