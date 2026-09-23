import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeNullCompany1789100432130 implements MigrationInterface {
  name = 'ChangeNullCompany1789100432130';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_a35729a94e7280cbebaaa541a20"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" DROP CONSTRAINT "FK_d8edd5f44c26d7451d7986c5235"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_695606343887e690e6a28b8af9b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_c7b030a4514a003d9d8d31a812b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" DROP CONSTRAINT "FK_0c7bff95e5f518b9a73920d1561"`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" DROP CONSTRAINT "FK_c278462449da5ad93e9471b2c4f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_5ff67a53e3777f7ab6186db44ba"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_Role_Company_Code"`);
    await queryRunner.query(
      `ALTER TABLE "roles" ALTER COLUMN "companyId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_Role_Company_Code" ON "roles"  ("companyId", "code") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_a35729a94e7280cbebaaa541a20" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ADD CONSTRAINT "FK_d8edd5f44c26d7451d7986c5235" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_695606343887e690e6a28b8af9b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_c7b030a4514a003d9d8d31a812b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" ADD CONSTRAINT "FK_0c7bff95e5f518b9a73920d1561" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ADD CONSTRAINT "FK_c278462449da5ad93e9471b2c4f" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_5ff67a53e3777f7ab6186db44ba" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_5ff67a53e3777f7ab6186db44ba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" DROP CONSTRAINT "FK_c278462449da5ad93e9471b2c4f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" DROP CONSTRAINT "FK_0c7bff95e5f518b9a73920d1561"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_c7b030a4514a003d9d8d31a812b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_695606343887e690e6a28b8af9b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" DROP CONSTRAINT "FK_d8edd5f44c26d7451d7986c5235"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_a35729a94e7280cbebaaa541a20"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_Role_Company_Code"`);
    await queryRunner.query(
      `ALTER TABLE "roles" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_Role_Company_Code" ON "roles" USING btree ("code", "companyId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_5ff67a53e3777f7ab6186db44ba" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ADD CONSTRAINT "FK_c278462449da5ad93e9471b2c4f" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" ADD CONSTRAINT "FK_0c7bff95e5f518b9a73920d1561" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_c7b030a4514a003d9d8d31a812b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_695606343887e690e6a28b8af9b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ADD CONSTRAINT "FK_d8edd5f44c26d7451d7986c5235" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "companyId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_a35729a94e7280cbebaaa541a20" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
