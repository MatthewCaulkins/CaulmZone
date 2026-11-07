import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'chart-line' BEFORE 'code-2';
  ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'database' BEFORE 'gamepad-2';
  ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'file-pen-line' BEFORE 'gamepad-2';
  ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'layers' BEFORE 'paintbrush';
  ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'mouse-pointer-click' BEFORE 'paintbrush';
  ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'search' BEFORE 'workflow';
  ALTER TYPE "public"."enum_services_icon_name" ADD VALUE 'shield-check' BEFORE 'workflow';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services" ALTER COLUMN "icon_name" SET DATA TYPE text;
  DROP TYPE "public"."enum_services_icon_name";
  CREATE TYPE "public"."enum_services_icon_name" AS ENUM('book-open', 'box', 'chart-no-axes-combined', 'code-2', 'gamepad-2', 'paintbrush', 'palette', 'panels-top-left', 'presentation', 'workflow');
  ALTER TABLE "services" ALTER COLUMN "icon_name" SET DATA TYPE "public"."enum_services_icon_name" USING "icon_name"::"public"."enum_services_icon_name";`)
}
