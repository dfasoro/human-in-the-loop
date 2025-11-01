# listMyTasks Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
listMyTasks

## HTTP Method & Endpoint
GET /tasks/my-tasks

## Description
List all tasks owned by the authenticated user (any status). Supports filtering by status, priority, and dueDate.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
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
        "title": "Complete project proposal",
        "description": "Draft and submit Q4 proposal",
        "status": "in_progress",
        "priority": "high",
        "dueDate": "2025-11-15T17:00:00Z",
        "userId": "user-uuid",
        "createdBy": "creator-uuid",
        "managerId": "manager-uuid",
        "createdAt": "2025-10-31T12:00:00Z",
        "updatedAt": "2025-10-31T12:00:00Z"
      }
    ],
    "total": 15,
    "limit": 50,
    "offset": 0
  }
  ```

## User Scoping
YES - Only returns tasks where userId = authenticated user

## Authorization Rules
- User must be authenticated
- Automatically filtered to authenticated user's tasks only

## Business Rules
- Returns only non-deleted tasks
- status, priority filters are exact matches
- dueBefore/dueAfter create date range filters
- limit is capped at 100
- Results ordered by dueDate ASC (nulls last), then createdAt DESC

## Side Effects
- None (read-only operation)

