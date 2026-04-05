import { CodebaseModel } from '../models/codebase'
import { logger } from '../utils/logger'
import { Request, Response } from 'express'
import { validateCreateCodebase, validateUpdateCodebase } from '../utils/validation'
import { SessionModel } from '../models/session'
import { TemplateModel } from '../models/template'

export async function handleGetAllCodebaseOfUser(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const codebases = await CodebaseModel.find({ userId: user._id })

        logger.info('Codebases retrieved successfully')
        res.json({ codebases, success: true, message: 'Codebases retrieved successfully' })
        return
    } catch (error) {
        logger.error('Get codebases error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleGetCodebaseOfSession(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        const sessionId = req.params.sessionId

        const codebase = await CodebaseModel.findOne({ userId: user._id, sessionId }).select('_id sessionId templateId code')

        if (!codebase) {
            res.status(404).json({ message: 'Codebase not found', success: false })
            return
        }

        logger.info('Codebase retrieved successfully')
        res.json({ codebase, success: true, message: 'Codebase retrieved successfully' })
        return
    } catch (error) {
        logger.error('Get codebase error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleCreateCodebase(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateCreateCodebase(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const template = await TemplateModel.findOne({ _id: value.templateId })

        if (!template) {
            res.status(404).json({ message: 'Template not found', success: false })
            return
        }

        const session = await SessionModel.findOne({ _id: value.sessionId, templateId: value.templateId })

        if (!session) {
            res.status(404).json({ message: 'Session not found', success: false })
            return
        }

        const code = template.code

        const codebase = await CodebaseModel.create({
            userId: user._id,
            sessionId: session._id,
            templateId: template._id,
            code
        })

        await user.updateOne({ $push: { codebases: codebase._id }})

        logger.info('Codebase created successfully')
        res.json({ success: true, message: 'Codebase created successfully' })
        return
    } catch (error) {
        logger.error('Create codebase error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleUpdateCodeBase(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        const sessionId = req.params.sessionId

        const codebase = await CodebaseModel.findOne({ userId: user._id, sessionId })

        if (!codebase) {
            res.status(404).json({ message: 'Codebase not found', success: false })
            return
        }

        const { error, value } = validateUpdateCodebase(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        await codebase.updateOne({ $set: { 
            code: { 
                html: value.html ?? codebase.code.html, 
                css: value.css ?? codebase.code.css, 
                js: value.js ?? codebase.code.js 
            } 
        } })

        logger.info('Codebase updated successfully')
        res.json({ success: true, message: 'Codebase updated successfully' })
        return
    } catch (error) {
        logger.error('Update codebase error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}