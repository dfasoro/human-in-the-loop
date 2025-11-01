import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { AssignTaskToUserRequestSchema } from '../../../api-models/taskModels';
import { TaskService } from '../../../service/TaskService';
import { TaskRepository } from '../../../repository/TaskRepository';

/**
 * POST /tasks/assign
 * Manager assigns task to direct report
 */
export async function POST(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const managerId = event.locals.userId as string;

    // Validate user is authenticated
    if (!managerId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request body
    const body = await event.request.json();
    const validationResult = AssignTaskToUserRequestSchema.safeParse(body);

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
    const db = event.platform?.db;
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Assign task to user
    const task = await taskService.assignTaskToUserByManager(
      validationResult.data,
      managerId
    );

    // Return created task
    return json(task, { status: 201 });
  } catch (error) {
    console.error('Error assigning task:', error);
    
    // Handle authorization errors
    if (error instanceof Error) {
      if (error.message.includes('not a direct report') || error.message.includes('Unauthorized')) {
        return json({ error: error.message }, { status: 403 });
      }
      if (error.message.includes('not found')) {
        return json({ error: error.message }, { status: 404 });
      }
    }
    
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

