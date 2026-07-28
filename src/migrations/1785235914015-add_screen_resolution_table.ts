import { MigrationInterface, QueryRunner } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

export class AddScreenResolutionTable1785235914015 implements MigrationInterface {
  name = 'AddScreenResolutionTable1785235914015';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "screen_resolutions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "value" character varying(20) NOT NULL, "label" character varying(200) NOT NULL, "width" integer NOT NULL, "height" integer NOT NULL, "orientation" character varying(20) NOT NULL, CONSTRAINT "PK_screen_resolutions" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_ScreenResolution_Value" ON "screen_resolutions" ("value") `,
    );

    await queryRunner.query(
      `ALTER TABLE "devices" ADD "screenResolutionId" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_Device_ScreenResolution" FOREIGN KEY ("screenResolutionId") REFERENCES "screen_resolutions"("id") ON DELETE SET NULL`,
    );

    const resolutions = [
      {
        value: '1920x1080',
        label: 'Full HD (1920×1080) - 16:9',
        width: 1920,
        height: 1080,
        orientation: 'LANDSCAPE',
      },
      {
        value: '2560x1080',
        label: 'Ultrawide (2560×1080) - 21:9',
        width: 2560,
        height: 1080,
        orientation: 'LANDSCAPE',
      },
      {
        value: '1920x1200',
        label: 'WUXGA (1920×1200) - 16:10',
        width: 1920,
        height: 1200,
        orientation: 'LANDSCAPE',
      },
      {
        value: '3840x2160',
        label: '4K UHD (3840×2160) - 16:9',
        width: 3840,
        height: 2160,
        orientation: 'LANDSCAPE',
      },
      {
        value: '1366x768',
        label: 'HD (1366×768) - ~16:9',
        width: 1366,
        height: 768,
        orientation: 'LANDSCAPE',
      },
      {
        value: '1080x1920',
        label: 'Full HD Dọc (1080×1920) - 9:16',
        width: 1080,
        height: 1920,
        orientation: 'PORTRAIT',
      },
      {
        value: '1200x1920',
        label: 'WUXGA Dọc (1200×1920) - 10:16',
        width: 1200,
        height: 1920,
        orientation: 'PORTRAIT',
      },
      {
        value: '1080x2560',
        label: 'Ultrawide Dọc (1080×2560) - ~9:21',
        width: 1080,
        height: 2560,
        orientation: 'PORTRAIT',
      },
      {
        value: '1440x2560',
        label: '2K Dọc (1440×2560) - 9:16',
        width: 1440,
        height: 2560,
        orientation: 'PORTRAIT',
      },
    ];

    for (const res of resolutions) {
      const id = uuidv4();
      await queryRunner.query(
        `INSERT INTO "screen_resolutions" ("id", "value", "label", "width", "height", "orientation") VALUES ('${id}', '${res.value}', '${res.label}', ${res.width}, ${res.height}, '${res.orientation}')`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_Device_ScreenResolution"`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP COLUMN "screenResolutionId"`,
    );
    await queryRunner.query(`DROP TABLE "screen_resolutions"`);
  }
}
