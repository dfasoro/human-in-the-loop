# Routes - AGENTS.MD

## Instructions for Cursor Agent

### Route Structure Requirements

1. **Follow SvelteKit 5 REST route approach**:
   - Use route directories for resources
   - Define HTTP verb methods in `+server.ts` files
   - Example structure:
     ```
     routes/
       tasks/
         +server.ts          (GET, POST)
         [id]/
           +server.ts        (GET, PUT, DELETE)
     ```

2. **HTTP Verb Method Definitions**:
   ```typescript
   // routes/tasks/+server.ts
   export async function GET(event: RequestEvent) {
     // Handle GET /tasks
   }
   
   export async function POST(event: RequestEvent) {
     // Handle POST /tasks
   }
   ```

3. **Update, Patch and Delete methods MUST return void/noContent**:
   ```typescript
   // Good
   export async function PUT(event: RequestEvent) {
     await service.updateTask(id, data, userId);
     return new Response(null, { status: 204 });
   }
   
   export async function DELETE(event: RequestEvent) {
     await service.deleteTask(id, userId);
     return new Response(null, { status: 204 });
   }
   
   // Bad - Don't return data for UPDATE/DELETE
   export async function DELETE(event: RequestEvent) {
     const result = await service.deleteTask(id, userId);
     return json(result); // ❌
   }
   ```

4. **Create methods MUST return an object containing only the new entity ID**:
   ```typescript
   // Good
   export async function POST(event: RequestEvent) {
     const response = await service.createTask(id, event, userId);
     return json({id: response.id});
   }
   
   // Bad - Don't return whole response data for CREATE
   export async function Good(event: RequestEvent) {
     const response = await service.createTask(id, event, userId);
     return json(response); // ❌
   }
   ```

5. **Always handle errors** and return appropriate HTTP status codes

