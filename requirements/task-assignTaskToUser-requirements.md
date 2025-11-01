# assignTaskToUser Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
assignTaskToUser

## HTTP Method & Endpoint
POST /tasks/assign

## Description
Manager creates and assigns a task to a direct report. The manager becomes the creator (createdBy) and the direct report becomes the owner (userId). Only managers can assign tasks to their direct reports.

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Body:
  - userId: UUID (required, the direct report to assign task to)
  - title: string (required, 1-200 chars)
  - description: string (optional, max 2000 chars)
  - priority: enum (optional, values: 'low', 'medium', 'high', 'urgent', default: 'medium')
  - dueDate: ISO datetime (optional)
  - status: enum (optional, values: 'open', 'in_progress', 'completed', 'cancelled', default: 'open')

## Output
- 201 Created
- Response body:
  ```json
  {
    "id": "task-uuid",
    "title": "Complete quarterly review",
    "description": "Submit Q4 performance review",
    "status": "open",
    "priority": "high",
    "dueDate": "2025-11-20T17:00:00Z",
    "userId": "report-user-uuid",
    "createdBy": "manager-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T12:00:00Z"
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
- User cannot assign tasks to themselves

## Business Rules
- userId (assignee) is required and must exist
- Authenticated user must be the manager of userId
- title is required and cannot be empty
- title max length 200 characters
- description max length 2000 characters
- priority must be one of: 'low', 'medium', 'high', 'urgent' (defaults to 'medium')
- status must be one of: 'open', 'in_progress', 'completed', 'cancelled' (defaults to 'open')
- dueDate must be valid ISO 8601 if provided
- createdBy is automatically set to authenticated user (the manager)
- managerId is automatically set to authenticated user (the manager)
- User cannot be their own manager (validated at user level)

## Side Effects
- Log: "Manager {managerId} assigned task {taskId} to user {userId}"
- (Future) Send notification to assignee when task is created
- (Future) Send notification if dueDate is within 24 hours

