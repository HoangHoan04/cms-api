import { hash } from 'bcrypt';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAdminAccount1785059151504 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Kiểm tra xem công ty DEFAULT đã tồn tại chưa
    let companies = await queryRunner.query(
      `SELECT id FROM "companies" WHERE "code" = 'DEFAULT' LIMIT 1`,
    );

    let companyId: string;

    // 2. Nếu chưa có công ty DEFAULT, tự động chèn mới luôn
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

    // 3. Hash mật khẩu "tudo123@"
    const rawPassword = 'tudo123@';
    const hashedPassword = await hash(rawPassword, 10);

    // 4. Chèn tài khoản admin với companyId vừa lấy/tạo được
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
    // Rollback sạch sẽ cả user và công ty mặc định nếu cần
    await queryRunner.query(`DELETE FROM "users" WHERE "username" = 'admin'`);
    await queryRunner.query(`DELETE FROM "companies" WHERE "code" = 'DEFAULT'`);
  }
}
