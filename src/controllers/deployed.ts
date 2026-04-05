import { DeployedModel } from '../models/deployed'
import { logger } from '../utils/logger'
import { Request, Response } from 'express'
import { vercel } from '../utils/vercel'
import { getAuth } from '@clerk/express'
import { clerk } from '../utils/clerk'

// get all deployed sites only for admins
export async function handleGetAllDeployed(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        const { userId } = getAuth(req)
        const clerkUser = await clerk.users.getUser(userId!)

        if (clerkUser.publicMetadata.role !== 'admin') {
            res.status(401).json({ message: 'Unauthorized', success: false })
            return
        }

        const deployed = await DeployedModel.find({}).select('_id sessionId projectName deployedUrl alias deploymentId createdAt')

        logger.info('Deployed retrieved successfully')
        res.json({ message: 'Deployed retrieved successfully', success: true, deployed })
        return
    } catch (error) {
        logger.error('Get deployed error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleGetSingleDeployed(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const deployed = await DeployedModel.findOne({ userId: user._id }).select('_id sessionId projectName deployedUrl alias deploymentId createdAt')

        logger.info('Deployed retrieved successfully')
        res.json({ message: 'Deployed retrieved successfully', success: true, deployed })
        return
    } catch (error) {
        logger.error('Get single deployed error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleDeleteDeployed(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const deployed = await DeployedModel.findOneAndDelete({ sessionId: req.params.sessionId, userId: user._id })

        if (!deployed) {
            res.status(404).json({ message: 'Deployed not found', success: false })
            return
        }
        const response = await vercel.deployments.deleteDeployment({
            id: deployed.deploymentId,
            url: deployed.deployedUrl
        })

        if (!response) {
            res.status(404).json({ message: 'Deployed not found', success: false })
            return
        }

        logger.info('Deployed deleted successfully')
        res.json({ message: 'Deployed deleted successfully', success: true })
        return
    } catch (error) {
        logger.error('Delete deployed error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}