import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_experience_employment_type" AS ENUM('full-time', 'contract', 'freelance', 'founder');
  CREATE TABLE "experience_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlight" varchar NOT NULL
  );
  
  CREATE TABLE "experience_technologies" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"technology" varchar NOT NULL
  );
  
  CREATE TABLE "experience_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  ALTER TABLE "experience" ADD COLUMN "employment_type" "enum_experience_employment_type";
  ALTER TABLE "experience" ADD COLUMN "summary" varchar;
  ALTER TABLE "experience" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "experience" ADD COLUMN "visible" boolean DEFAULT false;
  ALTER TABLE "experience_highlights" ADD CONSTRAINT "experience_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_technologies" ADD CONSTRAINT "experience_technologies_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "experience_highlights_order_idx" ON "experience_highlights" USING btree ("_order");
  CREATE INDEX "experience_highlights_parent_id_idx" ON "experience_highlights" USING btree ("_parent_id");
  CREATE INDEX "experience_technologies_order_idx" ON "experience_technologies" USING btree ("_order");
  CREATE INDEX "experience_technologies_parent_id_idx" ON "experience_technologies" USING btree ("_parent_id");
  CREATE INDEX "experience_rels_order_idx" ON "experience_rels" USING btree ("order");
  CREATE INDEX "experience_rels_parent_idx" ON "experience_rels" USING btree ("parent_id");
  CREATE INDEX "experience_rels_path_idx" ON "experience_rels" USING btree ("path");
  CREATE INDEX "experience_rels_projects_id_idx" ON "experience_rels" USING btree ("projects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "experience_highlights" CASCADE;
  DROP TABLE "experience_technologies" CASCADE;
  DROP TABLE "experience_rels" CASCADE;
  ALTER TABLE "experience" DROP COLUMN "employment_type";
  ALTER TABLE "experience" DROP COLUMN "summary";
  ALTER TABLE "experience" DROP COLUMN "featured";
  ALTER TABLE "experience" DROP COLUMN "visible";
  DROP TYPE "public"."enum_experience_employment_type";`)
}
