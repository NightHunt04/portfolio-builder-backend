import Joi from 'joi'


export function validateUserProfile(body: any) {
    if (typeof body.portfolioDetails === "string") {
        try {
            body.portfolioDetails = JSON.parse(body.portfolioDetails)
        } catch (e) {
            return {
                error: {
                  message: "Invalid JSON in portfolioDetails"
                } as any,
                value: body,
            }
        }
    }

    const schema = Joi.object({
        portfolioDetails: Joi.object({
          portfolioEmail: Joi.string().email().trim().allow('').optional(),
      
          portfolioName: Joi.object({
            firstName: Joi.string().trim().max(80).allow('').optional(),
            lastName: Joi.string().trim().max(80).allow('').optional()
          }).optional(),
      
          bio: Joi.string().trim().max(1200).allow('').optional(),
          location: Joi.string().trim().max(200).allow('').optional(),
      
          skills: Joi.array().items(Joi.string().trim().max(200).allow('')).optional(),
      
          githubLink: Joi.string().trim().max(200).allow('').optional(),
          linkedinLink: Joi.string().trim().max(200).allow('').optional(),
          phoneNumber: Joi.string().trim().max(200).allow('').optional()
        }).optional()
    })
      

    return schema.validate(body)
}

export function validateCreateProject(body: any) {
    const schema = Joi.object({
        title: Joi.string().trim().min(0).max(350).required(),
        description: Joi.string().trim().max(2500).required(),
        url: Joi.string().trim().max(1200)
    })

    return schema.validate(body)
}

export function validateUpdateProject(body: any) {
    const schema = Joi.object({
        title: Joi.string().trim().min(0).max(350),
        description: Joi.string().trim().max(2500),
        url: Joi.string().trim().max(1200)
    })

    return schema.validate(body)
}

export function validateCreateExperience(body: any) {
    const schema = Joi.object({
        company: Joi.string().trim().min(3).max(20).required(),
        location: Joi.string().trim().max(200),
        startDate: Joi.date(),
        endDate: Joi.date(),
        description: Joi.string().trim().max(1200).required()
    })

    return schema.validate(body)
}

export function validateUpdateExperience(body: any) {
    const schema = Joi.object({
        company: Joi.string().trim().min(3).max(20),
        location: Joi.string().trim().max(200),
        startDate: Joi.date(),
        endDate: Joi.date(),
        description: Joi.string().trim().max(1200)
    })

    return schema.validate(body)
}

export function validateCreateEducation(body: any) {
    const schema = Joi.object({
        title: Joi.string().trim().min(3).max(20).required(),
        description: Joi.string().trim().max(2500).required(),
    })

    return schema.validate(body)
}

export function validateUpdateEducation(body: any) {
    const schema = Joi.object({
        title: Joi.string().trim().min(3).max(20),
        description: Joi.string().trim().max(2500),
    })

    return schema.validate(body)
}

export function validateCreateTemplate(body: any) {
    const schema = Joi.object({
        name: Joi.string().trim().min(3).max(200).required(),
        description: Joi.string().trim().max(700),
        isActive: Joi.boolean().required(),
        tags: Joi.array().items(Joi.string().trim().max(200)),
        code: Joi.object({
            html: Joi.string().trim().required(),
            css: Joi.string().trim().required(),
            js: Joi.string().trim().required(),
        }).required(),
    })

    return schema.validate(body)
}

export function validateCreateDeployed(body: any) {
    const schema = Joi.object({
        ownerId: Joi.string().trim().required(),
        templateId: Joi.string().trim().required(),
        siteTitle: Joi.string().trim().required(),
        siteDescription: Joi.string().trim(),
        deployedUrl: Joi.string().trim().required(),
        deployedDate: Joi.date().required(),
        code: Joi.object({
            html: Joi.string().trim().required(),
            css: Joi.string().trim().required(),
            js: Joi.string().trim().required(),
        }).required(),
    })

    return schema.validate(body)
}

export function validateCreateSession(body: any) {
    const schema = Joi.object({
        templateId: Joi.string().trim().required(),
        title: Joi.string().trim().max(200).optional(),
    })

    return schema.validate(body)
}

export function validateCreateCodebase(body: any) {
    const schema = Joi.object({
        sessionId: Joi.string().trim().required(),
        templateId: Joi.string().trim().required(),
    })

    return schema.validate(body)
}

export function validateCreateChatHistory(body: any) {
    const schema = Joi.object({
        sessionId: Joi.string().trim().required(),
        message: Joi.object({
            role: Joi.string().trim().required(),
            content: Joi.string().trim().required(),
        }).required(),
    })

    return schema.validate(body)
}

export function validateChat(body: any) {
    const schema = Joi.object({
        sessionId: Joi.string().trim().required(),
        content: Joi.array().items(Joi.object({
            role: Joi.string().valid('user', 'model').required(),
            parts: Joi.array().items(Joi.object({
                text: Joi.string().trim().required()
            })).required(),
        })).required(),
    })

    return schema.validate(body)
}

export function validateUpdateCodebase(body: any) {
    const schema = Joi.object({
        html: Joi.string().trim().allow("").optional(),
        css: Joi.string().trim().allow("").optional(),
        js: Joi.string().trim().allow("").optional(),
    })

    return schema.validate(body)
}