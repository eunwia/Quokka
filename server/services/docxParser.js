import mammoth from 'mammoth';

/**
 * Extracts raw text from a DOCX buffer using mammoth.
 * @param {Buffer} buffer 
 * @returns {Promise<{text: string}>}
 */
export async function extractTextFromDocx(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value ? result.value.trim() : '';

    if (!text || text.length < 10) {
      throw new Error('Word document contains little or no text content.');
    }

    return {
      text,
      warnings: result.messages || []
    };
  } catch (error) {
    console.error('Docx Parse Error:', error);
    throw new Error(error.message || 'Failed to parse Word document.');
  }
}
