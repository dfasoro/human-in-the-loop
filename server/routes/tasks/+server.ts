import { json, type RequestEvent } from '@sveltejs/kit';
import { CreateTaskRequestSchema, ListAllTasksQuerySchema } from '../../api-models/taskModels.js';
import { TaskRepository } from '../../repository/TaskRepository.js';
import { TaskService } from '../../service/TaskService.js';
import { z } from 'zod';

/**
 * POST /tasks
 * Create a new task for the authenticated user
 * 
 * Request body: CreateTaskRequest (validated with Zod)
 * Response: 201 Created with { id: string }
 */
export async function POST(event: RequestEvent) {
  try {
    // Extract userId from auth context
    // Assuming SvelteKit auth stores userId in event.locals
    const userId = event.locals.userId as string;

    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request body
    const body = await event.request.json();
    const validatedData = CreateTaskRequestSchema.parse(body);

    // Initialize dependencies
    // NOTE: In production, use a proper DI container
    // TODO: Get db from event.platform or app context
    const db = event.locals.db as any; // Type depends on your db setup
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Call service to create task
    const response = await taskService.createTaskForUser(
      validatedData,
      userId
    );

    // Return 201 Created with task ID
    return json(response, { status: 201 });
  } catch (error) {
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return json(
        {
          error: 'Validation failed',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    // Handle other errors
    console.error('Error creating task:', error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /tasks
 * List all tasks with optional filters and pagination
 * 
 * Query parameters: status, priority, assignedToUserId, dueBefore, dueAfter, limit, offset
 * Response: 200 OK with paginated tasks array and metadata
 */
export async function GET(event: RequestEvent) {
  try {
    // Extract userId from auth context
    const userId = event.locals.userId as string;

    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate query parameters
    const queryParams = Object.fromEntries(event.url.searchParams);
    const validatedFilters = ListAllTasksQuerySchema.parse(queryParams);

    // Initialize dependencies
    // NOTE: In production, use a proper DI container
    const db = event.locals.db as any;
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Call service to list tasks
    const response = await taskService.listAllTasks(validatedFilters);

    // Return 200 OK with tasks and pagination metadata
    return json(response, { status: 200 });
  } catch (error) {
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return json(
        {
          error: 'Validation failed',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    // Handle other errors
    console.error('Error listing tasks:', error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

