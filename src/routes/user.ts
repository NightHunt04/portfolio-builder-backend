import { Router } from 'express'
import { 
    handleGetAllUsers,
    handleGetUserProfile, 
    handleUpdateUserProfile 
} from '../controllers/user'
import { upload } from '../utils/multer'

const router = Router()

router.get('/get-all-users', handleGetAllUsers)
router.get('/get-profile', handleGetUserProfile)
router.post('/update-profile', upload.single('photo'), handleUpdateUserProfile)

export default router
