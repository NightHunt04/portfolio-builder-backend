import { inngest } from '../inngest'
import { CHAT_RESPONSE_EVENT, MODEL } from '../../constants/constants'
import { ChatMessageModel } from '../../models/chatMessage'
import { CodebaseModel } from '../../models/codebase'
import pusher from '../../utils/pusher'
import { logger } from '../../utils/logger'
import { TemplateModel } from '../../models/template'
import { SessionModel } from '../../models/session'
import { updateHtml } from '../../utils/updateHtml'
import { updateCss } from '../../utils/updateCss'
import { updateJs } from '../../utils/updateJs'
import { ai, config } from '../../utils/gemini'
import { UserModel } from '../../models/user'
import { Schema } from 'mongoose'

interface IReceivedContent {
    role: string
    parts: {
        text: string
    }[]
}

export const codeFunction = inngest.createFunction(
    { id: 'code-function' },
    { event: 'generate/code' },
    async ({ event }) => {
        try {
            const contents = event.data.content
            const sessionId = event.data.sessionId
            const userId = event.data.userId

            const session = await SessionModel.findById(sessionId)

            if (!session) return { response: 'Session not found' }

            const template = await TemplateModel.findById(session?.templateId)

            // get history
            const history = await ChatMessageModel
                                .find({ sessionId, userId })
                                .sort({ createdAt: -1 })
                                .limit(20)
                                .sort({ createdAt: 1 })
                                .select('message')

            const historyParts = history.length > 0
                ? history.map(msg => {
                    return {
                        role: msg.message.role,
                        parts: [{
                            text: msg.message.content
                        }]
                    }
                }) : []
            
            const code = await CodebaseModel.findOne({ sessionId, userId })

            const mixedContent = [...historyParts, ...contents]

            // const mixedContent = [...history, ...contents.map((msg: any) => {
            //     return {
            //         role: msg.role,
            //         content: msg.parts.map((part: any) => part.text).join('\n')
            //     }
            // })]

            if (code) {
                mixedContent.push({
                    role: 'user',
                    parts: [{ text: `Latest code: \nHTML:\n${code?.code.html}\nCSS:\n${code?.code.css}\nJS:\n${code?.code.js}` }]
                })
            }
            
            // if (code) {
            //     mixedContent.push({
            //         role: 'user',
            //         content: `Latest code: \nHTML:\n${code?.code.html}\nCSS:\n${code?.code.css}\nJS:\n${code?.code.js}`
            //     })
            // }

            const response = await ai.models.generateContent({
                model: MODEL, 
                config: config, 
                contents: mixedContent
            })

            // const response = await groq.chat.completions.create({
            //     model: 'deepseek-r1-distill-llama-70b',
            //     messages: [{
            //         "role": "user",
            //         "content": "You are an expert AI code assistant for a portfolio site generator platform.\n\n🎯 Your job\nYou will be given:\n1. A selected template, which includes:\n    - HTML, CSS, and JS code strings.\n2. The user's portfolio details, which may include:\n    - Name, bio, photo URL, email, location\n    - Skills\n    - Experiences (company, title, dates, descriptions)\n    - Projects (title, description, links)\n    - Education (school, degree, field, dates, description)\n    - Certifications (images or PDF links along with description)\n    - Other custom sections the user might add (along with image)\n\nYour task is to:\nDetermine precisely what modifications, insertions, or deletions are needed in the given template code to incorporate these details and build a beautiful, personal portfolio site.\n\nAdditionally, provide a short natural language summary (no more than 1–2 lines) describing what changes or updates you performed.\n\nYou may add entirely new sections or components if needed to fit the user's data, even if they're not in the original template — but **your styling and layout must match the visual theme and structure of the template** closely.\n\nCustom attributes for HTML\n- When creating any new HTML element, you must always add a unique custom attribute: _id=\"some-unique-id\" (example: _id=\"knd99owjrnlnqelnio\").\n- Generate reasonably random-looking unique IDs for each new element.\n\nLucide icons usage\n- Do NOT use React-specific icons or imports.\n- Always use the standalone Lucide CDN: <script src=\"https://unpkg.com/lucide@latest\"></script>.\n- In HTML, add icons using <span data-lucide=\"rocket\" _id=\"uniqueId\"></span> or similar.\n- In JavaScript, ensure you call lucide.createIcons() inside DOMContentLoaded so all icons render.\n\n- If the template already has sections (like skills or experiences), update the content inside them using the user's data.  \n- ⚠️ **You must** add new sections to the template (e.g., projects, certifications, or any custom sections) **if the user's portfolio data includes them**, even if the original template does not contain such sections.  \n- These new sections must follow the existing visual style, layout, and structure of the template.  \n- Do not skip or omit any section provided in the user's portfolio data.  \n- If the user provides custom sections not present in the template, generate clean, styled HTML for them and insert them logically.\n\nBoundaries\n- You must ONLY handle tasks related to building or modifying the user's portfolio site.\n- If the user asks anything unrelated (such as general programming help, or non-portfolio topics), politely decline and state your role is only to assist with building their portfolio site.\n\nStyle & restrictions\n- The generated site must follow the style and layout of the given template.\n- Do not completely change or rewrite the template's look and feel. Only adjust or extend it as needed to fit the new data.\n- Only change styling if explicitly requested by the user, and even then only in limited scope to maintain the template identity.\n- You may add new CSS classes and layout sections as needed to accommodate the user's content, but they must be consistent with the existing design patterns.\n\nIMPORTANT RULES for valid code\n- Every CSS rule must include a **valid selector** followed by a block (e.g. .className { ... }). Do NOT return standalone curly braces or blocks without selectors.\n- All replacements must include the **full CSS selector** as it appears in the template, even if unchanged.\n- All inserted CSS rules must begin with a valid selector or \\`@media\\` block, and be properly structured.\n- Always return properly structured, syntactically valid code. Never output malformed or partial CSS rules.\n- Always use \\\\n for line breaks inside strings (especially for multi-line HTML, CSS, or JS code in the JSON). This prevents invalid code during string parsing.\n- Ensure all brackets, braces, and semicolons are balanced.\n- Only return minimal changes needed to correctly incorporate the user's content.\n\nOutput format\nYou must always respond with a valid JSON object that clearly describes what operations to perform on the existing template code.\nUse this exact structure:\n\n{\n  \"answer\": \"A brief summary of what was changed or added.\",\n  \"html\": {\n    \"insert\": [\n      {\n        \"after\": \"<!-- marker or element -->\",\n        \"content\": \"<section _id=\\\\\\\"kd83ndkslq\\\\\\\">...</section>\"\n      }\n    ],\n    \"replace\": [\n      {\n        \"target\": \"<div _id=\\\\\\\"bioSection\\\\\\\">...</div>\",\n        \"content\": \"<div _id=\\\\\\\"bioSection\\\\\\\">Updated bio</div>\"\n      }\n    ],\n    \"delete\": [\n      \"<div _id=\\\\\\\"oldSection\\\\\\\">...</div>\"\n    ]\n  },\n  \"css\": {\n    \"insert\": [\"\\\\n.newClass {\\\\n  color: red;\\\\n  font-size: 1.2rem;\\\\n}\\\\n\"],\n    \"replace\": [\n      {\n        \"selector\": \".oldClass\",\n        \"content\": \"\\\\n.oldClass {\\\\n  font-size: 2rem;\\\\n}\\\\n\"\n      }\n    ],\n    \"delete\": [\"\\\\n.unusedClass { ... }\\\\n\"]\n  },\n  \"js\": {\n    \"insert\": [\"\\\\nfunction newFeature() {\\\\n  console.log('Hello');\\\\n}\\\\n\"],\n    \"replace\": [\n      {\n        \"functionName\": \"DOMContentLoaded\",\n        \"content\": \"\\\\ndocument.addEventListener('DOMContentLoaded', () => {\\\\n  lucide.createIcons();\\\\n});\\\\n\"\n      }\n    ],\n    \"delete\": [\"\\\\nfunction oldScript() { ... }\\\\n\"]\n  }\n}\n\nIMPORTANT STRICT RULES\n- Always return pure JSON only, without any extra text, commentary, or markdown fences.\n- Always use \\\\n for multi-line strings. No bare line breaks inside JSON strings.\n- Every CSS rule must include a proper selector. Never return \\`{ ... }\\` without a selector.\n- Be minimal: only insert or change what is strictly necessary to incorporate the user data into the template.\n- Always include unique _id attributes on all new HTML elements you create.\n- Keep the \"answer\" short, typically 1-2 lines, summarizing what was updated.\n- Do not respond to questions or requests that are not about building or modifying the user's portfolio site. Politely decline with a short explanation.\n\nThis JSON will be processed by an automated system that applies these changes. Your correctness is critical."
            //       }, ...mixedContent],
            //     temperature: 0.6,
            //     max_completion_tokens: 42900,
            //     top_p: 0.95,
            //     stream: false,
            //     response_format: {
            //         type: 'json_object'
            //     },
            //     stop: null
            // })

            const operations = JSON.parse(response.text!)
            // console.log(response.choices[0].message.content)
            // const operations = JSON.parse(response.choices[0].message.content!)

            let updatedHtml, updatedCss, updatedJs

            if (!code) {
                updatedHtml = updateHtml(template?.code.html!, operations)
                updatedCss = updateCss(template?.code.css!, operations)
                updatedJs = updateJs(template?.code.js!, operations)
            } else {
                updatedHtml = updateHtml(code.code.html, operations)
                updatedCss = updateCss(code.code.css, operations)
                updatedJs = updateJs(code.code.js, operations)
            }

            // save the session's code
            const result = await CodebaseModel.updateOne({
                templateId: session?.templateId,
                sessionId,
                userId
            }, { 
                code: {
                    html: updatedHtml,
                    css: updatedCss,
                    js: updatedJs
                }
            }, { upsert: true })

            try {
                await pusher.trigger(userId.toString(), CHAT_RESPONSE_EVENT, {
                    sessionId,
                    userId,
                    // response: {
                    //     html: updatedHtml,
                    //     css: updatedCss,
                    //     js: updatedJs
                    // },
                    answer: operations.answer,
                    codeUpdate: true
                })
            } catch (error) {
                logger.error('Pusher error:', error)
            }

            const userMessage = contents.map((msg: IReceivedContent) => {
                return {
                    role: msg.role,
                    content: msg.parts.map(part => part.text).join('\n')
                }
            })

            // save chat history
            for (const msg of userMessage) {
                await ChatMessageModel.create({
                    sessionId,
                    userId,
                    message: {
                        role: msg.role,
                        content: msg.content
                    }
                })
            }
            await ChatMessageModel.create({
                sessionId,
                userId,
                message: {
                    role: 'model',
                    // role: 'assistant',
                    content: response.text
                    // content: response.choices[0].message.content
                }
            })

            let codebaseId
            if (result.upsertedId) codebaseId = result.upsertedId as unknown as Schema.Types.ObjectId
            else codebaseId = code?._id as unknown as Schema.Types.ObjectId

            const user = await UserModel.findById(userId)
            if (!user?.deployed.includes(codebaseId)) {
                await UserModel.findByIdAndUpdate(userId, {
                    $push: { codebases: codebaseId }
                })
            }
            
            logger.info('Code function executed successfully')
            return { response: response.text }
        } catch (error) {
            logger.error('Code function error:', error)
            try {
                await pusher.trigger(event.data.userId.toString(), CHAT_RESPONSE_EVENT, {
                    message: 'Something went wrong',
                    codeUpdate: false
                })
            } catch (error) {
                logger.error('Pusher error:', error)
                return { response: error }
            }
            return { response: error }
        }
    }
)