# createTask Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
createTask

## HTTP Method & Endpoint
POST /tasks

## Description
Allow an employee to create a new task assigned to themselves. The authenticated user automatically becomes both the creator (createdByUserId) and the assignee (assignedToUserId).

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Body:
  - title: string (required, 1-200 chars)
  - description: string (optional, max 2000 chars)
  - dueDate: ISO datetime (optional)
  - priority: enum (optional, one of: "low", "medium", "high", "urgent", default: "medium")
  - status: enum (optional, one of: "open", "in_progress", "completed", "blocked", default: "open")

## Output
- 201 Created
- Response body:
  ```json
  {
    "id": "task-uuid",
  }
  ```

## User Scoping
YES - User creating the task becomes both creator and assignee. This is user-scoped because:
- assignedToUserId is automatically set to authenticated userId
- createdByUserId is automatically set to authenticated userId

## Authorization Rules
- User must be authenticated
- No additional permissions needed (all authenticated employees can create tasks for themselves)

## Business Rules
- title is required and cannot be empty
- title max length 200 characters
- description max length 2000 characters
- dueDate must be valid ISO 8601 datetime if provided
- priority must be one of: "low", "medium", "high", "urgent"
- priority defaults to "medium" if not provided
- status must be one of: "open", "in_progress", "completed", "blocked"
- status defaults to "open" if not provided
- assignedToUserId is automatically set from authenticated user (NOT in request body)
- createdByUserId is automatically set from authenticated user (NOT in request body)
- assignedToUserId and createdByUserId will always be equal for this operation

## Side Effects
- Log: "User {userId} created task {taskId} for themselves"

