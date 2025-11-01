# getTaskById Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
getTaskById

## HTTP Method & Endpoint
GET /tasks/{id}

## Description
Get a single task by ID. Employees can view their own tasks (any status) or any task with status 'open' (organization-wide visibility). Managers can additionally view tasks of their direct reports (any status).

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Path:
  - id: UUID (required, task ID)

## Output
- 200 OK
- Response body:
  ```json
  {
    "id": "task-uuid",
    "title": "Complete project proposal",
    "description": "Draft and submit Q4 proposal",
    "status": "open",
    "priority": "high",
    "dueDate": "2025-11-15T17:00:00Z",
    "userId": "user-uuid",
    "createdBy": "creator-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T12:00:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist or user doesn't have access

## User Scoping
YES - User can access task if:
1. Task belongs to them (userId = authenticated user), OR
2. Task status is 'open' (organization-wide visibility), OR
3. User is the manager of the task owner (managerId = authenticated user)

## Authorization Rules
- User must be authenticated
- Access granted if ANY of these conditions met:
  - task.userId = authenticated user (own task)
  - task.status = 'open' (organization-wide open tasks)
  - task.managerId = authenticated user (manager viewing report's task)

## Business Rules
- Task must exist
- If task doesn't match authorization rules, return 404 (don't reveal task existence)
- Soft-deleted tasks are not accessible

## Side Effects
- None (read-only operation)

