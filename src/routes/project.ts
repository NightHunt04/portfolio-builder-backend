import { Router } from 'express'
import { 
    handleCreateProject, 
    handleDeleteProject, 
    handleGetProjects, 
    handleModifyProject 
} from '../controllers/project'

const router = Router()

router.get('/', handleGetProjects)
router.post('/create', handleCreateProject)
router.post('/modify/:projectId', handleModifyProject)
router.delete('/delete/:projectId', handleDeleteProject)

export default router