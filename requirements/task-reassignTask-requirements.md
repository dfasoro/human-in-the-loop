# reassignTask Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
reassignTask

## HTTP Method & Endpoint
PATCH /tasks/{id}/reassign

## Description
Reassign a task to a different employee. The requester must have access to the task (using the same authorization rules as updateTaskStatus: task owner or manager of task owner). Additionally, the target employee must meet role-based constraints: if the requester is a Manager, they can only reassign to their direct reports; if the requester is not a Manager, they can only reassign to peer reports (employees with the same manager).

## New Fields Needed (Database Changes)
**Users Table**: Add `role` field
- role: enum (required, one of: "ic", "manager", default: "ic")
- This field explicitly indicates whether a user is an individual contributor (IC) or a manager
- Simplifies authorization checks (no need to query for managerId existence)
- Better represents real-world organizational structure where role is explicit

## Input Parameters
- Path:
  - id: UUID (required, the task ID)
- Body:
  - newAssignedToUserId: UUID (required, the user ID of the employee to reassign the task to)

## Output
- 200 OK
- Response body:
  ```json
  {
    "id": "task-uuid",
  }
  ```
- 404 Not Found - if task doesn't exist or target user doesn't exist
- 403 Forbidden - if requester cannot access the task OR target user is not eligible per role constraints

## User Scoping
MIXED - Complex authorization with multiple checks:
1. **Task Access Authorization** (same as updateTaskStatus):
   - User is the task owner (assignedToUserId = authenticated userId), OR
   - User is the manager of the task owner
2. **Target User Authorization** (role-based constraints):
   - If requester.role = 'manager': newAssignedToUserId must be a direct report of requester
   - If requester.role = 'ic': newAssignedToUserId must be a peer report (same manager as requester)

## Authorization Rules
- User must be authenticated
- Task must exist
- Target user (newAssignedToUserId) must exist in users table
- **Task Access Check** - User must be EITHER:
  - The task owner (task.assignedToUserId = authenticated userId), OR
  - The manager of the task owner (query users table: find user where id = task.assignedToUserId, check if managerId = authenticated userId)
- **Role-Based Target User Check**:
  - Fetch requester's role from users table
  - **If requester.role = 'manager'**:
    - Target user must be a direct report: Query users table where id = newAssignedToUserId, verify managerId = authenticated userId
    - If target user is not a direct report, return 403 Forbidden
  - **If requester.role = 'ic'**:
    - Fetch requester's managerId from users table
    - Target user must be a peer report: Query users table where id = newAssignedToUserId, verify managerId = requester's managerId
    - If target user is not a peer (different manager), return 403 Forbidden
    - If requester has no manager (managerId is null), return 403 Forbidden (IC without manager cannot reassign)
- If any authorization check fails, return 403 Forbidden

## Business Rules
- id must be a valid UUID format
- newAssignedToUserId must be a valid UUID format
- Task must exist in database
- Target user (newAssignedToUserId) must exist in database
- newAssignedToUserId is REQUIRED in request body
- Cannot reassign to the same user (newAssignedToUserId must differ from current assignedToUserId)
- Only assignedToUserId field is updated; all other fields (status, title, description, priority, dueDate) remain unchanged
- updatedAt is automatically updated on reassignment
- Users with role = 'manager' can only reassign to their direct reports (users where managerId = requesterId)
- Users with role = 'ic' can only reassign to peers (users with the same managerId as requester)
- ICs without a manager (managerId = null) cannot reassign tasks (no peers to reassign to)

## Side Effects
- Log: "User {userId} reassigned task {taskId} from {oldAssignedToUserId} to {newAssignedToUserId}"
- (Future) Send notification to old task owner (previous assignee) that task was reassigned
- (Future) Send notification to new task owner (new assignee) about new task assignment
- (Future) Send notification to manager(s) about task reassignment

## Error Cases
- **400 Bad Request**: Invalid UUID format for id or newAssignedToUserId
- **404 Not Found**: Task doesn't exist or target user doesn't exist
- **403 Forbidden**: User cannot access task (not owner/manager of owner)
- **403 Forbidden**: Target user is not eligible (not direct report for managers with role='manager', not peer for ICs with role='ic')
- **403 Forbidden**: IC has no manager (managerId is null, cannot determine peers)
- **400 Bad Request**: Attempting to reassign to same user (newAssignedToUserId = current assignedToUserId)

## Implementation Notes

### Authorization Flow
1. **Authenticate** requester
2. **Fetch task** by id
3. **Verify task access** (requester is task owner OR manager of task owner)
4. **Fetch target user** by newAssignedToUserId
5. **Fetch requester** user record (to get role and managerId)
6. **Verify target user eligibility** based on requester role:
   - If requester.role = 'manager': Verify target user's managerId = requesterId
   - If requester.role = 'ic': 
     - Verify requester has a manager (managerId IS NOT NULL)
     - Verify target user's managerId = requester's managerId
7. **Update task** assignedToUserId
8. **Return updated task**

### Database Queries Needed
- Find task by id
- Find target user by newAssignedToUserId
- Find task owner by task.assignedToUserId (for task access authorization check)
- Find requester user record (to get role and managerId fields)
- Verify target user's managerId based on requester role:
  - For managers: target.managerId must equal requesterId
  - For ICs: target.managerId must equal requester.managerId

