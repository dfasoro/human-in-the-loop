import { json, type RequestEvent } from '@sveltejs/kit';
import { ReassignTaskRequestSchema } from '../../../../api-models/taskModels.js';
import { TaskRepository } from '../../../../repository/TaskRepository.js';
import { TaskService } from '../../../../service/TaskService.js';
import { z } from 'zod';

/**
 * PATCH /tasks/{id}/reassign
 * Reassign a task to another employee with role-based authorization
 * 
 * Two-layer authorization:
 * 1. Task access: requester is task owner OR manager of task owner
 * 2. Target user eligibility (role-based):
 *    - Manager: target must be direct report
 *    - IC: target must be peer (same manager)
 * 
 * Request body: ReassignTaskRequest (validated with Zod)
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
    const validatedData = ReassignTaskRequestSchema.parse(body);

    // Initialize dependencies
    // NOTE: In production, use a proper DI container
    // TODO: Get db from event.platform or app context
    const db = event.locals.db as any; // Type depends on your db setup
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Call service to reassign task (handles all authorization)
    const updatedTask = await taskService.reassignTaskForUser(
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
      if (error.message === 'Target user not found') {
        return json({ error: 'Target user not found' }, { status: 404 });
      }
      if (error.message === 'Requester user not found') {
        return json({ error: 'Requester user not found' }, { status: 404 });
      }
      if (error.message === 'User is not authorized to reassign this task') {
        return json({ error: 'Forbidden: Not authorized to reassign this task' }, { status: 403 });
      }
      if (error.message === 'Target user is not a direct report of the manager') {
        return json({ error: 'Forbidden: Target user is not a direct report' }, { status: 403 });
      }
      if (error.message === 'Target user is not a peer (different manager)') {
        return json({ error: 'Forbidden: Target user is not a peer' }, { status: 403 });
      }
      if (error.message === 'IC without a manager cannot reassign tasks') {
        return json({ error: 'Forbidden: IC without manager cannot reassign tasks' }, { status: 403 });
      }
      if (error.message === 'Task is already assigned to this user') {
        return json({ error: 'Bad request: Task already assigned to this user' }, { status: 400 });
      }
      if (error.message === 'Invalid user role') {
        return json({ error: 'Internal error: Invalid user role' }, { status: 500 });
      }
    }

    // Handle other errors
    console.error('Error reassigning task:', error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

