import { Schema, model, Document } from "mongoose"

export interface IPortfolioDetails {
    portfolioEmail: string
    portfolioName: {
        firstName: string
        lastName: string
    }
    photoUrl: string
    bio: string
    location: string
    skills: string[]
    githubLink: string
    linkedinLink: string
    phoneNumber: string
}

export interface IUser extends Document {
    clerkUserId: string
    username: string
    email: string
    avatarUrl: string
    name: {
        firstName: string
        lastName: string
    }
    portfolioDetails: IPortfolioDetails
    projects: Schema.Types.ObjectId[]
    experiences: Schema.Types.ObjectId[]
    educations: Schema.Types.ObjectId[]
    blogs: Schema.Types.ObjectId[]
    certifications: Schema.Types.ObjectId[]
    customSections: Schema.Types.ObjectId[]
    codebases: Schema.Types.ObjectId[]
    sessions: Schema.Types.ObjectId[]
    deployed: Schema.Types.ObjectId[]
    role: 'user' | 'admin'
}

const UserSchema = new Schema<IUser>({
    clerkUserId: { type: String, required: true, unique: true },
    username: { type: String, trim: true, maxlength: 50 },
    email: { type: String, required: true, trim: true, unique: true },
    avatarUrl: { type: String, trim: true },
    name: {
        firstName: { type: String, trim: true },
        lastName: { type: String, trim: true }
    },
    portfolioDetails: {
        portfolioEmail: { type: String, trim: true },
        portfolioName: {
            firstName: { type: String, trim: true },
            lastName: { type: String, trim: true }
        },
        photoUrl: { type: String, trim: true },
        bio: { type: String, trim: true, maxlength: 1200 },
        location: { type: String, trim: true },
        skills: { type: [String] },
        githubLink: { type: String, trim: true, maxlength: 1200 },
        linkedinLink: { type: String, trim: true, maxlength: 1200 },
        phoneNumber: { type: String, trim: true, maxlength: 1200 },
    },
    projects: { type: [Schema.Types.ObjectId], ref: 'project' },
    experiences: { type: [Schema.Types.ObjectId], ref: 'experience' },
    educations: { type: [Schema.Types.ObjectId], ref: 'education' },
    blogs: { type: [Schema.Types.ObjectId], ref: 'blog' },
    certifications: { type: [Schema.Types.ObjectId], ref: 'certification' },
    customSections: { type: [Schema.Types.ObjectId], ref: 'customSection' },
    codebases: { type: [Schema.Types.ObjectId], ref: 'codebase' },
    sessions: { type: [Schema.Types.ObjectId], ref: 'session' },
    deployed: { type: [Schema.Types.ObjectId], ref: 'deployed' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true })

export const UserModel = model<IUser>('user', UserSchema)