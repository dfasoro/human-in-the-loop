import { type ITaskRepository } from '../repository/TaskRepository.js';
import { type TaskInsert, type Task } from '../db-schema/schema.js';
import { 
  type CreateTaskRequest, 
  type CreateTaskResponse,
  type CreateTaskForDirectReportRequest,
  type CreateTaskForDirectReportResponse,
  type GetTaskByIdResponse,
  type ListAllTasksQuery,
  type ListAllTasksResponse,
  type UpdateTaskStatusRequest,
  type UpdateTaskStatusResponse,
  type ReassignTaskRequest,
  type ReassignTaskResponse
} from '../api-models/taskModels.js';

/**
 * Interface defining the Task service contract
 */
export interface ITaskService {
  createTaskForUser(data: CreateTaskRequest, userId: string): Promise<CreateTaskResponse>;
  createTaskForDirectReport(
    data: CreateTaskForDirectReportRequest, 
    managerId: string
  ): Promise<CreateTaskForDirectReportResponse>;
  getTaskById(taskId: string): Promise<GetTaskByIdResponse | null>;
  listAllTasks(filters: ListAllTasksQuery): Promise<ListAllTasksResponse>;
  updateTaskStatus(
    taskId: string,
    data: UpdateTaskStatusRequest,
    userId: string
  ): Promise<UpdateTaskStatusResponse>;
  reassignTaskForUser(
    taskId: string,
    data: ReassignTaskRequest,
    userId: string
  ): Promise<ReassignTaskResponse>;
}

/**
 * TaskService handles business logic for task management
 * Coordinates between repository layer and routes
 */
export class TaskService implements ITaskService {
  constructor(private readonly taskRepository: ITaskRepository) {}

  /**
   * Create a new task for a user (employee creates task for self)
   * The authenticated user becomes both the creator and assignee
   * 
   * Business Rules:
   * - title is required and max 200 characters (validated in API models)
   * - description max 2000 characters (validated in API models)
   * - assignedToUserId and createdByUserId are both set to userId automatically
   * - status defaults to 'open' if not provided
   * - priority defaults to 'medium' if not provided
   * 
   * @param data - Task creation data from request
   * @param userId - The authenticated user ID
   * @returns Created task with ID
   */
  async createTaskForUser(
    data: CreateTaskRequest,
    userId: string
  ): Promise<CreateTaskResponse> {
    // Prepare task data for repository
    const taskData: Omit<
      TaskInsert,
      'assignedToUserId' | 'createdByUserId' | 'id' | 'createdAt' | 'updatedAt'
    > = {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      priority: data.priority || 'medium',
      status: data.status || 'open',
    };

    // Create task via repository
    const createdTask = await this.taskRepository.createTaskForUser(
      taskData,
      userId
    );

    // Side effect: Log task creation
    console.log(
      `User ${userId} created task ${createdTask.id} for themselves`
    );

    // Return response with task ID
    return {
      id: createdTask.id,
    };
  }

  /**
   * Create a new task for a direct report (manager creates task for direct report)
   * The authenticated manager becomes the creator, and the specified direct report becomes the assignee
   * 
   * Business Rules:
   * - title is required and max 200 characters (validated in API models)
   * - description max 2000 characters (validated in API models)
   * - assignedToUserId is required and must be a direct report of the manager
   * - createdByUserId is set to managerId automatically
   * - status defaults to 'open' if not provided
   * - priority defaults to 'medium' if not provided
   * - Repository verifies direct report relationship
   * 
   * @param data - Task creation data including assignedToUserId
   * @param managerId - The authenticated manager's user ID
   * @returns Created task with ID
   * @throws Error if assignedToUserId is not a direct report of the manager
   */
  async createTaskForDirectReport(
    data: CreateTaskForDirectReportRequest,
    managerId: string
  ): Promise<CreateTaskForDirectReportResponse> {
    // Prepare task data for repository
    const taskData: Omit<
      TaskInsert,
      'assignedToUserId' | 'createdByUserId' | 'id' | 'createdAt' | 'updatedAt'
    > = {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      priority: data.priority || 'medium',
      status: data.status || 'open',
    };

    // Create task via repository (repository will verify direct report relationship)
    const createdTask = await this.taskRepository.createTaskForDirectReport(
      taskData,
      managerId,
      data.assignedToUserId
    );

    // Side effect: Log task creation
    console.log(
      `Manager ${managerId} created task ${createdTask.id} assigned to direct report ${data.assignedToUserId}`
    );

    // Return response with task ID
    return {
      id: createdTask.id,
    };
  }

