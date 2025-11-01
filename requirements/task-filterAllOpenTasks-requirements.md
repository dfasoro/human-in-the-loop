# filterAllOpenTasks Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
filterAllOpenTasks

## HTTP Method & Endpoint
GET /tasks/all-open

## Description
List and filter all open tasks across the organization. All authenticated employees can view open tasks (status = 'open') regardless of ownership. Supports filtering by priority, dueDate, and assignee.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Query:
  - priority: enum (optional, values: 'low', 'medium', 'high', 'urgent')
  - dueBefore: ISO datetime (optional, filter tasks due before this date)
  - dueAfter: ISO datetime (optional, filter tasks due after this date)
  - assignedTo: UUID (optional, filter by userId)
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
        "status": "open",
        "priority": "high",
        "dueDate": "2025-11-15T17:00:00Z",
        "userId": "user-uuid",
        "createdBy": "creator-uuid",
        "managerId": "manager-uuid",
        "createdAt": "2025-10-31T12:00:00Z",
        "updatedAt": "2025-10-31T12:00:00Z"
      }
    ],
    "total": 42,
    "limit": 50,
    "offset": 0
  }
  ```

## User Scoping
NO - Returns all open tasks organization-wide (read-only, no ownership requirement)

## Authorization Rules
- User must be authenticated
- All authenticated users can view all open tasks
- Only tasks with status = 'open' are returned
- Soft-deleted tasks are excluded

## Business Rules
- Only returns tasks with status = 'open'
- Returns tasks for all users (organization-wide visibility)
- priority filter is exact match
- assignedTo filter matches userId
- dueBefore/dueAfter create date range filters
- limit is capped at 100
- Results ordered by priority DESC (urgent > high > medium > low), then dueDate ASC (nulls last), then createdAt DESC
- Soft-deleted tasks are excluded

## Side Effects
- None (read-only operation)

