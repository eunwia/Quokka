import Anthropic from '@anthropic-ai/sdk';

/**
 * Clean JSON output from potential markdown backticks or commentary
 */
function cleanJsonString(str) {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '');
  }
  return cleaned.trim();
}

/**
 * Intelligent local fallback quiz generator for testing without an API key
 */
function generateFallbackQuiz(text, numQuestions = 5, questionType = 'mixed', difficulty = 'medium') {
  const sentences = text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 20 && !s.toLowerCase().includes('http'));

  if (sentences.length === 0) {
    throw new Error("The study material doesn't have enough clear sentences to generate a quiz.");
  }

  // Extract key terms or nouns
  const titleWords = text.split(/\s+/).slice(0, 5).join(' ').replace(/[^a-zA-Z0-9 ]/g, '');
  const quizTitle = titleWords ? `Quiz on ${titleWords}...` : 'Study Material Quiz';
  
  const questions = [];
  const total = Math.min(numQuestions, Math.max(sentences.length, 3));

  for (let i = 0; i < total; i++) {
    const targetSentence = sentences[i % sentences.length];
    const words = targetSentence.split(' ');
    
    // Choose a target word to blank out or turn into a question
    const keyWordIndex = words.findIndex(w => w.length > 4 && /^[a-zA-Z]+$/.test(w));
    const keyWord = keyWordIndex !== -1 ? words[keyWordIndex] : words[0];

    const currentType = questionType === 'mixed' 
      ? (i % 3 === 0 ? 'mcq' : (i % 3 === 1 ? 'true_false' : 'identification'))
      : questionType;

    if (currentType === 'mcq') {
      const distractor1 = "Incorrect Option A";
      const distractor2 = "Incorrect Option B";
      const distractor3 = "Incorrect Option C";
      
      const options = [keyWord, distractor1, distractor2, distractor3].sort(() => Math.random() - 0.5);

      questions.push({
        id: i + 1,
        type: 'mcq',
        question: `Based on your material: "${targetSentence.replace(keyWord, '________')}", which term fits best?`,
        options: options,
        correctAnswer: keyWord,
        explanation: `According to your text: "${targetSentence}", '${keyWord}' is the correct term.`
      });
    } else if (currentType === 'true_false') {
      const isTrue = i % 2 === 0;
      const statement = isTrue ? targetSentence : targetSentence.replace(keyWord, "NOT " + keyWord);

      questions.push({
        id: i + 1,
        type: 'true_false',
        question: `True or False: ${statement}`,
        options: ['True', 'False'],
        correctAnswer: isTrue ? 'True' : 'False',
        explanation: `The original text states: "${targetSentence}".`
      });
    } else {
      // Identification / Short Answer
      questions.push({
        id: i + 1,
        type: 'identification',
        question: `Fill in the missing key word from your text: "${targetSentence.replace(keyWord, '_____')}"`,
        correctAnswer: keyWord,
        explanation: `The full statement from your study notes is: "${targetSentence}".`
      });
    }
  }

  return {
    quizTitle,
    summary: `Practice quiz created from your study notes (${total} questions, ${difficulty} difficulty).`,
    questions
  };
}

/**
 * Generate Quiz via Anthropic API (Claude) or Fallback
 */
export async function generateQuizFromText({ text, numQuestions = 5, questionType = 'mixed', difficulty = 'medium', userApiKey = null }) {
  if (!text || text.trim().length < 30) {
    throw new Error('Study material is too short! Please paste or upload a document with at least 30 characters of study notes.');
  }

  const apiKey = userApiKey || process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.log('[AI Quiz Service] No Anthropic API Key provided. Using intelligent fallback quiz generator.');
    return generateFallbackQuiz(text, parseInt(numQuestions), questionType, difficulty);
  }

  try {
    const anthropic = new Anthropic({ apiKey });

    const prompt = `You are Quokka, an encouraging, friendly AI study assistant. Your goal is to help a student study efficiently.
Read the following study material carefully and generate a practice quiz based STRICTLY on its content.

Quiz Requirements:
- Number of Questions: ${numQuestions}
- Question Type: ${questionType} (if 'mixed', include a blend of 'mcq', 'true_false', and 'identification')
- Difficulty level: ${difficulty}

OUTPUT FORMAT:
Return ONLY a valid, strict raw JSON object with NO preamble, NO markdown codeblocks, NO extra text outside the JSON structure.

The JSON structure MUST follow this exact schema:
{
  "quizTitle": "Catchy short title summarizing the study material",
  "summary": "1-2 sentence friendly overview of what this quiz tests",
  "questions": [
    {
      "id": 1,
      "type": "mcq" | "true_false" | "identification",
      "question": "Clear, well-crafted question string",
      "options": ["Option A", "Option B", "Option C", "Option D"], // ONLY for 'mcq' or 'true_false' (for true_false: ["True", "False"])
      "correctAnswer": "Exact correct answer matching one of options (for MCQ/TF) or exact word/phrase (for identification)",
      "explanation": "Friendly, clear explanation of why this answer is correct based on the study material."
    }
  ]
}

Study Material:
"""
${text.slice(0, 15000)}
"""`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2500,
      temperature: 0.7,
      messages: [{ role: 'user', content: prompt }]
    });

    const contentText = response.content[0].text;
    const cleanedJson = cleanJsonString(contentText);
    const parsedQuiz = JSON.parse(cleanedJson);

    if (!parsedQuiz.questions || !Array.isArray(parsedQuiz.questions) || parsedQuiz.questions.length === 0) {
      throw new Error('AI returned an empty or invalid quiz format.');
    }

    return parsedQuiz;

  } catch (error) {
    console.error('Anthropic API Error:', error);
    if (error.status === 401 || error.message?.includes('apiKey')) {
      throw new Error('Invalid Anthropic API Key. Please check your key or try again.');
    }
    // If AI call fails, inform user gracefully or fallback
    console.warn('[AI Quiz Service] Falling back to local generator due to API error.');
    return generateFallbackQuiz(text, parseInt(numQuestions), questionType, difficulty);
  }
}
