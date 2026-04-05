import { CustomSectionModel } from "../models/customSection"
import { logger } from "../utils/logger"
import fs from 'fs'
import { uploadToCloudinary } from '../utils/cloudinary'
import { deleteFromCloudinary } from '../utils/cloudinary'
import { MAX_CUSTOM_SECTIONS } from '../constants/constants'
import { Request, Response } from 'express'
import path from "path"

export async function handleCreateCustomSection(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        if (user.customSections.length >= MAX_CUSTOM_SECTIONS) {
            res.status(400).json({ message: 'User has reached the maximum number of custom sections', success: false })
            return
        }

        const { title, description } = req.body

        if (!title) {
            res.status(400).json({ message: 'Title is required', success: false })
            return
        }

        let response
        if (req.file) {
            response = await uploadToCloudinary(req.file.path, 'portfolio-builder-customSections')
            if (!response) {
                res.status(500).json({ message: 'Failed to upload photo', success: false })
                return
            }
            fs.unlinkSync(path.resolve(req.file.path))
        }

        const customSection = new CustomSectionModel({
            userId: user._id,
            title,
            description,
            mediaSecureUrl: response?.url ?? "",
            publicId: response?.publicId ?? ""
        })

        await customSection.save()
        await user.updateOne({ $push: { customSections: customSection._id }})

        logger.info('Custom section created successfully')
        res.json({ message: 'Custom section created successfully', success: true })
        return
    } catch (error) {
        logger.error('Create custom section error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleGetCustomSections(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const customSections = await CustomSectionModel.find({ userId: user._id }).select("_id title description mediaSecureUrl")

        if (!customSections) {
            res.status(404).json({ message: 'Custom sections not found', success: false })
            return
        }

        logger.info('Custom sections retrieved successfully')
        res.json({ message: 'Custom sections retrieved successfully', success: true, customSections })
        return
    } catch (error) {
        logger.error('Get custom sections error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleDeleteCustomSection(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const customSection = await CustomSectionModel.findOne({ _id: req.params.customSectionId, userId: user._id })

        if (!customSection) {
            res.status(404).json({ message: 'Custom section not found', success: false })
            return
        }

        if (customSection.publicId) {
            const deleted = await deleteFromCloudinary(customSection.publicId)
            if (!deleted) {
                res.status(500).json({ message: 'Failed to delete photo', success: false })
                return
            }
        }
        await customSection.deleteOne()
        await user.updateOne({ $pull: { customSections: customSection._id }})

        logger.info('Custom section deleted successfully')
        res.json({ success: true, message: 'Custom section deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete custom section error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}