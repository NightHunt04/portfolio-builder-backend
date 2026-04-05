import { GoogleGenAI } from '@google/genai'
import { THINKING_BUDGET } from '../constants/constants'
import { CODE_AGENT_SYSTEM_PROMPT } from '../constants/prompts'

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

export const config = {
    responseMimeType: 'application/json',
    thinkingConfig: {
        thinkingBudget: THINKING_BUDGET
    },
    systemInstruction: [{
        text: CODE_AGENT_SYSTEM_PROMPT,
    }]
}