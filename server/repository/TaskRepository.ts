import { BaseRepository } from './BaseRepository.js';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { tasksTable, usersTable, type User, type Task, type TaskInsert } from '../db-schema/schema.js';
import { eq, and, gte, lte, desc, asc, isNull, sql, count } from 'drizzle-orm';

/**
 * Interface defining the Task repository contract
 */
export interface ITaskRepository {
  createTaskForUser(
    data: Omit<TaskInsert, 'assignedToUserId' | 'createdByUserId' | 'id' | 'createdAt' | 'updatedAt'>,
    userId: string
  ): Promise<Task>;
  
  createTaskForDirectReport(
    data: Omit<TaskInsert, 'assignedToUserId' | 'createdByUserId' | 'id' | 'createdAt' | 'updatedAt'>,
    managerId: string,
    assignedToUserId: string
  ): Promise<Task>;
  
  getTaskById(taskId: string): Promise<Task | null>;
  
  listAllTasks(filters: {
    status: string | undefined;
    priority: string | undefined;
    assignedToUserId: string | undefined;
    dueBefore: Date | undefined;
    dueAfter: Date | undefined;
    limit: number;
    offset: number;
  }): Promise<{ tasks: Task[]; total: number }>;
  
  updateTaskStatus(
    taskId: string,
    newStatus: string,
    userId: string
  ): Promise<Task>;
  
  reassignTaskForUser(
    taskId: string,
    newAssignedToUserId: string,
    userId: string
  ): Promise<Task>;
}

/**
 * TaskRepository handles data access for tasks
 * Extends BaseRepository for common database operations
 */
export class TaskRepository extends BaseRepository implements ITaskRepository {
  constructor(db: NodePgDatabase) {
    super(db);
  }

  /**
   * Create a new task for a user (employee creates task for self)
   * Both assignedToUserId and createdByUserId are set to the provided userId
   * 
   * @param data - Task data (title, description, dueDate, priority, status)
   * @param userId - The authenticated user ID (becomes both creator and assignee)
   * @returns The created task with generated ID and timestamps
   */
  async createTaskForUser(
    data: Omit<TaskInsert, 'assignedToUserId' | 'createdByUserId' | 'id' | 'createdAt' | 'updatedAt'>,
    userId: string
  ): Promise<Task> {
    const query = this.db
      .insert(tasksTable)
      .values({
        ...data,
        assignedToUserId: userId,
        createdByUserId: userId,
      })
      .returning();

    const result = await this.executeInsert<Task[]>(query);
    
    if (!result || result.length === 0) {
      throw new Error('Failed to create task');
    }
    
    return result[0]!;
  }

