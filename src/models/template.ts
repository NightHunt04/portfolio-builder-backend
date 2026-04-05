import { Schema, model, Document } from 'mongoose'

interface ITemplate extends Document {
    name: string
    code: {
        html: string
        css: string
        js: string
    }
    description: string
    isActive: boolean
    tags: string[]
}

const TemplateSchema = new Schema<ITemplate>({
    name: { type: String, required: true, trim: true, maxlength: 200 },
    code: { type: { 
        html: String, 
        css: String, 
        js: String 
    }, required: true },
    description: { type: String, trim: true, maxlength: 700 },
    isActive: { type: Boolean, required: true },
    tags: { type: [String] },
}, { timestamps: true })

export const TemplateModel = model<ITemplate>('template', TemplateSchema)