  /**
   * Get a single task by ID
   * No user scoping - any authenticated employee can view any task
   * 
   * Business Rules:
   * - id must be a valid UUID (validated in route)
   * - Task must exist in database
   * - Returns null if task not found (route will return 404)
   * 
   * @param taskId - The task ID to retrieve
   * @returns Task data if found, null otherwise
   */
  async getTaskById(taskId: string): Promise<GetTaskByIdResponse | null> {
    // Get task from repository
    const task = await this.taskRepository.getTaskById(taskId);
    
    if (!task) {
      return null;
    }

    // Map Task to GetTaskByIdResponse
    // Convert Date objects to ISO strings
    return {
      id: task.id,
      title: task.title,
      description: task.description ?? null,
      status: task.status,
      assignedToUserId: task.assignedToUserId,
      createdByUserId: task.createdByUserId,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      priority: task.priority, // Default to medium if somehow null
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }

  /**
   * List all tasks with optional filters and pagination
   * No user scoping - any authenticated employee can view all tasks
   * 
   * Business Rules:
   * - Filters are AND-ed together
   * - Results ordered by dueDate ASC (soonest first), then priority DESC (urgent first)
   * - Tasks without dueDate appear at the end
   * - Pagination with limit (1-200, default 50) and offset (default 0)
   * 
   * @param filters - Query filters (status, priority, assignedToUserId, dates, pagination)
   * @returns Paginated list of tasks with total count
   */
  async listAllTasks(filters: ListAllTasksQuery): Promise<ListAllTasksResponse> {
    // Convert ISO strings to Date objects for repository
    const repositoryFilters = {
      status: filters.status,
      priority: filters.priority,
      assignedToUserId: filters.assignedToUserId,
      dueBefore: filters.dueBefore ? new Date(filters.dueBefore) : undefined,
      dueAfter: filters.dueAfter ? new Date(filters.dueAfter) : undefined,
      limit: filters.limit,
      offset: filters.offset,
    };

    // Get tasks from repository
    const { tasks, total } = await this.taskRepository.listAllTasks(repositoryFilters);

    // Map tasks to response format
    const mappedTasks = tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description ?? null,
      status: task.status,
      assignedToUserId: task.assignedToUserId,
      createdByUserId: task.createdByUserId,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      priority: task.priority,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    }));

    return {
      tasks: mappedTasks,
      total,
      limit: filters.limit,
      offset: filters.offset,
    };
  }

  /**
   * Update task status with mixed authorization
   * Allows: task owner (assignedToUserId) OR manager of task owner
   * 
   * Business Rules:
   * - taskId must be valid UUID (validated by route)
   * - Task must exist (repository throws error if not found)
   * - status is required (validated in API models)
   * - status must be enum value (validated in API models)
   * - User must be task owner OR manager of task owner (repository enforces)
   * - Only status field is updated
   * - updatedAt automatically updated on status change
   * 
   * @param taskId - The task ID to update
   * @param data - Request data containing new status
   * @param userId - The authenticated user ID
   * @returns Updated task with new status
   * @throws Error if task not found or user not authorized
   */
  async updateTaskStatus(
    taskId: string,
    data: UpdateTaskStatusRequest,
    userId: string
  ): Promise<UpdateTaskStatusResponse> {
    // Call repository to update status (handles authorization)
    const updatedTask = await this.taskRepository.updateTaskStatus(
      taskId,
      data.status,
      userId
    );

    // Side effect: Log task status update
    console.log(
      `User ${userId} updated task ${taskId} status to ${data.status}`
    );

    // Map Task to response format
    return {
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description ?? null,
      status: updatedTask.status,
      assignedToUserId: updatedTask.assignedToUserId,
      createdByUserId: updatedTask.createdByUserId,
      dueDate: updatedTask.dueDate ? updatedTask.dueDate.toISOString() : null,
      priority: updatedTask.priority ?? 'medium',
      createdAt: updatedTask.createdAt.toISOString(),
      updatedAt: updatedTask.updatedAt.toISOString(),
    };
  }

  /**
   * Reassign a task to another employee with role-based authorization
   * 
   * Business Rules:
   * - taskId must be valid UUID (validated by route)
   * - newAssignedToUserId must be valid UUID (validated in API models)
   * - Task must exist (repository throws error if not found)
   * - Target user must exist (repository throws error if not found)
   * - Cannot reassign to same user (repository enforces)
   * - User must be task owner OR manager of task owner (repository enforces)
   * - Target user eligibility based on requester role (repository enforces):
   *   - Manager: target must be direct report
   *   - IC: target must be peer (same manager)
   * - Only assignedToUserId field is updated
   * - updatedAt automatically updated on reassignment
   * 
   * @param taskId - The task ID to reassign
   * @param data - Request data containing newAssignedToUserId
   * @param userId - The authenticated user ID (requester)
   * @returns Updated task with new assignedToUserId
   * @throws Error if task not found, user not authorized, or target user ineligible
   */
  async reassignTaskForUser(
    taskId: string,
    data: ReassignTaskRequest,
    userId: string
  ): Promise<ReassignTaskResponse> {
    // Call repository to reassign task (handles all authorization)
    const updatedTask = await this.taskRepository.reassignTaskForUser(
      taskId,
      data.newAssignedToUserId,
      userId
    );

    // Side effect: Log task reassignment
    console.log(
      `User ${userId} reassigned task ${taskId} to ${data.newAssignedToUserId}`
    );

    // Map Task to response format
    return {
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description ?? null,
      status: updatedTask.status,
      assignedToUserId: updatedTask.assignedToUserId,
      createdByUserId: updatedTask.createdByUserId,
      dueDate: updatedTask.dueDate ? updatedTask.dueDate.toISOString() : null,
      priority: updatedTask.priority,
      createdAt: updatedTask.createdAt.toISOString(),
      updatedAt: updatedTask.updatedAt.toISOString(),
    };
  }
}

