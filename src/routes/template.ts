import { Router } from 'express'
import { 
    handleGetTemplates,
    handleCreateTemplate, 
    handleDeleteTemplate 
} from '../controllers/template'

const router = Router()

router.get('/', handleGetTemplates)
router.post('/create', handleCreateTemplate)
router.delete('/delete/:id', handleDeleteTemplate)

export default router