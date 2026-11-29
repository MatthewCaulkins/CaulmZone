import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_experience_experience_type" AS ENUM('placement', 'education');
  CREATE TYPE "public"."enum_experience_stargazer_card_alignment" AS ENUM('left', 'center', 'right');
  CREATE TABLE "experience_education_distinctions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "experience_education" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"institution" varchar,
  	"degree" varchar,
  	"concentration" varchar,
  	"logo_id" integer,
  	"url" varchar,
  	"start_year" numeric,
  	"end_year" numeric,
  	"show_years" boolean DEFAULT false,
  	"description" varchar
  );
  
  CREATE TABLE "experience_stargazer_stars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"x" numeric NOT NULL,
  	"y" numeric NOT NULL,
  	"size" numeric DEFAULT 1
  );
  
  CREATE TABLE "experience_stargazer_connections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to" varchar NOT NULL
  );
  
  ALTER TABLE "experience_technologies" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "experience_technologies" CASCADE;
  ALTER TABLE "experience" ALTER COLUMN "start_date" DROP NOT NULL;
  ALTER TABLE "experience" ADD COLUMN "experience_type" "enum_experience_experience_type" DEFAULT 'placement' NOT NULL;
  ALTER TABLE "experience" ADD COLUMN "stargazer_constellation_name" varchar;
  ALTER TABLE "experience" ADD COLUMN "stargazer_color" varchar;
  ALTER TABLE "experience" ADD COLUMN "stargazer_x" numeric DEFAULT 50;
  ALTER TABLE "experience" ADD COLUMN "stargazer_y" numeric DEFAULT 50;
  ALTER TABLE "experience" ADD COLUMN "stargazer_size" numeric DEFAULT 25;
  ALTER TABLE "experience" ADD COLUMN "stargazer_mobile_x" numeric;
  ALTER TABLE "experience" ADD COLUMN "stargazer_mobile_y" numeric;
  ALTER TABLE "experience" ADD COLUMN "stargazer_mobile_size" numeric;
  ALTER TABLE "experience" ADD COLUMN "stargazer_card_x" numeric DEFAULT 50;
  ALTER TABLE "experience" ADD COLUMN "stargazer_card_y" numeric DEFAULT 65;
  ALTER TABLE "experience" ADD COLUMN "stargazer_card_width" numeric DEFAULT 40;
  ALTER TABLE "experience" ADD COLUMN "stargazer_card_alignment" "enum_experience_stargazer_card_alignment" DEFAULT 'center';
  ALTER TABLE "experience" ADD COLUMN "stargazer_title_x" numeric DEFAULT 50;
  ALTER TABLE "experience" ADD COLUMN "stargazer_title_y" numeric DEFAULT 90;
  ALTER TABLE "experience" ADD COLUMN "stargazer_artwork_id" integer;
  ALTER TABLE "experience_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "experience_rels" ADD COLUMN "technologies_id" integer;
  ALTER TABLE "experience_education_distinctions" ADD CONSTRAINT "experience_education_distinctions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_education" ADD CONSTRAINT "experience_education_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "experience_education" ADD CONSTRAINT "experience_education_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_stargazer_stars" ADD CONSTRAINT "experience_stargazer_stars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_stargazer_connections" ADD CONSTRAINT "experience_stargazer_connections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "experience_education_distinctions_order_idx" ON "experience_education_distinctions" USING btree ("_order");
  CREATE INDEX "experience_education_distinctions_parent_id_idx" ON "experience_education_distinctions" USING btree ("_parent_id");
  CREATE INDEX "experience_education_order_idx" ON "experience_education" USING btree ("_order");
  CREATE INDEX "experience_education_parent_id_idx" ON "experience_education" USING btree ("_parent_id");
  CREATE INDEX "experience_education_logo_idx" ON "experience_education" USING btree ("logo_id");
  CREATE INDEX "experience_stargazer_stars_order_idx" ON "experience_stargazer_stars" USING btree ("_order");
  CREATE INDEX "experience_stargazer_stars_parent_id_idx" ON "experience_stargazer_stars" USING btree ("_parent_id");
  CREATE INDEX "experience_stargazer_connections_order_idx" ON "experience_stargazer_connections" USING btree ("_order");
  CREATE INDEX "experience_stargazer_connections_parent_id_idx" ON "experience_stargazer_connections" USING btree ("_parent_id");
  ALTER TABLE "experience" ADD CONSTRAINT "experience_stargazer_artwork_id_media_id_fk" FOREIGN KEY ("stargazer_artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_technologies_fk" FOREIGN KEY ("technologies_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "experience_stargazer_stargazer_artwork_idx" ON "experience" USING btree ("stargazer_artwork_id");
  CREATE INDEX "experience_rels_services_id_idx" ON "experience_rels" USING btree ("services_id");
  CREATE INDEX "experience_rels_technologies_id_idx" ON "experience_rels" USING btree ("technologies_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "experience_technologies" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"technology" varchar NOT NULL
  );
  
  ALTER TABLE "experience_education_distinctions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_education" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_stargazer_stars" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_stargazer_connections" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "experience_education_distinctions" CASCADE;
  DROP TABLE "experience_education" CASCADE;
  DROP TABLE "experience_stargazer_stars" CASCADE;
  DROP TABLE "experience_stargazer_connections" CASCADE;
  ALTER TABLE "experience" DROP CONSTRAINT "experience_stargazer_artwork_id_media_id_fk";
  
  ALTER TABLE "experience_rels" DROP CONSTRAINT "experience_rels_services_fk";
  
  ALTER TABLE "experience_rels" DROP CONSTRAINT "experience_rels_technologies_fk";
  
  DROP INDEX "experience_stargazer_stargazer_artwork_idx";
  DROP INDEX "experience_rels_services_id_idx";
  DROP INDEX "experience_rels_technologies_id_idx";
  ALTER TABLE "experience" ALTER COLUMN "start_date" SET NOT NULL;
  ALTER TABLE "experience_technologies" ADD CONSTRAINT "experience_technologies_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "experience_technologies_order_idx" ON "experience_technologies" USING btree ("_order");
  CREATE INDEX "experience_technologies_parent_id_idx" ON "experience_technologies" USING btree ("_parent_id");
  ALTER TABLE "experience" DROP COLUMN "experience_type";
  ALTER TABLE "experience" DROP COLUMN "stargazer_constellation_name";
  ALTER TABLE "experience" DROP COLUMN "stargazer_color";
  ALTER TABLE "experience" DROP COLUMN "stargazer_x";
  ALTER TABLE "experience" DROP COLUMN "stargazer_y";
  ALTER TABLE "experience" DROP COLUMN "stargazer_size";
  ALTER TABLE "experience" DROP COLUMN "stargazer_mobile_x";
  ALTER TABLE "experience" DROP COLUMN "stargazer_mobile_y";
  ALTER TABLE "experience" DROP COLUMN "stargazer_mobile_size";
  ALTER TABLE "experience" DROP COLUMN "stargazer_card_x";
  ALTER TABLE "experience" DROP COLUMN "stargazer_card_y";
  ALTER TABLE "experience" DROP COLUMN "stargazer_card_width";
  ALTER TABLE "experience" DROP COLUMN "stargazer_card_alignment";
  ALTER TABLE "experience" DROP COLUMN "stargazer_title_x";
  ALTER TABLE "experience" DROP COLUMN "stargazer_title_y";
  ALTER TABLE "experience" DROP COLUMN "stargazer_artwork_id";
  ALTER TABLE "experience_rels" DROP COLUMN "services_id";
  ALTER TABLE "experience_rels" DROP COLUMN "technologies_id";
  DROP TYPE "public"."enum_experience_experience_type";
  DROP TYPE "public"."enum_experience_stargazer_card_alignment";`)
}
