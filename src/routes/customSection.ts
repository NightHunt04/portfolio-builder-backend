import { Router } from "express"
import { 
    handleCreateCustomSection, 
    handleDeleteCustomSection, 
    handleGetCustomSections 
} from "../controllers/customSection"
import { uploadCustomSection } from "../utils/multer"

const router = Router()

router.post('/create', uploadCustomSection.single('media'), handleCreateCustomSection)
router.get('/', handleGetCustomSections)
router.delete('/delete/:customSectionId', handleDeleteCustomSection)

export default router