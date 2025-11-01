# createTaskForDirectReport Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
createTaskForDirectReport

## HTTP Method & Endpoint
POST /tasks/assign-to-report

## Description
Allow a manager to create a new task assigned to one of their direct reports. The authenticated manager becomes the creator (createdByUserId), and the specified direct report becomes the assignee (assignedToUserId). This operation has different authorization requirements than createTask, which is why it's a separate operation per Operation Design Principles.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Body:
  - title: string (required, 1-200 chars)
  - description: string (optional, max 2000 chars)
  - assignedToUserId: UUID (required, must be a direct report of the authenticated manager)
  - dueDate: ISO datetime (optional)
  - priority: enum (optional, one of: "low", "medium", "high", "urgent", default: "medium")
  - status: enum (optional, one of: "open", "in_progress", "completed", "blocked", default: "open")

## Output
- 201 Created
- Response body:
  ```json
  {
    "id": "task-uuid"
  }
  ```

## User Scoping
MANAGER-SCOPED - This operation requires manager authorization:
- createdByUserId is automatically set to authenticated manager's userId
- assignedToUserId must be provided in request body
- System must verify assignedToUserId is a direct report of the manager

## Authorization Rules
- User must be authenticated
- User must be a manager (have at least one direct report)
- assignedToUserId must be a valid user ID
- assignedToUserId user must be a direct report of the authenticated manager (users.managerId = authenticated userId)
- If assignedToUserId is not a direct report, return 403 Forbidden

## Business Rules
- title is required and cannot be empty
- title max length 200 characters
- description max length 2000 characters
- assignedToUserId is REQUIRED in request body
- assignedToUserId must exist in users table
- assignedToUserId user must have managerId = authenticated userId (direct report relationship)
- dueDate must be valid ISO 8601 datetime if provided
- priority must be one of: "low", "medium", "high", "urgent"
- priority defaults to "medium" if not provided
- status must be one of: "open", "in_progress", "completed", "blocked"
- status defaults to "open" if not provided
- createdByUserId is automatically set from authenticated user (NOT in request body)
- createdByUserId will differ from assignedToUserId for this operation

## Side Effects
- Log: "Manager {managerId} created task {taskId} assigned to direct report {assignedToUserId}"
- (Future) Send notification to assignedToUserId about new task assignment

