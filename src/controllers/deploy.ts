import { inngest } from '../inngest/inngest'
import { Request, Response } from 'express'
import { logger } from '../utils/logger'

export async function handleDeploy(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { sessionId } = req.body

        if (!sessionId) {
            res.status(400).json({ message: 'Session ID is required', success: false })
            return
        }

        // const deployed = await DeployedModel.find({ userId: user._id })

        // if (deployed.length >= MAX_DEPLOYED_FOR_NORMAL_USERS) {
        //     res.status(400).json({ message: 'You have reached the maximum number of deployed sites', success: false })
        //     return
        // }

        await inngest.send({
            name: 'deploy-codebase',
            data: {
                sessionId,
                userId: user._id
            }
        })

        logger.info('Deploy queued in inngest successfully')
        res.json({ message: 'Deploy queued in inngest successfully', success: true })
        return
    } catch (error) {
        logger.error('Deploy error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}