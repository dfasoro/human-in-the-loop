# getTaskById Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
getTaskById

## HTTP Method & Endpoint
GET /tasks/{id}

## Description
Retrieve a single task by its ID. All authenticated employees can view any task regardless of who created it or who it's assigned to. This provides transparency for workload visibility across the team.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Path:
  - id: UUID (required, the task ID)

## Output
- 200 OK
- Response body:
  ```json
  {
    "id": "task-uuid",
    "title": "Implement authentication",
    "description": "Add JWT-based authentication to API",
    "status": "in_progress",
    "assignedToUserId": "user-uuid",
    "createdByUserId": "creator-uuid",
    "dueDate": "2025-11-15T17:00:00Z",
    "priority": "high",
    "createdAt": "2025-11-01T12:00:00Z",
    "updatedAt": "2025-11-01T14:30:00Z"
  }
  ```
- 404 Not Found - if task doesn't exist

## User Scoping
NO - All authenticated employees can view any task. No user scoping restrictions.

## Authorization Rules
- User must be authenticated
- No ownership checks - any authenticated employee can view any task

## Business Rules
- id must be a valid UUID format
- Task must exist in database
- Return 404 if task not found

## Side Effects
NONE - Read-only operation

