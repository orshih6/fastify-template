import 'dotenv/config'
import fastify from 'fastify'
import { sdk } from './instrumentation.js'

const server = fastify()

const port = process.env.PORT ?? 4000
const host = process.env.HOST ?? '0.0.0.0'

server.get('/ping', async (request, reply) => {
  return 'pong\n'
})

server.listen({ port: Number(port), host }, (err, address) => {
  if (err) {
    console.error(err)
    process.exit(1)
  }

  if (process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT) {
    console.log(`[OpenTelemetry] SDK configured to address: ${process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT}`)
    sdk.start()
  }
  console.log(`Server listening at ${host}:${Number(port)}`)
})

process.on('uncaughtException', async (err) => {
  console.error('Uncaught exception:', err)
  await server.close()
  await sdk.shutdown()
  process.exit(1)
})