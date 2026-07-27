import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWidthHeightLayout1785135914015 implements MigrationInterface {
  name = 'AddWidthHeightLayout1785135914015';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "layouts" ADD "width" integer DEFAULT '1920'`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" ADD "height" integer DEFAULT '1080'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "layouts" DROP COLUMN "height"`);
    await queryRunner.query(`ALTER TABLE "layouts" DROP COLUMN "width"`);
  }
}
