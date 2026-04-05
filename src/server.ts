import { config } from 'dotenv'
config()
import express, { Express, Request, Response } from "express"
import cors from 'cors'
import helmet from "helmet"
import { clerkMiddleware, requireAuth } from '@clerk/express'

// utils
import { logger } from './utils/logger'
import { errorHandler } from './middlewares/errorHandler'
import { checkUserMiddleware } from './middlewares/checkUser'
import { connectMongo } from './utils/connect-mongo'

// routes
import authRouter from './routes/auth'
import userRouter from './routes/user'
import projectRouter from './routes/project'
import experienceRouter from './routes/experience'
import educationRouter from './routes/education'
import certificationRouter from './routes/certification'
import customSectionRouter from './routes/customSection'
import templateRouter from './routes/template'
import deployedRouter from './routes/deployed'
import sessionRouter from './routes/session'
import codebaseRouter from './routes/codebase'
import chatMessageRouter from './routes/chatMessage'
import chatRouter from './routes/chat'
import deployRouter from './routes/deploy'
import deploymentLogRouter from './routes/deploymentLog'

// inngest
import { serve } from 'inngest/express'
import { inngest } from './inngest/inngest'
import { codeFunction } from './inngest/functions/codeFunction'
import { deployFunction } from './inngest/functions/deployFunction'

const app: Express = express()

const PORT = process.env.PORT || 8000

async function server() {
    try {
        // middlewares
        app.use(cors())
        app.use(helmet())
        app.use(express.json())
        app.use(express.urlencoded({ extended: true }))
        app.use(clerkMiddleware())

        app.use('/api/auth', authRouter)

        app.use('/api/inngest', serve({ client: inngest, functions: [codeFunction, deployFunction] }))

        app.use('/api', requireAuth())

        app.use('/api', checkUserMiddleware)

        // routes
        app.use('/api/user', userRouter)
        app.use('/api/project', projectRouter)
        app.use('/api/experience', experienceRouter)
        app.use('/api/education', educationRouter)
        app.use('/api/certification', certificationRouter)
        app.use('/api/customSection', customSectionRouter)
        app.use('/api/template', templateRouter)
        app.use('/api/deployed', deployedRouter)
        app.use('/api/session', sessionRouter)
        app.use('/api/codebase', codebaseRouter)
        app.use('/api/chatMessage', chatMessageRouter)
        app.use('/api/chat', chatRouter)
        app.use('/api/deploy', deployRouter)
        app.use('/api/deploymentLog', deploymentLogRouter)

        app.use(errorHandler)

        // connect to mongo
        connectMongo()

        app.get('/ping', (_req: Request, res: Response) => {
            logger.info('Ping request received')
            res.send('pong')
        })

        app.listen(PORT, () => logger.info(`Server running on port ${PORT}`))
    } catch (error) {
        logger.error('Server error:', error)
    }
}

server()

process.on('unhandledRejection', (reason: any, promise: any) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason)
    process.exit(1)
})

export default app