import { Schema, model, Document } from "mongoose"

export interface IExperience extends Document {
    company: string
    location?: string
    startDate: Date
    endDate?: Date
    description: string
    userId: Schema.Types.ObjectId
}

const ExperienceSchema = new Schema<IExperience>({
    company: { type: String, required: true, trim: true, maxlength: 200 },
    location: { type: String, trim: true, maxlength: 200 },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    description: { type: String, required: true, trim: true, maxlength: 1200 },
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' }
})

export const ExperienceModel = model<IExperience>('experience', ExperienceSchema)
