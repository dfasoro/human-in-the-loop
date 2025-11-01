# Task Service Requirements

## Entity Name
Task

## Business Requirements
Employees can manage their work tasks. All employees can view all open tasks to understand team workload. Employees can create and update their own tasks. Managers have additional privileges to create tasks assigned to their direct reports and update the status of their direct reports' tasks. This enables managers to coordinate work and track progress for their team members.

## Fields
- id: UUID (auto-generated, primary key)
- title: string (required, max 200 chars)
- description: string (optional, max 2000 chars)
- status: enum (required, one of: "open", "in_progress", "completed", "blocked")
- assignedToUserId: UUID (required, foreign key to users - the employee who owns/performs the task)
- createdByUserId: UUID (required, foreign key to users - who created the task)
- dueDate: ISO datetime (optional)
- priority: enum (optional, one of: "low", "medium", "high", "urgent", default: "medium")
- createdAt: timestamp (auto-generated)
- updatedAt: timestamp (auto-updated)

## Operations List
1. **createTask** - Employee creates a task for themselves
2. **createTaskForDirectReport** - Manager creates a task assigned to a direct report (separate operation due to different authorization requirements per Operation Design Principles)
3. **getTaskById** - Get a single task by ID (all employees can view)
4. **listAllTasks** - List all tasks with optional filters (status, priority, assignedToUserId, dueDate range) - no user scoping for viewing
5. **updateTaskStatus** - Update the status of a task (authorization: task owner or manager of task owner)

**Note**: Separate operations for manager-created tasks (`createTaskForDirectReport`) vs. self-created tasks (`createTask`) per Operation Design Principles - different authorization requirements constitute different behavior.

## User Scoping
MIXED:
- **Write operations** (create own task, update own task): User-scoped to task owner or creator
- **Manager operations** (create for report, update report's task): Manager-scoped with authorization checks
- **Read operations** (view, list): NO user scoping - all employees can view all open tasks

## Relationships
- Task belongs to User (via assignedToUserId) - the task owner/performer
- Task created by User (via createdByUserId) - who created it
- User has Manager (via managerId in users table) - defines manager-employee relationships

**Users Table Dependencies**: 
The system includes a `usersTable` (defined in `/server/db-schema/schema.ts`) with the following structure:
- `id`: UUID (primary key)
- `email`: text (unique, not null)
- `name`: text (not null)
- `managerId`: UUID (nullable, self-referential foreign key to users.id)
- `createdAt`, `updatedAt`: timestamps

This table establishes manager-employee relationships. Authorization checks will query `managerId` to verify manager permissions.

## Global Constraints
- Employees can only create/update status of their own tasks
- Managers can create/update status of tasks for their direct reports only (not for other employees)
- All employees can view all tasks (transparency for workload visibility)
- Status transitions must be logical (e.g., can't go from "completed" back to "open" without manager override)
- assignedToUserId and createdByUserId may differ (when manager creates task for report)
- Title cannot be empty
- A manager cannot create tasks for employees who are not their direct reports

## Authorization Model

### Employee (Standard User)
- Can create tasks assigned to self
- Can update status of own tasks (where assignedToUserId = self)
- Can view all tasks

### Manager
- All employee permissions
- Can create tasks assigned to direct reports
- Can update status of direct reports' tasks
- Requires manager-employee relationship verification

### Authorization Check Pattern
For operations that allow manager access, the system must verify:
1. User is the task owner (assignedToUserId = userId), OR
2. User is the manager of the task owner (users.managerId = userId where users.id = task.assignedToUserId)

