import type { ITaskRepository } from '../repository/TaskRepository.js';
import type {
  CreateTaskForSelfRequest,
  TaskResponse,
  TaskListResponse,
  UpdateMyTaskRequest,
  UpdateTaskStatusRequest,
  AssignTaskToUserRequest,
} from '../api-models/taskModels.js';
import type { Task } from '../db-schema/schema.js';

/**
 * Interface for Task Service
 * All methods that handle user-specific data include "ForUser" in the name
 */
export interface ITaskService {
  /**
   * Create a task for the authenticated user
   * @param data - Task creation data
   * @param userId - The authenticated user's ID
   * @param managerId - The authenticated user's manager ID (optional)
   * @returns The created task
   */
  createTaskForUser(
    data: CreateTaskForSelfRequest,
    userId: string,
    managerId?: string | null
  ): Promise<TaskResponse>;

  /**
   * Get a task by ID
   * Authorization: User can view if they own it, it's open, or they manage the owner
   * @param taskId - The task ID
   * @param userId - The authenticated user's ID
   * @returns The task or null if not found/unauthorized
   */
  getTaskByIdForUser(taskId: string, userId: string): Promise<TaskResponse | null>;

  /**
   * List tasks for the authenticated user
   * @param userId - The authenticated user's ID
   * @param filters - Optional filters (status, priority, dueDate range)
   * @param limit - Number of tasks to return (default: 50, max: 100)
   * @param offset - Number of tasks to skip (default: 0)
   * @returns List of user's tasks with pagination info
   */
  listMyTasksForUser(
    userId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: string;
      dueAfter?: string;
    },
    limit?: number,
    offset?: number
  ): Promise<TaskListResponse>;

  /**
   * Update task details for the authenticated user
   * @param taskId - The task ID
   * @param data - Fields to update
   * @param userId - The authenticated user's ID (must be task owner)
   * @returns Updated task or null if not found/unauthorized
   */
  updateMyTaskForUser(
    taskId: string,
    data: UpdateMyTaskRequest,
    userId: string
  ): Promise<TaskResponse | null>;

  /**
   * Update task status for the authenticated user
   * @param taskId - The task ID
   * @param data - New status
   * @param userId - The authenticated user's ID (must be task owner)
   * @returns Updated task or null if not found/unauthorized
   */
  updateMyTaskStatusForUser(
    taskId: string,
    data: UpdateTaskStatusRequest,
    userId: string
  ): Promise<TaskResponse | null>;

  /**
   * Delete task for the authenticated user (soft delete)
   * @param taskId - The task ID
   * @param userId - The authenticated user's ID (must be task owner)
   * @returns True if deleted, false if not found/unauthorized
   */
  deleteMyTaskForUser(taskId: string, userId: string): Promise<boolean>;

  /**
   * List all open tasks organization-wide (available to all employees)
   * @param filters - Optional filters (priority, dueDate range, assignedTo)
   * @param limit - Number of tasks to return (default: 50, max: 100)
   * @param offset - Number of tasks to skip (default: 0)
   * @returns List of open tasks with pagination info
   */
  listAllOpenTasks(
    filters?: {
      priority?: string;
      dueBefore?: string;
      dueAfter?: string;
      assignedTo?: string;
    },
    limit?: number,
    offset?: number
  ): Promise<TaskListResponse>;

  /**
   * Manager assigns task to direct report
   * @param data - Task assignment data including target userId
   * @param managerId - The manager's user ID
   * @returns The created task
   */
  assignTaskToUserByManager(
    data: AssignTaskToUserRequest,
    managerId: string
  ): Promise<TaskResponse>;

  /**
   * Manager updates direct report's task details
   * @param taskId - The task ID
   * @param data - Fields to update
   * @param managerId - The manager's user ID
   * @returns Updated task or null if not found/unauthorized
   */
  updateUserTaskByManager(
    taskId: string,
    data: UpdateMyTaskRequest,
    managerId: string
  ): Promise<TaskResponse | null>;

  /**
   * Manager updates direct report's task status
   * @param taskId - The task ID
   * @param data - New status
   * @param managerId - The manager's user ID
   * @returns Updated task or null if not found/unauthorized
   */
  updateUserTaskStatusByManager(
    taskId: string,
    data: UpdateTaskStatusRequest,
    managerId: string
  ): Promise<TaskResponse | null>;

  /**
   * Manager deletes direct report's task (soft delete)
   * @param taskId - The task ID
   * @param managerId - The manager's user ID
   * @returns True if deleted, false if not found/unauthorized
   */
  deleteUserTaskByManager(taskId: string, managerId: string): Promise<boolean>;

  /**
   * Manager lists tasks for a specific direct report
   * @param targetUserId - The direct report's user ID
   * @param managerId - The manager's user ID
   * @param filters - Optional filters
   * @param limit - Number of tasks to return (default: 50, max: 100)
   * @param offset - Number of tasks to skip (default: 0)
   * @returns List of user's tasks with pagination info
   */
  listUserTasksByManager(
    targetUserId: string,
    managerId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: string;
      dueAfter?: string;
    },
    limit?: number,
    offset?: number
  ): Promise<TaskListResponse>;
}

