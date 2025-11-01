import { BaseRepository } from './BaseRepository.js';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { tasksTable, usersTable } from '../db-schema/schema.js';
import type { Task, TaskInsert } from '../db-schema/schema.js';
import { eq, and, isNull, lte, gte, desc, asc } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';

/**
 * Interface for Task Repository
 * All methods that handle user-specific data include "ForUser" in the name
 */
export interface ITaskRepository {
  /**
   * Create a task for a specific user
   * @param data - Task data (without userId which is auto-injected)
   * @param userId - The user ID who owns the task
   * @returns The created task
   */
  createTaskForUser(
    data: Omit<TaskInsert, 'userId' | 'id' | 'createdAt' | 'updatedAt'>,
    userId: string
  ): Promise<Task>;

  /**
   * Get a task by ID (no user filtering - authorization handled in service layer)
   * @param taskId - The task ID
   * @returns The task or null if not found
   */
  getTaskById(taskId: string): Promise<Task | null>;

  /**
   * List tasks for a specific user with optional filters
   * @param userId - The user ID
   * @param filters - Optional filters (status, priority, dueDate range)
   * @param limit - Number of tasks to return
   * @param offset - Number of tasks to skip
   * @returns Array of tasks and total count
   */
  listTasksForUser(
    userId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
    },
    limit?: number,
    offset?: number
  ): Promise<{ tasks: Task[]; total: number }>;

  /**
   * Update a task for a specific user (only task owner can update)
   * @param taskId - The task ID
   * @param data - Fields to update
   * @param userId - The user ID (owner)
   * @returns Updated task or null if not found/not authorized
   */
  updateTaskForUser(
    taskId: string,
    data: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>,
    userId: string
  ): Promise<Task | null>;

  /**
   * Update task status for a specific user (only task owner can update)
   * @param taskId - The task ID
   * @param status - New status
   * @param userId - The user ID (owner)
   * @returns Updated task or null if not found/not authorized
   */
  updateTaskStatusForUser(
    taskId: string,
    status: string,
    userId: string
  ): Promise<Task | null>;

  /**
   * Soft delete a task for a specific user (only task owner can delete)
   * @param taskId - The task ID
   * @param userId - The user ID (owner)
   * @returns True if deleted, false if not found/not authorized
   */
  deleteTaskForUser(taskId: string, userId: string): Promise<boolean>;

  /**
   * List all open tasks organization-wide (no user filtering)
   * @param filters - Optional filters (priority, dueDate range, assignee)
   * @param limit - Number of tasks to return
   * @param offset - Number of tasks to skip
   * @returns Array of open tasks and total count
   */
  listAllOpenTasks(
    filters?: {
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
      assignedTo?: string;
    },
    limit?: number,
    offset?: number
  ): Promise<{ tasks: Task[]; total: number }>;

  /**
   * Assign task to a user (manager operation)
   * @param data - Task data including target userId
   * @param managerId - The manager's user ID
   * @returns The created task
   */
  assignTaskToUser(
    data: Omit<TaskInsert, 'id' | 'createdAt' | 'updatedAt'>,
    managerId: string
  ): Promise<Task>;

  /**
   * Get task by ID for manager (no ownership check - used by service layer)
   * @param taskId - The task ID
   * @returns The task or null if not found
   */
  getTaskByIdForManager(taskId: string): Promise<Task | null>;

  /**
   * Update task for manager (manager managing direct report's task)
   * @param taskId - The task ID
   * @param data - Fields to update
   * @param managerId - The manager's user ID
   * @returns Updated task or null if not found/not authorized
   */
  updateTaskForManager(
    taskId: string,
    data: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>,
    managerId: string
  ): Promise<Task | null>;

  /**
   * Update task status for manager
   * @param taskId - The task ID
   * @param status - New status
   * @param managerId - The manager's user ID
   * @returns Updated task or null if not found/not authorized
   */
  updateTaskStatusForManager(
    taskId: string,
    status: string,
    managerId: string
  ): Promise<Task | null>;

  /**
   * Delete task for manager (manager deleting direct report's task)
   * @param taskId - The task ID
   * @param managerId - The manager's user ID (who is deleting)
   * @returns True if deleted, false if not found/not authorized
   */
  deleteTaskForManager(taskId: string, managerId: string): Promise<boolean>;

  /**
   * List tasks for a specific user (manager viewing direct report's tasks)
   * @param targetUserId - The user whose tasks to list
   * @param managerId - The manager's user ID (for authorization)
   * @param filters - Optional filters
   * @param limit - Number of tasks to return
   * @param offset - Number of tasks to skip
   * @returns Array of tasks and total count
   */
  listTasksForUserByManager(
    targetUserId: string,
    managerId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
    },
    limit?: number,
    offset?: number
  ): Promise<{ tasks: Task[]; total: number }>;
}

