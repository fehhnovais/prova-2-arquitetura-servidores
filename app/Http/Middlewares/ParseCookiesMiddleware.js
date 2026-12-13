import { parse } from 'cookie'

export default function ParseCookiesMiddleware(request, _response, next) {
    const header = request.headers.cookie ?? ''
    request.cookies = parse(header)
    return next()
}
