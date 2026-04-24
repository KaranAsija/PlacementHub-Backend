const { GoogleGenerativeAI } = require('@google/generative-ai');

const evaluateResume = async (resumeText, jobRequirements) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is not defined in environment variables');
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `
You are an expert AI resume reviewer.
Evaluate the following resume text against the provided job requirements.

Job Requirements: ${jobRequirements.join(', ')}

Resume Text:
${resumeText}

Return your response ONLY as a JSON object, with exactly these two keys:
1. "matchScore": A number from 0 to 100 representing how well the resume matches the requirements. Be lenient with synonyms and abbreviations (e.g. "js" is "Javascript", "ts" is "Typescript"). If a candidate has a majority of the required skills (for example, 2 out of 3), explicitly ensure the score is 50 or above so they aren't unfairly rejected by strict thresholds.
2. "missingSkills": An array of strings containing the specific skills from the job requirements that are NOT found in the resume. Keep the skill names concise.
`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();


        const jsonResult = JSON.parse(responseText);

        return {
            matchScore: typeof jsonResult.matchScore === 'number' ? jsonResult.matchScore : 0,
            missingSkills: Array.isArray(jsonResult.missingSkills) ? jsonResult.missingSkills : []
        };
    } catch (error) {
        console.error('Error evaluating resume with Gemini:', error);
        throw new Error('Gemini API evaluation failed');
    }
};

module.exports = { evaluateResume };
