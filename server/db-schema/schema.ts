import { pgTable, uuid, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';

/**
 * Role Enum
 * Represents the organizational role of a user
 */
export const roleEnum = pgEnum('role', ['ic', 'manager']);

/**
 * Users Table
 * Represents employees/users in the system with manager-employee relationships
 */
export const usersTable = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  // Organizational role - determines authorization permissions
  role: roleEnum('role').notNull().default('ic'),
  // Self-referential foreign key for manager-employee relationship
  // If null, user has no manager (e.g., top-level executive)
  managerId: uuid('manager_id').references((): any => usersTable.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type User = typeof usersTable.$inferSelect;
export type UserInsert = typeof usersTable.$inferInsert;

/**
 * Task Status Enum
 * Represents the current state of a task
 */
export const taskStatusEnum = pgEnum('task_status', [
  'open',
  'in_progress',
  'completed',
  'blocked',
]);

/**
 * Task Priority Enum
 * Represents the priority level of a task
 */
export const taskPriorityEnum = pgEnum('task_priority', [
  'low',
  'medium',
  'high',
  'urgent',
]);

/**
 * Tasks Table
 * Represents work tasks assigned to employees with manager oversight capabilities
 */
export const tasksTable = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  description: text('description'),
  status: taskStatusEnum('status').notNull().default('open'),
  assignedToUserId: uuid('assigned_to_user_id')
    .notNull()
    .references(() => usersTable.id),
  createdByUserId: uuid('created_by_user_id')
    .notNull()
    .references(() => usersTable.id),
  dueDate: timestamp('due_date'),
  priority: taskPriorityEnum('priority').notNull().default('medium'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Task = typeof tasksTable.$inferSelect;
export type TaskInsert = typeof tasksTable.$inferInsert;