/**
 * Task Repository
 * Handles all database operations for tasks
 */
export class TaskRepository extends BaseRepository implements ITaskRepository {
  constructor(db: NodePgDatabase) {
    super(db);
  }

  /**
   * Create a task for a specific user
   * The userId is automatically injected by executeInsertForUser
   */
  async createTaskForUser(
    data: Omit<TaskInsert, 'userId' | 'id' | 'createdAt' | 'updatedAt'>,
    userId: string
  ): Promise<Task> {
    const query = this.db.insert(tasksTable);
    const result = await this.executeInsertForUser<any>(query, data, userId);
    // executeInsertForUser returns the inserted record (assuming returning() is handled internally or by default)
    return Array.isArray(result) ? result[0] : result;
  }

  /**
   * Get a task by ID
   * Does not filter by user - authorization is handled in service layer
   * Excludes soft-deleted tasks
   */
  async getTaskById(taskId: string): Promise<Task | null> {
    const query = this.db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, taskId));
    
    const results = await this.executeSelect<Task>(query);
    const task = Array.isArray(results) ? results[0] : results;
    
    // Filter out soft-deleted tasks
    if (task && task.deletedAt) {
      return null;
    }
    
    return task || null;
  }

  /**
   * List tasks for a specific user with optional filters
   * Automatically filters by userId and excludes deleted tasks
   * Orders by dueDate ASC (nulls last), then createdAt DESC
   */
  async listTasksForUser(
    userId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
    },
    limit: number = 50,
    offset: number = 0
  ): Promise<{ tasks: Task[]; total: number }> {
    // Build where conditions
    const conditions: SQL[] = [
      eq(tasksTable.userId, userId),
      isNull(tasksTable.deletedAt), // Exclude deleted tasks
    ];

    if (filters?.status) {
      conditions.push(eq(tasksTable.status, filters.status as any));
    }

    if (filters?.priority) {
      conditions.push(eq(tasksTable.priority, filters.priority as any));
    }

    if (filters?.dueBefore) {
      conditions.push(lte(tasksTable.dueDate, filters.dueBefore));
    }

    if (filters?.dueAfter) {
      conditions.push(gte(tasksTable.dueDate, filters.dueAfter));
    }

    // Get total count
    const countQuery = this.db
      .select()
      .from(tasksTable)
      .where(and(...conditions));
    
    const allResults = await this.executeSelect<Task>(countQuery);
    const total = Array.isArray(allResults) ? allResults.length : (allResults ? 1 : 0);

    // Get paginated results with ordering
    // Order by dueDate ASC (nulls last), then createdAt DESC
    const query = this.db
      .select()
      .from(tasksTable)
      .where(and(...conditions))
      .orderBy(asc(tasksTable.dueDate), desc(tasksTable.createdAt))
      .limit(limit)
      .offset(offset);

    const results = await this.executeSelect<Task>(query);
    const tasks = Array.isArray(results) ? results : (results ? [results] : []);

    return { tasks, total };
  }

  /**
   * Update a task for a specific user
   * Only updates if user owns the task and task is not deleted
   */
  async updateTaskForUser(
    taskId: string,
    data: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>,
    userId: string
  ): Promise<Task | null> {
    const updateData = {
      ...data,
      updatedAt: new Date(),
    };

    const query = this.db
      .update(tasksTable)
      .set(updateData)
      .where(and(eq(tasksTable.id, taskId), isNull(tasksTable.deletedAt)))
      .returning();

    const results = await this.executeUpdateForUser<Task[]>(query, userId);
    return results[0] || null;
  }

  /**
   * Update task status for a specific user
   * Only updates if user owns the task and task is not deleted
   */
  async updateTaskStatusForUser(
    taskId: string,
    status: string,
    userId: string
  ): Promise<Task | null> {
    const query = this.db
      .update(tasksTable)
      .set({ status: status as any, updatedAt: new Date() })
      .where(and(eq(tasksTable.id, taskId), isNull(tasksTable.deletedAt)))
      .returning();

    const results = await this.executeUpdateForUser<Task[]>(query, userId);
    return results[0] || null;
  }

  /**
   * Soft delete a task for a specific user
   * Only deletes if user owns the task and task is not already deleted
   */
  async deleteTaskForUser(taskId: string, userId: string): Promise<boolean> {
    const query = this.db
      .update(tasksTable)
      .set({
        deletedAt: new Date(),
        deletedBy: userId,
        updatedAt: new Date(),
      })
      .where(and(eq(tasksTable.id, taskId), isNull(tasksTable.deletedAt)))
      .returning();

    const results = await this.executeUpdateForUser<Task[]>(query, userId);
    return results.length > 0;
  }

  /**
   * List all open tasks organization-wide
   * No user filtering - all employees can view open tasks
   * Excludes soft-deleted tasks
   * Orders by priority DESC (urgent > high > medium > low), then dueDate ASC, then createdAt DESC
   */
  async listAllOpenTasks(
    filters?: {
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
      assignedTo?: string;
    },
    limit: number = 50,
    offset: number = 0
  ): Promise<{ tasks: Task[]; total: number }> {
    // Build where conditions - must be open and not deleted
    const conditions: SQL[] = [
      eq(tasksTable.status, 'open'),
      isNull(tasksTable.deletedAt),
    ];

    if (filters?.priority) {
      conditions.push(eq(tasksTable.priority, filters.priority as any));
    }

    if (filters?.dueBefore) {
      conditions.push(lte(tasksTable.dueDate, filters.dueBefore));
    }

    if (filters?.dueAfter) {
      conditions.push(gte(tasksTable.dueDate, filters.dueAfter));
    }

    if (filters?.assignedTo) {
      conditions.push(eq(tasksTable.userId, filters.assignedTo));
    }

    // Get total count
    const countQuery = this.db
      .select()
      .from(tasksTable)
      .where(and(...conditions));

    const allResults = await this.executeSelect<Task>(countQuery);
    const total = Array.isArray(allResults) ? allResults.length : (allResults ? 1 : 0);

    // Get paginated results with ordering
    // Priority: urgent=4, high=3, medium=2, low=1 (DESC)
    // Then dueDate ASC (nulls last), then createdAt DESC
    const query = this.db
      .select()
      .from(tasksTable)
      .where(and(...conditions))
      .orderBy(desc(tasksTable.priority), asc(tasksTable.dueDate), desc(tasksTable.createdAt))
      .limit(limit)
      .offset(offset);

    const results = await this.executeSelect<Task>(query);
    const tasks = Array.isArray(results) ? results : (results ? [results] : []);

    return { tasks, total };
  }

  /**
   * Assign task to a user (manager operation)
   * Manager becomes the creator, target user becomes the owner
   * Validates manager-report relationship
   */
  async assignTaskToUser(
    data: Omit<TaskInsert, 'id' | 'createdAt' | 'updatedAt'>,
    managerId: string
  ): Promise<Task> {
    // VALIDATION: Verify that target user's managerId matches the authenticated manager
    // This prevents unauthorized task assignment
    const userQuery = this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, data.userId));
    
    const users = await this.executeSelect<any>(userQuery);
    const targetUser = Array.isArray(users) ? users[0] : users;
    
    if (!targetUser) {
      throw new Error('Target user not found');
    }
    
    if (targetUser.managerId !== managerId) {
      throw new Error('Unauthorized: Target user is not a direct report of this manager');
    }

    // Validation passed - create the task
    const taskData = {
      ...data,
      createdBy: managerId, // Manager is creating the task
      // userId and managerId already in data
    };

    const query = this.db.insert(tasksTable);
    const result = await this.executeInsert<any>(query.values(taskData));
    return Array.isArray(result) ? result[0] : result;
  }

  /**
   * Get task by ID for manager operations
   * No filtering - authorization check happens in service layer
   */
  async getTaskByIdForManager(taskId: string): Promise<Task | null> {
    const query = this.db
      .select()
      .from(tasksTable)
      .where(and(eq(tasksTable.id, taskId), isNull(tasksTable.deletedAt)));

    const results = await this.executeSelect<Task>(query);
    const task = Array.isArray(results) ? results[0] : results;
    return task || null;
  }

  /**
   * Update task for manager
   * Only updates if manager is the task's managerId and task is not deleted
   */
  async updateTaskForManager(
    taskId: string,
    data: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>,
    managerId: string
  ): Promise<Task | null> {
    const updateData = {
      ...data,
      updatedAt: new Date(),
    };

    const query = this.db
      .update(tasksTable)
      .set(updateData)
      .where(
        and(
          eq(tasksTable.id, taskId),
          eq(tasksTable.managerId, managerId),
          isNull(tasksTable.deletedAt)
        )
      )
      .returning();

    const results = await this.executeUpdate<any>(query);
    return Array.isArray(results) ? results[0] || null : results || null;
  }

  /**
   * Update task status for manager
   * Only updates if manager is the task's managerId and task is not deleted
   */
  async updateTaskStatusForManager(
    taskId: string,
    status: string,
    managerId: string
  ): Promise<Task | null> {
    const query = this.db
      .update(tasksTable)
      .set({ status: status as any, updatedAt: new Date() })
      .where(
        and(
          eq(tasksTable.id, taskId),
          eq(tasksTable.managerId, managerId),
          isNull(tasksTable.deletedAt)
        )
      )
      .returning();

    const results = await this.executeUpdate<any>(query);
    return Array.isArray(results) ? results[0] || null : results || null;
  }

  /**
   * Delete task for manager (soft delete)
   * Only deletes if manager is the task's managerId and task is not already deleted
   */
  async deleteTaskForManager(taskId: string, managerId: string): Promise<boolean> {
    const query = this.db
      .update(tasksTable)
      .set({
        deletedAt: new Date(),
        deletedBy: managerId,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(tasksTable.id, taskId),
          eq(tasksTable.managerId, managerId),
          isNull(tasksTable.deletedAt)
        )
      )
      .returning();

    const results = await this.executeUpdate<any>(query);
    return Array.isArray(results) ? results.length > 0 : !!results;
  }

  /**
   * List tasks for a specific user by manager
   * Manager must be the managerId of the tasks
   * Filters by both targetUserId and managerId
   * Validates manager-report relationship
   */
  async listTasksForUserByManager(
    targetUserId: string,
    managerId: string,
    filters?: {
      status?: string;
      priority?: string;
      dueBefore?: Date;
      dueAfter?: Date;
    },
    limit: number = 50,
    offset: number = 0
  ): Promise<{ tasks: Task[]; total: number }> {
    // VALIDATION: Verify that target user's managerId matches the authenticated manager
    const userQuery = this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, targetUserId));
    
    const users = await this.executeSelect<any>(userQuery);
    const targetUser = Array.isArray(users) ? users[0] : users;
    
    if (!targetUser) {
      throw new Error('Target user not found');
    }
    
    if (targetUser.managerId !== managerId) {
      throw new Error('Unauthorized: Target user is not a direct report of this manager');
    }

    // Build where conditions - must match both userId and managerId
    const conditions: SQL[] = [
      eq(tasksTable.userId, targetUserId),
      eq(tasksTable.managerId, managerId),
      isNull(tasksTable.deletedAt),
    ];

    if (filters?.status) {
      conditions.push(eq(tasksTable.status, filters.status as any));
    }

    if (filters?.priority) {
      conditions.push(eq(tasksTable.priority, filters.priority as any));
    }

    if (filters?.dueBefore) {
      conditions.push(lte(tasksTable.dueDate, filters.dueBefore));
    }

    if (filters?.dueAfter) {
      conditions.push(gte(tasksTable.dueDate, filters.dueAfter));
    }

    // Get total count
    const countQuery = this.db
      .select()
      .from(tasksTable)
      .where(and(...conditions));

    const allResults = await this.executeSelect<Task>(countQuery);
    const total = Array.isArray(allResults) ? allResults.length : (allResults ? 1 : 0);

    // Get paginated results with ordering
    const query = this.db
      .select()
      .from(tasksTable)
      .where(and(...conditions))
      .orderBy(asc(tasksTable.dueDate), desc(tasksTable.createdAt))
      .limit(limit)
      .offset(offset);

    const results = await this.executeSelect<Task>(query);
    const tasks = Array.isArray(results) ? results : (results ? [results] : []);

    return { tasks, total };
  }
}

