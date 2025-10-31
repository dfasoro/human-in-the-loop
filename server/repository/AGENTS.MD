# Repository Layer - AGENTS.MD

## BaseRepository Usage Guide

The `BaseRepository` is an abstract class that provides common database operations with built-in user-scoped filtering. All repositories should extend this base class to ensure consistent data access patterns.

---

## Overview

`BaseRepository` provides 8 core methods:
- **executeSelect** - Execute any SELECT query
- **executeSelectForUser** - SELECT with automatic userId filtering
- **executeUpdate** - Execute any UPDATE query
- **executeUpdateForUser** - UPDATE with automatic userId filtering
- **executeInsert** - Execute any INSERT query
- **executeInsertForUser** - INSERT with automatic userId injection
- **executeDelete** - Execute any DELETE query
- **executeDeleteForUser** - DELETE with automatic userId filtering

---

## Creating a Subclass Repository

### Step 1: Extend BaseRepository

```typescript
import { BaseRepository } from './BaseRepository';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { tasksTable } from '../db-schema/schema';
import { eq } from 'drizzle-orm';

export class TaskRepository extends BaseRepository {
  constructor(db: NodePgDatabase) {
    super(db);
  }

  // Your custom methods here
}
```

### Step 2: Use executeSelect for General Queries

```typescript
async getAllTasks() {
  const query = this.db.select().from(tasksTable);
  return this.executeSelect(query);
}
```

### Step 3: Use executeSelectForUser for User-Specific Queries

```typescript
async getTasksForUser(userId: string) {
  // Start building your query
  const query = this.db.select().from(tasksTable);
  
  // executeSelectForUser will automatically add: .where(eq(tasksTable.userId, userId))
  return this.executeSelectForUser(query, userId);
}
```

### Step 4: Use executeUpdate / executeUpdateForUser

```typescript
// General update (use with caution)
async updateTaskStatus(taskId: string, status: string) {
  const query = this.db
    .update(tasksTable)
    .set({ status })
    .where(eq(tasksTable.id, taskId));
  
  return this.executeUpdate(query);
}

// User-scoped update (recommended for user data)
async updateUserTaskStatus(taskId: string, status: string, userId: string) {
  const query = this.db
    .update(tasksTable)
    .set({ status })
    .where(eq(tasksTable.id, taskId));
  
  // executeUpdateForUser will automatically add: AND userId = userId
  return this.executeUpdateForUser(query, userId);
}
```

### Step 5: Use executeInsert / executeInsertForUser

```typescript
// General insert
async createTask(data: TaskInsert) {
  const query = this.db.insert(tasksTable).values(data);
  return this.executeInsert(query);
}

// User-scoped insert (automatically adds userId to values)
async createTaskForUser(data: Omit<TaskInsert, 'userId'>, userId: string) {
  const query = this.db.insert(tasksTable);
  
  // executeInsertForUser will automatically add userId to the values
  return this.executeInsertForUser(query, data, userId);
}
```

### Step 6: Use executeDelete / executeDeleteForUser

```typescript
// General delete
async deleteTask(taskId: string) {
  const query = this.db
    .delete(tasksTable)
    .where(eq(tasksTable.id, taskId));
  
  return this.executeDelete(query);
}

// User-scoped delete (recommended for user data)
async deleteUserTask(taskId: string, userId: string) {
  const query = this.db
    .delete(tasksTable)
    .where(eq(tasksTable.id, taskId));
  
  // executeDeleteForUser will automatically add: AND userId = userId
  return this.executeDeleteForUser(query, userId);
}
```

---

## Best Practices

1. **Always use *ForUser methods** when dealing with user-specific data to prevent data leaks
2. **Keep the db property protected** - don't expose direct database access to consumers
3. **Add domain-specific methods** - Don't just proxy the base methods, add meaningful operations
4. **Use TypeScript types** - Define proper return types for your methods
5. **Handle errors appropriately** - Wrap database operations in try-catch when needed
6. **Always name any repository method that handles a users specific data to include ForUser** - The methods must accept a `userId: string` parameter

---

## Example: Complete Repository

```typescript
import { BaseRepository } from './BaseRepository';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postsTable, PostInsert, PostSelect } from '../db-schema/schema';
import { eq, desc } from 'drizzle-orm';

export class PostRepository extends BaseRepository {
  constructor(db: NodePgDatabase) {
    super(db);
  }

  async getUserPosts(userId: string): Promise<PostSelect[]> {
    const query = this.db
      .select()
      .from(postsTable)
      .orderBy(desc(postsTable.createdAt));
    
    return this.executeSelectForUser(query, userId);
  }

  async createPost(
    data: Omit<PostInsert, 'userId'>, 
    userId: string
  ): Promise<PostSelect> {
    const query = this.db.insert(postsTable).returning();
    return this.executeInsertForUser(query, data, userId);
  }

  async updatePost(
    postId: string, 
    data: Partial<PostInsert>, 
    userId: string
  ): Promise<PostSelect> {
    const query = this.db
      .update(postsTable)
      .set(data)
      .where(eq(postsTable.id, postId))
      .returning();
    
    return this.executeUpdateForUser(query, userId);
  }

  async deletePost(postId: string, userId: string): Promise<void> {
    const query = this.db
      .delete(postsTable)
      .where(eq(postsTable.id, postId));
    
    await this.executeDeleteForUser(query, userId);
  }
}
```

---

## Security Note

The `*ForUser` methods provide an additional security layer by automatically filtering data by userId. This helps prevent:
- Unauthorized data access
- Accidental cross-user data modifications
- Data leaks in multi-tenant applications

Always prefer `*ForUser` methods when working with user-specific resources.

