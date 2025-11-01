import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { UpdateTaskStatusRequestSchema } from '../../../../../api-models/taskModels';
import { TaskService } from '../../../../../service/TaskService';
import { TaskRepository } from '../../../../../repository/TaskRepository';

/**
 * PATCH /tasks/{id}/manage/status
 * Manager updates direct report's task status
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
    const validationResult = UpdateTaskStatusRequestSchema.safeParse(body);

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

    // Update task status
    const task = await taskService.updateUserTaskStatusByManager(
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
    console.error('Error updating task status:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

