import client from 'prom-client'
import '../../Services/MetricsService.js'

export default async function MetricsController(_request, response) {
    response.setHeader('Content-Type', client.register.contentType)
    return response.end(await client.register.metrics())
}
