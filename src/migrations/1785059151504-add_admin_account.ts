import { hash } from 'bcrypt';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAdminAccount1785059151504 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    let companies = await queryRunner.query(
      `SELECT id FROM "companies" WHERE "code" = 'DEFAULT' LIMIT 1`,
    );

    let companyId: string;

    if (!companies || companies.length === 0) {
      const insertCompanyResult = await queryRunner.query(`
        INSERT INTO "companies" (
          "id", 
          "code", 
          "name", 
          "status"
        ) VALUES (
          gen_random_uuid(), 
          'DEFAULT', 
          'Default Company', 
          'ACTIVE'
        ) RETURNING "id"
      `);
      companyId = insertCompanyResult[0].id;
    } else {
      companyId = companies[0].id;
    }

    const rawPassword = 'tudo123@';
    const hashedPassword = await hash(rawPassword, 10);

    await queryRunner.query(`
      INSERT INTO "users" (
        "id", 
        "companyId", 
        "username", 
        "password", 
        "full_name", 
        "email", 
        "phone", 
        "status", 
        "isAdmin"
      ) VALUES (
        gen_random_uuid(),
        '${companyId}',
        'admin',
        '${hashedPassword}',
        'System Administrator',
        'admin@example.com',
        '0123456789',
        'ACTIVE',
        true
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "users" WHERE "username" = 'admin'`);
    await queryRunner.query(`DELETE FROM "companies" WHERE "code" = 'DEFAULT'`);
  }
}
