import { readdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

async function loadDir(dir) {
    const files = readdirSync(dir).filter(f => f.endsWith('.js'))
    const modules = await Promise.all(
        files.map(f => import(resolve(dir, f)))
    )
    return modules.map(m => m.default)
}

export async function loadEvents(dir) {
    return loadDir(dir)
}

export async function loadJobs(dir) {
    return loadDir(dir)
}

export async function loadCommands(dir) {
    return loadDir(dir)
}

export async function loadTools(dir) {
    return loadDir(dir)
}
