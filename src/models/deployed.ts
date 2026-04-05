import { Schema, model, Document } from 'mongoose'

export interface IDeployed extends Document {
    userId: Schema.Types.ObjectId
    sessionId: Schema.Types.ObjectId
    projectName: string
    deployedUrl: string
    alias: string
    deploymentId: string
}

const DeployedSchema = new Schema<IDeployed>({
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'user' },
    sessionId: { type: Schema.Types.ObjectId, required: true, ref: 'session' },
    projectName: { type: String, required: true, trim: true },
    deployedUrl: { type: String, required: true, trim: true },
    alias: { type: String, required: true, trim: true },
    deploymentId: { type: String, required: true, trim: true }
}, { timestamps: true })

export const DeployedModel = model<IDeployed>('deployed', DeployedSchema)