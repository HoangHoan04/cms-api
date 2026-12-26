import { hash } from 'bcrypt';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAdminSystem1789097680252 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const { SYSADMIN_PASSWORD } = process.env;
    if (!SYSADMIN_PASSWORD) {
      throw new Error(
        'Thiếu SYSADMIN_PASSWORD, cần có để đặt mật khẩu ban đầu cho tài khoản admin',
      );
    }
    const hashedPassword = await hash(SYSADMIN_PASSWORD, 10);

    await queryRunner.query(`
      INSERT INTO "users" (
        "id", 
        "companyId", 
        "username", 
        "password", 
        "fullName", 
        "email", 
        "phone", 
        "status", 
        "isAdmin"
      ) VALUES (
        gen_random_uuid(),
        NULL,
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
  }
}
