import { json, type RequestEvent } from '@sveltejs/kit';
import { CreateTaskForDirectReportRequestSchema } from '../../../api-models/taskModels.js';
import { TaskRepository } from '../../../repository/TaskRepository.js';
import { TaskService } from '../../../service/TaskService.js';
import { z } from 'zod';

/**
 * POST /tasks/assign-to-report
 * Manager creates a new task assigned to one of their direct reports
 * 
 * Request body: CreateTaskForDirectReportRequest (validated with Zod)
 * Response: 201 Created with { id: string }
 * 
 * Authorization: Manager must be authenticated, assignedToUserId must be their direct report
 */
export async function POST(event: RequestEvent) {
  try {
    // Extract userId (managerId) from auth context
    // Assuming SvelteKit auth stores userId in event.locals
    const managerId = event.locals.userId as string;

    if (!managerId) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request body
    const body = await event.request.json();
    const validatedData = CreateTaskForDirectReportRequestSchema.parse(body);

    // Initialize dependencies
    // NOTE: In production, use a proper DI container
    // TODO: Get db from event.platform or app context
    const db = event.locals.db as any; // Type depends on your db setup
    const taskRepository = new TaskRepository(db);
    const taskService = new TaskService(taskRepository);

    // Call service to create task for direct report
    // Service will delegate to repository which verifies direct report relationship
    const response = await taskService.createTaskForDirectReport(
      validatedData,
      managerId
    );

    // Return 201 Created with task ID
    return json(response, { status: 201 });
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

    // Handle authorization errors (not a direct report)
    if (error instanceof Error) {
      if (error.message.includes('not a direct report')) {
        return json(
          { error: 'Forbidden: User is not your direct report' },
          { status: 403 }
        );
      }
      
      if (error.message.includes('does not exist')) {
        return json(
          { error: 'Bad Request: Assigned user does not exist' },
          { status: 400 }
        );
      }
    }

    // Handle other errors
    console.error('Error creating task for direct report:', error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

