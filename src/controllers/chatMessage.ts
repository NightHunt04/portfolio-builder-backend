import { ChatMessageModel } from '../models/chatMessage'
import { logger } from '../utils/logger'
import { Request, Response } from 'express'
import { validateCreateChatHistory } from '../utils/validation'

export async function handleGetAllChatHistory(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const chatHistory = await ChatMessageModel.find({ userId: user._id, sessionId: req.params.sessionId }).select("message createdAt")

        if (!chatHistory) {
            res.status(404).json({ message: 'Chat history not found', success: false })
            return
        }

        logger.info('Chat history retrieved successfully')
        res.json({ chatHistory, success: true, message: 'Chat history retrieved successfully' })
        return
    } catch (error) {
        logger.error('Get chat history error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleCreateChatHistory(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateCreateChatHistory(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const chatHistory = new ChatMessageModel({
            ...value,
            userId: user._id,
        })

        await chatHistory.save()

        logger.info('Chat history created successfully')
        res.json({ success: true, message: 'Chat history created successfully' })
        return
    } catch (error) {
        logger.error('Create chat history error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}