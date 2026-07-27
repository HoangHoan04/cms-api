/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: string;
    PORT: number;
    TZ: string;
    REQUEST_TIMEOUT: number;
    SWAGGER_USER: string;
    SWAGGER_PASSWORD: string;
    SWAGGER_TITLE: string;
    SWAGGER_DESCRIPTION: string;
    SWAGGER_VERSION: string;
    KEY_SECRET: string;
    KEY_SCHEDULE: string;
    JWT_SECRET: string;
    JWT_EXPIRY: string;
    JWT_REFRESH_TOKEN_SECRET: string;
    JWT_REFRESH_TOKEN_EXPIRY: string;
    JWT_DEVICE_SECRET: string;
    JWT_DEVICE_EXPIRY: string;
    PAIRING_CODE_TTL_SEC: number;
    DEVICE_HEARTBEAT_TTL_SEC: number;
    AWS_S3_ACCESS_KEY_ID: string;
    AWS_S3_SECRET_ACCESS_KEY: string;
    AWS_S3_BUCKET_NAME: string;
    LINK_UPLOAD_S3: string;
    WEB_FE_URL: string;
    WEB_FE_ACADEMY_URL: string;
    LIMIT_RQ_PER_SECOND_PER_IP: string;
    LIMIT_RQ_PER_MINUTE_PER_IP: string;
    REDIS_HOST: string;
    REDIS_PORT: string;
    REDIS_PASSWORD: string;
    PROJECT_NAME: string;
    SOURCE_CODE: string;
    ENVIRONMENT: string;
    LOG_URL: string;
    SYSADMIN_PASSWORD: string;
    DISPLAY_TIMEZONE: string;
    DATABASE_URL: string;
    TYPEORM_HOST: string;
    TYPEORM_PORT: number;
    TYPEORM_USERNAME: string;
    TYPEORM_PASSWORD: string;
    TYPEORM_DATABASE: string;
    TYPEORM_LOGGING: boolean;
    TYPEORM_SSL: boolean;
    TYPEORM_SSL_REJECT_UNAUTHORIZED: boolean;
    CLOUDINARY_CLOUD_NAME: string;
    CLOUDINARY_API_KEY: string;
    CLOUDINARY_API_SECRET: string;
    CATBOX_USERHASH: string;
    TELEGRAM_BOT_TOKEN: string;
    TELEGRAM_CHAT_ID: string;
    LINK_UPLOAD: string;
  }
}
