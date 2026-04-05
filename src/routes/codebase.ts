import { Router } from "express"
import { 
    handleCreateCodebase,
    handleGetCodebaseOfSession,
    handleGetAllCodebaseOfUser,
    handleUpdateCodeBase
} from "../controllers/codebase"

const router = Router()

router.get('/:sessionId', handleGetCodebaseOfSession)
router.get('/', handleGetAllCodebaseOfUser)
router.post('/create', handleCreateCodebase)
router.post('/update/:sessionId', handleUpdateCodeBase)

export default router