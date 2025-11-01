# listUserTasks Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
listUserTasks

## HTTP Method & Endpoint
GET /tasks/user/{userId}

## Description
Manager lists all tasks for a specific direct report (any status). Only managers can view tasks for their direct reports. Supports filtering by status, priority, and dueDate.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Path:
  - userId: UUID (required, the direct report whose tasks to list)
- Query:
  - status: enum (optional, values: 'open', 'in_progress', 'completed', 'cancelled')
  - priority: enum (optional, values: 'low', 'medium', 'high', 'urgent')
  - dueBefore: ISO datetime (optional, filter tasks due before this date)
  - dueAfter: ISO datetime (optional, filter tasks due after this date)
  - limit: integer (optional, default: 50, max: 100)
  - offset: integer (optional, default: 0)

## Output
- 200 OK
- Response body:
  ```json
  {
    "tasks": [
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
        "updatedAt": "2025-10-31T14:00:00Z"
      }
    ],
    "total": 8,
    "limit": 50,
    "offset": 0
  }
  ```
- 403 Forbidden - if authenticated user is not the manager of the specified userId
- 404 Not Found - if userId doesn't exist

## User Scoping
YES - Manager context: authenticated user must be the manager of the target user

## Authorization Rules
- User must be authenticated
- Authenticated user must be the manager of the userId (target user)
- Manager-report relationship validated: target user's managerId must equal authenticated user's id

## Business Rules
- userId (path parameter) must exist
- Authenticated user must be the manager of userId
- Returns only non-deleted tasks for the specified user
- status, priority filters are exact matches
- dueBefore/dueAfter create date range filters
- limit is capped at 100
- Results ordered by dueDate ASC (nulls last), then createdAt DESC

## Side Effects
- None (read-only operation)

