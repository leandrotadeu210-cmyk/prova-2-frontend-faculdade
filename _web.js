import './bootstrap.js'
import express from 'express'
import chalk from 'chalk'
import router from './routes/router.js'

/**
 * Entrypoint HTTP. Unidade de execução: Controller (app/Http/Controllers), com Middlewares.
 * Atrás do Nginx: o navegador chama /api/..., o Nginx tira o prefixo e repassa para cá.
 */
const web = express()

web.disable('x-powered-by')
web.set('trust proxy', true)
web.use('/', router)

const port = Number(process.env.NODE_WEB_PORT ?? 3000)

web.listen(port, () => {
    console.log(chalk.green(`Servidor node web rodando na porta ${port}`))
})
