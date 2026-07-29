import { MigrationInterface, QueryRunner } from 'typeorm';

export class OptimizeSchemaV2178529900000 implements MigrationInterface {
  name = 'OptimizeSchemaV2178529900000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Tối ưu hóa bảng user_tokens (Đổi accessToken -> accessTokenHash, refreshToken -> refreshTokenHash)
    await queryRunner.query(`ALTER TABLE "user_tokens" RENAME COLUMN "accessToken" TO "accessTokenHash"`);
    await queryRunner.query(`ALTER TABLE "user_tokens" RENAME COLUMN "refreshToken" TO "refreshTokenHash"`);

    // 2. Chuẩn hóa time_slots (startTime, endTime chuyển sang kiểu TIME)
    await queryRunner.query(`ALTER TABLE "time_slots" ALTER COLUMN "startTime" TYPE TIME USING "startTime"::time`);
    await queryRunner.query(`ALTER TABLE "time_slots" ALTER COLUMN "endTime" TYPE TIME USING "endTime"::time`);

    // 3. Tinh giản bảng devices (Xóa các cột dư thừa và screenName, screenLabel đã bị gộp vào name)
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "screenName"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "screenLabel"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "macAddress"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "language"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "latitude"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "longitude"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "storageTotalMb"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "storageFreeMb"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN IF EXISTS "ramUsagePercent"`);

    // 4. Thêm các composite Index cho Hot Path
    await queryRunner.query(`CREATE INDEX "IDX_PlaylistTarget_Device" ON "playlist_targets" ("deviceId", "startDate", "endDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_PlaylistTarget_Branch" ON "playlist_targets" ("branchId", "startDate", "endDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_DeviceHeartbeat_Device_Created" ON "device_heartbeats" ("deviceId", "createdAt")`);
    await queryRunner.query(`CREATE INDEX "IDX_ProofOfPlay_Device_Played" ON "proof_of_plays" ("deviceId", "playedAt")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert Index
    await queryRunner.query(`DROP INDEX "IDX_ProofOfPlay_Device_Played"`);
    await queryRunner.query(`DROP INDEX "IDX_DeviceHeartbeat_Device_Created"`);
    await queryRunner.query(`DROP INDEX "IDX_PlaylistTarget_Branch"`);
    await queryRunner.query(`DROP INDEX "IDX_PlaylistTarget_Device"`);

    // Revert Device Columns
    await queryRunner.query(`ALTER TABLE "devices" ADD "ramUsagePercent" numeric(5,2)`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "storageFreeMb" integer`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "storageTotalMb" integer`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "longitude" numeric(10,7)`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "latitude" numeric(10,7)`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "language" character varying(20)`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "macAddress" character varying(50)`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "screenLabel" character varying(100)`);
    await queryRunner.query(`ALTER TABLE "devices" ADD "screenName" character varying(100)`);

    // Revert time_slots
    await queryRunner.query(`ALTER TABLE "time_slots" ALTER COLUMN "startTime" TYPE TIMESTAMP WITH TIME ZONE`);
    await queryRunner.query(`ALTER TABLE "time_slots" ALTER COLUMN "endTime" TYPE TIMESTAMP WITH TIME ZONE`);

    // Revert user_tokens
    await queryRunner.query(`ALTER TABLE "user_tokens" RENAME COLUMN "accessTokenHash" TO "accessToken"`);
    await queryRunner.query(`ALTER TABLE "user_tokens" RENAME COLUMN "refreshTokenHash" TO "refreshToken"`);
  }
}
