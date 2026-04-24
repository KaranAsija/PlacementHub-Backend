const axios = require('axios');
const pdfParse = require('pdf-parse');

const extractTextFromPDF = async (pdfUrl) => {
    try {
        const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
        const data = await pdfParse(response.data);
        return data.text;
    } catch (error) {
        console.error('Error extracting text from PDF:', error);
        throw new Error('Failed to parse resume PDF');
    }
};

module.exports = { extractTextFromPDF };
