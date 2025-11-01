import { z } from 'zod';

// Enum schemas
export const TaskStatusSchema = z.enum(['open', 'in_progress', 'completed', 'blocked']).describe('Task status');
export const TaskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']).describe('Task priority level');

// Request schema for creating a task for self
export const CreateTaskForSelfRequestSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').max(200, 'Title max 200 characters').describe('Task title (1-200 characters)'),
  description: z.string().max(2000, 'Description max 2000 characters').optional().describe('Optional task description (max 2000 characters)'),
  priority: TaskPrioritySchema.optional().describe('Task priority (defaults to medium if not provided)'),
  dueDate: z.string().datetime().optional().describe('Optional ISO 8601 datetime for task due date'),
  status: TaskStatusSchema.optional().describe('Task status (defaults to open if not provided)'),
});

export type CreateTaskForSelfRequest = z.infer<typeof CreateTaskForSelfRequestSchema>;

// Request schema for createTask operation (employee creates task for self)
export const CreateTaskRequestSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').max(200, 'Title max 200 characters').describe('Task title (1-200 characters)'),
  description: z.string().max(2000, 'Description max 2000 characters').optional().describe('Optional task description (max 2000 characters)'),
  dueDate: z.string().datetime().optional().describe('Optional ISO 8601 datetime for task due date'),
  priority: TaskPrioritySchema.optional().describe('Task priority (defaults to medium if not provided)'),
  status: TaskStatusSchema.optional().describe('Task status (defaults to open if not provided)'),
});

export type CreateTaskRequest = z.infer<typeof CreateTaskRequestSchema>;

// Response schema for createTask operation
export const CreateTaskResponseSchema = z.object({
  id: z.string().uuid().describe('Unique identifier of the created task'),
});

export type CreateTaskResponse = z.infer<typeof CreateTaskResponseSchema>;

// Request schema for createTaskForDirectReport operation (manager creates task for direct report)
export const CreateTaskForDirectReportRequestSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').max(200, 'Title max 200 characters').describe('Task title (1-200 characters)'),
  description: z.string().max(2000, 'Description max 2000 characters').optional().describe('Optional task description (max 2000 characters)'),
  assignedToUserId: z.string().uuid().describe('UUID of the direct report to assign task to (must be a direct report of the authenticated manager)'),
  dueDate: z.string().datetime().optional().describe('Optional ISO 8601 datetime for task due date'),
  priority: TaskPrioritySchema.optional().describe('Task priority (defaults to medium if not provided)'),
  status: TaskStatusSchema.optional().describe('Task status (defaults to open if not provided)'),
});

export type CreateTaskForDirectReportRequest = z.infer<typeof CreateTaskForDirectReportRequestSchema>;

// Response schema for createTaskForDirectReport operation (reuses CreateTaskResponse)
export type CreateTaskForDirectReportResponse = CreateTaskResponse;

// Response schema for getTaskById operation
export const GetTaskByIdResponseSchema = z.object({
  id: z.string().uuid().describe('Unique task identifier'),
  title: z.string().describe('Task title'),
  description: z.string().nullable().describe('Task description (null if not provided)'),
  status: TaskStatusSchema.describe('Current task status'),
  assignedToUserId: z.string().uuid().describe('UUID of the user assigned to the task'),
  createdByUserId: z.string().uuid().describe('UUID of the user who created the task'),
  dueDate: z.string().datetime().nullable().describe('Task due date (null if not set)'),
  priority: TaskPrioritySchema.describe('Task priority level'),
  createdAt: z.string().datetime().describe('ISO 8601 timestamp of task creation'),
  updatedAt: z.string().datetime().describe('ISO 8601 timestamp of last update'),
});

export type GetTaskByIdResponse = z.infer<typeof GetTaskByIdResponseSchema>;

// Request schema for listAllTasks operation (query parameters)
export const ListAllTasksQuerySchema = z.object({
  status: TaskStatusSchema.optional().describe('Filter by task status'),
  priority: TaskPrioritySchema.optional().describe('Filter by task priority'),
  assignedToUserId: z.string().uuid().optional().describe('Filter by assigned user ID'),
  dueBefore: z.string().datetime().optional().describe('Filter tasks due before this date (ISO 8601)'),
  dueAfter: z.string().datetime().optional().describe('Filter tasks due after this date (ISO 8601)'),
  limit: z.coerce.number().int().min(1).max(200).default(50).describe('Pagination limit (1-200, default: 50)'),
  offset: z.coerce.number().int().min(0).default(0).describe('Pagination offset (default: 0)'),
});

export type ListAllTasksQuery = z.infer<typeof ListAllTasksQuerySchema>;

// Response schema for listAllTasks operation
export const ListAllTasksResponseSchema = z.object({
  tasks: z.array(GetTaskByIdResponseSchema).describe('Array of tasks matching the filters'),
  total: z.number().int().describe('Total number of tasks matching the criteria'),
  limit: z.number().int().describe('Number of tasks per page'),
  offset: z.number().int().describe('Number of tasks skipped'),
});

export type ListAllTasksResponse = z.infer<typeof ListAllTasksResponseSchema>;

