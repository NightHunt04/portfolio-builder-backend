import { Request, Response } from 'express'
import { logger } from '../utils/logger'
import { inngest } from '../inngest/inngest'
import { validateChat } from '../utils/validation'

export async function handleChat(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user

        const { error, value } = validateChat(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        console.log(value.content, '\n\n')

        await inngest.send({
            name: 'generate/code',
            data: {
                sessionId: value.sessionId,
                userId: user._id,
                content: value.content
            }
        })

        logger.info('Chat queued in inngest successfully')
        res.json({ message: 'Chat queued in inngest successfully', success: true })
        return
    } catch (error) {
        logger.error('Chat error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}