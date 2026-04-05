import { Schema, model, Document } from 'mongoose'

export interface ICodebase extends Document {
    userId: Schema.Types.ObjectId
    templateId: Schema.Types.ObjectId
    sessionId: Schema.Types.ObjectId
    code: {
        html: string
        css: string
        js: string
    }
}

const CodebaseSchema = new Schema<ICodebase>({
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' },
    templateId: { type: Schema.Types.ObjectId, ref: 'template' },
    sessionId: { type: Schema.Types.ObjectId, required: true, ref: 'session' },
    code: {
        html: { type: String, required: true },
        css: { type: String, required: true },
        js: { type: String, required: true }
    }
}, { timestamps: true })

export const CodebaseModel = model<ICodebase>('codebase', CodebaseSchema)
