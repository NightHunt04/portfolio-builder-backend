import { UserModel } from '../models/user'
import { Request, Response } from 'express'
import { logger } from '../utils/logger'
import { validateUserProfile } from '../utils/validation'
import fs from 'fs'
import { uploadToCloudinary } from '../utils/cloudinary'
import path from 'path'
import { clerk } from '../utils/clerk'

export async function handleGetAllUsers(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const userId = req.clerkId
        const clerkUser = await clerk.users.getUser(userId)

        if (clerkUser.publicMetadata.role !== 'admin') {
            logger.warn('Unauthorized user tried to get all users')
            res.status(401).json({ message: 'Unauthorized', success: false })
            return
        }

        const users = await UserModel.find({})

        logger.info('Users retrieved successfully')
        res.json({ message: 'Users retrieved successfully', success: true, users })
        return
    } catch (error) {
        logger.error('Get users error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleGetUserProfile(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        const returnUser = await UserModel.findById(user._id)

        logger.info('User profile retrieved successfully')
        res.json({ message: 'User profile retrieved successfully', success: true, user: returnUser })
        return
    } catch (error) {
        logger.error('Get user profile error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}

export async function handleUpdateUserProfile(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        
        const { error, value } = validateUserProfile(req.body)

        if (error) {
            logger.warn('Invalid user profile update request')
            res.status(400).json({ message: error.message, success: false })
            return
        }

        let response
        if (req.file) {
            response = await uploadToCloudinary(req.file.path, 'portfolio-builder-profilePhotos', user._id)
            if (!response) {
                res.status(500).json({ message: 'Failed to upload photo', success: false })
                return
            }
            console.log('file uploaded')
            fs.unlinkSync(path.resolve(req.file.path))
        }

        await UserModel.findByIdAndUpdate(user._id, {
            $set: {
                portfolioDetails: {
                    // @ts-ignore
                    ...user.portfolioDetails?.toObject?.() ?? {},
                    ...value.portfolioDetails ?? {},
                    photoUrl: response ? response!.url : user.portfolioDetails?.photoUrl
                }
            }
        })
        
        logger.info('User profile updated successfully')
        res.json({ message: 'User profile updated successfully', success: true })
        return
    } catch (error) {
        logger.error('Update user profile error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
        return
    }
}