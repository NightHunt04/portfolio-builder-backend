import { Schema, model, Document } from 'mongoose'

export interface ISession extends Document {
    userId: Schema.Types.ObjectId
    templateId: Schema.Types.ObjectId
    title: string
}

const SessionSchema = new Schema<ISession>({
    userId: { type: Schema.Types.ObjectId, ref: 'user' },
    templateId: { type: Schema.Types.ObjectId, ref: 'template' },
    title: { type: String, trim: true, maxlength: 200 }
}, { timestamps: true })

export const SessionModel = model<ISession>('session', SessionSchema)
