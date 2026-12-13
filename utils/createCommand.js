export function createCommand({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }
    if (typeof handle !== 'function') {
        throw new Error('Command precisa receber um handle() válido.')
    }
    return { name, handle }
}
