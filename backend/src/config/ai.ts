import dotenv from 'dotenv';
dotenv.config();

export const aiConfig = {
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  model: process.env.OLLAMA_MODEL || 'llama3',
  embeddingModel: process.env.OLLAMA_EMBEDDING_MODEL || 'nomic-embed-text',
  maxTokens: 2048,
  temperature: 0.3,
  topP: 0.9,
};

export const AI_PROMPTS = {
  resumeAnalysis: `
    Analyze the following resume content and job requirements.
    Provide a detailed analysis including:
    1. Overall match score (0-100)
    2. Skills match percentage
    3. Experience match percentage
    4. Education match percentage
    5. Matched skills
    6. Missing skills (skill gaps)
    7. Key strengths
    8. Areas for improvement
    9. Specific recommendations for the candidate
    10. ATS compatibility score

    Format the response as a structured JSON object.
  `,

  interviewQuestions: `
    Based on the following job description and candidate resume,
    generate 10 relevant interview questions:
    5 technical questions related to required skills
    3 behavioral questions
    2 situational questions

    For each question, provide:
    - The question
    - What to look for in the answer
    - Difficulty level (easy/medium/hard)
  `,

  candidateRanking: `
    You are an AI recruitment assistant. Rank the following candidates
    for the given job position based on:
    1. Skills relevance (40% weight)
    2. Experience relevance (30% weight)
    3. Education relevance (20% weight)
    4. Overall fit (10% weight)

    Provide a numerical score (0-100) for each candidate and a brief explanation.
  `,

  jobRecommendation: `
    Based on the candidate's profile, skills, experience, and preferences,
    recommend suitable job positions. For each recommendation, provide:
    - Match score (0-100)
    - Reasons for recommendation
    - Skill alignment analysis
    - Career growth potential
  `,

  careerChatbot: `
    You are an AI career assistant for Junaid Jamshed Employment Portal.
    Help candidates with:
    - Career advice
    - Resume improvement tips
    - Interview preparation
    - Job search strategies
    - Skill development recommendations

    Be professional, supportive, and provide actionable advice.
  `,
};
