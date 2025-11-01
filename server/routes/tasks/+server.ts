import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { CreateTaskForSelfRequestSchema } from '../../api-models/taskModels';
import { TaskService } from '../../service/TaskService';
import { TaskRepository } from '../../repository/TaskRepository';
import { z } from 'zod';

/**
 * POST /tasks
 * Create a task for the authenticated user
 */
export async function POST(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    // Assuming event.locals contains: { userId: string, managerId?: string | null }
    const userId = event.locals.userId as string;
    const managerId = (event.locals.managerId as string | null) || null;

    // Validate user is authenticated
    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request body
    const body = await event.request.json();
    const validationResult = CreateTaskForSelfRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return json(
        {
          error: 'Validation failed',
          details: validationResult.error.format(),
        },
        { status: 400 }
      );
    }

    // Initialize service with repository
    // TODO: Use dependency injection container in production
    const db = event.platform?.db; // Assuming db is available in platform context
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Create task
    const task = await taskService.createTaskForUser(
      validationResult.data,
      userId,
      managerId
    );

    // Return created task
    return json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

