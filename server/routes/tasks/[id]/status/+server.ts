import { json, type RequestEvent } from '@sveltejs/kit';
import { UpdateTaskStatusRequestSchema } from '../../../../api-models/taskModels.js';
import { TaskRepository } from '../../../../repository/TaskRepository.js';
import { TaskService } from '../../../../service/TaskService.js';
import { z } from 'zod';

/**
 * PATCH /tasks/{id}/status
 * Update the status of a task
 * 
 * Mixed authorization: task owner (assignedToUserId) OR manager of task owner can update
 * 
 * Request body: UpdateTaskStatusRequest (validated with Zod)
 * Response: 200 OK with updated task, 404 Not Found, or 403 Forbidden
 */
export async function PATCH(event: RequestEvent) {
  try {
    // Extract userId from auth context
    const userId = event.locals.userId as string;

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
    const validatedData = UpdateTaskStatusRequestSchema.parse(body);

    // Initialize dependencies
    // NOTE: In production, use a proper DI container
    // TODO: Get db from event.platform or app context
    const db = event.locals.db as any; // Type depends on your db setup
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Call service to update task status (handles authorization)
    const updatedTask = await taskService.updateTaskStatus(
      taskId,
      validatedData,
      userId
    );

    // Return 200 OK with updated task
    return json(updatedTask, { status: 200 });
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

    // Handle authorization and not found errors
    if (error instanceof Error) {
      if (error.message === 'Task not found') {
        return json({ error: 'Task not found' }, { status: 404 });
      }
      if (error.message === 'User is not authorized to update this task') {
        return json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    // Handle other errors
    console.error('Error updating task status:', error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

