import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAppReleaseTable1785240000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "app_releases" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "createdBy" uuid,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        "updatedBy" uuid,
        "isDeleted" boolean NOT NULL DEFAULT false,
        "version" text NOT NULL DEFAULT '1.0.0',
        "platform" character varying(50) NOT NULL,
        "arch" character varying(50) NOT NULL DEFAULT 'x64',
        "appVersion" character varying(50) NOT NULL,
        "versionCode" integer NOT NULL DEFAULT 0,
        "fileName" character varying(255) NOT NULL,
        "fileUrl" text,
        "storagePath" text,
        "fileSize" bigint NOT NULL DEFAULT 0,
        "sha512" text,
        "releaseNotes" text,
        "isMandatory" boolean NOT NULL DEFAULT false,
        "isActive" boolean NOT NULL DEFAULT true,
        "releasedAt" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_app_releases" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_app_releases_platform_arch_active"
      ON "app_releases" ("platform", "arch", "isActive");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_app_releases_platform_arch_active";`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "app_releases";`);
  }
}
