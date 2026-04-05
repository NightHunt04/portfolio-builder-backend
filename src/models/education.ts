import { Schema, model, Document } from "mongoose"

export interface IEducation extends Document {
    title: string
    description?: string
    userId: Schema.Types.ObjectId
}

const EducationSchema = new Schema<IEducation>({
    title: { type: String, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 1200 },
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' }
})

export const EducationModel = model<IEducation>('education', EducationSchema)
