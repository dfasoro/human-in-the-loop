import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { UpdateMyTaskRequestSchema } from '../../../api-models/taskModels';
import { TaskService } from '../../../service/TaskService';
import { TaskRepository } from '../../../repository/TaskRepository';

/**
 * GET /tasks/{id}
 * Get a single task by ID
 * Authorization: User can view their own tasks, any open task, or managed reports' tasks
 */
export async function GET(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const userId = event.locals.userId as string;

    // Validate user is authenticated
    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract task ID from URL params
    const taskId = event.params.id;

    if (!taskId) {
      return json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Initialize service with repository
    // TODO: Use dependency injection container in production
    const db = event.platform?.db;
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Get task with authorization check
    const task = await taskService.getTaskByIdForUser(taskId, userId);

    if (!task) {
      // Task doesn't exist or user is not authorized
      return json({ error: 'Task not found' }, { status: 404 });
    }

    // Return task
    return json(task, { status: 200 });
  } catch (error) {
    console.error('Error getting task:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PATCH /tasks/{id}
 * Update task details (own task only)
 */
export async function PATCH(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const userId = event.locals.userId as string;

    // Validate user is authenticated
    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract task ID from URL params
    const taskId = event.params.id;

    if (!taskId) {
      return json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Parse and validate request body
    const body = await event.request.json();
    const validationResult = UpdateMyTaskRequestSchema.safeParse(body);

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

    // Update task
    const task = await taskService.updateMyTaskForUser(
      taskId,
      validationResult.data,
      userId
    );

    if (!task) {
      return json({ error: 'Task not found or not authorized' }, { status: 404 });
    }

    // Return updated task
    return json(task, { status: 200 });
  } catch (error) {
    console.error('Error updating task:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE /tasks/{id}
 * Soft delete task (own task only)
 */
export async function DELETE(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const userId = event.locals.userId as string;

    // Validate user is authenticated
    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract task ID from URL params
    const taskId = event.params.id;

    if (!taskId) {
      return json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Initialize service with repository
    // TODO: Use dependency injection container in production
    const db = event.platform?.db;
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Delete task
    const deleted = await taskService.deleteMyTaskForUser(taskId, userId);

    if (!deleted) {
      return json({ error: 'Task not found or not authorized' }, { status: 404 });
    }

    // Return 204 No Content (standard for successful DELETE)
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting task:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

