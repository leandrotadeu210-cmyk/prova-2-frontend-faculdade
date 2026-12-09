import axios from 'axios'

/**
 * Cliente HTTP do Elasticsearch (a API do Elastic é REST + JSON).
 * Sem porta no host: só a data-network alcança elasticsearch_host:9200.
 */
const elastic = axios.create({
    baseURL: `http://${process.env.ELASTIC_HOST ?? 'elasticsearch_host'}:${process.env.ELASTIC_PORT ?? 9200}`,
    headers: { 'Content-Type': 'application/json' }
})

export default elastic
