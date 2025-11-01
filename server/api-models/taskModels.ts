import { z } from 'zod';

// Enum schemas
export const TaskStatusSchema = z.enum(['open', 'in_progress', 'completed', 'cancelled']).describe('Task status');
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
  status: TaskStatusSchema.describe('New task status'),
});

export type UpdateTaskStatusRequest = z.infer<typeof UpdateTaskStatusRequestSchema>;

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

