import { httpRequestsTotal, httpRequestDuration, cacheHitsTotal, cacheMissesTotal, jobsDispatchedTotal } from '../../Services/MetricsService.js'

export { cacheHitsTotal, cacheMissesTotal, jobsDispatchedTotal }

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
