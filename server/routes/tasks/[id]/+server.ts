import { json, type RequestEvent } from '@sveltejs/kit';
import { TaskRepository } from '../../../repository/TaskRepository.js';
import { TaskService } from '../../../service/TaskService.js';

/**
 * GET /tasks/{id}
 * Retrieve a single task by ID
 * 
 * No user scoping - any authenticated employee can view any task
 * 
 * Response: 200 OK with task data, or 404 Not Found
 */
export async function GET(event: RequestEvent) {
  try {
    // Extract userId from auth context for authentication check
    const userId = event.locals.userId as string;

    if (!userId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract task ID from URL params
    const taskId = event.params.id;

    if (!taskId) {
      return json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Initialize dependencies
    // NOTE: In production, use a proper DI container
    // TODO: Get db from event.platform or app context
    const db = event.locals.db as any; // Type depends on your db setup
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Call service to get task
    const task = await taskService.getTaskById(taskId);

    // Return 404 if task not found
    if (!task) {
      return json({ error: 'Task not found' }, { status: 404 });
    }

    // Return 200 OK with task data
    return json(task, { status: 200 });
  } catch (error) {
    // Handle errors
    console.error('Error retrieving task:', error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

