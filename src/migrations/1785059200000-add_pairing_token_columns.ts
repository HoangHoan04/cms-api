import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPairingTokenColumns1785059200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "device_pairing_codes"
      ADD COLUMN IF NOT EXISTS "accessToken" text,
      ADD COLUMN IF NOT EXISTS "refreshToken" text;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "device_pairing_codes"
      DROP COLUMN IF EXISTS "accessToken",
      DROP COLUMN IF EXISTS "refreshToken";
    `);
  }
}
