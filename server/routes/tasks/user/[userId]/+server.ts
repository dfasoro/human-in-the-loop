import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { TaskService } from '../../../../service/TaskService';
import { TaskRepository } from '../../../../repository/TaskRepository';

/**
 * GET /tasks/user/{userId}
 * Manager lists all tasks for a specific direct report
 */
export async function GET(event: RequestEvent) {
  try {
    // Extract authenticated user info from context
    const managerId = event.locals.userId as string;

    // Validate user is authenticated
    if (!managerId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract target user ID from URL params
    const targetUserId = event.params.userId;

    if (!targetUserId) {
      return json({ error: 'User ID is required' }, { status: 400 });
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

    // Get user's tasks with filters (manager operation)
    const result = await taskService.listUserTasksByManager(
      targetUserId,
      managerId,
      { status, priority, dueBefore, dueAfter },
      limit,
      offset
    );

    // Return tasks
    return json(result, { status: 200 });
  } catch (error) {
    console.error('Error listing user tasks:', error);
    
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