/**
 * Task Service
 * Handles business logic for task operations
 */
export class TaskService implements ITaskService {
  constructor(private readonly taskRepository: ITaskRepository) {}

  /**
   * Create a task for the authenticated user
   * Business Rules:
   * - userId is automatically set to authenticated user
   * - createdBy is automatically set to authenticated user
   * - managerId is set from user's profile (if user has a manager)
   * - All validation is handled by Zod schema
   */
  async createTaskForUser(
    data: CreateTaskForSelfRequest,
    userId: string,
    managerId?: string | null
  ): Promise<TaskResponse> {
    // Prepare task data for repository
    const taskData = {
      title: data.title,
      description: data.description || null,
      priority: data.priority || 'medium',
      status: data.status || 'open',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      createdBy: userId, // User creating the task
      managerId: managerId || null, // User's manager (if they have one)
      deletedAt: null,
      deletedBy: null,
    };

    // Create task in database
    const task = await this.taskRepository.createTaskForUser(taskData, userId);

    // Map database result to API response
    return this.mapTaskToResponse(task);
  }

  /**
   * Get a task by ID
   * Authorization Rules:
   * - User can view their own tasks (any status)
   * - User can view any open task (organization-wide)
   * - Manager can view direct reports' tasks (any status)
   */
  async getTaskByIdForUser(taskId: string, userId: string): Promise<TaskResponse | null> {
    // Get task from repository
    const task = await this.taskRepository.getTaskById(taskId);

    // Task doesn't exist or is deleted
    if (!task) {
      return null;
    }

    // Authorization check: Can user access this task?
    const isOwner = task.userId === userId;
    const isOpen = task.status === 'open';
    const isManager = task.managerId === userId;

    if (!isOwner && !isOpen && !isManager) {
      // User is not authorized to view this task
      return null;
    }

    // User is authorized - return task
    return this.mapTaskToResponse(task);
  }

