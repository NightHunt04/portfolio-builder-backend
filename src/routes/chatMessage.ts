import { Router } from "express"
import { 
    handleCreateChatHistory, 
    handleGetAllChatHistory 
} from "../controllers/chatMessage"

const router = Router()

router.post('/create', handleCreateChatHistory)
router.get('/all/:sessionId', handleGetAllChatHistory)

export default router
