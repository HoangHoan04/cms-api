import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPairingIpAddress1785236200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "device_pairing_codes"
      ADD COLUMN IF NOT EXISTS "ipAddress" character varying(45);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "device_pairing_codes"
      DROP COLUMN IF EXISTS "ipAddress";
    `);
  }
}
