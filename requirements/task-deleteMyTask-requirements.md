# deleteMyTask Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
deleteMyTask

## HTTP Method & Endpoint
DELETE /tasks/{id}

## Description
Soft delete a task. Only the task owner can delete their own task. Soft deleted tasks are not recoverable.

## New Fields Needed (Database Changes)
- deletedAt: timestamp (nullable, marks when task was deleted)
- deletedBy: UUID (nullable, foreign key to users - who deleted the task)

## Input Parameters
- Path:
  - id: UUID (required, task ID)

## Output
- 204 No Content
- 404 Not Found - if task doesn't exist, already deleted, or user doesn't own it

## User Scoping
YES - Only task owner can delete (userId = authenticated user)

## Authorization Rules
- User must be authenticated
- User must own the task (task.userId = authenticated user)
- If not owner, return 404 (don't reveal task existence)

## Business Rules
- Task must exist and not be already deleted
- Soft delete: set deletedAt to current timestamp and deletedBy to authenticated user
- Deleted tasks are filtered out from all list/get operations
- Deleted tasks cannot be recovered
- updatedAt is automatically set to current timestamp

## Side Effects
- Log: "User {userId} deleted task {taskId}"
- deletedAt timestamp set to current time
- deletedBy set to authenticated user
- updatedAt timestamp automatically updated

