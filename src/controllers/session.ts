import { Request, Response } from 'express'
import { SessionModel } from '../models/session'
import { validateCreateSession } from '../utils/validation'
import { logger } from '../utils/logger'
import { CodebaseModel } from '../models/codebase'
import { ChatMessageModel } from '../models/chatMessage'
import { MAX_SESSIONS_FOR_NORMAL_USERS } from '../constants/constants'

export async function handleGetSession(req: Request, res: Response): Promise<void> {
    try {   
        // @ts-ignore
        const user = req.user

        const sessions = await SessionModel.find({ userId: user._id })

        logger.info('Sessions retrieved successfully')
        res.json({ message: 'Sessions retrieved successfully', success: true, sessions })
        return
    } catch (error) {
        logger.error('Get sessions error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleCreateSession(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateCreateSession(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const userSessions = await user.sessions.length

        if (user.role === 'user' && userSessions >= MAX_SESSIONS_FOR_NORMAL_USERS) {
            res.status(400).json({ message: 'You have reached the maximum number of sessions', success: false })
            return
        }

        const session = new SessionModel({
            ...value,
            userId: user._id
        })

        await session.save()
        await user.updateOne({ $push: { sessions: session._id }})

        logger.info('Session created successfully')
        res.json({ success: true, message: 'Session created successfully', sessionId: session._id })
        return
    } catch (error) {
        logger.error('Create session error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleDeleteSession(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const session = await SessionModel.findOne({ _id: req.params.sessionId, userId: user._id })
        const codebase = await CodebaseModel.findOne({ sessionId: req.params.sessionId, userId: user._id })
        await ChatMessageModel.deleteMany({ sessionId: req.params.sessionId, userId: user._id })

        if (!session) {
            res.status(404).json({ message: 'Session not found', success: false })
            return
        }

        // if (!codebase) {
        //     res.status(404).json({ message: 'Codebase not found', success: false })
        //     return
        // }

        await user.updateOne({ 
            $pull: { 
                sessions: session._id, 
                codebases: codebase?._id 
            }
        })
        await session.deleteOne()
        await codebase?.deleteOne()

        logger.info('Session deleted successfully')
        res.json({ success: true, message: 'Session deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete session error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}