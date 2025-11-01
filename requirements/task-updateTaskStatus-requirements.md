# updateTaskStatus Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
updateTaskStatus

## HTTP Method & Endpoint
PATCH /tasks/{id}/status

## Description
Update the status of a task. Authorization is mixed: the task owner (assignedToUserId) can update their own task status, OR the manager of the task owner can update it. This allows both self-management and manager oversight.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Path:
  - id: UUID (required, the task ID)
- Body:
  - status: enum (required, one of: "open", "in_progress", "completed", "blocked")

## Output
- 200 OK
- Response body:
  ```json
  {
    "id": "task-uuid",
    "title": "Implement authentication",
    "description": "Add JWT-based authentication to API",
    "status": "completed",
    "assignedToUserId": "user-uuid",
    "createdByUserId": "user-uuid",
    "dueDate": "2025-11-15T17:00:00Z",
    "priority": "high",
    "createdAt": "2025-11-01T12:00:00Z",
    "updatedAt": "2025-11-01T16:45:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist
- 403 Forbidden - if user is not task owner and not manager of task owner

## User Scoping
MIXED - Authorization check with two valid paths:
1. User is the task owner (assignedToUserId = authenticated userId), OR
2. User is the manager of the task owner (need to verify managerId relationship)

## Authorization Rules
- User must be authenticated
- Task must exist
- User must be EITHER:
  - The task owner (task.assignedToUserId = authenticated userId), OR
  - The manager of the task owner (query users table: find user where id = task.assignedToUserId, check if managerId = authenticated userId)
- If neither condition is true, return 403 Forbidden

## Business Rules
- id must be a valid UUID format
- Task must exist in database
- status is REQUIRED in request body
- status must be one of: "open", "in_progress", "completed", "blocked"
- Status transitions are allowed in any direction (future: can add transition rules if needed)
- Only status field is updated; all other fields remain unchanged
- updatedAt is automatically updated on status change

## Side Effects
- Log: "User {userId} updated task {taskId} status to {newStatus}"
- (Future) Send notification to task owner if updated by manager
- (Future) Send notification to manager if task marked "completed" or "blocked"

