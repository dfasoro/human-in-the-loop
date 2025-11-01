# listAllTasks Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
listAllTasks

## HTTP Method & Endpoint
GET /tasks

## Description
List all tasks in the system with optional filters. All authenticated employees can view all tasks regardless of assignment. This provides company-wide transparency for workload visibility. Filters refine the results but don't change the fundamental behavior (following Operation Design Principles).

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Query:
  - status: enum (optional, one of: "open", "in_progress", "completed", "blocked") - filter by status
  - priority: enum (optional, one of: "low", "medium", "high", "urgent") - filter by priority
  - assignedToUserId: UUID (optional) - filter by assignee
  - dueBefore: ISO datetime (optional) - filter tasks due before this date
  - dueAfter: ISO datetime (optional) - filter tasks due after this date
  - limit: integer (optional, default: 50, max: 200) - pagination limit
  - offset: integer (optional, default: 0) - pagination offset

## Output
- 200 OK
- Response body:
  ```json
  {
    "tasks": [
      {
        "id": "task-uuid-1",
        "title": "Implement authentication",
        "description": "Add JWT-based authentication to API",
        "status": "in_progress",
        "assignedToUserId": "user-uuid-1",
        "createdByUserId": "user-uuid-1",
        "dueDate": "2025-11-15T17:00:00Z",
        "priority": "high",
        "createdAt": "2025-11-01T12:00:00Z",
        "updatedAt": "2025-11-01T14:30:00Z"
      },
      {
        "id": "task-uuid-2",
        "title": "Review Q4 report",
        "description": "Complete quarterly review by Friday",
        "status": "open",
        "assignedToUserId": "user-uuid-2",
        "createdByUserId": "manager-uuid",
        "dueDate": "2025-11-08T17:00:00Z",
        "priority": "urgent",
        "createdAt": "2025-11-01T10:00:00Z",
        "updatedAt": "2025-11-01T10:00:00Z"
      }
    ],
    "total": 2,
    "limit": 50,
    "offset": 0
  }
  ```

## User Scoping
NO - All authenticated employees can view all tasks. No user scoping restrictions. This is a read-only operation with universal access.

## Authorization Rules
- User must be authenticated
- No ownership checks - any authenticated employee can list all tasks

## Business Rules
- status filter must be one of: "open", "in_progress", "completed", "blocked" (if provided)
- priority filter must be one of: "low", "medium", "high", "urgent" (if provided)
- assignedToUserId filter must be a valid UUID format (if provided)
- dueBefore must be valid ISO 8601 datetime (if provided)
- dueAfter must be valid ISO 8601 datetime (if provided)
- limit must be between 1 and 200, defaults to 50
- offset must be >= 0, defaults to 0
- Filters are AND-ed together (all must match)
- Results are ordered by dueDate ASC (soonest first), then by priority DESC (urgent first)
- Tasks without dueDate appear at the end

## Side Effects
NONE - Read-only operation

