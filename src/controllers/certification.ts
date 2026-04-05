import { CertificationModel } from "../models/certification"
import { Request, Response } from "express"
import { logger } from "../utils/logger"
import fs from 'fs'
import { uploadToCloudinary } from '../utils/cloudinary'
import { deleteFromCloudinary } from '../utils/cloudinary'
import { MAX_CERTIFICATIONS } from '../constants/constants'

export async function handleGetCertification(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const certifications = await CertificationModel.find({ userId: user._id }).select("_id description certificateSecureUrl")

        if (!certifications) {
            res.status(404).json({ message: 'Certifications not found', success: false })
            return
        }

        logger.info('Certifications retrieved successfully')
        res.json({ message: 'Certifications retrieved successfully', success: true, certifications })
        return
    } catch (error) {
        logger.error('Get certifications error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleUploadCertification(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        if (user.certifications.length >= MAX_CERTIFICATIONS) {
            res.status(400).json({ message: 'User has reached the maximum number of certifications', success: false })
            return
        }

        let response
        if (req.file) {
            response = await uploadToCloudinary(req.file.path, 'portfolio-builder-certifications')
            if (!response) {
                res.status(500).json({ message: 'Failed to upload photo', success: false })
                return
            }
            fs.unlinkSync(req.file.path)
        }

        const certification = new CertificationModel({
            userId: user._id,
            description: req.body.description,
            certificateSecureUrl: response!.url,
            publicId: response!.publicId
        })  

        await certification.save()
        await user.updateOne({ $push: { certifications: certification._id }})

        logger.info('Certification uploaded successfully')
        res.json({ message: 'Certification uploaded successfully', success: true })
        return
    } catch (error) {
        logger.error('Upload certification error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleDeleteCertification(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const certification = await CertificationModel.findOne({ _id: req.params.certificationId, userId: user._id })

        if (!certification) {
            res.status(404).json({ message: 'Certification not found', success: false })
            return
        }

        const deleted = await deleteFromCloudinary(certification.publicId)
        if (!deleted) {
            res.status(500).json({ message: 'Failed to delete photo', success: false })
            return
        }
        await certification.deleteOne()
        await user.updateOne({ $pull: { certifications: certification._id }})

        logger.info('Certification deleted successfully')
        res.json({ success: true, message: 'Certification deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete certification error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}