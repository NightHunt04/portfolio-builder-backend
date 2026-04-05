import { Router } from 'express'
import { handleDeploy } from '../controllers/deploy'

const router = Router()

router.post('/', handleDeploy)

export default router