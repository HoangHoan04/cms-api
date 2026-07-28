import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTimeSlot1785242515995 implements MigrationInterface {
  name = 'AddTimeSlot1785242515995';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_Device_ScreenResolution"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_ad497940ea07b7fad5759b83941"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_app_releases_platform_arch_active"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_ScreenResolution_Value"`);
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" RENAME COLUMN "is_active" TO "isActive"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "full_name" TO "fullName"`,
    );
    await queryRunner.query(
      `CREATE TABLE "time_slots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "name" character varying(200) NOT NULL, "startTime" TIMESTAMP WITH TIME ZONE NOT NULL, "endTime" TIMESTAMP WITH TIME ZONE NOT NULL, "description" text, "exceptions" jsonb, CONSTRAINT "PK_f87c73d8648c3f3f297adba3cb8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP COLUMN "screenResolution"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "startTime"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "endTime"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "device_groupId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "repeatDays"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_groups" ADD "code" character varying(50) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_groups" ADD CONSTRAINT "UQ_2b4f046179a05ab4ddc98dd0a43" UNIQUE ("code")`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "timeSlotId" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "recurrenceType" character varying(20) NOT NULL DEFAULT 'NONE'`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "recurrenceInterval" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "recurrenceDaysOfWeek" character varying(20)`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "recurrenceEndDate" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "eventType" character varying(50)`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "eventName" character varying(200)`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "airRatio" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "maxPlaysPerHour" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "geoLocation" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "criteria" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "action_logs" DROP COLUMN "createdByCode"`,
    );
    await queryRunner.query(
      `ALTER TABLE "action_logs" ADD "createdByCode" character varying(36)`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ALTER COLUMN "startDate" TYPE TIMESTAMP WITH TIME ZONE USING "startDate"::timestamp with time zone`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ALTER COLUMN "endDate" TYPE TIMESTAMP WITH TIME ZONE USING "endDate"::timestamp with time zone`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_71a0681e9b1a1c22a6dea194f9" ON "app_releases"  ("platform", "arch", "isActive") `,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_9922016264ac9e5cd0847c2494c" FOREIGN KEY ("screenResolutionId") REFERENCES "screen_resolutions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_5a84e3b66bfdb0358a108cb6556" FOREIGN KEY ("timeSlotId") REFERENCES "time_slots"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_0d3224dc8002c6ec2d9ce998e09" FOREIGN KEY ("deviceGroupId") REFERENCES "device_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_0d3224dc8002c6ec2d9ce998e09"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_5a84e3b66bfdb0358a108cb6556"`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_9922016264ac9e5cd0847c2494c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_71a0681e9b1a1c22a6dea194f9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "endDate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "endDate" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "startDate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "startDate" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "action_logs" DROP COLUMN "createdByCode"`,
    );
    await queryRunner.query(
      `ALTER TABLE "action_logs" ADD "createdByCode" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "criteria"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "geoLocation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "maxPlaysPerHour"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "airRatio"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "eventName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "eventType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "recurrenceEndDate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "recurrenceDaysOfWeek"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "recurrenceInterval"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "recurrenceType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP COLUMN "timeSlotId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_groups" DROP CONSTRAINT "UQ_2b4f046179a05ab4ddc98dd0a43"`,
    );
    await queryRunner.query(`ALTER TABLE "device_groups" DROP COLUMN "code"`);
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "repeatDays" character varying(20) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD "device_groupId" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ALTER COLUMN "endDate" TYPE date USING "endDate"::date`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ALTER COLUMN "startDate" TYPE date USING "startDate"::date`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD "screenResolution" character varying(20)`,
    );
    await queryRunner.query(`DROP TABLE "time_slots"`);
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "fullName" TO "full_name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" RENAME COLUMN "isActive" TO "is_active"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_ScreenResolution_Value" ON "screen_resolutions" USING btree ("value") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_app_releases_platform_arch_active" ON "app_releases" USING btree ("arch", "isActive", "platform") `,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_ad497940ea07b7fad5759b83941" FOREIGN KEY ("device_groupId") REFERENCES "device_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_Device_ScreenResolution" FOREIGN KEY ("screenResolutionId") REFERENCES "screen_resolutions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }
}
