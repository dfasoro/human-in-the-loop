# Service Layer - AGENTS.MD

## Instructions for Cursor Agent

### Service Layer Requirements

1. **Repositories MUST be injected via their interfaces**:
   ```typescript
   // Good
   export class TaskService {
     constructor(
       private readonly taskRepository: ITaskRepository,
       private readonly notificationHelper: INotificationHelper
     ) {}
   }
   
   // Bad
   export class TaskService {
     private taskRepository = new TaskRepository(db); // ❌
   }
   ```

2. **Services handling user-specific information MUST**:
   - Contain the word "User" in the method name (e.g., `createTaskForUser`, `getUserTasks`)
   - Accept `userId: string` as a parameter
   - Pass the `userId` to the repository method
   
   ```typescript
   // Good
   async createTaskForUser(data: CreateTaskData, userId: string) {
     return this.taskRepository.createTaskForUser(data, userId);
   }
   
   // Bad
   async createTask(data: CreateTaskData) { // ❌ Missing userId
     return this.taskRepository.createTask(data);
   }
   ```

3. **Non-service specific logic MUST be defined as helpers**:
   ```typescript
   // Good
   export class TaskService {
     constructor(
       private readonly taskRepository: ITaskRepository,
       private readonly emailHelper: IEmailHelper,
       private readonly dateHelper: IDateHelper
     ) {}
     
     async createTaskForUser(data: CreateTaskData, userId: string) {
       const dueDate = this.dateHelper.parseDueDate(data.dueDate);
       const task = await this.taskRepository.createTaskForUser({ ...data, dueDate }, userId);
       await this.emailHelper.sendTaskCreatedEmail(task);
       return task;
     }
   }
   ```

4. **Services should focus on business logic**, not technical concerns

