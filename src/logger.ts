import util from 'node:util'
import winston from 'winston'
import { logs } from '@opentelemetry/api-logs'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http'
import { OpenTelemetryTransportV3 } from '@opentelemetry/winston-transport'
import { LoggerProvider, SimpleLogRecordProcessor } from '@opentelemetry/sdk-logs'
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions'
import { resourceFromAttributes } from '@opentelemetry/resources'

const logExporter = new OTLPLogExporter({
  url: process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT ?? 'http://localhost:4317',
})

const loggerProvider = new LoggerProvider({
  processors: [new SimpleLogRecordProcessor(logExporter)],
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME ?? process.env.npm_package_name,
    [ATTR_SERVICE_VERSION]: process.env.npm_package_version,
    'deployment.environment': process.env.NODE_ENV ?? 'development',
  }),
})

logs.setGlobalLoggerProvider(loggerProvider)

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.splat(),
    winston.format.colorize(),
    winston.format.errors({ stack: true }),
    winston.format.json({ maximumDepth: 2 }),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ level, message, timestamp }) => {
      return `${timestamp} ${level}: ${message}`
    }),
  ),
  level: 'debug',
  defaultMeta: {
    service: process.env.OTEL_SERVICE_NAME ?? process.env.npm_package_name,
    environment: process.env.NODE_ENV ?? 'development',
  },
  transports: [new winston.transports.Console(), new OpenTelemetryTransportV3()],
})

console.log = (...args) => logger.info(util.format(...args))
console.error = (...args) => logger.error(util.format(...args))
console.warn = (...args) => logger.warn(util.format(...args))
console.debug = (...args) => logger.debug(util.format(...args))

export default logger
