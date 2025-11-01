# API Models - AGENTS.MD

## Instructions for Cursor Agent

### Zod Schema Requirements

1. **Always use Zod V4 schemas** for all API request and response models. **IMPORTANT: USE ZOD V4**
2. **Export both the schema and the inferred type**:
   ```typescript
   import { z } from 'zod';
   
   export const CreateTaskRequestSchema = z.object({
     title: z.string().describe('The title of the task'),
     description: z.string().optional().describe('Optional task description'),
     dueDate: z.string().datetime().describe('ISO 8601 datetime for task due date'),
   });
   
   export type CreateTaskRequest = z.infer<typeof CreateTaskRequestSchema>;
   ```

3. **Every schema property MUST have a description** using `.describe()`
   - Good: `z.string().describe('User email address')`
   - Bad: `z.string()`

4. **Naming Conventions**:
   - Request schemas: `{Action}{Resource}RequestSchema`
   - Response schemas: `{Action}{Resource}ResponseSchema`
   - Example: `CreateUserRequestSchema`, `GetUserResponseSchema`

5. **Always validate at API boundaries** using the exported schemas

