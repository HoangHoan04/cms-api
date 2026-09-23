import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitData1789097658274 implements MigrationInterface {
  name = 'InitData1789097658274';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "action_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "createdByCode" character varying(36), "createdByName" character varying(250) NOT NULL, "createdNote" character varying(500), "actionType" character varying(255), "functionId" character varying(36) NOT NULL, "functionType" character varying(36) NOT NULL, "oldValue" jsonb, "newValue" jsonb, "ipAddress" character varying(45), "description" text, CONSTRAINT "PK_cc15d2a348eaf2e1e153055380c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_Function" ON "action_logs"  ("functionType", "functionId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "app_releases" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "platform" character varying(50) NOT NULL, "arch" character varying(50) NOT NULL DEFAULT 'x64', "appVersion" character varying(50) NOT NULL, "versionCode" integer NOT NULL DEFAULT '0', "fileName" character varying(255) NOT NULL, "fileUrl" text, "storagePath" text, "fileSize" bigint NOT NULL DEFAULT '0', "sha512" text, "releaseNotes" text, "isMandatory" boolean NOT NULL DEFAULT false, "isActive" boolean NOT NULL DEFAULT true, "releasedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_e5b28b6fe128172639b75251cd1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_71a0681e9b1a1c22a6dea194f9" ON "app_releases"  ("platform", "arch", "isActive") `,
    );
    await queryRunner.query(
      `CREATE TABLE "branches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid NOT NULL, "code" character varying(255) NOT NULL, "name" character varying(255) NOT NULL, "address" text, "phone" character varying(20), "timezone" character varying(50) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh', CONSTRAINT "UQ_9c06cbb83feb2f0be6263bd47ee" UNIQUE ("code"), CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "companies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "code" character varying(255) NOT NULL, "name" character varying(255) NOT NULL, "address" character varying(255), "phone" character varying(20), "email" character varying(255), "status" character varying(50) NOT NULL DEFAULT 'ACTIVE', CONSTRAINT "UQ_80af3e6808151c3210b4d5a2185" UNIQUE ("code"), CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "departments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "code" character varying(255) NOT NULL, "name" character varying(255) NOT NULL, "description" text, "companyId" uuid NOT NULL, "branchId" uuid, "parentDepartmentId" uuid, CONSTRAINT "UQ_91fddbe23e927e1e525c152baa3" UNIQUE ("code"), CONSTRAINT "PK_839517a681a86bb84cbcc6a1e9d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "devices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "branchId" uuid NOT NULL, "groupId" uuid, "name" character varying(100) NOT NULL, "deviceCode" character varying(100) NOT NULL, "osType" character varying(100), "appVersion" character varying(20), "ipAddress" character varying(45), "screenResolutionId" uuid, "orientation" character varying(100) NOT NULL DEFAULT 'LANDSCAPE', "status" character varying(100) NOT NULL DEFAULT 'PENDING_ACTIVATION', "lastPingAt" TIMESTAMP WITH TIME ZONE, "activatedAt" TIMESTAMP WITH TIME ZONE, "screenType" character varying(50), "description" text, "defaultInterleave" boolean NOT NULL DEFAULT false, "emailAlertsEnabled" boolean NOT NULL DEFAULT false, "alertEmails" jsonb, "screenConfig" jsonb, "isSupported" boolean NOT NULL DEFAULT true, "timezone" character varying(50), "isOutdoor" boolean NOT NULL DEFAULT false, "customId" character varying(100), "osVersion" character varying(50), "osSdk" character varying(50), "manufacturer" character varying(100), "brand" character varying(100), "model" character varying(100), "lastLoginAt" TIMESTAMP WITH TIME ZONE, "screenWidth" integer, "screenHeight" integer, "currentLayoutId" uuid, "currentLayoutName" character varying(100), "lastCommandType" character varying(50), "lastCommandAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_fc23b3ead43da6f88e88b0150f4" UNIQUE ("deviceCode"), CONSTRAINT "PK_b1514758245c12daf43486dd1f0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "device_commands" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "deviceId" uuid NOT NULL, "commandType" character varying(50) NOT NULL, "payloadJson" jsonb, "status" character varying(50) NOT NULL DEFAULT 'PENDING', "sentAt" TIMESTAMP WITH TIME ZONE, "ackedAt" TIMESTAMP WITH TIME ZONE, "failedReason" text, CONSTRAINT "PK_08a3f976a83bbf1754fbf4088c7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "device_content_sync" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "deviceId" uuid NOT NULL, "mediaId" uuid NOT NULL, "localChecksum" character varying(64), "syncStatus" character varying(50) NOT NULL DEFAULT 'PENDING', "syncedAt" TIMESTAMP WITH TIME ZONE, "failedReason" text, CONSTRAINT "PK_1c90780118d878ca8df5cdec22e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_DeviceContentSync_Unique" ON "device_content_sync"  ("deviceId", "mediaId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "device_credentials" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "deviceId" uuid NOT NULL, "accessTokenHash" character varying(255) NOT NULL, "refreshTokenHash" character varying(255), "tokenExpiresAt" TIMESTAMP WITH TIME ZONE, "rotatedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_8e286ed3f2686f622ec7b6fffa3" UNIQUE ("deviceId"), CONSTRAINT "REL_8e286ed3f2686f622ec7b6fffa" UNIQUE ("deviceId"), CONSTRAINT "PK_96678b2954bc2c8d4d5be68f011" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "device_groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "branchId" uuid NOT NULL, "code" character varying(50) NOT NULL, "name" character varying(100) NOT NULL, "description" text, CONSTRAINT "UQ_2b4f046179a05ab4ddc98dd0a43" UNIQUE ("code"), CONSTRAINT "PK_0a85eb3da91cda682e08b66ae77" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "device_heartbeats" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "deviceId" uuid NOT NULL, "cpuUsage" numeric(5,2), "ramUsage" numeric(5,2), "storageFreeMb" integer, "temperature" numeric(5,2), "appVersion" character varying(20), "networkType" character varying(20), CONSTRAINT "PK_ec36b10d5669a5dcccec3864300" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_DeviceHeartbeat_Device_Created" ON "device_heartbeats"  ("deviceId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "device_pairing_codes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "code" character varying(10) NOT NULL, "deviceHintCode" character varying(100), "osType" character varying(100), "ipAddress" character varying(45), "branchId" uuid, "deviceId" uuid, "status" character varying(50) NOT NULL DEFAULT 'PENDING', "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "usedAt" TIMESTAMP WITH TIME ZONE, "accessToken" text, "refreshToken" text, CONSTRAINT "UQ_88de13e454f107c8fcfeb69546e" UNIQUE ("code"), CONSTRAINT "PK_4c8715a9d84951a0d204388c79f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "emergency_broadcasts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid NOT NULL, "mediaId" uuid NOT NULL, "targetType" character varying(50) NOT NULL, "deviceId" uuid, "branchId" uuid, "deviceGroupId" uuid, "message" text, "startsAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_116be3c890bc887d072b7419263" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "employees" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "code" character varying(50) NOT NULL, "fullName" character varying(100) NOT NULL, "email" character varying(100), "phone" character varying(20), "position" character varying(100), "gender" character varying(10), "dateOfBirth" date, "hireDate" date, "terminationDate" date, "avatarUrl" text, "status" character varying(50) NOT NULL DEFAULT 'ACTIVE', "companyId" uuid NOT NULL, "branchId" uuid, "departmentId" uuid, CONSTRAINT "UQ_2f88c4dff473076e55ca2568d51" UNIQUE ("code"), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "layouts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid NOT NULL, "name" character varying(100) NOT NULL, "orientation" character varying(50) NOT NULL DEFAULT 'LANDSCAPE', "width" integer DEFAULT '1920', "height" integer DEFAULT '1080', "zonesJson" jsonb NOT NULL, CONSTRAINT "PK_f2331b0ed523c5c349652fffc7e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "medias" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid NOT NULL, "name" character varying(255) NOT NULL, "fileUrl" text NOT NULL, "fileType" character varying(50) NOT NULL, "fileSize" bigint NOT NULL, "duration" integer NOT NULL DEFAULT '0', "checksum" character varying(64), CONSTRAINT "PK_f27321557a66cd4fae9bc1ed6e7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "playlist_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "playlistId" uuid NOT NULL, "mediaId" uuid NOT NULL, "zoneId" character varying(50) NOT NULL, "sortOrder" integer NOT NULL, "displayDuration" integer NOT NULL, CONSTRAINT "PK_7611a5dd2c94a803c58ccfc65f4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "playlist_targets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "playlistId" uuid NOT NULL, "timeSlotId" uuid, "targetType" character varying(50) NOT NULL, "deviceId" uuid, "branchId" uuid, "deviceGroupId" uuid, "startDate" TIMESTAMP WITH TIME ZONE NOT NULL, "endDate" TIMESTAMP WITH TIME ZONE NOT NULL, "recurrenceType" character varying(20) NOT NULL DEFAULT 'NONE', "recurrenceInterval" integer, "recurrenceDaysOfWeek" character varying(20), "recurrenceEndDate" TIMESTAMP WITH TIME ZONE, "priority" integer NOT NULL DEFAULT '1', "isActive" boolean NOT NULL DEFAULT true, "eventName" character varying(200), CONSTRAINT "PK_299ec8cb821262f271a2e47fd4f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_PlaylistTarget_Branch" ON "playlist_targets"  ("branchId", "startDate", "endDate") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_PlaylistTarget_Device" ON "playlist_targets"  ("deviceId", "startDate", "endDate") `,
    );
    await queryRunner.query(
      `CREATE TABLE "playlists" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid NOT NULL, "layoutId" uuid NOT NULL, "name" character varying(100) NOT NULL, "approvalStatus" character varying(50) NOT NULL DEFAULT 'DRAFT', "approvedBy" uuid, "approvedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_a4597f4189a75d20507f3f7ef0d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "proof_of_plays" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "deviceId" uuid NOT NULL, "mediaId" uuid NOT NULL, "playlistId" uuid, "playedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "durationServed" integer NOT NULL, "status" character varying(50) NOT NULL DEFAULT 'SUCCESS', CONSTRAINT "PK_8ba450f068b4681e28ada93fbf9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ProofOfPlay_Device_Played" ON "proof_of_plays"  ("deviceId", "playedAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "remote_screenshots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "deviceId" uuid NOT NULL, "imageUrl" text NOT NULL, CONSTRAINT "PK_7ff76e2fc33960ae7e426c68d61" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid NOT NULL, "code" character varying NOT NULL, "name" character varying NOT NULL, "description" text, "roleStringify" text, "lstPathApiAccess" text, "lstPathApiNoAccess" text, CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_Role_Company_Code" ON "roles"  ("companyId", "code") `,
    );
    await queryRunner.query(
      `CREATE TABLE "screen_resolutions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "value" character varying(20) NOT NULL, "label" character varying(200) NOT NULL, "width" integer NOT NULL, "height" integer NOT NULL, "orientation" character varying(20) NOT NULL, CONSTRAINT "PK_60f4c380d27cc22e869f077c06f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "time_slots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "name" character varying(200) NOT NULL, "startTime" TIME NOT NULL, "endTime" TIME NOT NULL, "description" text, "exceptions" jsonb, CONSTRAINT "PK_f87c73d8648c3f3f297adba3cb8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "userId" uuid NOT NULL, "roleId" uuid NOT NULL, "isActive" boolean NOT NULL DEFAULT true, "assignedDate" TIMESTAMP WITH TIME ZONE, "note" text, CONSTRAINT "PK_8acd5cf26ebd158416f477de799" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_UserRole_Unique" ON "user_roles"  ("userId", "roleId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "user_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "userId" uuid NOT NULL, "accessTokenHash" text, "refreshTokenHash" text, "ipAddress" text, "clientType" character varying(100), "tokenId" character varying(100), "note" text, "userAgent" text, "browser" character varying(50), "browserVersion" character varying(50), "osVersion" character varying(50), "deviceType" character varying(30), "country" character varying(100), "countryCode" character varying(10), "region" character varying(100), "city" character varying(100), "latitude" numeric(10,7), "longitude" numeric(10,7), "timezone" character varying(100), "isp" character varying(255), "loginLocation" text, "lastActiveAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_63764db9d9aaa4af33e07b2f4bf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "companyId" uuid, "branchId" uuid, "username" character varying NOT NULL, "password" character varying NOT NULL, "fullName" character varying(100), "email" character varying(100), "phone" character varying(20), "status" character varying(50) NOT NULL DEFAULT 'ACTIVE', "isAdmin" boolean NOT NULL DEFAULT false, "lastLoginAt" TIMESTAMP WITH TIME ZONE, "employeeId" uuid, CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "blocked_devices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "createdBy" uuid, "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updatedBy" uuid, "isDeleted" boolean NOT NULL DEFAULT false, "version" text NOT NULL DEFAULT '1.0.0', "tokenId" character varying(100) NOT NULL, "userId" uuid, "ipAddress" text, "clientType" character varying(100), "note" text, "blockedBy" uuid, "reason" text, CONSTRAINT "UQ_3732ee43ba40ae5675762a111c9" UNIQUE ("tokenId"), CONSTRAINT "PK_32be6457863f09956f6f8897890" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_a35729a94e7280cbebaaa541a20" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ADD CONSTRAINT "FK_d8edd5f44c26d7451d7986c5235" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ADD CONSTRAINT "FK_b01d8cc3129c198d66516f98faf" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" ADD CONSTRAINT "FK_8d950a31296997bf8510af7b13c" FOREIGN KEY ("parentDepartmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_9922016264ac9e5cd0847c2494c" FOREIGN KEY ("screenResolutionId") REFERENCES "screen_resolutions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_0b06457274d1f798765e0f54894" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD CONSTRAINT "FK_51ca4c7e60d2f96fc8ac54c9560" FOREIGN KEY ("groupId") REFERENCES "device_groups"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_commands" ADD CONSTRAINT "FK_e3bf565f0d9731046f456967596" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_content_sync" ADD CONSTRAINT "FK_8cae21ec03a8b2aea73fdf0be53" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_content_sync" ADD CONSTRAINT "FK_a079ce15c128c60df8a0ad55b59" FOREIGN KEY ("mediaId") REFERENCES "medias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_credentials" ADD CONSTRAINT "FK_8e286ed3f2686f622ec7b6fffa3" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_groups" ADD CONSTRAINT "FK_39d5b89f9931acefa87f96259e4" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_heartbeats" ADD CONSTRAINT "FK_8c277f999a2d23bce41bca7647d" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_pairing_codes" ADD CONSTRAINT "FK_bebec990977e8512cdd6b334fd5" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_pairing_codes" ADD CONSTRAINT "FK_dcaed18306c8c18077fb4b38a6b" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_695606343887e690e6a28b8af9b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_5fd9f2ce9e09e86e4ca34aa53e3" FOREIGN KEY ("mediaId") REFERENCES "medias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_73b9d69486ed86ea622006a1d27" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_ed9e6e784598a66e591f5218978" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" ADD CONSTRAINT "FK_8a0956f47ef6cf7aa42a8aa88dc" FOREIGN KEY ("deviceGroupId") REFERENCES "device_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_c7b030a4514a003d9d8d31a812b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_0ee1fa8d2cfe91f9dac54f9e2ff" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_4edfe103ebf2fcb98dbb582554b" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" ADD CONSTRAINT "FK_0c7bff95e5f518b9a73920d1561" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "medias" ADD CONSTRAINT "FK_929a37528d96bc7a184c56a8ee0" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_items" ADD CONSTRAINT "FK_1a5c30e99b5283b5653ee29b6b5" FOREIGN KEY ("playlistId") REFERENCES "playlists"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_items" ADD CONSTRAINT "FK_16f8c7b6e4824b9ccca31b9616b" FOREIGN KEY ("mediaId") REFERENCES "medias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_f4c64226d91d514acc71e7bf7db" FOREIGN KEY ("playlistId") REFERENCES "playlists"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_5a84e3b66bfdb0358a108cb6556" FOREIGN KEY ("timeSlotId") REFERENCES "time_slots"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_db1395bcd125a70cc41686d4c45" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_1b2136c8c78e1ce532da298a036" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" ADD CONSTRAINT "FK_0d3224dc8002c6ec2d9ce998e09" FOREIGN KEY ("deviceGroupId") REFERENCES "device_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ADD CONSTRAINT "FK_c278462449da5ad93e9471b2c4f" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ADD CONSTRAINT "FK_e8af0beb1253a94642a79a3642a" FOREIGN KEY ("layoutId") REFERENCES "layouts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" ADD CONSTRAINT "FK_9cf1d613879f1dbd234baa2fe5d" FOREIGN KEY ("approvedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "proof_of_plays" ADD CONSTRAINT "FK_1b13c2a6d531e537b9804977529" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "proof_of_plays" ADD CONSTRAINT "FK_4148e55c053786e6465e09411d3" FOREIGN KEY ("mediaId") REFERENCES "medias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "proof_of_plays" ADD CONSTRAINT "FK_c50503053f60b0ddff5c0824e60" FOREIGN KEY ("playlistId") REFERENCES "playlists"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "remote_screenshots" ADD CONSTRAINT "FK_848c109d5f7c6465e2dc612f44e" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_5ff67a53e3777f7ab6186db44ba" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "FK_472b25323af01488f1f66a06b67" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "FK_86033897c009fcca8b6505d6be2" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_tokens" ADD CONSTRAINT "FK_92ce9a299624e4c4ffd99b645b6" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_6f9395c9037632a31107c8a9e58" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_246426dfd001466a1d5e47322f4" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_a7191f881489123fab6c8e52738" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "blocked_devices" ADD CONSTRAINT "FK_8b0b1503a9a3db3e858b0a97a39" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "blocked_devices" DROP CONSTRAINT "FK_8b0b1503a9a3db3e858b0a97a39"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_a7191f881489123fab6c8e52738"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_246426dfd001466a1d5e47322f4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_6f9395c9037632a31107c8a9e58"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_tokens" DROP CONSTRAINT "FK_92ce9a299624e4c4ffd99b645b6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "FK_86033897c009fcca8b6505d6be2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "FK_472b25323af01488f1f66a06b67"`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_5ff67a53e3777f7ab6186db44ba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "remote_screenshots" DROP CONSTRAINT "FK_848c109d5f7c6465e2dc612f44e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "proof_of_plays" DROP CONSTRAINT "FK_c50503053f60b0ddff5c0824e60"`,
    );
    await queryRunner.query(
      `ALTER TABLE "proof_of_plays" DROP CONSTRAINT "FK_4148e55c053786e6465e09411d3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "proof_of_plays" DROP CONSTRAINT "FK_1b13c2a6d531e537b9804977529"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" DROP CONSTRAINT "FK_9cf1d613879f1dbd234baa2fe5d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" DROP CONSTRAINT "FK_e8af0beb1253a94642a79a3642a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlists" DROP CONSTRAINT "FK_c278462449da5ad93e9471b2c4f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_0d3224dc8002c6ec2d9ce998e09"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_1b2136c8c78e1ce532da298a036"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_db1395bcd125a70cc41686d4c45"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_5a84e3b66bfdb0358a108cb6556"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_targets" DROP CONSTRAINT "FK_f4c64226d91d514acc71e7bf7db"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_items" DROP CONSTRAINT "FK_16f8c7b6e4824b9ccca31b9616b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playlist_items" DROP CONSTRAINT "FK_1a5c30e99b5283b5653ee29b6b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medias" DROP CONSTRAINT "FK_929a37528d96bc7a184c56a8ee0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "layouts" DROP CONSTRAINT "FK_0c7bff95e5f518b9a73920d1561"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_4edfe103ebf2fcb98dbb582554b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_0ee1fa8d2cfe91f9dac54f9e2ff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_c7b030a4514a003d9d8d31a812b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_8a0956f47ef6cf7aa42a8aa88dc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_ed9e6e784598a66e591f5218978"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_73b9d69486ed86ea622006a1d27"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_5fd9f2ce9e09e86e4ca34aa53e3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emergency_broadcasts" DROP CONSTRAINT "FK_695606343887e690e6a28b8af9b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_pairing_codes" DROP CONSTRAINT "FK_dcaed18306c8c18077fb4b38a6b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_pairing_codes" DROP CONSTRAINT "FK_bebec990977e8512cdd6b334fd5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_heartbeats" DROP CONSTRAINT "FK_8c277f999a2d23bce41bca7647d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_groups" DROP CONSTRAINT "FK_39d5b89f9931acefa87f96259e4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_credentials" DROP CONSTRAINT "FK_8e286ed3f2686f622ec7b6fffa3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_content_sync" DROP CONSTRAINT "FK_a079ce15c128c60df8a0ad55b59"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_content_sync" DROP CONSTRAINT "FK_8cae21ec03a8b2aea73fdf0be53"`,
    );
    await queryRunner.query(
      `ALTER TABLE "device_commands" DROP CONSTRAINT "FK_e3bf565f0d9731046f456967596"`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_51ca4c7e60d2f96fc8ac54c9560"`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_0b06457274d1f798765e0f54894"`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" DROP CONSTRAINT "FK_9922016264ac9e5cd0847c2494c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" DROP CONSTRAINT "FK_8d950a31296997bf8510af7b13c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" DROP CONSTRAINT "FK_b01d8cc3129c198d66516f98faf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departments" DROP CONSTRAINT "FK_d8edd5f44c26d7451d7986c5235"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_a35729a94e7280cbebaaa541a20"`,
    );
    await queryRunner.query(`DROP TABLE "blocked_devices"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "user_tokens"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_UserRole_Unique"`);
    await queryRunner.query(`DROP TABLE "user_roles"`);
    await queryRunner.query(`DROP TABLE "time_slots"`);
    await queryRunner.query(`DROP TABLE "screen_resolutions"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_Role_Company_Code"`);
    await queryRunner.query(`DROP TABLE "roles"`);
    await queryRunner.query(`DROP TABLE "remote_screenshots"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ProofOfPlay_Device_Played"`,
    );
    await queryRunner.query(`DROP TABLE "proof_of_plays"`);
    await queryRunner.query(`DROP TABLE "playlists"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_PlaylistTarget_Device"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_PlaylistTarget_Branch"`);
    await queryRunner.query(`DROP TABLE "playlist_targets"`);
    await queryRunner.query(`DROP TABLE "playlist_items"`);
    await queryRunner.query(`DROP TABLE "medias"`);
    await queryRunner.query(`DROP TABLE "layouts"`);
    await queryRunner.query(`DROP TABLE "employees"`);
    await queryRunner.query(`DROP TABLE "emergency_broadcasts"`);
    await queryRunner.query(`DROP TABLE "device_pairing_codes"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_DeviceHeartbeat_Device_Created"`,
    );
    await queryRunner.query(`DROP TABLE "device_heartbeats"`);
    await queryRunner.query(`DROP TABLE "device_groups"`);
    await queryRunner.query(`DROP TABLE "device_credentials"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_DeviceContentSync_Unique"`,
    );
    await queryRunner.query(`DROP TABLE "device_content_sync"`);
    await queryRunner.query(`DROP TABLE "device_commands"`);
    await queryRunner.query(`DROP TABLE "devices"`);
    await queryRunner.query(`DROP TABLE "departments"`);
    await queryRunner.query(`DROP TABLE "companies"`);
    await queryRunner.query(`DROP TABLE "branches"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_71a0681e9b1a1c22a6dea194f9"`,
    );
    await queryRunner.query(`DROP TABLE "app_releases"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_Function"`);
    await queryRunner.query(`DROP TABLE "action_logs"`);
  }
}
