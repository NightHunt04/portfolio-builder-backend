import { Router } from 'express'
import { 
    handleCreateSession, 
    handleDeleteSession, 
    handleGetSession 
} from '../controllers/session'

const router = Router()

router.get('/', handleGetSession)
router.post('/create', handleCreateSession)
router.delete('/delete/:sessionId', handleDeleteSession)

export default router