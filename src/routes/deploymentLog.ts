import { Router } from 'express'
import { handleGetDeploymentLogs } from '../controllers/deploymentLog'

const router = Router()

router.get('/:sessionId', handleGetDeploymentLogs)

export default router
