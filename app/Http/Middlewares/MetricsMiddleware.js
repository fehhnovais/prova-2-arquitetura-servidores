import client from 'prom-client'

export const httpRequestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total de requisições HTTP',
    labelNames: ['method', 'route', 'status'],
})

export const httpRequestDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
})

export const cacheHitsTotal = new client.Counter({
    name: 'cache_hits_total',
    help: 'Total de cache hits',
})

export const cacheMissesTotal = new client.Counter({
    name: 'cache_misses_total',
    help: 'Total de cache misses',
})

export const jobsDispatchedTotal = new client.Counter({
    name: 'jobs_dispatched_total',
    help: 'Total de jobs despachados',
    labelNames: ['queue'],
})

client.collectDefaultMetrics()

export default function MetricsMiddleware(request, response, next) {
    const start = Date.now()
    response.on('finish', () => {
        const route = request.route?.path ?? request.path
        const labels = { method: request.method, route, status: response.statusCode }
        httpRequestsTotal.inc(labels)
        httpRequestDuration.observe(labels, (Date.now() - start) / 1000)
    })
    return next()
}
