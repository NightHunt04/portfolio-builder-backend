import { logger } from "../utils/logger"
import { Request, Response } from "express"
import { EducationModel } from "../models/education"
import { validateCreateEducation, validateUpdateEducation } from "../utils/validation"

export async function handleGetEducation(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const educations = await EducationModel.find({ userId: user._id }).select('_id title description')

        if (!educations) {
            res.status(404).json({ message: 'Educations not found', success: false })
            return
        }

        logger.info('Educations retrieved successfully')
        res.json({ message: 'Educations retrieved successfully', success: true, educations })
        return
    } catch (error) {
        logger.error('Get education error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleCreateEducation(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateCreateEducation(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const education = await EducationModel.create({
            ...value,
            userId: user._id
        })
        await user.updateOne({ $push: { educations: education._id }})

        logger.info('Education created successfully')
        res.json({ success: true, message: 'Education created successfully', education })
        return
    } catch (error) {
        logger.error('Create education error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleModifyEducation(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateUpdateEducation(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const education = await EducationModel.findOne({ _id: req.params.educationId, userId: user._id })

        if (!education) {
            res.status(404).json({ message: 'Education not found', success: false })
            return
        }

        await education.updateOne({ $set: { ...value } })

        logger.info('Education updated successfully')
        res.json({ success: true, message: 'Education updated successfully' })
        return
    } catch (error) {
        logger.error('Modify education error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleDeleteEducation(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const education = await EducationModel.findOneAndDelete({ _id: req.params.educationId, userId: user._id })

        if (!education) {
            res.status(404).json({ message: 'Education not found', success: false })
            return
        }

        await user.updateOne({ $pull: { educations: education._id }})

        logger.info('Education deleted successfully')
        res.json({ success: true, message: 'Education deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete education error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}