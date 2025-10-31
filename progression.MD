# Todo App Development: Vibe Coding vs. AI-Assisted Engineering
## A Practical Demonstration of Prompt Progression and AGENTS.MD Techniques

---

## The Task
**Build a todo app that allows users to create todos, update them, and delete them.**

**Critical Security Requirement (Often Missed):**
Users can ONLY update and delete THEIR OWN todos, but they CAN view other people's todos.

---

## SCENARIO A: VIBE CODING (The Wrong Way)

### Initial Prompt
```
Create a todo app that allows users to create todos, update them and delete them.
```

### What Happens

**AI's Interpretation (Guessed):**
- Uses whatever framework AI thinks is popular (maybe React + Express)
- Creates basic CRUD operations
- **CRITICAL SECURITY FLAW:** No ownership checks on update/delete operations
- No clear separation of concerns
- Mixes business logic with route handlers
- No schema validation
- No type safety

### Generated Code Structure (Problematic)

```
project/
├── server.js              # Everything in one file
│   ├── Routes
│   ├── Database logic
│   ├── Business logic
│   └── Authentication (maybe?)
├── App.jsx                # Frontend also in one file
└── package.json
```

### The Security Vulnerability

**Backend Code AI Generates (INSECURE):**
```javascript
// server.js
app.put('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  
  // SECURITY FLAW: No check if this todo belongs to the requesting user!
  const todo = await db.query(
    'UPDATE todos SET title = $1, completed = $2 WHERE id = $3',
    [title, completed, id]
  );
  
  res.json(todo);
});

app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  
  // SECURITY FLAW: Anyone can delete anyone's todo!
  await db.query('DELETE FROM todos WHERE id = $1', [id]);
  
  res.json({ success: true });
});
```

### The Problem
**Anyone can update or delete ANY todo by just knowing the ID!**

```bash
# Attacker can do this:
curl -X DELETE http://api.com/todos/123  # Deletes someone else's todo!
curl -X PUT http://api.com/todos/456 -d '{"title":"Hacked!"}'  # Updates someone else's todo!
```

### Why This Happened
1. **Ambiguous prompt** - "users can create, update, delete" doesn't specify ownership rules
2. **No architecture specification** - AI defaulted to simplest approach
3. **No security requirements stated** - AI assumed basic CRUD is sufficient
4. **No separation of concerns** - Everything in one file makes it hard to test
5. **No type safety** - No validation that requests are well-formed

### Iteration Hell

**Developer:** "Wait, users should only update their own todos"

**AI:** "You're absolutely right! Let me fix that."

```javascript
// AI's "fix" SECURED but silent invariant handling. Also, even though this works, this knowledge is not captured into the codebase, so when we create a new feature that allows users to share their todos with anyone shareTodo, a new attack area has now being introduced because the user can now share the todo to themselves and then access.
/**
 Silent Failures - If Bob tries to update Alice's todo, the query returns 0 rows, but the code returns 200 OK with empty data. The client can't tell if it succeeded, the todo doesn't exist, or Bob isn't authorized. What if it were a typo from Bob's use and not malicious?
*/
app.put('/api/todos/:id', authenticateUser, async (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  const userId = req.user.id; // Now we have userId
  
  const todo = await db.query(
    'UPDATE todos SET title = $1, completed = $2 WHERE id = $3 AND user_id = $4',
    [title, completed, id, userId]
  );
  
  // What if no rows were updated? AI doesn't check!
  res.json(todo);
});
```

**Developer:** "We need to check if the update actually affected a row"

**AI:** "You're absolutely right! Let me update that."

[This continues for 2+ hours, fighting with context rot, accumulating technical debt]

---

## SCENARIO B: STRUCTURED AI-ASSISTED ENGINEERING (The Right Way)

### Phase 1: Define Architecture FIRST

**Step 1: Create Master AGENTS.MD**

```markdown
# .agents/MASTER.md

## Project: Todo App with Multi-user Support

### Tech Stack
- **Backend:** Node.js 20, Express 4.x, TypeScript 5.x
- **Database:** PostgreSQL 15 with node-postgres
- **Validation:** Zod for runtime type validation
- **Frontend:** React 18, TypeScript, Tailwind CSS
- **API Communication:** Type-safe generated client from Zod schemas

### Architecture Pattern
**Controller-Service-Repository Pattern**

```
Request → Controller (validation, auth) 
       → Service (business logic) 
       → Repository (data access)
```

### Security Requirements (CRITICAL)
1. Users can CREATE their own todos
2. Users can VIEW all todos (public read access)
3. Users can ONLY UPDATE their own todos (ownership check required)
4. Users can ONLY DELETE their own todos (ownership check required)
5. All mutations must verify ownership BEFORE executing

### Code Organization
```
backend/
├── src/
│   ├── controllers/     # HTTP layer, validation
│   ├── services/        # Business logic
│   ├── repositories/    # Data access
│   ├── schemas/         # Zod schemas (source of truth)
│   ├── types/           # Generated TypeScript types
│   └── middleware/      # Auth, error handling
frontend/
├── src/
│   ├── api/            # Generated API client
│   ├── components/     # React components
│   └── types/          # Shared types from backend
```

### Development Order (IMPORTANT)
1. Database schema
2. Zod schemas (defines API contract)
3. Repository layer (data access)
4. Service layer (business logic with ownership checks)
5. Controller layer (HTTP handling)
6. Generate API client from schemas
7. Frontend components
8. Tests (unit → integration → e2e)
9. Synthetic data generation
```

