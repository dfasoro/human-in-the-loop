# updateUserTaskStatus Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
updateUserTaskStatus

## HTTP Method & Endpoint
PATCH /tasks/{id}/manage/status

## Description
Manager updates a direct report's task status. Only managers can update task status for their direct reports. Separate operation to enforce status transition business rules.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Path:
  - id: UUID (required, task ID)
- Body:
  - status: enum (required, values: 'open', 'in_progress', 'completed', 'cancelled')

## Output
- 200 OK
- Response body:
  ```json
  {
    "id": "task-uuid",
    "title": "Complete quarterly review",
    "description": "Submit Q4 performance review",
    "status": "in_progress",
    "priority": "high",
    "dueDate": "2025-11-20T17:00:00Z",
    "userId": "report-user-uuid",
    "createdBy": "manager-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T15:00:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist
- 403 Forbidden - if authenticated user is not the manager of the task owner
- 400 Bad Request - if status transition is invalid

## User Scoping
YES - Manager context: authenticated user must be the manager of the task owner

## Authorization Rules
- User must be authenticated
- Authenticated user must be the manager of the task owner (task.managerId = authenticated user)
- If not the manager, return 403 Forbidden

## Business Rules
- Task must exist and not be deleted
- Authenticated user must be the manager (task.managerId = authenticated user)
- status is required
- status must be valid enum value
- Valid status transitions (same as employee operations):
  - From 'open': can transition to 'in_progress', 'cancelled'
  - From 'in_progress': can transition to 'completed', 'cancelled', 'open' (reopen)
  - From 'completed': can transition to 'open' (reopen)
  - From 'cancelled': can transition to 'open' (reopen)
- updatedAt is automatically set to current timestamp

## Side Effects
- Log: "Manager {managerId} updated task {taskId} status from {oldStatus} to {newStatus} for user {userId}"
- updatedAt timestamp automatically updated
- (Future) Send notification to task owner about status change
- (Future) Send notification on status change to 'completed'

