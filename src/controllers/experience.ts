import { ExperienceModel } from "../models/experience"
import { logger } from "../utils/logger"
import { Request, Response } from "express"
import { validateCreateExperience, validateUpdateExperience } from "../utils/validation"

export async function handleGetExperience(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const experiences = await ExperienceModel.find({ userId: user._id }).select('_id company location startDate endDate description')

        if (!experiences) {
            res.status(404).json({ message: 'Experiences not found', success: false })
            return
        }

        logger.info('Experiences retrieved successfully')
        res.json({ message: 'Experiences retrieved successfully', success: true, experiences })
        return
    } catch (error) {
        logger.error('Get experience error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleCreateExperience(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateCreateExperience(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const experience = new ExperienceModel({
            ...value,
            userId: user._id
        })

        await experience.save()
        await user.updateOne({ $push: { experiences: experience._id }})

        logger.info('Experience created successfully')
        res.json({ success: true, message: 'Experience created successfully' })
        return
    } catch (error) {
        logger.error('Create experience error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleModifyExperience(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateUpdateExperience(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const experience = await ExperienceModel.findOne({ _id: req.params.experienceId, userId: user._id })

        if (!experience) {
            res.status(404).json({ message: 'Experience not found', success: false })
            return
        }

        await experience.updateOne({ $set: { ...value } })

        logger.info('Experience updated successfully')
        res.json({ success: true, message: 'Experience updated successfully' })
        return
    } catch (error) {
        logger.error('Modify experience error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleDeleteExperience(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const experience = await ExperienceModel.findOneAndDelete({ _id: req.params.experienceId, userId: user._id })

        if (!experience) {
            res.status(404).json({ message: 'Experience not found', success: false })
            return
        }

        await user.updateOne({ $pull: { experiences: experience._id }})

        logger.info('Experience deleted successfully')
        res.json({ success: true, message: 'Experience deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete experience error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}