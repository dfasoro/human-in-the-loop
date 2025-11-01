import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { SQL, eq, and } from 'drizzle-orm';

/**
 * BaseRepository provides common database operations with built-in user-scoped filtering.
 * 
 * All *ForUser methods automatically add userId filtering to ensure data isolation.
 */
export abstract class BaseRepository {
  protected db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }

  /**
   * Execute a SELECT query
   * @param query - The select query to execute
   * @returns Query results
   */
  protected async executeSelect<T>(query: any): Promise<T[]> {
    return await query;
  }

  /**
   * Execute a SELECT query with automatic userId filtering
   * @param query - The select query builder
   * @param userId - The user ID to filter by
   * @returns Query results filtered by userId
   */
  protected async executeSelectForUser<T>(
    query: any,
    userId: string | number
  ): Promise<T[]> {
    // The query should be a select query builder that has a where method
    // We dynamically add the userId filter
    return await query.where(eq(query._.selectedFields.userId || 'userId', userId));
  }

  /**
   * Execute an UPDATE query
   * @param query - The update query to execute
   * @returns Update result
   */
  protected async executeUpdate<T>(query: any): Promise<T> {
    return await query;
  }

  /**
   * Execute an UPDATE query with automatic userId filtering
   * @param query - The update query builder
   * @param userId - The user ID to filter by
   * @returns Update result filtered by userId
   */
  protected async executeUpdateForUser<T>(
    query: any,
    userId: string | number
  ): Promise<T> {
    // Add userId to the where clause
    return await query.where(eq(query._.table.userId, userId));
  }

  /**
   * Execute an INSERT query
   * @param query - The insert query to execute
   * @returns Insert result
   */
  protected async executeInsert<T>(query: any): Promise<T> {
    return await query;
  }

  /**
   * Execute an INSERT query with automatic userId injection
   * @param query - The insert query builder
   * @param userId - The user ID to inject
   * @param values - The values to insert (userId will be added)
   * @returns Insert result with userId included
   */
  protected async executeInsertForUser<T>(
    insertQuery: any,
    values: Record<string, any>,
    userId: string | number
  ): Promise<T> {
    // Add userId to the values being inserted
    const valuesWithUserId = {
      ...values,
      userId: userId
    };
    return await insertQuery.values(valuesWithUserId);
  }

  /**
   * Execute a DELETE query
   * @param query - The delete query to execute
   * @returns Delete result
   */
  protected async executeDelete<T>(query: any): Promise<T> {
    return await query;
  }

  /**
   * Execute a DELETE query with automatic userId filtering
   * @param query - The delete query builder
   * @param userId - The user ID to filter by
   * @returns Delete result filtered by userId
   */
  protected async executeDeleteForUser<T>(
    query: any,
    userId: string | number
  ): Promise<T> {
    // Add userId to the where clause
    return await query.where(eq(query._.table.userId, userId));
  }
}

