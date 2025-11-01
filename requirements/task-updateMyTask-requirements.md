# updateMyTask Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
updateMyTask

## HTTP Method & Endpoint
PATCH /tasks/{id}

## Description
Update an existing task's details (title, description, priority, dueDate). Only the task owner can update their own task. Status updates use a separate operation.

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
    "title": "Complete project proposal - Updated",
    "description": "Draft and submit Q4 proposal with revisions",
    "status": "in_progress",
    "priority": "urgent",
    "dueDate": "2025-11-14T17:00:00Z",
    "userId": "user-uuid",
    "createdBy": "creator-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T14:00:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist or user doesn't own it

## User Scoping
YES - Only task owner can update (userId = authenticated user)

## Authorization Rules
- User must be authenticated
- User must own the task (task.userId = authenticated user)
- If not owner, return 404 (don't reveal task existence)

## Business Rules
- Task must exist and not be deleted
- At least one field must be provided for update
- title cannot be empty if provided
- title max length 200 characters
- description max length 2000 characters
- priority must be valid enum value
- dueDate must be valid ISO 8601 if provided
- Status field is NOT updatable via this operation (use updateMyTaskStatus)
- userId, createdBy, managerId are immutable
- updatedAt is automatically set to current timestamp

## Side Effects
- Log: "User {userId} updated task {taskId}"
- updatedAt timestamp automatically updated

