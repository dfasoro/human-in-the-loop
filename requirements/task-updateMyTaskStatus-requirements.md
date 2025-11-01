# updateMyTaskStatus Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
updateMyTaskStatus

## HTTP Method & Endpoint
PATCH /tasks/{id}/status

## Description
Update task status. Only the task owner can update their own task's status. Separate operation to enforce status transition business rules.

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
    "title": "Complete project proposal",
    "description": "Draft and submit Q4 proposal",
    "status": "completed",
    "priority": "high",
    "dueDate": "2025-11-15T17:00:00Z",
    "userId": "user-uuid",
    "createdBy": "creator-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T15:00:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist or user doesn't own it
- 400 Bad Request - if status transition is invalid

## User Scoping
YES - Only task owner can update status (userId = authenticated user)

## Authorization Rules
- User must be authenticated
- User must own the task (task.userId = authenticated user)
- If not owner, return 404 (don't reveal task existence)

## Business Rules
- Task must exist and not be deleted
- status is required
- status must be valid enum value
- Valid status transitions:
  - From 'open': can transition to 'in_progress', 'cancelled'
  - From 'in_progress': can transition to 'completed', 'cancelled', 'open' (reopen)
  - From 'completed': can transition to 'open' (reopen)
  - From 'cancelled': can transition to 'open' (reopen)
- updatedAt is automatically set to current timestamp

## Side Effects
- Log: "User {userId} updated task {taskId} status from {oldStatus} to {newStatus}"
- updatedAt timestamp automatically updated
- (Future) Send notification on status change to 'completed'

