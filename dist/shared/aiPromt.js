"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiSuggest = void 0;
const generative_ai_1 = require("@google/generative-ai");
let cachedModel = null;
const getModel = () => {
    const apiKey = 'AIzaSyAvBsQfwR-sy1CiZea2lDwgtt1G1hetrpI';
    if (!apiKey) {
        throw new Error('Google Generative AI API key is not configured');
    }
    if (!cachedModel) {
        const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        const modelId = 'gemini-2.0-flash';
        cachedModel = genAI.getGenerativeModel({ model: modelId });
    }
    return cachedModel;
};
const normalizeKeyword = (keyword) => keyword.replace(/^[\s\-*•\d.()]+/, '').trim();
const parseKeywords = (rawResponse) => {
    if (!rawResponse)
        return [];
    const cleaned = rawResponse
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .replace(/^\s*\[/, '[')
        .replace(/\]\s*$/, ']')
        .trim();
    try {
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
            return parsed.map((item) => normalizeKeyword(String(item))).filter(Boolean);
        }
    }
    catch {
    }
    return cleaned
        .split(/[\n,]/)
        .map((segment) => normalizeKeyword(segment))
        .filter(Boolean);
};
const aiSuggest = async (prompt) => {
    const cleanedPrompt = prompt?.trim();
    if (!cleanedPrompt) {
        throw new Error('Prompt must be a non-empty string');
    }
    const structuredPrompt = `
You are a professional SEO keyword generation AI.
Generate the top 10 relevant keywords for this topic:
"${cleanedPrompt}"

Respond ONLY in pure JSON array format, like:
["keyword1", "keyword2", "keyword3"]
No explanations, text, markdown, or code fences — JSON only.
`;
    try {
        const model = getModel();
        const result = await model.generateContent({
            contents: [
                {
                    role: 'user',
                    parts: [{ text: structuredPrompt }],
                },
            ],
        });
        const rawResponse = result.response?.text?.() ?? '';
        const keywords = parseKeywords(rawResponse);
        return keywords.slice(0, 10);
    }
    catch (error) {
        console.error('❌ Failed to generate AI suggestions:', error);
        throw new Error(error instanceof Error ? error.message : 'Unknown AI generation error');
    }
};
exports.aiSuggest = aiSuggest;
