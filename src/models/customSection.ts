import { Schema, model, Document } from 'mongoose'

export interface ICustomSection extends Document {
    userId: Schema.Types.ObjectId
    title: string
    description?: string
    mediaSecureUrl?: string
    publicId?: string
}

const CustomSectionSchema = new Schema<ICustomSection>({
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' },
    title: { type: String, trim: true, maxlength: 200, required: true },
    description: { type: String, trim: true, maxlength: 1200 },
    mediaSecureUrl: { type: String, trim: true },
    publicId: { type: String, trim: true }
})

export const CustomSectionModel = model<ICustomSection>('customSection', CustomSectionSchema)