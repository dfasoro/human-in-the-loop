# Task Service Requirements

## Entity Name
Task

## Business Requirements
Employees can manage their personal tasks with full CRUD operations. All employees can view and filter all open tasks in the organization. Managers have additional privileges to manage tasks for their direct reports, including creating tasks for them, updating their task details, changing status, and deleting tasks.

## Fields
- id: UUID (auto-generated, primary key)
- title: string (required, max 200 chars)
- description: string (optional, max 2000 chars)
- status: enum (required, values: 'open', 'in_progress', 'completed', 'cancelled', default: 'open')
- priority: enum (required, values: 'low', 'medium', 'high', 'urgent', default: 'medium')
- dueDate: ISO datetime (optional)
- userId: UUID (required, foreign key to users - the task owner/assignee)
- createdBy: UUID (required, foreign key to users - who created the task)
- managerId: UUID (optional, foreign key to users - the user's manager)
- createdAt: timestamp (auto-generated)
- updatedAt: timestamp (auto-updated)

## Operations List

### Employee Operations (Self-Management)
1. **createTaskForSelf** - Employee creates a task for themselves
2. **getTaskById** - Get a single task by ID (own task or any open task)
3. **listMyTasks** - List all of the authenticated user's tasks (any status)
4. **updateMyTask** - Update an existing task (own task only)
5. **updateMyTaskStatus** - Update task status (own task only)
6. **deleteMyTask** - Soft delete a task (own task only)

### View Operations (All Employees)
8. **filterAllOpenTasks** - Filter all open tasks by priority, dueDate, assignee

### Manager Operations (Managing Direct Reports)
9. **assignTaskToUser** - Manager creates/assigns a task to a direct report
10. **updateUserTask** - Manager updates a direct report's task details
11. **updateUserTaskStatus** - Manager updates a direct report's task status
12. **deleteUserTask** - Manager deletes a direct report's task
13. **listUserTasks** - Manager lists all tasks for a specific direct report

**Design Note**: Following Operation Design Principles:
- Separate operations for employee self-management vs manager managing reports
- Different authorization rules for each operation type
- Manager operations explicitly check manager-report relationship
- Status updates are separate operations to enforce specific business rules

## User Scoping
YES - All operations are user-scoped with two contexts:
1. **Employee context**: User manages their own tasks (userId matches authenticated user)
2. **Manager context**: Manager manages direct reports' tasks (managerId field validates relationship)

## Relationships
- Task belongs to User (via userId - the assignee)
- Task created by User (via createdBy)
- Task has optional Manager reference (via managerId)
- Manager-report relationship validated through User entity

## Global Constraints
- Employees can only create/update/delete their own tasks
- Managers can only manage tasks for their direct reports (where task.managerId = manager's userId)
- All employees can view all open tasks (read-only)
- Deleted tasks cannot be recovered
- Title cannot be empty
- Status transitions must follow business logic (e.g., can't go from 'completed' back to 'open' without specific operation)
- A user cannot be their own manager
- createdBy is immutable after task creation

