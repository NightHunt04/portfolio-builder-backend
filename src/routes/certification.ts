import { Router } from 'express'
import { 
    handleUploadCertification, 
    handleDeleteCertification, 
    handleGetCertification 
} from '../controllers/certification'
import { uploadCertification } from '../utils/multer'

const router = Router()

router.post('/upload', uploadCertification.single('certificate'), handleUploadCertification)
router.delete('/delete/:certificationId', handleDeleteCertification)
router.get('/', handleGetCertification)

export default router