# Database Schema - AGENTS.MD

## Instructions for Cursor Agent

### Database Schema Requirements

1. **Entity IDs must ALWAYS be UUIDs, NEVER serial/integer**:
   ```typescript
   // Good
   id: uuid('id').primaryKey().defaultRandom()
   
   // Bad
   id: serial('id').primaryKey()
   ```

2. **Use Drizzle ORM** for schema definitions

3. **Always export both the table and inferred types**:
   ```typescript
   export const usersTable = pgTable('users', {
     id: uuid('id').primaryKey().defaultRandom(),
     email: text('email').notNull().unique(),
     createdAt: timestamp('created_at').defaultNow().notNull(),
   });
   
   export type User = typeof usersTable.$inferSelect;
   export type UserInsert = typeof usersTable.$inferInsert;
   ```

4. **Foreign keys** should reference UUID primary keys

5. **Timestamps** should use `timestamp()` with appropriate defaults