// Response schema for task (reusable across operations)
export const TaskResponseSchema = z.object({
  id: z.string().uuid().describe('Unique task identifier'),
  title: z.string().describe('Task title'),
  description: z.string().nullable().describe('Task description (null if not provided)'),
  status: TaskStatusSchema.describe('Current task status'),
  priority: TaskPrioritySchema.describe('Task priority level'),
  dueDate: z.string().datetime().nullable().describe('Task due date (null if not set)'),
  userId: z.string().uuid().describe('UUID of the task owner/assignee'),
  createdBy: z.string().uuid().describe('UUID of the user who created the task'),
  managerId: z.string().uuid().nullable().describe('UUID of the task owner\'s manager (null if no manager)'),
  createdAt: z.string().datetime().describe('ISO 8601 timestamp of task creation'),
  updatedAt: z.string().datetime().describe('ISO 8601 timestamp of last update'),
});

export type TaskResponse = z.infer<typeof TaskResponseSchema>;

// List response schema (reusable for all list operations)
export const TaskListResponseSchema = z.object({
  tasks: z.array(TaskResponseSchema).describe('Array of tasks'),
  total: z.number().describe('Total number of tasks matching the criteria'),
  limit: z.number().describe('Number of tasks per page'),
  offset: z.number().describe('Number of tasks skipped'),
});

export type TaskListResponse = z.infer<typeof TaskListResponseSchema>;

// Request schema for updating task details
export const UpdateMyTaskRequestSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').max(200, 'Title max 200 characters').optional().describe('Task title (1-200 characters)'),
  description: z.string().max(2000, 'Description max 2000 characters').nullable().optional().describe('Task description (max 2000 characters, null to clear)'),
  priority: TaskPrioritySchema.optional().describe('Task priority level'),
  dueDate: z.string().datetime().nullable().optional().describe('Task due date (ISO 8601, null to clear)'),
});

export type UpdateMyTaskRequest = z.infer<typeof UpdateMyTaskRequestSchema>;

// Request schema for updating task status
export const UpdateTaskStatusRequestSchema = z.object({
  status: TaskStatusSchema.describe('New task status (required, one of: open, in_progress, completed, blocked)'),
});

export type UpdateTaskStatusRequest = z.infer<typeof UpdateTaskStatusRequestSchema>;

// Response schema for updateTaskStatus operation (returns full updated task)
export const UpdateTaskStatusResponseSchema = z.object({
  id: z.string().uuid().describe('Unique task identifier'),
  title: z.string().describe('Task title'),
  description: z.string().nullable().describe('Task description (null if not provided)'),
  status: TaskStatusSchema.describe('Updated task status'),
  assignedToUserId: z.string().uuid().describe('UUID of the user assigned to the task'),
  createdByUserId: z.string().uuid().describe('UUID of the user who created the task'),
  dueDate: z.string().datetime().nullable().describe('Task due date (null if not set)'),
  priority: TaskPrioritySchema.describe('Task priority level'),
  createdAt: z.string().datetime().describe('ISO 8601 timestamp of task creation'),
  updatedAt: z.string().datetime().describe('ISO 8601 timestamp of last update'),
});

export type UpdateTaskStatusResponse = z.infer<typeof UpdateTaskStatusResponseSchema>;

// Request schema for manager assigning task to direct report
export const AssignTaskToUserRequestSchema = z.object({
  userId: z.string().uuid().describe('UUID of the direct report to assign task to'),
  title: z.string().min(1, 'Title cannot be empty').max(200, 'Title max 200 characters').describe('Task title (1-200 characters)'),
  description: z.string().max(2000, 'Description max 2000 characters').optional().describe('Optional task description (max 2000 characters)'),
  priority: TaskPrioritySchema.optional().describe('Task priority (defaults to medium if not provided)'),
  dueDate: z.string().datetime().optional().describe('Optional ISO 8601 datetime for task due date'),
  status: TaskStatusSchema.optional().describe('Task status (defaults to open if not provided)'),
});

export type AssignTaskToUserRequest = z.infer<typeof AssignTaskToUserRequestSchema>;

// Request schema for reassigning task to another employee
export const ReassignTaskRequestSchema = z.object({
  newAssignedToUserId: z.string().uuid().describe('UUID of the employee to reassign the task to (must be direct report for managers, or peer for ICs)'),
});

export type ReassignTaskRequest = z.infer<typeof ReassignTaskRequestSchema>;

// Response schema for reassignTask operation (returns full updated task)
export const ReassignTaskResponseSchema = z.object({
  id: z.string().uuid().describe('Unique task identifier'),
  title: z.string().describe('Task title'),
  description: z.string().nullable().describe('Task description (null if not provided)'),
  status: TaskStatusSchema.describe('Current task status'),
  assignedToUserId: z.string().uuid().describe('UUID of the user now assigned to the task'),
  createdByUserId: z.string().uuid().describe('UUID of the user who created the task'),
  dueDate: z.string().datetime().nullable().describe('Task due date (null if not set)'),
  priority: TaskPrioritySchema.describe('Task priority level'),
  createdAt: z.string().datetime().describe('ISO 8601 timestamp of task creation'),
  updatedAt: z.string().datetime().describe('ISO 8601 timestamp of last update'),
});

export type ReassignTaskResponse = z.infer<typeof ReassignTaskResponseSchema>;

