import { Router } from 'express'
import { 
    handleCreateEducation, 
    handleDeleteEducation, 
    handleGetEducation, 
    handleModifyEducation 
} from '../controllers/education'

const router = Router()

router.get('/', handleGetEducation)
router.post('/create', handleCreateEducation)
router.post('/modify/:educationId', handleModifyEducation)
router.delete('/delete/:educationId', handleDeleteEducation)

export default router