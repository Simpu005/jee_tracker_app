
import { GoogleGenAI, Type } from "@google/genai";
import { AiSubjectReport, SubjectData, SubjectName } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const studyLogSchema = {
    type: Type.OBJECT,
    properties: {
        updates: {
            type: Type.ARRAY,
            description: "List of chapters studied, with updates to their data.",
            items: {
                type: Type.OBJECT,
                properties: {
                    subject: { type: Type.STRING, description: "Must be one of 'Physics', 'Chemistry', or 'Mathematics'." },
                    chapter: { type: Type.STRING },
                    questionsSolved: { type: Type.INTEGER, description: "Number of new questions solved." },
                    confidence: { type: Type.INTEGER, description: "New confidence level from 1 (low) to 5 (high)." },
                },
                required: ["subject", "chapter", "questionsSolved", "confidence"],
            },
        },
        newTodos: {
            type: Type.ARRAY,
            description: "List of new to-do items for the next day.",
            items: {
                type: Type.OBJECT,
                properties: {
                    subject: { type: Type.STRING, description: "Must be one of 'Physics', 'Chemistry', or 'Mathematics'." },
                    task: { type: Type.STRING },
                },
                required: ["subject", "task"],
            },
        },
        feedback: {
            type: Type.STRING,
            description: "A short, encouraging, and analytical feedback paragraph for the student based on their log.",
        },
    },
    required: ["updates", "newTodos", "feedback"],
};

const subjectReportSchema = {
    type: Type.OBJECT,
    properties: {
        mostStudiedChapter: { type: Type.STRING, description: "Chapter with the most study sessions." },
        leastStudiedChapter: { type: Type.STRING, description: "Chapter studied longest ago or with fewest sessions." },
        overallAnalysis: { type: Type.STRING, description: "A paragraph of analysis and suggestions for improvement for this subject." },
    },
    required: ["mostStudiedChapter", "leastStudiedChapter", "overallAnalysis"],
};

const todoUpdateSchema = {
    type: Type.OBJECT,
    properties: {
        updateFound: { type: Type.BOOLEAN, description: "Set to true if study progress data was found, otherwise false." },
        chapter: { type: Type.STRING, description: "The name of the chapter studied. Required if updateFound is true." },
        questionsSolved: { type: Type.INTEGER, description: "Number of new questions solved. Estimate if not specified but implied. Required if updateFound is true." },
        confidence: { type: Type.INTEGER, description: "New confidence level from 1 (low) to 5 (high). Estimate if not specified. Required if updateFound is true." },
    },
    required: ["updateFound"],
};


export const processStudyLog = async (logText: string): Promise<any> => {
    const prompt = `You are an expert JEE study coach. A student has provided a log of their study day. Your task is to analyze this log, extract structured data, and provide encouraging feedback. The user's input is: "${logText}". Please be consistent and accurate. Extract all mentioned chapters and todos.

    Follow these rules strictly:
    1. Identify every chapter mentioned and the subject it belongs to (Physics, Chemistry, Mathematics).
    2. Extract the number of questions solved for each chapter. If not specified, estimate a reasonable number like 15.
    3. Extract the confidence level for each chapter. If not specified, estimate it based on the user's tone.
    4. Identify all tasks for a future to-do list and categorize them by subject.
    5. Generate a warm, motivational feedback message.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: studyLogSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error processing study log with Gemini:", error);
        return {
            updates: [],
            newTodos: [],
            feedback: "I had some trouble analyzing your log. Please try again with a bit more detail, like 'I solved 20 questions in Kinematics and my confidence is now 4 out of 5'."
        };
    }
};

export const generateSubjectReport = async (subjectName: SubjectName, subjectData: SubjectData): Promise<AiSubjectReport> => {
    const prompt = `You are an expert JEE study coach. Here is the study data for a student in ${subjectName}: ${JSON.stringify(subjectData)}.
    
    Analyze this data to identify the most and least studied chapters and provide an overall analysis.
    - "Most studied" is the chapter with the highest 'studySessions' count.
    - "Least studied" is the chapter with the oldest 'lastStudied' date or lowest 'studySessions'.
    - The overall analysis should be concise, highlight strengths (high confidence chapters), and suggest which of the least studied chapters to focus on next.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: subjectReportSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating subject report with Gemini:", error);
        return {
            mostStudiedChapter: "N/A",
            leastStudiedChapter: "N/A",
            overallAnalysis: "Could not generate AI analysis at this time. Please check your data and try again."
        };
    }
};

export const getUpdateFromTodo = async (task: string): Promise<any | null> => {
    const prompt = `Analyze this to-do item: "${task}".
    Your goal is to extract specific study progress.

    1.  Look for a chapter name, number of questions solved, and a confidence level (1-5).
    2.  If a chapter is mentioned but no numbers, estimate reasonably. For example, 'Revise Kinematics' could imply solving 10 questions with a confidence of 3. 'Start Complex Numbers' could imply 5 questions and confidence 2.
    3.  If the task is generic (e.g., 'Review notes', 'Watch lecture'), set 'updateFound' to false and do not return other fields.
    4.  Return the data in the specified JSON format.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: todoUpdateSchema,
            },
        });
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        if (result.updateFound) {
            return result;
        }
        return null;
    } catch (error) {
        console.error("Error processing todo with Gemini:", error);
        return null;
    }
};
