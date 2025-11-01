# deleteUserTask Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
deleteUserTask

## HTTP Method & Endpoint
DELETE /tasks/{id}/manage

## Description
Manager soft deletes a direct report's task. Only managers can delete tasks for their direct reports. Soft deleted tasks are not recoverable.

## New Fields Needed (Database Changes)
NONE - Using deletedAt and deletedBy fields from deleteMyTask operation

## Input Parameters
- Path:
  - id: UUID (required, task ID)

## Output
- 204 No Content
- 404 Not Found - if task doesn't exist or already deleted
- 403 Forbidden - if authenticated user is not the manager of the task owner

## User Scoping
YES - Manager context: authenticated user must be the manager of the task owner

## Authorization Rules
- User must be authenticated
- Authenticated user must be the manager of the task owner (task.managerId = authenticated user)
- If not the manager, return 403 Forbidden

## Business Rules
- Task must exist and not be already deleted
- Authenticated user must be the manager (task.managerId = authenticated user)
- Soft delete: set deletedAt to current timestamp and deletedBy to authenticated user (the manager)
- Deleted tasks are filtered out from all list/get operations
- Deleted tasks cannot be recovered
- updatedAt is automatically set to current timestamp

## Side Effects
- Log: "Manager {managerId} deleted task {taskId} for user {userId}"
- deletedAt timestamp set to current time
- deletedBy set to authenticated user (the manager)
- updatedAt timestamp automatically updated
- (Future) Send notification to task owner about deletion

