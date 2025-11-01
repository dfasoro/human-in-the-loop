# updateUserTask Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
updateUserTask

## HTTP Method & Endpoint
PATCH /tasks/{id}/manage

## Description
Manager updates a direct report's task details (title, description, priority, dueDate). Only managers can update tasks for their direct reports. Status updates use a separate operation.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Path:
  - id: UUID (required, task ID)
- Body (all optional, at least one required):
  - title: string (optional, 1-200 chars)
  - description: string (optional, max 2000 chars, null to clear)
  - priority: enum (optional, values: 'low', 'medium', 'high', 'urgent')
  - dueDate: ISO datetime (optional, null to clear)

## Output
- 200 OK
- Response body:
  ```json
  {
    "id": "task-uuid",
    "title": "Complete quarterly review - Updated",
    "description": "Submit Q4 performance review with focus on achievements",
    "status": "open",
    "priority": "urgent",
    "dueDate": "2025-11-18T17:00:00Z",
    "userId": "report-user-uuid",
    "createdBy": "manager-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T14:00:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist or user is not the manager
- 403 Forbidden - if authenticated user is not the manager of the task owner

## User Scoping
YES - Manager context: authenticated user must be the manager of the task owner

## Authorization Rules
- User must be authenticated
- Authenticated user must be the manager of the task owner (task.managerId = authenticated user)
- If not the manager, return 403 Forbidden

## Business Rules
- Task must exist and not be deleted
- At least one field must be provided for update
- Authenticated user must be the manager (task.managerId = authenticated user)
- title cannot be empty if provided
- title max length 200 characters
- description max length 2000 characters
- priority must be valid enum value
- dueDate must be valid ISO 8601 if provided
- Status field is NOT updatable via this operation (use updateUserTaskStatus)
- userId, createdBy, managerId are immutable
- updatedAt is automatically set to current timestamp

## Side Effects
- Log: "Manager {managerId} updated task {taskId} for user {userId}"
- updatedAt timestamp automatically updated
- (Future) Send notification to task owner about update

