import { Router } from "express"
import { 
    handleDeleteDeployed, 
    handleGetAllDeployed, 
    handleGetSingleDeployed 
} from "../controllers/deployed"

const router = Router()

router.get('/admin', handleGetAllDeployed)
router.get('/user', handleGetSingleDeployed)
router.delete('/delete/:sessionId', handleDeleteDeployed)

export default router
