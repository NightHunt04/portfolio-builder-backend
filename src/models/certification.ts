import { Schema, model, Document } from 'mongoose'

interface ICertification extends Document {
    userId: Schema.Types.ObjectId
    description?: string
    certificateSecureUrl: string
    publicId: string
}

const CertificationSchema = new Schema<ICertification>({
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' },
    description: { type: String, trim: true, maxlength: 1200 },
    certificateSecureUrl: { type: String, trim: true, required: true },
    publicId: { type: String, trim: true, required: true }
})

export const CertificationModel = model<ICertification>('certification', CertificationSchema)