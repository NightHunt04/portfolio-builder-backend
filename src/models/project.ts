import { Schema, model, Document } from "mongoose"

export interface IProject extends Document {
    title: string
    description: string
    url?: string
    userId: Schema.Types.ObjectId
}

const ProjectSchema = new Schema<IProject>({
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 1200 },
    url: { type: String, trim: true, maxlength: 1200 },
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' }
})

export const ProjectModel = model<IProject>('project', ProjectSchema)
