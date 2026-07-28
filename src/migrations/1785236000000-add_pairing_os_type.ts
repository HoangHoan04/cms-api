import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPairingOsType1785236000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "device_pairing_codes"
      ADD COLUMN IF NOT EXISTS "osType" character varying(100);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "device_pairing_codes"
      DROP COLUMN IF EXISTS "osType";
    `);
  }
}
