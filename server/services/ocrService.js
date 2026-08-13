import Tesseract from 'tesseract.js';

/**
 * Extracts text from an image buffer using Tesseract OCR.
 * @param {Buffer} buffer 
 * @returns {Promise<{text: string, confidence: number}>}
 */
export async function extractTextFromImage(buffer) {
  try {
    const result = await Tesseract.recognize(
      buffer,
      'eng',
      {
        logger: m => console.log(`[OCR Progress] ${m.status}: ${(m.progress * 100).toFixed(0)}%`)
      }
    );

    const text = result.data.text ? result.data.text.trim() : '';

    if (!text || text.length < 5) {
      throw new Error('Could not recognize any clear text from the image. Please try a clearer or higher contrast photo.');
    }

    return {
      text,
      confidence: result.data.confidence
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error(error.message || 'Image OCR processing failed.');
  }
}
