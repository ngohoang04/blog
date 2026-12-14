// Import articles from a JSON file into Vietnam Decoded through the public API.
//
// Usage (from the backend folder, Node 18+):
//   API_URL=https://your-api.example.com ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... \
//     node scripts/import-posts.js path/to/posts.json [--publish]
//
// Each entry in the JSON array may contain: title, excerpt, content, category,
// readTime, thumbnail, originalLang, titleAlt, excerptAlt, contentAlt.
// Posts are created as drafts unless --publish is passed, so they can be
// reviewed in /admin before going live. A post whose title already exists is skipped.

import fs from 'fs';

const [, , file, flag] = process.argv;
const { API_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!file || !API_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Usage: API_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/import-posts.js posts.json [--publish]');
  process.exit(1);
}

const base = API_URL.replace(/\/+$/, '') + '/api';
const status = flag === '--publish' ? 'published' : 'draft';

const request = async (path, options = {}, token) => {
  const res = await fetch(base + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${options.method || 'GET'} ${path} failed (${res.status}): ${body.message || ''}`);
  return body;
};

const main = async () => {
  const posts = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { token } = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
  });

  const existing = await request('/posts?includeDrafts=true&limit=500', {}, token);
  const titles = new Set((existing.posts || []).map(p => p.title));

  for (const post of posts) {
    if (titles.has(post.title)) {
      console.log(`skip (exists): ${post.title}`);
      continue;
    }
    const created = await request('/posts', {
      method: 'POST',
      body: JSON.stringify({ originalLang: 'en', ...post, status })
    }, token);
    console.log(`created [${status}] ${created.slug}`);
  }
};

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