---

### Phase 2: Iterative Development with Specialized AGENTS.MD

#### Iteration 1: Database Schema

**Prompt to AI:**
```
Using the architecture defined in .agents/MASTER.md, create a PostgreSQL schema 
for the todos table. Remember: users can view all todos but only modify their own.
```

**AI generates (with context from MASTER.md):**

```sql
-- migrations/001_create_todos.sql

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for efficient queries
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_completed ON todos(completed);

-- Row Level Security (Optional but recommended)
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Everyone can read all todos
CREATE POLICY todos_select_policy ON todos
  FOR SELECT
  USING (true);

-- Users can only insert their own todos
CREATE POLICY todos_insert_policy ON todos
  FOR INSERT
  WITH CHECK (user_id = current_user_id());

-- Users can only update their own todos
CREATE POLICY todos_update_policy ON todos
  FOR UPDATE
  USING (user_id = current_user_id());

-- Users can only delete their own todos
CREATE POLICY todos_delete_policy ON todos
  FOR DELETE
  USING (user_id = current_user_id());
```

---

#### Iteration 2: Zod Schemas (Source of Truth)

**Create:** `.agents/SCHEMAS.md`

```markdown
# Schema Definitions

All API contracts are defined here using Zod. These schemas:
1. Validate runtime data
2. Generate TypeScript types
3. Generate API client code
4. Document the API

Follow pattern: Define schema → Export type → Export validators
```

**Prompt:**
```
Using MASTER.md and SCHEMAS.md, create Zod schemas for the todo domain.
Include schemas for: CreateTodo, UpdateTodo, Todo entity, and list responses.
Remember the security model: users see all but modify only their own.
```

**AI generates:**

```typescript
// backend/src/schemas/todo.schema.ts

import { z } from 'zod';

/**
 * Base Todo entity (what exists in database)
 */
export const TodoSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1).max(500),
  completed: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Todo as seen by API consumers
 * Includes owner information for display
 */
export const TodoResponseSchema = TodoSchema.extend({
  ownerName: z.string(),
  isOwner: z.boolean(), // Flag indicating if current user owns this todo
});

/**
 * Request to create a new todo
 * userId is NOT included - it comes from authenticated session
 */
export const CreateTodoSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500, 'Title too long'),
});

/**
 * Request to update a todo
 * Only title and completed status can be updated
 * Ownership check happens in service layer
 */
export const UpdateTodoSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  completed: z.boolean().optional(),
}).refine(
  (data) => data.title !== undefined || data.completed !== undefined,
  { message: 'At least one field must be provided' }
);

/**
 * Query parameters for listing todos
 */
export const ListTodosQuerySchema = z.object({
  completed: z.enum(['true', 'false']).optional(),
  userId: z.string().uuid().optional(), // Filter by specific user
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

// Export types
export type Todo = z.infer<typeof TodoSchema>;
export type TodoResponse = z.infer<typeof TodoResponseSchema>;
export type CreateTodoInput = z.infer<typeof CreateTodoSchema>;
export type UpdateTodoInput = z.infer<typeof UpdateTodoSchema>;
export type ListTodosQuery = z.infer<typeof ListTodosQuerySchema>;

// Export validators for runtime use
export const validateCreateTodo = (data: unknown) => CreateTodoSchema.parse(data);
export const validateUpdateTodo = (data: unknown) => UpdateTodoSchema.parse(data);
export const validateListQuery = (data: unknown) => ListTodosQuerySchema.parse(data);
```

---

#### Iteration 3: Repository Layer

**Create:** `.agents/REPOSITORY.md`

```markdown
# Repository Layer Guidelines

Repositories handle ONLY data access. They:
- Execute SQL queries
- Map database rows to domain objects
- Handle database errors
- NO business logic
- NO authorization checks (that's service layer)

All methods should be simple CRUD operations.
Use parameterized queries to prevent SQL injection.
```

**Prompt:**
```
Using MASTER.md, SCHEMAS.md, and REPOSITORY.md, create a TodoRepository.
Remember: repositories don't enforce authorization, they just access data.
Service layer will handle ownership checks.
```

**AI generates:**

