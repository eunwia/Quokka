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
 * Common English stop words & prompt-specified filler terms to avoid selecting as key concepts
 */
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot',
  'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each',
  'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d',
  'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i',
  'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s',
  'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or',
  'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll',
  'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs',
  'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve',
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll',
  'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while',
  'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll',
  'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves',

  // Prompt-specified filler words and common generic terms
  'important', 'system', 'example', 'thing', 'things', 'people', 'also', 'used', 'using', 'known', 'called',
  'first', 'second', 'third', 'different', 'following', 'based', 'usually', 'often', 'many', 'more', 'some',
  'type', 'types', 'part', 'parts', 'way', 'ways', 'main', 'general', 'well', 'make', 'makes', 'made', 'case',
  'cases', 'number', 'numbers', 'result', 'results', 'due', 'however', 'therefore', 'thus', 'instead', 'another',
  'various', 'certain', 'several', 'order', 'given', 'take', 'takes', 'means', 'refers', 'defined', 'occurs',
  'includes', 'consists', 'shows', 'shown', 'form', 'forms', 'term', 'terms', 'note', 'notes', 'study', 'text',
  'material', 'information', 'process', 'method', 'concept', 'definition', 'statement', 'question', 'answer'
]);

function cleanTerm(term) {
  if (!term || typeof term !== 'string') return '';
  let cleaned = term.trim().replace(/^[^\w\s]+|[^\w\s]+$/g, '');
  cleaned = cleaned.replace(/^(?:the|a|an)\s+/i, '');
  cleaned = cleaned.replace(/['’]s$/i, '').trim();
  return cleaned;
}

function isMeaningfulTerm(term) {
  const cleaned = cleanTerm(term);
  if (!cleaned || cleaned.length < 2) return false;

  // Allow numbers/years if 2 to 4 digits
  if (/^\d+$/.test(cleaned)) {
    return cleaned.length >= 2 && cleaned.length <= 4;
  }

  const words = cleaned.toLowerCase().split(/\s+/);
  const nonStop = words.filter(w => !STOP_WORDS.has(w) && w.length > 1);
  return nonStop.length > 0;
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 1. Improved candidate extraction from study text notes
 */
export function extractKeyTerms(text) {
  const candidates = new Set();
  const rawClean = text.replace(/[\r\n]+/g, ' ');

  // A. Title Case multi-word phrases (2-4 words)
  const titleCaseMatches = rawClean.match(/\b([A-Z][a-z0-9]+(?:\s+[A-Z][a-z0-9]+){1,3})\b/g) || [];
  for (const m of titleCaseMatches) {
    const cleaned = cleanTerm(m);
    if (isMeaningfulTerm(cleaned)) candidates.add(cleaned);
  }

  // B. Definition subject patterns e.g. "Photosynthesis is...", "Mitosis refers to..."
  const defSubjectMatches = rawClean.match(/\b([A-Z][A-Za-z0-9\s\-]{2,35}?)\s+(?:is|are|refers to|means|is defined as|is known as|occurs when|consists of|includes|was developed by|was discovered by)\b/gi) || [];
  for (const m of defSubjectMatches) {
    const subject = m.replace(/\s+(?:is|are|refers to|means|is defined as|is known as|occurs when|consists of|includes|was developed by|was discovered by)$/i, '');
    const cleaned = cleanTerm(subject);
    if (isMeaningfulTerm(cleaned)) candidates.add(cleaned);
  }

  // C. Multi-word technical concepts (lowercase or mixed)
  const multiWordMatches = rawClean.match(/\b([a-zA-Z]{3,15}\s+[a-zA-Z]{3,15}(?:\s+[a-zA-Z]{3,15})?)\b/g) || [];
  for (const m of multiWordMatches) {
    const cleaned = cleanTerm(m);
    if (isMeaningfulTerm(cleaned) && cleaned.includes(' ')) {
      candidates.add(cleaned);
    }
  }

  // D. Single capitalized words (Proper nouns / key concepts)
  const capMatches = rawClean.match(/\b[A-Z][a-z0-9]{3,20}\b/g) || [];
  for (const m of capMatches) {
    const cleaned = cleanTerm(m);
    if (isMeaningfulTerm(cleaned)) candidates.add(cleaned);
  }

  // E. Years and numeric dates (e.g. 1945, 1865, 2024)
  const yearMatches = rawClean.match(/\b(1[789]\d\d|20[0-2]\d)\b/g) || [];
  for (const m of yearMatches) {
    candidates.add(m);
  }

  // F. Frequent non-stop words (appearing >= 2 times, length >= 4)
  const wordFreq = {};
  const allWords = rawClean.split(/\s+/);
  for (const w of allWords) {
    const cleaned = cleanTerm(w);
    if (isMeaningfulTerm(cleaned) && cleaned.length >= 4) {
      const lower = cleaned.toLowerCase();
      wordFreq[lower] = (wordFreq[lower] || 0) + 1;
      if (wordFreq[lower] >= 2) {
        const displayWord = /^[A-Z]/.test(cleaned) ? cleaned : cleaned.toLowerCase();
        candidates.add(displayWord);
      }
    }
  }

  return Array.from(candidates);
}

/**
 * 2. Extract definition-style candidate questions from sentences
 */
export function extractDefinitionCandidates(sentences) {
  const candidates = [];

  const patterns = [
    // Pattern 1: X is [the/a/an] [process/method/concept...] [by/where/of/that...] Y
    {
      regex: /^(?:The\s+)?([A-Z0-9][A-Za-z0-9\s\-]{1,40}?)\s+(?:is|are)\s+(?:the|a|an)\s+(process|method|system|concept|mechanism|phenomenon|type|form|organ|structure|device|tool|theory|rule|law|property|state|function|component|unit|technique)\s+(?:by|where|of|that|which|for)\s+(.+)$/i,
      formatter: (m, sentence) => {
        const concept = cleanTerm(m[1]);
        const typeNoun = m[2].toLowerCase();
        const detail = m[3].trim().replace(/\.$/, '');
        return {
          concept,
          sentence,
          questionStem: `Which ${typeNoun} is described as: "${detail}"?`,
          type: 'definition'
        };
      }
    },
    // Pattern 2: X refers to / is defined as / means Y
    {
      regex: /^(?:The\s+)?([A-Z0-9][A-Za-z0-9\s\-]{1,40}?)\s+(?:refers to|is defined as|means|is known as)\s+(?:the|a|an)?\s*(.+)$/i,
      formatter: (m, sentence) => {
        const concept = cleanTerm(m[1]);
        const detail = m[2].trim().replace(/\.$/, '');
        return {
          concept,
          sentence,
          questionStem: `Which concept is defined as: "${detail}"?`,
          type: 'definition'
        };
      }
    },
    // Pattern 3: X produces / converts / causes / consists of / includes Y
    {
      regex: /^(?:The\s+)?([A-Z0-9][A-Za-z0-9\s\-]{1,40}?)\s+(produces|converts|causes|leads to|consists of|includes|occurs when|is responsible for)\s+(.+)$/i,
      formatter: (m, sentence) => {
        const concept = cleanTerm(m[1]);
        const verbPhrase = m[2].toLowerCase();
        const detail = m[3].trim().replace(/\.$/, '');
        return {
          concept,
          sentence,
          questionStem: `Which concept ${verbPhrase} ${detail}?`,
          type: 'process'
        };
      }
    },
    // Pattern 4: X was developed/discovered by Y
    {
      regex: /^(?:The\s+)?([A-Z0-9][A-Za-z0-9\s\-]{1,40}?)\s+(?:was|is)\s+(discovered|developed|created|proposed|invented)\s+by\s+([A-Z][A-Za-z0-9\s\-]+)$/i,
      formatter: (m, sentence) => {
        const concept = cleanTerm(m[1]);
        const action = m[2].toLowerCase();
        const creator = cleanTerm(m[3]);
        return {
          concept,
          sentence,
          questionStem: `Who ${action} ${concept}?`,
          customCorrectAnswer: creator,
          type: 'fact'
        };
      }
    },
    // Pattern 5: X is [a/an/the] Y (generic definition fallback)
    {
      regex: /^(?:The\s+)?([A-Z0-9][A-Za-z0-9\s\-]{1,40}?)\s+(?:is|are)\s+(?:the|a|an)\s+(.+)$/i,
      formatter: (m, sentence) => {
        const concept = cleanTerm(m[1]);
        const detail = m[2].trim().replace(/\.$/, '');
        return {
          concept,
          sentence,
          questionStem: `Which concept fits the description: "${detail}"?`,
          type: 'definition'
        };
      }
    }
  ];

  for (const sentence of sentences) {
    for (const p of patterns) {
      const match = sentence.match(p.regex);
      if (match) {
        const candidate = p.formatter(match, sentence);
        const targetConcept = candidate.customCorrectAnswer || candidate.concept;
        if (isMeaningfulTerm(targetConcept)) {
          candidates.push(candidate);
          break;
        }
      }
    }
  }

  return candidates;
}

/**
 * Extract fact & key term candidates for sentences without explicit definition verbs
 */
export function extractFactCandidates(sentences, keyTermsPool) {
  const candidates = [];

  for (const sentence of sentences) {
    const presentTerms = keyTermsPool.filter(term => {
      const regex = new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i');
      return regex.test(sentence);
    });

    if (presentTerms.length === 0) continue;

    presentTerms.sort((a, b) => b.length - a.length);
    const keyTerm = presentTerms[0];

    const yearMatch = sentence.match(/\b(1[789]\d\d|20[0-2]\d)\b/);
    if (yearMatch && isMeaningfulTerm(yearMatch[1])) {
      const year = yearMatch[1];
      const blanked = sentence.replace(year, '________');
      candidates.push({
        concept: year,
        sentence,
        questionStem: `According to your study notes, in what year did the following occur? "${blanked}"`,
        type: 'date'
      });
      continue;
    }

    const blankedSentence = sentence.replace(new RegExp(`\\b${escapeRegExp(keyTerm)}\\b`, 'i'), '________');
    candidates.push({
      concept: keyTerm,
      sentence,
      questionStem: `Which term best completes the statement: "${blankedSentence}"?`,
      type: 'fact'
    });
  }

  return candidates;
}

/**
 * 3. Generate distractors strictly from the study notes material
 */
export function generateDistractors(correctAnswer, candidatePool, sentenceContext = '', fullText = '') {
  const normCorrect = correctAnswer.trim().toLowerCase();

  let candidates = candidatePool.filter(term => {
    const norm = term.trim().toLowerCase();
    return norm !== normCorrect && isMeaningfulTerm(term);
  });

  const uniqueCandidates = [];
  const seen = new Set();
  for (const c of candidates) {
    const norm = c.trim().toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      uniqueCandidates.push(c);
    }
  }
  candidates = uniqueCandidates;

  const isCorrectYear = /^\d{4}$/.test(correctAnswer.trim());
  if (isCorrectYear) {
    const yearCandidates = candidates.filter(c => /^\d{4}$/.test(c.trim()));
    const correctYearNum = parseInt(correctAnswer.trim(), 10);
    const generatedYears = [
      (correctYearNum - 5).toString(),
      (correctYearNum + 10).toString(),
      (correctYearNum - 12).toString(),
      (correctYearNum + 3).toString()
    ];
    const pool = [...yearCandidates, ...generatedYears];
    const chosenYears = [];
    const seenY = new Set([correctAnswer.trim()]);
    for (const y of pool) {
      if (!seenY.has(y)) {
        seenY.add(y);
        chosenYears.push(y);
      }
      if (chosenYears.length === 3) break;
    }
    return chosenYears;
  }

  const isCorrectMultiWord = correctAnswer.trim().includes(' ');
  const isCorrectCapitalized = /^[A-Z]/.test(correctAnswer.trim());

  const scored = candidates.map(cand => {
    let score = 0;
    const candTrim = cand.trim();
    const isMultiWord = candTrim.includes(' ');
    const isCapitalized = /^[A-Z]/.test(candTrim);

    if (isCorrectMultiWord && isMultiWord) score += 3;
    if (!isCorrectMultiWord && !isMultiWord) score += 2;
    if (isCorrectCapitalized && isCapitalized) score += 2;

    const lenDiff = Math.abs(candTrim.length - correctAnswer.trim().length);
    if (lenDiff <= 4) score += 2;
    else if (lenDiff <= 8) score += 1;

    if (sentenceContext && sentenceContext.toLowerCase().includes(candTrim.toLowerCase())) {
      score += 2;
    }

    return { cand, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const selected = scored.slice(0, 10).map(s => s.cand);
  const shuffled = selected.sort(() => Math.random() - 0.5);
  const distractors = shuffled.slice(0, 3);

  if (distractors.length < 3 && fullText) {
    const rawWords = fullText.split(/\s+/);
    for (const w of rawWords) {
      const cleaned = cleanTerm(w);
      if (isMeaningfulTerm(cleaned) && cleaned.toLowerCase() !== normCorrect) {
        if (!distractors.includes(cleaned)) {
          distractors.push(cleaned);
        }
      }
      if (distractors.length === 3) break;
    }
  }

  return distractors;
}

/**
 * 4. Validate MCQ quality before returning
 */
export function validateMCQ(question) {
  if (!question || question.type !== 'mcq') return false;

  const { options, correctAnswer, question: qText } = question;

  if (!Array.isArray(options) || options.length !== 4) return false;

  const normalizedOptions = options.map(o => (typeof o === 'string' ? o.trim().toLowerCase() : ''));
  if (new Set(normalizedOptions).size !== 4) return false;

  if (!options.includes(correctAnswer)) return false;

  if (!isMeaningfulTerm(correctAnswer)) return false;

  const placeholderRegex = /^(?:incorrect\s+option|option\s+[abcd1234]|placeholder|dummy)/i;
  for (const opt of options) {
    if (!opt || typeof opt !== 'string' || opt.trim().length === 0) return false;
    if (placeholderRegex.test(opt.trim())) return false;
  }

  if (!qText || typeof qText !== 'string' || qText.trim().length < 10) return false;
  if (placeholderRegex.test(qText)) return false;

  return true;
}

/**
 * Intelligent local fallback quiz generator for testing without an API key
 */
export function generateFallbackQuiz(text, numQuestions = 5, questionType = 'mixed', difficulty = 'medium') {
  const sentences = text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 15 && !s.toLowerCase().includes('http'));

  if (sentences.length === 0) {
    throw new Error("The study material doesn't have enough clear sentences to generate a quiz.");
  }

  const keyTermsPool = extractKeyTerms(text);

  const defCandidates = extractDefinitionCandidates(sentences);
  const factCandidates = extractFactCandidates(sentences, keyTermsPool);

  const allCandidates = [...defCandidates, ...factCandidates];

  if (allCandidates.length === 0) {
    throw new Error("The study material doesn't contain enough meaningful concepts to generate a quiz.");
  }

  const usedConcepts = new Set();
  const usedStems = new Set();
  const questions = [];

  const targetTotal = Math.min(parseInt(numQuestions, 10) || 5, Math.max(allCandidates.length, 3));

  let candidateIdx = 0;
  let qId = 1;

  while (questions.length < targetTotal && candidateIdx < allCandidates.length * 2) {
    const cand = allCandidates[candidateIdx % allCandidates.length];
    candidateIdx++;

    const concept = cand.customCorrectAnswer || cand.concept;
    if (!isMeaningfulTerm(concept)) continue;

    if (usedConcepts.has(concept.toLowerCase()) && questions.length < allCandidates.length) {
      continue;
    }

    const currentType = questionType === 'mixed'
      ? (questions.length % 3 === 0 ? 'mcq' : (questions.length % 3 === 1 ? 'true_false' : 'identification'))
      : questionType;

    if (currentType === 'mcq') {
      const distractors = generateDistractors(concept, keyTermsPool, cand.sentence, text);

      if (distractors.length < 3) {
        continue;
      }

      const options = [concept, ...distractors].sort(() => Math.random() - 0.5);

      const mcqObj = {
        id: qId,
        type: 'mcq',
        question: cand.questionStem,
        options: options,
        correctAnswer: concept,
        explanation: `According to your study notes: "${cand.sentence}"`
      };

      if (validateMCQ(mcqObj)) {
        questions.push(mcqObj);
        usedConcepts.add(concept.toLowerCase());
        usedStems.add(cand.questionStem);
        qId++;
      }
    } else if (currentType === 'true_false') {
      const isTrue = questions.length % 2 === 0;
      let statement = cand.sentence;
      let ans = 'True';

      if (!isTrue) {
        const distractors = generateDistractors(concept, keyTermsPool, cand.sentence, text);
        if (distractors.length > 0) {
          statement = cand.sentence.replace(new RegExp(`\\b${escapeRegExp(concept)}\\b`, 'i'), distractors[0]);
          ans = 'False';
        }
      }

      questions.push({
        id: qId,
        type: 'true_false',
        question: `True or False: ${statement}`,
        options: ['True', 'False'],
        correctAnswer: ans,
        explanation: `The original text states: "${cand.sentence}"`
      });
      usedConcepts.add(concept.toLowerCase());
      usedStems.add(cand.questionStem);
      qId++;
    } else {
      const qText = cand.questionStem.replace(/^Which (?:concept|process|term|method|system) is/, 'Identify the item that is');
      questions.push({
        id: qId,
        type: 'identification',
        question: qText,
        correctAnswer: concept,
        explanation: `According to your study notes: "${cand.sentence}"`
      });
      usedConcepts.add(concept.toLowerCase());
      usedStems.add(cand.questionStem);
      qId++;
    }
  }

  if (questions.length === 0) {
    throw new Error("Could not extract enough valid questions from the provided study material.");
  }

  const topTerms = keyTermsPool.filter(t => !/^\d+$/.test(t)).slice(0, 3);
  const quizTitle = topTerms.length > 0
    ? `Quiz on ${topTerms.join(', ')}`
    : 'Study Notes Practice Quiz';

  return {
    quizTitle,
    summary: `Practice quiz created from your study notes (${questions.length} questions, ${difficulty} difficulty).`,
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
    console.warn('[AI Quiz Service] Falling back to local generator due to API error.');
    return generateFallbackQuiz(text, parseInt(numQuestions), questionType, difficulty);
  }
}
