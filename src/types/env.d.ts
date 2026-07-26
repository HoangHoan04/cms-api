/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    // NODE ENV
    NODE_ENV: string;
    PORT: number;
    TZ: string;
    REQUEST_TIMEOUT: number;
    // Swagger Config
    SWAGGER_USER: string;
    SWAGGER_PASSWORD: string;
    SWAGGER_TITLE: string;
    SWAGGER_DESCRIPTION: string;
    SWAGGER_VERSION: string;
    // Key Secret
    KEY_SECRET: string;
    KEY_SCHEDULE: string;
    // JWT HS256 config
    JWT_SECRET: string;
    JWT_EXPIRY: string;
    JWT_REFRESH_TOKEN_SECRET: string;
    JWT_REFRESH_TOKEN_EXPIRY: string;
    // AWS S3
    AWS_S3_ACCESS_KEY_ID: string;
    AWS_S3_SECRET_ACCESS_KEY: string;
    AWS_S3_BUCKET_NAME: string;
    LINK_UPLOAD_S3: string;
    // Web FE
    WEB_FE_URL: string;
    WEB_FE_ACADEMY_URL: string;
    // Limit request
    LIMIT_RQ_PER_SECOND_PER_IP: string;
    LIMIT_RQ_PER_MINUTE_PER_IP: string;
    // Redis
    REDIS_HOST: string;
    REDIS_PORT: string;
    REDIS_PASSWORD: string;
    // Log error
    PROJECT_NAME: string;
    SOURCE_CODE: string;
    ENVIRONMENT: string;
    LOG_URL: string;
    // reCAPTCHA
    RECAPTCHA_SECRET: string;
    RECAPTCHA_ALLOWED_HOSTNAMES: string;
    // Sysadmin
    SYSADMIN_PASSWORD: string;
    // Display
    DISPLAY_TIMEZONE: string;
    // Database URL & TypeORM
    DATABASE_URL: string;
    TYPEORM_HOST: string;
    TYPEORM_PORT: number;
    TYPEORM_USERNAME: string;
    TYPEORM_PASSWORD: string;
    TYPEORM_DATABASE: string;
    TYPEORM_LOGGING: boolean;
    TYPEORM_SSL: boolean;
    TYPEORM_SSL_REJECT_UNAUTHORIZED: boolean;
    // Cloudinary
    CLOUDINARY_CLOUD_NAME: string;
    CLOUDINARY_API_KEY: string;
    CLOUDINARY_API_SECRET: string;
    // Catbox
    CATBOX_USERHASH: string;
    // AI Provider
    AI_PROVIDER_NAME: string;
    AI_PROVIDER_API_KEY: string;
    AI_PROVIDER_BASE_URL: string;
    // Telegram
    TELEGRAM_BOT_TOKEN: string;
    TELEGRAM_CHAT_ID: string;
    // Upload link
    LINK_UPLOAD: string;
  }
}
