import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBlockDevice1785913990753 implements MigrationInterface {
  name = 'AddBlockDevice1785913990753';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "blocked_devices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "tokenId" character varying(100) NOT NULL, "userId" uuid, "ipAddress" text, "clientType" character varying(100), "note" text, "blockedBy" uuid, "reason" text, CONSTRAINT "UQ_3732ee43ba40ae5675762a111c9" UNIQUE ("tokenId"), CONSTRAINT "PK_32be6457863f09956f6f8897890" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "blocked_devices" ADD CONSTRAINT "FK_8b0b1503a9a3db3e858b0a97a39" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "blocked_devices" DROP CONSTRAINT "FK_8b0b1503a9a3db3e858b0a97a39"`,
    );
    await queryRunner.query(`DROP TABLE "blocked_devices"`);
  }
}
