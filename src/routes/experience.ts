import { Router } from 'express'
import {
    handleCreateExperience,
    handleDeleteExperience,
    handleGetExperience,
    handleModifyExperience
} from '../controllers/experience'

const router = Router()

router.get('/', handleGetExperience)
router.post('/create', handleCreateExperience)
router.post('/modify/:experienceId', handleModifyExperience)
router.delete('/delete/:experienceId', handleDeleteExperience)

export default router
