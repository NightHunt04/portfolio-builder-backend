import { ProjectModel } from '../models/project'
import { logger } from '../utils/logger'
import { Request, Response } from 'express'
import { validateCreateProject, validateUpdateProject } from '../utils/validation'

export async function handleGetProjects(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        
        const projects = await ProjectModel.find({ userId: user._id }).select('_id title description url')

        if (!projects) {
            res.status(404).json({ message: 'Projects not found', success: false })
            return
        }

        logger.info('Projects retrieved successfully')
        res.json({ projects, success: true, message: 'Projects retrieved successfully' })
    } catch (error) {
        logger.error('Get projects error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleCreateProject(req: Request, res: Response): Promise<void> {
    try {        
        // @ts-ignore
        const user = req.user

        const { error, value } = validateCreateProject(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const project = new ProjectModel({
            ...value,
            userId: user._id
        })

        await project.save()
        await user.updateOne({ $push: { projects: project._id }})

        logger.info('Project created successfully', project)
        res.json({ project, success: true, message: 'Project created successfully' })
        return
    } catch (error) {
        logger.error('Create project error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleModifyProject(req: Request, res: Response): Promise<void> {
    try {
        const projectId = req.params.projectId

        // @ts-ignore
        const user = req.user

        const { error, value } = validateUpdateProject(req.body)

        if (error) {
            res.status(400).json({ message: error.details[0].message, success: false })
            return
        }

        const project = await ProjectModel.findOne({ _id: projectId, userId: user._id })

        if (!project) {
            res.status(404).json({ message: 'Project not found', success: false })
            return
        }

        await project.updateOne({ $set: { ...value } })

        logger.info('Project updated successfully')
        res.json({ success: true, message: 'Project updated successfully' })
        return
    } catch (error) {
        logger.error('Update project error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}

export async function handleDeleteProject(req: Request, res: Response): Promise<void> {
    try {
        // @ts-ignore
        const user = req.user
        const projectId = req.params.projectId

        const project = await ProjectModel.findOneAndDelete({ _id: projectId, userId: user._id })

        if (!project) {
            res.status(404).json({ message: 'Project not found', success: false })
            return
        }

        await user.updateOne({ $pull: { projects: project._id }})

        logger.info('Project deleted successfully')
        res.json({ success: true, message: 'Project deleted successfully' })
        return
    } catch (error) {
        logger.error('Delete project error:', error)
        res.status(500).json({ message: 'Internal server error', success: false })
    }
}
