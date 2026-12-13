import { Client } from '@elastic/elasticsearch'
import 'dotenv/config'

const elastic = new Client({ node: process.env.ELASTIC_URL })

const INDEX = 'doctors'

export const ElasticService = {
    async ensureIndex() {
        const exists = await elastic.indices.exists({ index: INDEX })
        if (exists) return
        await elastic.indices.create({
            index: INDEX,
            mappings: {
                properties: {
                    name: { type: 'text' },
                    crm: { type: 'keyword' },
                    specialties: { type: 'text' },
                },
            },
        })
    },

    async index(doctor) {
        await elastic.index({
            index: INDEX,
            id: String(doctor.id),
            document: {
                name: doctor.name,
                crm: doctor.crm,
                specialties: (doctor.specialties ?? []).map(s => s.name).join(' '),
            },
        })
        await elastic.indices.refresh({ index: INDEX })
    },

    async delete(id) {
        await elastic.delete({ index: INDEX, id: String(id) }).catch(() => null)
    },

    async search(q, page = 1, limit = 10) {
        const from = (page - 1) * limit
        const result = await elastic.search({
            index: INDEX,
            from,
            size: limit,
            query: {
                multi_match: {
                    query: q,
                    fields: ['name', 'crm', 'specialties'],
                    fuzziness: 'AUTO',
                },
            },
        })
        const total = result.hits.total.value
        const data = result.hits.hits.map(h => ({ id: Number(h._id), ...h._source }))
        const next = from + limit < total ? page + 1 : null
        return { page, limit, total, next, data }
    },
}
