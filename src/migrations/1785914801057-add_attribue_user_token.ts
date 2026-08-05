import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAttribueUserToken1785914801057 implements MigrationInterface {
    name = 'AddAttribueUserToken1785914801057'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "userAgent" text`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "browser" character varying(50)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "browserVersion" character varying(50)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "osVersion" character varying(50)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "deviceType" character varying(30)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "country" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "countryCode" character varying(10)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "region" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "city" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "latitude" numeric(10,7)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "longitude" numeric(10,7)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "timezone" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "isp" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "loginLocation" text`);
        await queryRunner.query(`ALTER TABLE "user_tokens" ADD "lastActiveAt" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "lastActiveAt"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "loginLocation"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "isp"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "timezone"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "longitude"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "latitude"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "city"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "region"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "countryCode"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "country"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "deviceType"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "osVersion"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "browserVersion"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "browser"`);
        await queryRunner.query(`ALTER TABLE "user_tokens" DROP COLUMN "userAgent"`);
    }

}
