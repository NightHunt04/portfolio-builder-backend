import { Schema, model, Document } from "mongoose"

export interface IBlog extends Document {
    title: string
    content: string
    author: string
    imageUrl: string
}

const BlogSchema = new Schema<IBlog>({
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, trim: true, maxlength: 2500 },
    author: { type: String, required: true, trim: true },
    imageUrl: { type: String, trim: true }
}, { timestamps: true })

export const BlogModel = model<IBlog>('blog', BlogSchema)
