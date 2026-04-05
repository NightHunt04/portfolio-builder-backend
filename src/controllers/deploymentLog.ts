import { Request, Response } from 'express'
import { logger } from '../utils/logger'
import { vercel } from '../utils/vercel'
import { DeployedModel } from '../models/deployed'

export async function handleGetDeploymentLogs(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const sessionId = req.params.sessionId

        if (!user) {
            res.status(401).json({ message: 'Unauthorized', success: false })
            return
        }

        const deployed = await DeployedModel.findOne({ sessionId, userId: user._id })

        if (!deployed) {
            res.status(404).json({ message: 'Deployed not found', success: false })
            return
        }

        const deploymentLogs = await vercel.deployments.getDeploymentEvents({
            idOrUrl: deployed.deployedUrl
        })

        logger.info('Deployment logs retrieved successfully')
        res.json({ message: 'Deployment logs retrieved successfully', success: true, deploymentLogs })
        return
    } catch (error) {
        logger.error('Get deployment logs error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}