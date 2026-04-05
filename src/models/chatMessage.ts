import { Schema, model, Document } from "mongoose"

export interface IChatMessage extends Document {
    sessionId: Schema.Types.ObjectId
    userId: Schema.Types.ObjectId
    message: {
        role: 'user' | 'model'
        content: string
    }
    createdAt: Date
}

const ChatMessageSchema = new Schema<IChatMessage>({
    sessionId: { type: Schema.Types.ObjectId, required: true, ref: 'session' },
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' },
    message: {
        role: { type: String, required: true, enum: ['user', 'model', 'assistant'] },
        content: { type: String, required: true, trim: true }
    }
}, { timestamps: true })

export const ChatMessageModel = model<IChatMessage>('chatMessage', ChatMessageSchema)