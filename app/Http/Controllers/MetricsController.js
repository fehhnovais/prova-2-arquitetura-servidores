import client from 'prom-client'

export default async function MetricsController(_request, response) {
    response.setHeader('Content-Type', client.register.contentType)
    return response.end(await client.register.metrics())
}
