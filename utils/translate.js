// Free translation using MyMemory API (no key needed)
// Supports chunking for long texts

const MYMEMORY_URL = 'https://api.mymemory.translated.net/get';

async function translateChunk(text, from, to) {
  if (!text || !text.trim()) return '';
  
  const url = `${MYMEMORY_URL}?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.responseStatus === 200 && data.responseData) {
    return data.responseData.translatedText;
  }
  throw new Error(data.responseData?.translatedText || 'Translation failed');
}

// Split long text into chunks (MyMemory limit ~500 chars per request)
function splitIntoChunks(text, maxLen = 450) {
  if (text.length <= maxLen) return [text];
  
  const chunks = [];
  const sentences = text.split(/(?<=[.!?。\n])\s*/);
  let current = '';
  
  for (const sentence of sentences) {
    if ((current + sentence).length > maxLen && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += (current ? ' ' : '') + sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  
  return chunks;
}

// For HTML content: extract text, translate, reconstruct
// Simple approach: translate the whole HTML (MyMemory preserves tags reasonably well)
export async function translateText(text, from = 'en', to = 'vi') {
  if (!text || !text.trim()) return '';
  
  const chunks = splitIntoChunks(text);
  const results = [];
  
  for (const chunk of chunks) {
    // Add small delay between chunks to avoid rate limiting
    if (results.length > 0) {
      await new Promise(r => setTimeout(r, 300));
    }
    const translated = await translateChunk(chunk, from, to);
    results.push(translated);
  }
  
  return results.join(' ');
}
