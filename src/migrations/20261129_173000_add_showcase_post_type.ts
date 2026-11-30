import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Adds the `showcase` photo-essay post type to the live and versioned posts
 * enums. The showcase image fields use the existing posts relationship tables,
 * so no additional columns are required.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "enum_posts_post_type" ADD VALUE IF NOT EXISTS 'showcase';
    ALTER TYPE "enum__posts_v_version_post_type" ADD VALUE IF NOT EXISTS 'showcase';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Postgres cannot remove an enum value without rebuilding the type, and
  // rebuilding it would fail once a showcase row exists. Keep the value.
  await db.execute(sql`SELECT 1`)
}
