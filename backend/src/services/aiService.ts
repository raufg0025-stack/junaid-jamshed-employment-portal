import { aiConfig, AI_PROMPTS } from '../config/ai';
import { AIAnalysisResult, ResumeParseResult } from '../types';

/**
 * Call Ollama API for text generation
 */
async function callOllama(prompt: string, systemPrompt?: string): Promise<string> {
  try {
    const response = await fetch(`${aiConfig.ollamaBaseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: aiConfig.model,
        prompt,
        system: systemPrompt || '',
        stream: false,
        options: {
          temperature: aiConfig.temperature,
          top_p: aiConfig.topP,
          num_predict: aiConfig.maxTokens,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response || '';
  } catch (error) {
    console.error('Ollama call failed:', error);
    throw error;
  }
}

/**
 * Get embeddings for text using Ollama
 */
async function getEmbeddings(text: string): Promise<number[]> {
  try {
    const response = await fetch(`${aiConfig.ollamaBaseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: aiConfig.embeddingModel,
        prompt: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`Embedding API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.embedding || [];
  } catch (error) {
    console.error('Embedding generation failed:', error);
    return [];
  }
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Extract keywords from text
 */
function extractKeywords(text: string): string[] {
  const commonWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could',
    'shall', 'should', 'may', 'might', 'this', 'that', 'these', 'those',
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'they',
    'their', 'them', 'its', 'his', 'her', 'not', 'no', 'nor', 'so', 'if',
    'about', 'just', 'also', 'very', 'too', 'really',
  ]);

  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s#+]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.has(word))
    .reduce((unique: string[], word) => {
      if (!unique.includes(word)) unique.push(word);
      return unique;
    }, []);
}

/**
 * Analyze resume content against job requirements
 */
export async function analyzeResumeForJob(
  resumeContent: string,
  job: { title: string; required_skills: string[]; [key: string]: any }
): Promise<AIAnalysisResult | null> {
  try {
    const prompt = `
Job Title: ${job.title}
Required Skills: ${(job.required_skills || []).join(', ')}

Resume Content:
${resumeContent.substring(0, 3000)}

${AI_PROMPTS.resumeAnalysis}
`;

    const response = await callOllama(prompt);

    // Try to parse JSON from response
    let analysis: any = {};
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      }
    } catch {
      // Fallback: extract structured data from text response
      analysis = parseAnalysisFromText(response);
    }

    return {
      matchScore: analysis.matchScore || analysis.overallScore || 0,
      skillMatch: analysis.skillMatch || analysis.skillsMatch || 0,
      experienceMatch: analysis.experienceMatch || 0,
      educationMatch: analysis.educationMatch || 0,
      matchedSkills: analysis.matchedSkills || [],
      missingSkills: analysis.missingSkills || analysis.skillGaps || [],
      suggestions: analysis.suggestions || analysis.recommendations || [],
      strengths: analysis.strengths || [],
      weaknesses: analysis.weaknesses || analysis.areasForImprovement || [],
      recommendation: analysis.recommendation || '',
    };
  } catch (error) {
    console.error('Resume analysis error:', error);
    return null;
  }
}

/**
 * Generate interview questions based on job and resume
 */
export async function generateInterviewQuestions(job: any, resumeContent?: string): Promise<any[]> {
  try {
    const prompt = `
Job Title: ${job.title}
Job Description: ${(job.description || '').substring(0, 1000)}
Required Skills: ${(job.required_skills || []).join(', ')}

${resumeContent ? `Candidate Resume:\n${resumeContent.substring(0, 1000)}` : 'No resume provided.'}

${AI_PROMPTS.interviewQuestions}
`;

    const response = await callOllama(prompt);
    let questions: any[] = [];

    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      }
    } catch {
      // Parse from text
      const lines = response.split('\n').filter(l => l.trim());
      questions = lines.map((line, i) => ({
        id: i + 1,
        question: line.replace(/^\d+[\.\)]\s*/, ''),
        type: i < 5 ? 'technical' : i < 8 ? 'behavioral' : 'situational',
        difficulty: i < 3 ? 'hard' : i < 6 ? 'medium' : 'easy',
      }));
    }

    return questions;
  } catch (error) {
    console.error('Interview questions error:', error);
    return [];
  }
}

/**
 * Rank candidates for a job using AI
 */
export async function rankCandidates(
  candidates: { id: string; name: string; skills: string[]; experience_years: number; education: string[]; atsScore: number }[],
  job: any
): Promise<{ applicationId: string; rank: number; score: number }[] | null> {
  try {
    // Use rule-based scoring as primary method for reliability
    const scored = candidates.map(c => {
      const skillScore = calculateSkillScore(c.skills, job.required_skills || []);
      const expScore = Math.min((c.experience_years / Math.max(parseInt(job.experience_required) || 3, 1)) * 100, 100);
      const eduScore = calculateEducationScore(c.education, job.education_required || '');
      const atsScore = c.atsScore || 50;

      const totalScore = Math.round(
        skillScore * 0.40 + expScore * 0.30 + eduScore * 0.20 + atsScore * 0.10
      );

      return { applicationId: c.id, score: Math.min(totalScore, 100) };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.map((s, i) => ({ ...s, rank: i + 1 }));
  } catch (error) {
    console.error('Candidate ranking error:', error);
    return null;
  }
}

/**
 * Calculate skill match percentage
 */
function calculateSkillScore(candidateSkills: string[], requiredSkills: string[]): number {
  if (!requiredSkills.length) return 100;
  if (!candidateSkills.length) return 0;

  const cSkills = candidateSkills.map(s => s.toLowerCase());
  const rSkills = requiredSkills.map(s => s.toLowerCase());

  const matched = rSkills.filter(s => cSkills.some(cs => cs.includes(s) || s.includes(cs)));
  return Math.round((matched.length / rSkills.length) * 100);
}

/**
 * Calculate education score
 */
function calculateEducationScore(candidateEducation: string[], requiredEducation: string): number {
  if (!requiredEducation) return 100;
  if (!candidateEducation.length) return 30;

  const eduLevels = ['high school', 'associate', 'bachelor', 'master', 'phd', 'doctorate'];
  const reqLevel = eduLevels.findIndex(e => requiredEducation.toLowerCase().includes(e));
  const candLevel = Math.max(...candidateEducation.map(e =>
    eduLevels.findIndex(el => e.toLowerCase().includes(el))
  ));

  if (candLevel >= reqLevel) return 100;
  if (candLevel === reqLevel - 1) return 70;
  return 40;
}

/**
 * Get job recommendations based on candidate profile
 */
export async function getJobRecommendations(
  profile: any,
  resume: any,
  availableJobs: any[]
): Promise<any[]> {
  try {
    const userSkills = (profile.skills || []).map((s: string) => s.toLowerCase());
    const userExperience = profile.experience_years || 0;

    const scoredJobs = availableJobs.map(job => {
      const requiredSkills = (job.required_skills || []).map((s: string) => s.toLowerCase());
      const preferredSkills = (job.preferred_skills || []).map((s: string) => s.toLowerCase());

      const matchedRequired = requiredSkills.filter(s =>
        userSkills.some(us => us.includes(s) || s.includes(us))
      );
      const matchedPreferred = preferredSkills.filter(s =>
        userSkills.some(us => us.includes(s) || s.includes(us))
      );

      const skillScore = requiredSkills.length > 0
        ? (matchedRequired.length / requiredSkills.length) * 60
        : 30;

      const preferredScore = preferredSkills.length > 0
        ? (matchedPreferred.length / preferredSkills.length) * 20
        : 10;

      const expRequired = parseInt(job.experience_required) || 0;
      const expScore = expRequired > 0
        ? Math.min((userExperience / expRequired), 2) * 10
        : 10;

      const totalScore = Math.min(Math.round(skillScore + preferredScore + expScore), 100);

      return {
        jobId: job.id,
        matchScore: totalScore,
        reasons: {
          matchedSkills: matchedRequired,
          matchedPreferred,
          experienceMatch: Math.min(Math.round((userExperience / Math.max(expRequired, 1)) * 100), 100),
          skillCoverage: requiredSkills.length > 0
            ? Math.round((matchedRequired.length / requiredSkills.length) * 100)
            : 0,
        },
      };
    });

    return scoredJobs
      .filter(j => j.matchScore >= 30)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);
  } catch (error) {
    console.error('Job recommendations error:', error);
    return [];
  }
}

/**
 * Get career advice from AI
 */
export async function getCareerAdvice(message: string, context: any): Promise<string> {
  try {
    const systemPrompt = AI_PROMPTS.careerChatbot;
    const prompt = `
Context:
- User Role: ${context.role || 'candidate'}
- Skills: ${(context.skills || []).join(', ')}
- Experience: ${context.experience_years || 0} years

User Message: ${message}

Provide helpful, professional career advice.
`;

    const response = await callOllama(prompt, systemPrompt);
    return response || 'I apologize, but I am unable to provide advice at this moment. Please try again later.';
  } catch (error) {
    console.error('Career advice error:', error);
    return 'I apologize, but I am experiencing technical difficulties. Please try again later.';
  }
}

/**
 * Analyze skill gap between candidate skills and job requirements
 */
export function analyzeSkillGap(
  candidateSkills: string[],
  requiredSkills: string[],
  preferredSkills: string[]
) {
  const cSkills = candidateSkills.map(s => s.toLowerCase());
  const rSkills = requiredSkills.map(s => s.toLowerCase());
  const pSkills = preferredSkills.map(s => s.toLowerCase());

  const matchedRequired = rSkills.filter(s => cSkills.includes(s));
  const missingRequired = rSkills.filter(s => !cSkills.includes(s));
  const matchedPreferred = pSkills.filter(s => cSkills.includes(s));
  const missingPreferred = pSkills.filter(s => !cSkills.includes(s));

  const totalRequiredScore = rSkills.length > 0
    ? Math.round((matchedRequired.length / rSkills.length) * 100)
    : 100;

  const totalPreferredScore = pSkills.length > 0
    ? Math.round((matchedPreferred.length / pSkills.length) * 100)
    : 100;

  return {
    requiredSkills: {
      matched: matchedRequired,
      missing: missingRequired,
      score: totalRequiredScore,
    },
    preferredSkills: {
      matched: matchedPreferred,
      missing: missingPreferred,
      score: totalPreferredScore,
    },
    overallScore: Math.round((totalRequiredScore + totalPreferredScore) / 2),
    recommendations: missingRequired.map(skill => ({
      skill,
      priority: 'high',
      suggestion: `Consider learning ${skill} through online courses or certifications.`,
    })),
  };
}

/**
 * Parse analysis from unstructured text response
 */
function parseAnalysisFromText(text: string): any {
  const result: any = {};

  const scoreMatch = text.match(/(?:match\s*score|overall\s*score|score)[:\s]*(\d+)/i);
  if (scoreMatch) result.matchScore = parseInt(scoreMatch[1]);

  const skillsMatch = text.match(/(?:skills?\s*match|skills?\s*score)[:\s]*(\d+)/i);
  if (skillsMatch) result.skillMatch = parseInt(skillsMatch[1]);

  const expMatch = text.match(/(?:experience\s*match|experience\s*score)[:\s]*(\d+)/i);
  if (expMatch) result.experienceMatch = parseInt(expMatch[1]);

  const eduMatch = text.match(/(?:education\s*match|education\s*score)[:\s]*(\d+)/i);
  if (eduMatch) result.educationMatch = parseInt(eduMatch[1]);

  // Extract matched skills
  const matchedSection = text.match(/(?:matched\s*skills?|skills?\s*matched)[:\s]*((?:[\w+#.]+\s*(?:,\s*|$))+)/i);
  if (matchedSection) {
    result.matchedSkills = matchedSection[1].split(',').map((s: string) => s.trim()).filter(Boolean);
  }

  // Extract missing skills
  const missingSection = text.match(/(?:missing\s*skills?|skills?\s*gaps?|gaps?)[:\s]*((?:[\w+#.]+\s*(?:,\s*|$))+)/i);
  if (missingSection) {
    result.missingSkills = missingSection[1].split(',').map((s: string) => s.trim()).filter(Boolean);
  }

  return result;
}

/**
 * Parse resume and extract structured information
 */
export async function parseResume(content: string): Promise<ResumeParseResult> {
  const keywords = extractKeywords(content);
  const skills = detectSkills(keywords);

  return {
    skills,
    experience: extractExperienceSections(content),
    education: extractEducationSections(content),
    summary: content.substring(0, 500).trim(),
    keywords,
    atsScore: calculateATSScore(content, skills),
  };
}

/**
 * Detect skills from keywords using common tech skill patterns
 */
function detectSkills(keywords: string[]): string[] {
  const commonSkills = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift',
    'react', 'angular', 'vue', 'node', 'express', 'django', 'flask', 'spring',
    'html', 'css', 'sass', 'less', 'tailwind', 'bootstrap',
    'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git',
    'agile', 'scrum', 'kanban', 'jira', 'confluence',
    'machine learning', 'deep learning', 'nlp', 'computer vision',
    'tensorflow', 'pytorch', 'keras', 'scikit-learn',
    'data analysis', 'data science', 'statistics', 'excel',
    'project management', 'leadership', 'communication', 'teamwork',
    'adobe', 'photoshop', 'illustrator', 'figma', 'sketch',
    'seo', 'sem', 'marketing', 'content', 'social media',
    'sales', 'negotiation', 'crm', 'customer service',
    'accounting', 'finance', 'audit', 'compliance', 'risk management',
  ];

  return keywords.filter(k => commonSkills.some(s => k.includes(s) || s.includes(k)));
}

/**
 * Extract experience sections from resume
 */
function extractExperienceSections(content: string): any[] {
  const sections: any[] = [];
  const lines = content.split('\n');
  let currentSection: any = null;

  for (const line of lines) {
    const expMatch = line.match(/(\d{4})\s*[-–to]+\s*(\d{4}|present|current)\s*[-:]*\s*(.+)/i);
    if (expMatch) {
      if (currentSection) sections.push(currentSection);
      currentSection = {
        startYear: expMatch[1],
        endYear: expMatch[2],
        title: expMatch[3].trim(),
        description: '',
      };
    } else if (currentSection && line.trim()) {
      currentSection.description += line.trim() + ' ';
    }
  }
  if (currentSection) sections.push(currentSection);

  return sections;
}

/**
 * Extract education sections from resume
 */
function extractEducationSections(content: string): any[] {
  const sections: any[] = [];
  const eduPatterns = [
    /(bachelor|master|phd|doctorate|associate|diploma|certificate)\s*(?:'?s\s*)?(?:degree\s*)?in\s+(.+?)(?:\s*[-–(]|\s*$)/i,
    /(bs|ba|ms|ma|phd|mba)\s+(?:in\s+)?(.+?)(?:\s*[-–(]|\s*$)/i,
  ];

  const lines = content.split('\n');
  for (const line of lines) {
    for (const pattern of eduPatterns) {
      const match = line.match(pattern);
      if (match) {
        sections.push({
          degree: match[1],
          field: match[2].trim(),
          raw: line.trim(),
        });
        break;
      }
    }
  }

  return sections;
}

/**
 * Calculate ATS (Applicant Tracking System) score
 */
function calculateATSScore(content: string, skills: string[]): number {
  let score = 0;

  // Length check (good resumes are 400-800 words)
  const wordCount = content.split(/\s+/).length;
  if (wordCount >= 400) score += 20;
  else if (wordCount >= 200) score += 10;

  // Skills presence
  score += Math.min(skills.length * 5, 30);

  // Experience keywords
  const expKeywords = ['experience', 'worked', 'managed', 'developed', 'led', 'created', 'implemented'];
  const hasExpKeywords = expKeywords.filter(k => content.toLowerCase().includes(k));
  score += Math.min(hasExpKeywords.length * 5, 25);

  // Education mention
  const eduKeywords = ['education', 'bachelor', 'master', 'phd', 'university', 'college', 'degree'];
  if (eduKeywords.some(k => content.toLowerCase().includes(k))) {
    score += 15;
  }

  // Contact info
  const emailMatch = content.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = content.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  if (emailMatch) score += 5;
  if (phoneMatch) score += 5;

  return Math.min(score, 100);
}
