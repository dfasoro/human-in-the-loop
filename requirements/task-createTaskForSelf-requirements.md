# createTaskForSelf Operation Requirements

## Base Service
Entity: Task (service requirements at requirements/task-requirements.md)

## Operation Name
createTaskForSelf

## HTTP Method & Endpoint
POST /tasks

## Description
Allow an employee to create a new task for themselves. The authenticated user automatically becomes both the task owner (userId) and creator (createdBy).

## New Fields Needed (Database Changes)
NONE - Using existing fields from task-requirements.md

## Input Parameters
- Body:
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
    "title": "Complete project proposal",
    "description": "Draft and submit Q4 proposal",
    "status": "open",
    "priority": "high",
    "dueDate": "2025-11-15T17:00:00Z",
    "userId": "user-uuid",
    "createdBy": "user-uuid",
    "managerId": "manager-uuid",
    "createdAt": "2025-10-31T12:00:00Z",
    "updatedAt": "2025-10-31T12:00:00Z"
  }
  ```

## User Scoping
YES - Employee creating the task becomes the owner (userId = authenticated user)

## Authorization Rules
- User must be authenticated
- No additional permissions needed (employees can always create their own tasks)
- userId and createdBy are automatically set from authenticated user (not in request body)

## Business Rules
- title is required and cannot be empty
- title max length 200 characters
- description max length 2000 characters
- priority must be one of: 'low', 'medium', 'high', 'urgent' (defaults to 'medium')
- status must be one of: 'open', 'in_progress', 'completed', 'cancelled' (defaults to 'open')
- dueDate must be valid ISO 8601 if provided
- userId is automatically set from authenticated user
- createdBy is automatically set from authenticated user
- managerId is fetched from user's profile (if user has a manager)

## Side Effects
- Log: "User {userId} created task {taskId} for themselves"
- (Future) Send notification if dueDate is within 24 hours