  /**
   * List tasks for the authenticated user with optional filters
   * Business Rules:
   * - Only returns user's own tasks
   * - Excludes soft-deleted tasks
   * - Supports filtering by status, priority, and dueDate range
   * - Limit capped at 100
   */
  async listMyTasksForUser(
    userId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: string;
      dueAfter?: string;
    },
    limit: number = 50,
    offset: number = 0
  ): Promise<TaskListResponse> {
    // Cap limit at 100
    const cappedLimit = Math.min(limit, 100);

    // Convert ISO date strings to Date objects for repository
    // Filter out undefined values to satisfy exactOptionalPropertyTypes
    const repositoryFilters: {
      status?: string;
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
    } = {};
    
    if (filters?.status) repositoryFilters.status = filters.status;
    if (filters?.priority) repositoryFilters.priority = filters.priority;
    if (filters?.dueBefore) repositoryFilters.dueBefore = new Date(filters.dueBefore);
    if (filters?.dueAfter) repositoryFilters.dueAfter = new Date(filters.dueAfter);

    // Get tasks from repository
    const { tasks, total } = await this.taskRepository.listTasksForUser(
      userId,
      repositoryFilters,
      cappedLimit,
      offset
    );

    // Map tasks to response format
    const taskResponses = tasks.map((task: Task) => this.mapTaskToResponse(task));

    return {
      tasks: taskResponses,
      total,
      limit: cappedLimit,
      offset,
    };
  }

  /**
   * Update task details for the authenticated user
   * Business Rules:
   * - Only task owner can update
   * - At least one field must be provided
   * - updatedAt is automatically set
   */
  async updateMyTaskForUser(
    taskId: string,
    data: UpdateMyTaskRequest,
    userId: string
  ): Promise<TaskResponse | null> {
    // Prepare update data
    const updateData: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>> = {};

    if (data.title !== undefined) {
      updateData.title = data.title;
    }
    if (data.description !== undefined) {
      updateData.description = data.description;
    }
    if (data.priority !== undefined) {
      updateData.priority = data.priority as any;
    }
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }

    // Update task in repository
    const task = await this.taskRepository.updateTaskForUser(taskId, updateData, userId);

    if (!task) {
      return null;
    }

    return this.mapTaskToResponse(task);
  }

  /**
   * Update task status for the authenticated user
   * Business Rules:
   * - Only task owner can update status
   * - Status transitions are validated (could add more complex rules here)
   */
  async updateMyTaskStatusForUser(
    taskId: string,
    data: UpdateTaskStatusRequest,
    userId: string
  ): Promise<TaskResponse | null> {
    // Update status in repository
    const task = await this.taskRepository.updateTaskStatusForUser(taskId, data.status, userId);

    if (!task) {
      return null;
    }

    return this.mapTaskToResponse(task);
  }

  /**
   * Delete task for the authenticated user (soft delete)
   * Business Rules:
   * - Only task owner can delete
   * - Soft delete (sets deletedAt and deletedBy)
   * - Deleted tasks cannot be recovered
   */
  async deleteMyTaskForUser(taskId: string, userId: string): Promise<boolean> {
    return await this.taskRepository.deleteTaskForUser(taskId, userId);
  }

  /**
   * List all open tasks organization-wide
   * Business Rules:
   * - All authenticated employees can view open tasks
   * - Only returns tasks with status = 'open'
   * - Excludes soft-deleted tasks
   * - Limit capped at 100
   * - Ordered by priority DESC, dueDate ASC, createdAt DESC
   */
  async listAllOpenTasks(
    filters?: {
      priority?: string;
      dueBefore?: string;
      dueAfter?: string;
      assignedTo?: string;
    },
    limit: number = 50,
    offset: number = 0
  ): Promise<TaskListResponse> {
    // Cap limit at 100
    const cappedLimit = Math.min(limit, 100);

    // Convert ISO date strings to Date objects for repository
    // Filter out undefined values to satisfy exactOptionalPropertyTypes
    const repositoryFilters: {
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
      assignedTo?: string;
    } = {};
    
    if (filters?.priority) repositoryFilters.priority = filters.priority;
    if (filters?.dueBefore) repositoryFilters.dueBefore = new Date(filters.dueBefore);
    if (filters?.dueAfter) repositoryFilters.dueAfter = new Date(filters.dueAfter);
    if (filters?.assignedTo) repositoryFilters.assignedTo = filters.assignedTo;

    // Get open tasks from repository
    const { tasks, total } = await this.taskRepository.listAllOpenTasks(
      repositoryFilters,
      cappedLimit,
      offset
    );

    // Map tasks to response format
    const taskResponses = tasks.map((task: Task) => this.mapTaskToResponse(task));

    return {
      tasks: taskResponses,
      total,
      limit: cappedLimit,
      offset,
    };
  }

  /**
   * Manager assigns task to direct report
   * Business Rules:
   * - Manager can only assign tasks to their direct reports
   * - Manager becomes createdBy
   * - Target user becomes userId (task owner)
   * - Manager's ID is set as managerId
   */
  async assignTaskToUserByManager(
    data: AssignTaskToUserRequest,
    managerId: string
  ): Promise<TaskResponse> {
    // Prepare task data for repository
    const taskData = {
      userId: data.userId, // Target user (direct report)
      title: data.title,
      description: data.description || null,
      priority: data.priority || 'medium',
      status: data.status || 'open',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      createdBy: managerId, // Manager is creating
      managerId: managerId, // Manager is managing this task
      deletedAt: null,
      deletedBy: null,
    };

    // Create task in database
    const task = await this.taskRepository.assignTaskToUser(taskData, managerId);

    // Map to response
    return this.mapTaskToResponse(task);
  }

  /**
   * Manager updates direct report's task details
   * Business Rules:
   * - Manager can only update if they are the managerId of the task
   * - Validates manager-report relationship at DB level
   */
  async updateUserTaskByManager(
    taskId: string,
    data: UpdateMyTaskRequest,
    managerId: string
  ): Promise<TaskResponse | null> {
    // Prepare update data
    const updateData: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>> = {};

    if (data.title !== undefined) {
      updateData.title = data.title;
    }
    if (data.description !== undefined) {
      updateData.description = data.description;
    }
    if (data.priority !== undefined) {
      updateData.priority = data.priority as any;
    }
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }

    // Update task in repository
    const task = await this.taskRepository.updateTaskForManager(taskId, updateData, managerId);

    if (!task) {
      return null;
    }

    return this.mapTaskToResponse(task);
  }

  /**
   * Manager updates direct report's task status
   * Business Rules:
   * - Manager can only update if they are the managerId of the task
   * - Status transitions follow same rules as employee operations
   */
  async updateUserTaskStatusByManager(
    taskId: string,
    data: UpdateTaskStatusRequest,
    managerId: string
  ): Promise<TaskResponse | null> {
    // Update status in repository
    const task = await this.taskRepository.updateTaskStatusForManager(taskId, data.status, managerId);

    if (!task) {
      return null;
    }

    return this.mapTaskToResponse(task);
  }

  /**
   * Manager deletes direct report's task (soft delete)
   * Business Rules:
   * - Manager can only delete if they are the managerId of the task
   * - Soft delete (sets deletedAt and deletedBy)
   */
  async deleteUserTaskByManager(taskId: string, managerId: string): Promise<boolean> {
    return await this.taskRepository.deleteTaskForManager(taskId, managerId);
  }

  /**
   * Manager lists tasks for a specific direct report
   * Business Rules:
   * - Manager can only list tasks if they are the managerId
   * - Validates manager-report relationship at DB level
   * - Returns tasks for specific user filtered by manager
   */
  async listUserTasksByManager(
    targetUserId: string,
    managerId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: string;
      dueAfter?: string;
    },
    limit: number = 50,
    offset: number = 0
  ): Promise<TaskListResponse> {
    // Cap limit at 100
    const cappedLimit = Math.min(limit, 100);

    // Convert ISO date strings to Date objects for repository
    // Filter out undefined values to satisfy exactOptionalPropertyTypes
    const repositoryFilters: {
      status?: string;
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
    } = {};
    
    if (filters?.status) repositoryFilters.status = filters.status;
    if (filters?.priority) repositoryFilters.priority = filters.priority;
    if (filters?.dueBefore) repositoryFilters.dueBefore = new Date(filters.dueBefore);
    if (filters?.dueAfter) repositoryFilters.dueAfter = new Date(filters.dueAfter);

    // Get tasks from repository
    const { tasks, total } = await this.taskRepository.listTasksForUserByManager(
      targetUserId,
      managerId,
      repositoryFilters,
      cappedLimit,
      offset
    );

    // Map tasks to response format
    const taskResponses = tasks.map((task: Task) => this.mapTaskToResponse(task));

    return {
      tasks: taskResponses,
      total,
      limit: cappedLimit,
      offset,
    };
  }

  /**
   * Helper method to map Task entity to TaskResponse
   */
  private mapTaskToResponse(task: Task): TaskResponse {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      userId: task.userId,
      createdBy: task.createdBy,
      managerId: task.managerId,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }
}

