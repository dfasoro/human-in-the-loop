# Helpers - AGENTS.MD

## Instructions for Cursor Agent

### Helper Requirements

1. **Follow the Single Responsibility Principle (SRP)**:
   - Each helper class should handle ONE category of functionality
   - Don't mix unrelated utilities in the same helper

2. **Follow the DRY Principle (Don't Repeat Yourself)**:
   - Extract repeated logic into helper functions
   - Reuse helpers across services

3. **Create appropriately named Helper classes**:
   ```typescript
   // Good - Specific, focused helpers
   export class DateHelper {
     parseISODate(dateString: string): Date { }
     formatDateForDisplay(date: Date): string { }
     isValidDate(date: Date): boolean { }
   }
   
   export class EmailHelper {
     sendEmail(to: string, subject: string, body: string): Promise<void> { }
     validateEmail(email: string): boolean { }
   }
   
   export class ValidationHelper {
     validateUUID(id: string): boolean { }
     sanitizeInput(input: string): string { }
   }
   
   // Bad - Mixed responsibilities
   export class Utilities { // ❌ Too generic
     parseDate() { }
     sendEmail() { }
     validateUUID() { }
   }
   ```

4. **Helpers should be stateless** or manage their own state internally

5. **Export helpers with interfaces** for dependency injection:
   ```typescript
   export interface IEmailHelper {
     sendEmail(to: string, subject: string, body: string): Promise<void>;
   }
   
   export class EmailHelper implements IEmailHelper {
     async sendEmail(to: string, subject: string, body: string): Promise<void> {
       // Implementation
     }
   }
   ```

