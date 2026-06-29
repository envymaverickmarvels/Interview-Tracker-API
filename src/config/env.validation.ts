import Joi from 'joi';

export const appValidation = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'provision')
    .default('development'),
  PORT: Joi.number().port().default(3000),
});

export const databaseValidation = Joi.object({
  DB_TYPE: Joi.string().valid('postgres').required(),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_LOGGING: Joi.bool().when('NODE_ENV', {
    is: 'development',
    then: Joi.boolean(),
    otherwise: Joi.boolean().falsy(),
  }),
});

export const jwtValidation = Joi.object({
  JWT_SECRET: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().required(),
});

export const uploadValidation = Joi.object({
  UPLOAD_DEST: Joi.string().default('./uploads'),
});

export const redisValidation = Joi.object({
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
});