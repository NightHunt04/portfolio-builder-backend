import { TemplateModel } from '../models/template'
import { logger } from '../utils/logger'
import { Request, Response } from 'express'
import { validateCreateTemplate } from '../utils/validation'
import { clerk } from '../utils/clerk'

export async function handleGetTemplates(req: Request, res: Response): Promise<void> {
    try {
        const limit = parseInt(req.query.limit as string) || 9
        const page = parseInt(req.query.page as string) || 1
        const skip = (page - 1) * limit

        const templates = await TemplateModel.find().skip(skip).limit(limit)

        const totalTemplates = await TemplateModel.countDocuments()

        logger.info('Templates retrieved successfully')
        res.json({ success: true, templates, message: 'Templates retrieved successfully', pagination: { page, limit, totalTemplates, totalPages: Math.ceil(totalTemplates / limit) } })
        return
    } catch (error) {
        logger.error('Get templates error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleCreateTemplate(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const userId = req.clerkId
        const clerkUser = await clerk.users.getUser(userId)

        if (clerkUser.publicMetadata.role !== 'admin') {
            res.status(401).json({ message: 'Unauthorized', success: false })
            return
        }

        const { error, value } = validateCreateTemplate(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const template = await TemplateModel.create(value)

        logger.info('Template created successfully')
        res.json({ success: true, message: 'Template created successfully' })
        return
    } catch (error) {
        logger.error('Create template error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleDeleteTemplate(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const userId = req.clerkId
        const clerkUser = await clerk.users.getUser(userId)

        if (clerkUser.publicMetadata.role !== 'admin') {
            res.status(401).json({ message: 'Unauthorized', success: false })
            return
        }

        const template = await TemplateModel.findByIdAndDelete(req.params.id)

        if (!template) {
            res.status(404).json({ message: 'Template not found', success: false })
            return
        }

        logger.info('Template deleted successfully')
        res.json({ success: true, message: 'Template deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete template error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}