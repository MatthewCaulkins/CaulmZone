import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "experience" ADD COLUMN "stargazer_mobile_title_x" numeric;
  ALTER TABLE "experience" ADD COLUMN "stargazer_mobile_title_y" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "experience" DROP COLUMN "stargazer_mobile_title_x";
  ALTER TABLE "experience" DROP COLUMN "stargazer_mobile_title_y";`)
}