```typescript
// backend/src/repositories/todo.repository.ts

import { Pool } from 'pg';
import { Todo, ListTodosQuery } from '../schemas/todo.schema';

export class TodoRepository {
  constructor(private db: Pool) {}

  /**
   * Find all todos (public read access)
   * Optionally filter by completed status or user
   */
  async findAll(query: ListTodosQuery): Promise<Todo[]> {
    const conditions: string[] = [];
    const params: any[] = [];
    let paramCount = 0;

    if (query.completed !== undefined) {
      paramCount++;
      conditions.push(`completed = $${paramCount}`);
      params.push(query.completed === 'true');
    }

    if (query.userId) {
      paramCount++;
      conditions.push(`user_id = $${paramCount}`);
      params.push(query.userId);
    }

    const whereClause = conditions.length > 0 
      ? `WHERE ${conditions.join(' AND ')}` 
      : '';

    paramCount++;
    const limitParam = paramCount;
    paramCount++;
    const offsetParam = paramCount;

    const result = await this.db.query(
      `SELECT 
        id, user_id as "userId", title, completed, 
        created_at as "createdAt", updated_at as "updatedAt"
      FROM todos 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${limitParam} OFFSET $${offsetParam}`,
      [...params, query.limit, query.offset]
    );

    return result.rows;
  }

  /**
   * Find a specific todo by ID
   * No ownership check - service layer handles that
   */
  async findById(id: string): Promise<Todo | null> {
    const result = await this.db.query(
      `SELECT 
        id, user_id as "userId", title, completed,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM todos 
      WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Create a new todo
   */
  async create(userId: string, title: string): Promise<Todo> {
    const result = await this.db.query(
      `INSERT INTO todos (user_id, title, completed)
      VALUES ($1, $2, false)
      RETURNING 
        id, user_id as "userId", title, completed,
        created_at as "createdAt", updated_at as "updatedAt"`,
      [userId, title]
    );

    return result.rows[0];
  }

  /**
   * Update a todo
   * NOTE: This does NOT check ownership - service layer must do that first!
   */
  async update(id: string, updates: Partial<{ title: string; completed: boolean }>): Promise<Todo | null> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramCount = 0;

    if (updates.title !== undefined) {
      paramCount++;
      fields.push(`title = $${paramCount}`);
      params.push(updates.title);
    }

    if (updates.completed !== undefined) {
      paramCount++;
      fields.push(`completed = $${paramCount}`);
      params.push(updates.completed);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = NOW()`);
    paramCount++;
    params.push(id);

    const result = await this.db.query(
      `UPDATE todos 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
        id, user_id as "userId", title, completed,
        created_at as "createdAt", updated_at as "updatedAt"`,
      params
    );

    return result.rows[0] || null;
  }

  /**
   * Delete a todo
   * NOTE: This does NOT check ownership - service layer must do that first!
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db.query(
      'DELETE FROM todos WHERE id = $1',
      [id]
    );

    return result.rowCount > 0;
  }
}
```

---

#### Iteration 4: Service Layer (Business Logic + Security)

**Create:** `.agents/SERVICE.md`

```markdown
# Service Layer Guidelines

Services contain business logic and authorization. They:
- Enforce security rules (CRITICAL: ownership checks)
- Orchestrate repository calls
- Transform data for presentation
- Handle business validations
- Return domain errors (not HTTP errors)

SECURITY CHECKLIST for mutations:
1. Verify user is authenticated
2. Load the resource
3. Check ownership BEFORE modifying
4. Execute the operation
5. Return result or throw domain error
```

**Prompt:**
```
Using MASTER.md, SCHEMAS.md, REPOSITORY.md, and SERVICE.md, create TodoService.
CRITICAL: Implement the security model - users can view all todos but only 
modify (update/delete) their own. Throw clear errors for unauthorized actions.
```

**AI generates:**

```typescript
// backend/src/services/todo.service.ts

import { TodoRepository } from '../repositories/todo.repository';
import { UserRepository } from '../repositories/user.repository';
import {
  Todo,
  TodoResponse,
  CreateTodoInput,
  UpdateTodoInput,
  ListTodosQuery,
} from '../schemas/todo.schema';

/**
 * Domain errors for clear error handling
 */
export class TodoNotFoundError extends Error {
  constructor(id: string) {
    super(`Todo with id ${id} not found`);
    this.name = 'TodoNotFoundError';
  }
}

export class UnauthorizedError extends Error {
  constructor(action: string) {
    super(`Unauthorized: You cannot ${action} this todo`);
    this.name = 'UnauthorizedError';
  }
}

export class TodoService {
  constructor(
    private todoRepo: TodoRepository,
    private userRepo: UserRepository
  ) {}

  /**
   * List all todos (public read access)
   * Adds ownership flag for each todo
   */
  async listTodos(
    currentUserId: string,
    query: ListTodosQuery
  ): Promise<TodoResponse[]> {
    const todos = await this.todoRepo.findAll(query);
    
    // Enrich with owner information
    const enriched = await Promise.all(
      todos.map(async (todo) => {
        const owner = await this.userRepo.findById(todo.userId);
        
        return {
          ...todo,
          ownerName: owner?.name || 'Unknown',
          isOwner: todo.userId === currentUserId,
        };
      })
    );

    return enriched;
  }

  /**
   * Get a single todo (public read access)
   */
  async getTodoById(
    currentUserId: string,
    id: string
  ): Promise<TodoResponse> {
    const todo = await this.todoRepo.findById(id);
    
    if (!todo) {
      throw new TodoNotFoundError(id);
    }

    const owner = await this.userRepo.findById(todo.userId);

    return {
      ...todo,
      ownerName: owner?.name || 'Unknown',
      isOwner: todo.userId === currentUserId,
    };
  }

  /**
   * Create a new todo
   * User automatically becomes owner
   */
  async createTodo(
    userId: string,
    input: CreateTodoInput
  ): Promise<TodoResponse> {
    const todo = await this.todoRepo.create(userId, input.title);
    const user = await this.userRepo.findById(userId);

    return {
      ...todo,
      ownerName: user?.name || 'Unknown',
      isOwner: true,
    };
  }

  /**
   * Update a todo
   * SECURITY: Only the owner can update
   */
  async updateTodo(
    currentUserId: string,
    id: string,
    input: UpdateTodoInput
  ): Promise<TodoResponse> {
    // Step 1: Load the todo
    const todo = await this.todoRepo.findById(id);
    
    if (!todo) {
      throw new TodoNotFoundError(id);
    }

    // Step 2: CRITICAL - Check ownership BEFORE allowing modification
    if (todo.userId !== currentUserId) {
      throw new UnauthorizedError('update');
    }

    // Step 3: Perform the update (now safe)
    const updated = await this.todoRepo.update(id, input);
    
    if (!updated) {
      throw new TodoNotFoundError(id);
    }

    const owner = await this.userRepo.findById(updated.userId);

    return {
      ...updated,
      ownerName: owner?.name || 'Unknown',
      isOwner: true, // Always true since we verified ownership
    };
  }

  /**
   * Delete a todo
   * SECURITY: Only the owner can delete
   */
  async deleteTodo(
    currentUserId: string,
    id: string
  ): Promise<void> {
    // Step 1: Load the todo
    const todo = await this.todoRepo.findById(id);
    
    if (!todo) {
      throw new TodoNotFoundError(id);
    }

    // Step 2: CRITICAL - Check ownership BEFORE allowing deletion
    if (todo.userId !== currentUserId) {
      throw new UnauthorizedError('delete');
    }

    // Step 3: Perform the deletion (now safe)
    const deleted = await this.todoRepo.delete(id);
    
    if (!deleted) {
      throw new TodoNotFoundError(id);
    }
  }
}
```

**KEY SECURITY FEATURES:**
1. ✅ Explicit ownership checks before UPDATE/DELETE
2. ✅ Clear error messages for unauthorized actions
3. ✅ Load-Check-Modify pattern prevents race conditions
4. ✅ Service knows nothing about HTTP - pure business logic
5. ✅ Returns domain errors, not HTTP status codes

---

#### Iteration 5: Controller Layer

**Create:** `.agents/CONTROLLER.md`

```markdown
# Controller Layer Guidelines

Controllers handle HTTP concerns. They:
- Validate request format using Zod schemas
- Extract authenticated user from session
- Call service layer methods
- Map domain errors to HTTP status codes
- Format responses

Controllers should be THIN - just glue between HTTP and services.

Error mapping:
- TodoNotFoundError → 404
- UnauthorizedError → 403
- Zod validation errors → 400
- Unknown errors → 500
```

**Prompt:**
```
Using all AGENTS.md files, create TodoController that handles HTTP requests.
Use the Zod schemas for validation. Map service errors to appropriate HTTP codes.
```

**AI generates:**

```typescript
// backend/src/controllers/todo.controller.ts

import { Request, Response, NextFunction } from 'express';
import { TodoService, TodoNotFoundError, UnauthorizedError } from '../services/todo.service';
import {
  validateCreateTodo,
  validateUpdateTodo,
  validateListQuery,
} from '../schemas/todo.schema';
import { z } from 'zod';

export class TodoController {
  constructor(private todoService: TodoService) {}

  /**
   * GET /api/todos
   * List all todos with optional filtering
   */
  listTodos = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const currentUserId = req.user!.id; // From auth middleware
      const query = validateListQuery(req.query);
      
      const todos = await this.todoService.listTodos(currentUserId, query);
      
      res.json({
        data: todos,
        meta: {
          limit: query.limit,
          offset: query.offset,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Invalid query parameters',
          details: error.errors,
        });
      }
      next(error);
    }
  };

  /**
   * GET /api/todos/:id
   * Get a specific todo
   */
  getTodo = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const currentUserId = req.user!.id;
      const { id } = req.params;
      
      const todo = await this.todoService.getTodoById(currentUserId, id);
      
      res.json({ data: todo });
    } catch (error) {
      if (error instanceof TodoNotFoundError) {
        return res.status(404).json({ error: error.message });
      }
      next(error);
    }
  };

  /**
   * POST /api/todos
   * Create a new todo
   */
  createTodo = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const currentUserId = req.user!.id;
      const input = validateCreateTodo(req.body);
      
      const todo = await this.todoService.createTodo(currentUserId, input);
      
      res.status(201).json({ data: todo });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Invalid request body',
          details: error.errors,
        });
      }
      next(error);
    }
  };

  /**
   * PATCH /api/todos/:id
   * Update a todo (owner only)
   */
  updateTodo = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const currentUserId = req.user!.id;
      const { id } = req.params;
      const input = validateUpdateTodo(req.body);
      
      const todo = await this.todoService.updateTodo(currentUserId, id, input);
      
      res.json({ data: todo });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Invalid request body',
          details: error.errors,
        });
      }
      if (error instanceof TodoNotFoundError) {
        return res.status(404).json({ error: error.message });
      }
      if (error instanceof UnauthorizedError) {
        return res.status(403).json({ error: error.message });
      }
      next(error);
    }
  };

  /**
   * DELETE /api/todos/:id
   * Delete a todo (owner only)
   */
  deleteTodo = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const currentUserId = req.user!.id;
      const { id } = req.params;
      
      await this.todoService.deleteTodo(currentUserId, id);
      
      res.status(204).send();
    } catch (error) {
      if (error instanceof TodoNotFoundError) {
        return res.status(404).json({ error: error.message });
      }
      if (error instanceof UnauthorizedError) {
        return res.status(403).json({ error: error.message });
      }
      next(error);
    }
  };
}
```

---

#### Iteration 6: Generate Type-Safe API Client

**Prompt:**
```
Using the Zod schemas in todo.schema.ts, generate a type-safe API client 
for the frontend. The client should use fetch, include proper TypeScript 
types, handle errors, and include auth token in headers.
```

**AI generates:**

```typescript
// frontend/src/api/todo-client.ts

import {
  TodoResponse,
  CreateTodoInput,
  UpdateTodoInput,
  ListTodosQuery,
} from './types'; // Generated from backend schemas

class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class TodoApiClient {
  constructor(
    private baseUrl: string,
    private getAuthToken: () => string | null
  ) {}

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getAuthToken();
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new ApiError(response.status, error.error, error.details);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  /**
   * List todos with optional filtering
   */
  async listTodos(query?: Partial<ListTodosQuery>): Promise<{ data: TodoResponse[] }> {
    const params = new URLSearchParams();
    
    if (query?.completed) params.append('completed', query.completed);
    if (query?.userId) params.append('userId', query.userId);
    if (query?.limit) params.append('limit', query.limit.toString());
    if (query?.offset) params.append('offset', query.offset.toString());

    const queryString = params.toString();
    const endpoint = `/api/todos${queryString ? `?${queryString}` : ''}`;

    return this.request<{ data: TodoResponse[] }>(endpoint);
  }

  /**
   * Get a single todo
   */
  async getTodo(id: string): Promise<{ data: TodoResponse }> {
    return this.request<{ data: TodoResponse }>(`/api/todos/${id}`);
  }

  /**
   * Create a new todo
   */
  async createTodo(input: CreateTodoInput): Promise<{ data: TodoResponse }> {
    return this.request<{ data: TodoResponse }>('/api/todos', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  /**
   * Update a todo (owner only)
   */
  async updateTodo(
    id: string,
    input: UpdateTodoInput
  ): Promise<{ data: TodoResponse }> {
    return this.request<{ data: TodoResponse }>(`/api/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  }

  /**
   * Delete a todo (owner only)
   */
  async deleteTodo(id: string): Promise<void> {
    return this.request<void>(`/api/todos/${id}`, {
      method: 'DELETE',
    });
  }
}

