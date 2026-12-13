import 'dotenv/config'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { loadCommands } from './utils/loaders.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const COMMANDS_DIR = resolve(__dirname, 'app/Commands')

const commandName = process.argv[2]
if (!commandName) {
    console.error('[command] Uso: node _command.js <nome-do-command>')
    process.exit(1)
}

const commands = await loadCommands(COMMANDS_DIR)
const command = commands.find(c => c.name === commandName)

if (!command) {
    console.error(`[command] Command "${commandName}" não encontrado. Disponíveis:`, commands.map(c => c.name))
    process.exit(1)
}

console.log(`[command] Executando: ${command.name}`)
await command.handle()
process.exit(0)
