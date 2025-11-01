import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { UpdateMyTaskRequestSchema } from '../../../../api-models/taskModels';
import { TaskService } from '../../../../service/TaskService';
import { TaskRepository } from '../../../../repository/TaskRepository';

/**
 * PATCH /tasks/{id}/manage
 * Manager updates direct report's task details
 */
export async function PATCH(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const managerId = event.locals.userId as string;

    // Validate user is authenticated
    if (!managerId) {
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
    const task = await taskService.updateUserTaskByManager(
      taskId,
      validationResult.data,
      managerId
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
 * DELETE /tasks/{id}/manage
 * Manager soft deletes direct report's task
 */
export async function DELETE(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const managerId = event.locals.userId as string;

    // Validate user is authenticated
    if (!managerId) {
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
    const deleted = await taskService.deleteUserTaskByManager(taskId, managerId);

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