// Export singleton instance
export const todoApi = new TodoApiClient(
  import.meta.env.VITE_API_URL || 'http://localhost:3000',
  () => localStorage.getItem('authToken')
);

export { ApiError };
export type { TodoResponse, CreateTodoInput, UpdateTodoInput };
```

---

#### Iteration 7: Frontend Components

**Create:** `.agents/FRONTEND.md`

```markdown
# Frontend Guidelines

React components should:
- Use TypeScript with proper types from API client
- Handle loading and error states
- Show ownership indicators (isOwner flag)
- Disable edit/delete buttons for non-owned todos
- Use optimistic updates where appropriate
- Display clear error messages

Security in UI:
- Gray out or hide edit/delete for non-owned items
- Show "You can only edit your own todos" if user tries
- Display owner name on each todo
```

**Prompt:**
```
Using FRONTEND.md and the type-safe API client, create a TodoList component.
Show all todos but disable edit/delete for non-owned items. Display owner names.
Handle the 403 error gracefully if user somehow bypasses UI restrictions.
```

**AI generates:**

```typescript
// frontend/src/components/TodoList.tsx

import React, { useState, useEffect } from 'react';
import { todoApi, TodoResponse, ApiError } from '../api/todo-client';

export const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<TodoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      const response = await todoApi.listTodos();
      setTodos(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load todos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (todo: TodoResponse) => {
    if (!todo.isOwner) {
      setError('You can only edit your own todos');
      return;
    }

    try {
      // Optimistic update
      setTodos((prev) =>
        prev.map((t) =>
          t.id === todo.id ? { ...t, completed: !t.completed } : t
        )
      );

      await todoApi.updateTodo(todo.id, { completed: !todo.completed });
      setError(null);
    } catch (err) {
      // Revert on error
      setTodos((prev) =>
        prev.map((t) =>
          t.id === todo.id ? { ...t, completed: todo.completed } : t
        )
      );

      if (err instanceof ApiError && err.status === 403) {
        setError('You cannot edit this todo - it belongs to someone else');
      } else {
        setError('Failed to update todo');
      }
    }
  };

  const handleDelete = async (todo: TodoResponse) => {
    if (!todo.isOwner) {
      setError('You can only delete your own todos');
      return;
    }

    if (!confirm(`Delete "${todo.title}"?`)) return;

    try {
      // Optimistic delete
      setTodos((prev) => prev.filter((t) => t.id !== todo.id));

      await todoApi.deleteTodo(todo.id);
      setError(null);
    } catch (err) {
      // Revert on error
      await loadTodos();

      if (err instanceof ApiError && err.status === 403) {
        setError('You cannot delete this todo - it belongs to someone else');
      } else {
        setError('Failed to delete todo');
      }
    }
  };

  const startEdit = (todo: TodoResponse) => {
    if (!todo.isOwner) {
      setError('You can only edit your own todos');
      return;
    }
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = async (todo: TodoResponse) => {
    if (!editTitle.trim()) return;

    try {
      const updated = await todoApi.updateTodo(todo.id, { title: editTitle });
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? updated.data : t))
      );
      setEditingId(null);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setError('You cannot edit this todo - it belongs to someone else');
      } else {
        setError('Failed to update todo');
      }
    }
  };

  if (loading) return <div>Loading todos...</div>;

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="space-y-2">
        {todos.map((todo) => (
          <div
            key={todo.id}
            className={`p-4 border rounded-lg ${
              !todo.isOwner ? 'bg-gray-50' : 'bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              {/* Checkbox - disabled for non-owned */}
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggleComplete(todo)}
                disabled={!todo.isOwner}
                className={`mt-1 ${!todo.isOwner ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
              />

              {/* Title - editable only if owner */}
              <div className="flex-1">
                {editingId === todo.id ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => saveEdit(todo)}
                    onKeyPress={(e) => e.key === 'Enter' && saveEdit(todo)}
                    className="w-full px-2 py-1 border rounded"
                    autoFocus
                  />
                ) : (
                  <div>
                    <p
                      className={`${
                        todo.completed ? 'line-through text-gray-500' : ''
                      }`}
                    >
                      {todo.title}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      by {todo.ownerName}
                      {todo.isOwner && ' (you)'}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions - only for owner */}
              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(todo)}
                  disabled={!todo.isOwner}
                  className={`px-3 py-1 text-sm rounded ${
                    todo.isOwner
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                  title={!todo.isOwner ? 'You can only edit your own todos' : 'Edit'}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(todo)}
                  disabled={!todo.isOwner}
                  className={`px-3 py-1 text-sm rounded ${
                    todo.isOwner
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                  title={!todo.isOwner ? 'You can only delete your own todos' : 'Delete'}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

**UI Security Features:**
1. ✅ Disabled checkboxes for non-owned todos
2. ✅ Disabled edit/delete buttons with cursor-not-allowed
3. ✅ Visual distinction (gray background) for non-owned items
4. ✅ Owner name displayed with "you" indicator
5. ✅ Graceful handling of 403 errors if user bypasses UI
6. ✅ Optimistic updates with rollback on failure

---

#### Iteration 8: Tests

**Create:** `.agents/TESTING.md`

```markdown
# Testing Guidelines

Test pyramid:
1. Unit tests (services, utilities) - 70%
2. Integration tests (API endpoints) - 20%
3. E2E tests (user flows) - 10%

Security tests MUST include:
- Attempting to update/delete non-owned resources (expect 403)
- Attempting operations without auth (expect 401)
- Verifying ownership checks work correctly

Use real database for integration tests (test containers).
Mock external services only.
```

**Prompt:**
```
Using TESTING.md, create integration tests for TodoService that verify 
the security model. Test that users CAN'T update/delete others' todos.
```

**AI generates:**

```typescript
// backend/src/services/__tests__/todo.service.test.ts

import { TodoService, UnauthorizedError, TodoNotFoundError } from '../todo.service';
import { TodoRepository } from '../../repositories/todo.repository';
import { UserRepository } from '../../repositories/user.repository';
import { setupTestDb, teardownTestDb } from '../../test-utils/db';
import { Pool } from 'pg';

describe('TodoService - Security Tests', () => {
  let db: Pool;
  let todoService: TodoService;
  let todoRepo: TodoRepository;
  let userRepo: UserRepository;

  // Test users
  let aliceId: string;
  let bobId: string;

  beforeAll(async () => {
    db = await setupTestDb();
    todoRepo = new TodoRepository(db);
    userRepo = new UserRepository(db);
    todoService = new TodoService(todoRepo, userRepo);

    // Create test users
    const alice = await userRepo.create({
      email: 'alice@example.com',
      name: 'Alice',
    });
    aliceId = alice.id;

    const bob = await userRepo.create({
      email: 'bob@example.com',
      name: 'Bob',
    });
    bobId = bob.id;
  });

  afterAll(async () => {
    await teardownTestDb(db);
  });

  describe('Security: View all, modify own only', () => {
    it('should allow Alice to create her own todo', async () => {
      const todo = await todoService.createTodo(aliceId, {
        title: 'Alice\'s todo',
      });

      expect(todo.userId).toBe(aliceId);
      expect(todo.isOwner).toBe(true);
      expect(todo.ownerName).toBe('Alice');
    });

    it('should allow Bob to VIEW Alice\'s todo', async () => {
      // Alice creates a todo
      const aliceTodo = await todoService.createTodo(aliceId, {
        title: 'Alice\'s private todo',
      });

      // Bob should be able to view it
      const viewed = await todoService.getTodoById(bobId, aliceTodo.id);

      expect(viewed.id).toBe(aliceTodo.id);
      expect(viewed.userId).toBe(aliceId);
      expect(viewed.ownerName).toBe('Alice');
      expect(viewed.isOwner).toBe(false); // Bob is not the owner
    });

    it('should PREVENT Bob from updating Alice\'s todo', async () => {
      // Alice creates a todo
      const aliceTodo = await todoService.createTodo(aliceId, {
        title: 'Alice\'s todo',
      });

      // Bob tries to update it - should throw UnauthorizedError
      await expect(
        todoService.updateTodo(bobId, aliceTodo.id, {
          title: 'Bob hacked this',
        })
      ).rejects.toThrow(UnauthorizedError);

      // Verify the todo wasn't changed
      const unchanged = await todoService.getTodoById(aliceId, aliceTodo.id);
      expect(unchanged.title).toBe('Alice\'s todo');
    });

    it('should PREVENT Bob from deleting Alice\'s todo', async () => {
      // Alice creates a todo
      const aliceTodo = await todoService.createTodo(aliceId, {
        title: 'Alice\'s important todo',
      });

      // Bob tries to delete it - should throw UnauthorizedError
      await expect(
        todoService.deleteTodo(bobId, aliceTodo.id)
      ).rejects.toThrow(UnauthorizedError);

      // Verify the todo still exists
      const stillExists = await todoService.getTodoById(aliceId, aliceTodo.id);
      expect(stillExists.id).toBe(aliceTodo.id);
    });

    it('should ALLOW Alice to update her own todo', async () => {
      const todo = await todoService.createTodo(aliceId, {
        title: 'Original title',
      });

      const updated = await todoService.updateTodo(aliceId, todo.id, {
        title: 'Updated title',
        completed: true,
      });

      expect(updated.title).toBe('Updated title');
      expect(updated.completed).toBe(true);
    });

    it('should ALLOW Alice to delete her own todo', async () => {
      const todo = await todoService.createTodo(aliceId, {
        title: 'To be deleted',
      });

      await todoService.deleteTodo(aliceId, todo.id);

      // Verify it's gone
      await expect(
        todoService.getTodoById(aliceId, todo.id)
      ).rejects.toThrow(TodoNotFoundError);
    });

    it('should list all todos with correct ownership flags', async () => {
      // Clean slate
      await db.query('DELETE FROM todos');

      // Alice creates 2 todos
      await todoService.createTodo(aliceId, { title: 'Alice todo 1' });
      await todoService.createTodo(aliceId, { title: 'Alice todo 2' });

      // Bob creates 1 todo
      await todoService.createTodo(bobId, { title: 'Bob todo 1' });

      // When Alice lists todos
      const aliceView = await todoService.listTodos(aliceId, {
        limit: 10,
        offset: 0,
      });

      expect(aliceView).toHaveLength(3);
      
      const aliceTodos = aliceView.filter((t) => t.isOwner);
      const otherTodos = aliceView.filter((t) => !t.isOwner);

      expect(aliceTodos).toHaveLength(2); // Alice owns 2
      expect(otherTodos).toHaveLength(1); // Bob owns 1

      // When Bob lists todos
      const bobView = await todoService.listTodos(bobId, {
        limit: 10,
        offset: 0,
      });

      expect(bobView).toHaveLength(3);
      
      const bobTodos = bobView.filter((t) => t.isOwner);
      const otherTodosForBob = bobView.filter((t) => !t.isOwner);

      expect(bobTodos).toHaveLength(1); // Bob owns 1
      expect(otherTodosForBob).toHaveLength(2); // Alice owns 2
    });
  });

  describe('Edge cases', () => {
    it('should handle non-existent todo gracefully', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      await expect(
        todoService.getTodoById(aliceId, fakeId)
      ).rejects.toThrow(TodoNotFoundError);

      await expect(
        todoService.updateTodo(aliceId, fakeId, { title: 'test' })
      ).rejects.toThrow(TodoNotFoundError);

      await expect(
        todoService.deleteTodo(aliceId, fakeId)
      ).rejects.toThrow(TodoNotFoundError);
    });

    it('should prevent empty title updates', async () => {
      const todo = await todoService.createTodo(aliceId, {
        title: 'Original',
      });

      await expect(
        todoService.updateTodo(aliceId, todo.id, { title: '' })
      ).rejects.toThrow(); // Zod validation should catch this
    });
  });
});
```

---

#### Iteration 9: Synthetic Data Generation

**Prompt:**
```
Create a script to generate realistic synthetic test data for the todo app.
Generate 3 users and 10-15 todos distributed among them. Use realistic names
and todo descriptions. Follow the security model.
```

**AI generates:**

```typescript
// backend/scripts/seed-data.ts

import { Pool } from 'pg';
import { faker } from '@faker-js/faker';

const db = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const TODO_TEMPLATES = [
  'Buy groceries for the week',
  'Schedule dentist appointment',
  'Review pull requests',
  'Write documentation for API',
  'Call mom',
  'Book flights for vacation',
  'Finish quarterly report',
  'Update resume',
  'Learn TypeScript generics',
  'Fix production bug in payment service',
  'Prepare presentation for team meeting',
  'Organize desk',
  'Read "Clean Code" chapter 3',
  'Set up CI/CD pipeline',
  'Refactor authentication module',
];

async function seed() {
  console.log('🌱 Seeding database...');

  // Create users
  const users = [];
  for (let i = 0; i < 3; i++) {
    const result = await db.query(
      `INSERT INTO users (email, name) 
       VALUES ($1, $2) 
       RETURNING id, name`,
      [faker.internet.email(), faker.person.fullName()]
    );
    users.push(result.rows[0]);
    console.log(`✅ Created user: ${result.rows[0].name}`);
  }

  // Create todos distributed among users
  const todoCount = faker.number.int({ min: 10, max: 15 });
  
  for (let i = 0; i < todoCount; i++) {
    const owner = faker.helpers.arrayElement(users);
    const title = faker.helpers.arrayElement(TODO_TEMPLATES);
    const completed = faker.datatype.boolean(0.3); // 30% chance of being completed

    await db.query(
      `INSERT INTO todos (user_id, title, completed) 
       VALUES ($1, $2, $3)`,
      [owner.id, title, completed]
    );
  }

  console.log(`✅ Created ${todoCount} todos`);

  // Print summary
  const summary = await db.query(`
    SELECT 
      u.name,
      COUNT(t.id) as todo_count,
      SUM(CASE WHEN t.completed THEN 1 ELSE 0 END) as completed_count
    FROM users u
    LEFT JOIN todos t ON t.user_id = u.id
    GROUP BY u.id, u.name
  `);

  console.log('\n📊 Summary:');
  summary.rows.forEach((row) => {
    console.log(
      `  ${row.name}: ${row.completed_count}/${row.todo_count} completed`
    );
  });

  await db.end();
  console.log('\n✨ Done!');
}

seed().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
```

---

## COMPARISON: VIBE CODING VS. STRUCTURED APPROACH

### Time Investment

| Approach | Initial Setup | Implementation | Debugging | Total |
|----------|--------------|----------------|-----------|-------|
| **Vibe Coding** | 5 min | 30 min | 2+ hours | **2.5+ hours** |
| **Structured** | 45 min | 1 hour | 15 min | **2 hours** |

### Code Quality

| Metric | Vibe Coding | Structured |
|--------|-------------|------------|
| **Security** | ❌ Major flaw | ✅ Secure by design |
| **Testability** | ❌ Hard to test | ✅ Easy to test |
| **Type Safety** | ❌ Minimal | ✅ Full coverage |
| **Maintainability** | ❌ Single file mess | ✅ Clear separation |
| **Scalability** | ❌ Refactor needed | ✅ Ready to scale |

### Security Comparison

**Vibe Coding Result:**
```bash
# Anyone can do this:
curl -X DELETE http://api.com/todos/123  # ❌ Deletes someone else's todo
```

**Structured Approach Result:**
```bash
# Attempting to delete someone else's todo:
curl -X DELETE http://api.com/todos/123
# Response: 403 Forbidden
# { "error": "Unauthorized: You cannot delete this todo" }  ✅
```

---

## KEY TAKEAWAYS

### 1. **Ambiguous Requirements = Security Vulnerabilities**
- "Users can update/delete todos" → Missing: "THEIR OWN todos"
- AI fills gaps with unsafe assumptions
- **Solution:** Be explicit about security model upfront

### 2. **Architecture BEFORE Implementation**
- Define patterns (Controller-Service-Repo) in AGENTS.MD
- AI generates consistent, testable code
- **Solution:** Create MASTER.md before any code

### 3. **Schemas as Source of Truth**
- Zod schemas define API contract
- Generate types, validators, API client
- Single point of change
- **Solution:** Schema-first development

### 4. **Iterative, Layer-by-Layer Development**
- DB → Schema → Repo → Service → Controller → Client → UI → Tests
- Each layer reviewed before next
- **Solution:** Follow the dependency chain

### 5. **Separation of Concerns = Testable Security**
- Repository: Data access only
- Service: Business logic + ownership checks
- Controller: HTTP handling
- **Solution:** Test security at service layer

### 6. **Type Safety Catches Errors Early**
- TypeScript + Zod validation
- API client knows exact types
- Frontend can't send invalid data
- **Solution:** Use type-checked languages

### 7. **UI as Last Line of Defense (But Not Only)**
- Disable buttons for non-owned items
- Handle 403 gracefully
- Never trust client-side checks alone
- **Solution:** Defense in depth

---

## PROMPTING BEST PRACTICES DEMONSTRATED

✅ **Start with architecture** (MASTER.md)
✅ **Create specialized AGENTS.MD** per concern
✅ **Be explicit about security** requirements
✅ **Use schema-first** development
✅ **Develop iteratively** (DB → API → UI)
✅ **Generate deterministic** artifacts (API client from schemas)
✅ **Test security** explicitly
✅ **Use examples** in prompts
✅ **Reference previous** artifacts in prompts
✅ **Verify each layer** before proceeding

---

## CONCLUSION

**Vibe Coding:**
- Fast initial implementation
- Critical security flaw
- 2+ hours debugging
- Unmaintainable code
- Hard to test

**Structured AI-Assisted Engineering:**
- 45 min upfront planning
- Secure by design
- 15 min debugging
- Clean, maintainable code
- Easy to test
- **Actually faster overall**

**The difference?** Clear communication about:
1. Architecture patterns
2. Security requirements
3. Development order
4. Separation of concerns

**Result:** AI generates production-quality code with proper security, type safety, and testability.