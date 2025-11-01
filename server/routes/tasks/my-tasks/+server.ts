import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { TaskService } from '../../../service/TaskService';
import { TaskRepository } from '../../../repository/TaskRepository';

/**
 * GET /tasks/my-tasks
 * List all tasks for the authenticated user with optional filters
 */
export async function GET(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const userId = event.locals.userId as string;

    // Validate user is authenticated
    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract query parameters
    const url = new URL(event.request.url);
    const status = url.searchParams.get('status') || undefined;
    const priority = url.searchParams.get('priority') || undefined;
    const dueBefore = url.searchParams.get('dueBefore') || undefined;
    const dueAfter = url.searchParams.get('dueAfter') || undefined;
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    // Initialize service with repository
    // TODO: Use dependency injection container in production
    const db = event.platform?.db;
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Get user's tasks with filters
    const result = await taskService.listMyTasksForUser(
      userId,
      { status, priority, dueBefore, dueAfter },
      limit,
      offset
    );

    // Return tasks
    return json(result, { status: 200 });
  } catch (error) {
    console.error('Error listing tasks:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

