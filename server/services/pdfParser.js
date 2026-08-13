import pdfParse from 'pdf-parse';

/**
 * Extracts raw text from a PDF buffer using pdf-parse.
 * @param {Buffer} buffer 
 * @returns {Promise<{text: string, pages: number}>}
 */
export async function extractTextFromPDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    const text = data.text ? data.text.trim() : '';
    
    if (!text || text.length < 10) {
      throw new Error('PDF appears to contain no extractable text. It might be scanned images or empty.');
    }

    return {
      text,
      pages: data.numpages || 1,
      info: data.info || {}
    };
  } catch (error) {
    console.error('PDF Parse Error:', error);
    throw new Error(error.message || 'Failed to extract text from PDF file.');
  }
}