  /**
   * Create a new task for a direct report (manager creates task for direct report)
   * Verifies that assignedToUserId is a direct report of the manager before creating
   * 
   * @param data - Task data (title, description, dueDate, priority, status)
   * @param managerId - The authenticated manager's user ID (becomes createdByUserId)
   * @param assignedToUserId - The direct report's user ID (becomes assignedToUserId)
   * @returns The created task with generated ID and timestamps
   * @throws Error if assignedToUserId is not a direct report of the manager
   */
  async createTaskForDirectReport(
    data: Omit<TaskInsert, 'assignedToUserId' | 'createdByUserId' | 'id' | 'createdAt' | 'updatedAt'>,
    managerId: string,
    assignedToUserId: string
  ): Promise<Task> {
    // Verify that assignedToUserId is a direct report of the manager
    const userQuery = this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, assignedToUserId));
    
    const users = await this.executeSelect<User[]>(userQuery);
    
    if (!users || users.length === 0) {
      throw new Error('Assigned user does not exist');
    }
    
    const assignedUser = users[0]!;
    
    if (assignedUser.managerId !== managerId) {
      throw new Error('User is not a direct report of the authenticated manager');
    }
    
    // Create the task with manager as creator and direct report as assignee
    const insertQuery = this.db
      .insert(tasksTable)
      .values({
        ...data,
        assignedToUserId: assignedToUserId,
        createdByUserId: managerId,
      })
      .returning();

    const result = await this.executeInsert<Task[]>(insertQuery);
    
    if (!result || result.length === 0) {
      throw new Error('Failed to create task');
    }
    
    return result[0]!;
  }

  /**
   * Get a single task by ID
   * No user scoping - any authenticated user can view any task
   * 
   * @param taskId - The task ID to retrieve
   * @returns The task if found, null otherwise
   */
  async getTaskById(taskId: string): Promise<Task | null> {
    const query = this.db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, taskId));
    
    const results = await this.executeSelect<Task[]>(query);
    
    if (!results || results.length === 0) {
      return null;
    }
    
    return results[0]!;
  }

  /**
   * List all tasks with optional filters, pagination, and ordering
   * No user scoping - any authenticated user can view all tasks
   * 
   * Ordering: dueDate ASC (soonest first, nulls last), then priority DESC (urgent first)
   * 
   * @param filters - Optional filters (status, priority, assignedToUserId, dueBefore, dueAfter, limit, offset)
   * @returns Object containing tasks array and total count
   */
  async listAllTasks(filters: {
    status: string | undefined;
    priority: string | undefined;
    assignedToUserId: string | undefined;
    dueBefore: Date | undefined;
    dueAfter: Date | undefined;
    limit: number;
    offset: number;
  }): Promise<{ tasks: Task[]; total: number }> {
    // Build WHERE conditions
    const conditions = [];
    
    if (filters.status) {
      conditions.push(eq(tasksTable.status, filters.status as any));
    }
    
    if (filters.priority) {
      conditions.push(eq(tasksTable.priority, filters.priority as any));
    }
    
    if (filters.assignedToUserId) {
      conditions.push(eq(tasksTable.assignedToUserId, filters.assignedToUserId));
    }
    
    if (filters.dueBefore) {
      conditions.push(lte(tasksTable.dueDate, filters.dueBefore));
    }
    
    if (filters.dueAfter) {
      conditions.push(gte(tasksTable.dueDate, filters.dueAfter));
    }
    
    // Build WHERE clause (AND all conditions)
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    // Get total count
    const countQuery = this.db
      .select({ count: count() })
      .from(tasksTable)
      .where(whereClause);
    
    const countResult = await this.executeSelect<{ count: number }[]>(countQuery);
    const total = countResult?.[0]?.count ?? 0;
    
    // Get tasks with ordering and pagination
    // Order by dueDate ASC (nulls last), then priority DESC
    const tasksQuery = this.db
      .select()
      .from(tasksTable)
      .where(whereClause)
      .orderBy(
        sql`CASE WHEN ${tasksTable.dueDate} IS NULL THEN 1 ELSE 0 END`, // Nulls last
        asc(tasksTable.dueDate),
        desc(tasksTable.priority)
      )
      .limit(filters.limit)
      .offset(filters.offset);
    
    const tasks = await this.executeSelect<Task[]>(tasksQuery);
    
    return {
      tasks: tasks ?? [],
      total,
    };
  }

  /**
   * Update task status with mixed authorization
   * Allows: task owner (assignedToUserId) OR manager of task owner
   * 
   * Authorization logic:
   * 1. Get the task
   * 2. If user is task owner (task.assignedToUserId = userId), allow
   * 3. If user is manager of task owner (query users: find assignedUser, check managerId = userId), allow
   * 4. Otherwise, throw authorization error
   * 
   * @param taskId - The task ID to update
   * @param newStatus - The new status value
   * @param userId - The authenticated user ID
   * @returns The updated task
   * @throws Error if task not found or user not authorized
   */
  async updateTaskStatus(
    taskId: string,
    newStatus: string,
    userId: string
  ): Promise<Task> {
    // Get the task
    const taskQuery = this.db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, taskId));
    
    const tasks = await this.executeSelect<Task[]>(taskQuery);
    
    if (!tasks || tasks.length === 0) {
      throw new Error('Task not found');
    }
    
    const task = tasks[0]!;
    
    // Check authorization: user is task owner OR manager of task owner
    let isAuthorized = false;
    
    // Path 1: User is task owner
    if (task.assignedToUserId === userId) {
      isAuthorized = true;
    }
    
    // Path 2: User is manager of task owner
    if (!isAuthorized) {
      const assignedUserQuery = this.db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, task.assignedToUserId));
      
      const assignedUsers = await this.executeSelect<User[]>(assignedUserQuery);
      
      if (assignedUsers && assignedUsers.length > 0) {
        const assignedUser = assignedUsers[0]!;
        if (assignedUser.managerId === userId) {
          isAuthorized = true;
        }
      }
    }
    
    if (!isAuthorized) {
      throw new Error('User is not authorized to update this task');
    }
    
    // Update task status
    const updateQuery = this.db
      .update(tasksTable)
      .set({ status: newStatus as any })
      .where(eq(tasksTable.id, taskId))
      .returning();
    
    const result = await this.executeUpdate<Task[]>(updateQuery);
    
    if (!result || result.length === 0) {
      throw new Error('Failed to update task status');
    }
    
    return result[0]!;
  }

  /**
   * Reassign a task to another employee with role-based authorization
   * 
   * Authorization logic (two-layer):
   * 1. Task Access: User is task owner OR manager of task owner
   * 2. Target User Eligibility (role-based):
   *    - If requester.role = 'manager': target must be direct report
   *    - If requester.role = 'ic': target must be peer (same manager)
   * 
   * @param taskId - The task ID to reassign
   * @param newAssignedToUserId - The user ID to reassign the task to
   * @param userId - The authenticated user ID (requester)
   * @returns The updated task
   * @throws Error if task not found, user not authorized, or target user ineligible
   */
  async reassignTaskForUser(
    taskId: string,
    newAssignedToUserId: string,
    userId: string
  ): Promise<Task> {
    // Get the task
    const taskQuery = this.db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, taskId));
    
    const tasks = await this.executeSelect<Task[]>(taskQuery);
    
    if (!tasks || tasks.length === 0) {
      throw new Error('Task not found');
    }
    
    const task = tasks[0]!;
    
    // Check if trying to reassign to same user
    if (task.assignedToUserId === newAssignedToUserId) {
      throw new Error('Task is already assigned to this user');
    }
    
    // LAYER 1: Task Access Authorization (same as updateTaskStatus)
    let isAuthorized = false;
    
    // Path 1: User is task owner
    if (task.assignedToUserId === userId) {
      isAuthorized = true;
    }
    
    // Path 2: User is manager of task owner
    if (!isAuthorized) {
      const assignedUserQuery = this.db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, task.assignedToUserId));
      
      const assignedUsers = await this.executeSelect<User[]>(assignedUserQuery);
      
      if (assignedUsers && assignedUsers.length > 0) {
        const assignedUser = assignedUsers[0]!;
        if (assignedUser.managerId === userId) {
          isAuthorized = true;
        }
      }
    }
    
    if (!isAuthorized) {
      throw new Error('User is not authorized to reassign this task');
    }
    
    // LAYER 2: Target User Eligibility (role-based)
    
    // Fetch requester user record (to get role and managerId)
    const requesterQuery = this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId));
    
    const requesters = await this.executeSelect<User[]>(requesterQuery);
    
    if (!requesters || requesters.length === 0) {
      throw new Error('Requester user not found');
    }
    
    const requester = requesters[0]!;
    
    // Fetch target user record
    const targetUserQuery = this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, newAssignedToUserId));
    
    const targetUsers = await this.executeSelect<User[]>(targetUserQuery);
    
    if (!targetUsers || targetUsers.length === 0) {
      throw new Error('Target user not found');
    }
    
    const targetUser = targetUsers[0]!;
    
    // Check eligibility based on requester role
    if (requester.role === 'manager') {
      // Manager: target must be a direct report
      if (targetUser.managerId !== userId) {
        throw new Error('Target user is not a direct report of the manager');
      }
    } else if (requester.role === 'ic') {
      // IC: target must be a peer (same manager)
      if (!requester.managerId) {
        throw new Error('IC without a manager cannot reassign tasks');
      }
      if (targetUser.managerId !== requester.managerId) {
        throw new Error('Target user is not a peer (different manager)');
      }
    } else {
      throw new Error('Invalid user role');
    }
    
    // Update task assignedToUserId
    const updateQuery = this.db
      .update(tasksTable)
      .set({ assignedToUserId: newAssignedToUserId })
      .where(eq(tasksTable.id, taskId))
      .returning();
    
    const result = await this.executeUpdate<Task[]>(updateQuery);
    
    if (!result || result.length === 0) {
      throw new Error('Failed to reassign task');
    }
    
    return result[0]!;
  }
}

