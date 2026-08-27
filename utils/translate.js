import * as cheerio from 'cheerio';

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

export async function translateText(htmlOrText, from = 'en', to = 'vi') {
  if (!htmlOrText || !htmlOrText.trim()) return '';

  // Check if it's likely HTML
  const isHtml = /<[a-z][\s\S]*>/i.test(htmlOrText);

  if (!isHtml) {
    // Plain text (like title or excerpt)
    if (htmlOrText.length < 450) {
      return await translateChunk(htmlOrText, from, to);
    }
    // Chunk by sentence-ish for long plain text
    const chunks = htmlOrText.match(/[^.!?\n]+[.!?\n]+/g) || [htmlOrText];
    let res = '';
    for (const chunk of chunks) {
      if (res) await new Promise(r => setTimeout(r, 200)); // Delay
      const translated = await translateChunk(chunk.trim(), from, to);
      res += translated + ' ';
    }
    return res.trim();
  }

  // HTML content (from React Quill)
  const $ = cheerio.load(htmlOrText, null, false);
  const textNodes = [];

  $('*').contents().each(function() {
    if (this.nodeType === 3 && this.nodeValue.trim()) {
      textNodes.push(this);
    }
  });

  // Translate each text node
  for (const node of textNodes) {
    const text = node.nodeValue.trim();
    if (text.length > 450) {
      // Chunk long text nodes
      const chunks = text.match(/[^.!?\n]+[.!?\n]+/g) || [text];
      let translatedText = '';
      for (const chunk of chunks) {
        if (translatedText) await new Promise(r => setTimeout(r, 200));
        translatedText += await translateChunk(chunk.trim(), from, to) + ' ';
      }
      $(node).replaceWith(translatedText.trim());
    } else {
      await new Promise(r => setTimeout(r, 200));
      const translated = await translateChunk(text, from, to);
      $(node).replaceWith(translated);
    }
  }

  return $.html();
}
