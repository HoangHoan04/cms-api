import { MigrationInterface, QueryRunner } from "typeorm";

export class OptimizeDatabase1785297353759 implements MigrationInterface {
    name = 'OptimizeDatabase1785297353759'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "sharingEnabled"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "bandwidthLimitMbps"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "cmsTransferEnabled"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "isMobile"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "costPerPlay"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "displaysPerPlay"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "remoteServerUrl"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "commercialLicenseKey"`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" DROP COLUMN "airRatio"`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" DROP COLUMN "maxPlaysPerHour"`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" DROP COLUMN "geoLocation"`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" DROP COLUMN "eventType"`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" DROP COLUMN "criteria"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "playlist_targets" ADD "criteria" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" ADD "eventType" character varying(50)`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" ADD "geoLocation" jsonb`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" ADD "maxPlaysPerHour" integer`);
        await queryRunner.query(`ALTER TABLE "playlist_targets" ADD "airRatio" integer`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "commercialLicenseKey" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "remoteServerUrl" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "displaysPerPlay" integer`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "costPerPlay" numeric(12,4)`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "isMobile" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "cmsTransferEnabled" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "bandwidthLimitMbps" integer`);
        await queryRunner.query(`ALTER TABLE "devices" ADD "sharingEnabled" boolean NOT NULL DEFAULT false`);
    }

}
