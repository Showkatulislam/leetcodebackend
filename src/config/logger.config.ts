import winston from 'winston';
import { env } from './env.config.js';

const { combine, timestamp, errors, json, colorize, simple } = winston.format;

const developmentFormat = combine(
  colorize(),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  simple(),
);

const productionFormat = combine(timestamp(), errors({ stack: true }), json());

const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',

  format: env.NODE_ENV === 'production' ? productionFormat : developmentFormat,

  transports: [new winston.transports.Console()],

  exitOnError: false,
});

export default logger;
