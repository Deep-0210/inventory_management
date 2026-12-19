import fs from 'node:fs';
import process from 'node:process';

const token = process.env.GOOGLE_SITE_VERIFICATION?.trim();
if (token) {
  if (!/^[\w-]+$/.test(token)) {
    throw new Error('Set GOOGLE_SITE_VERIFICATION to the content value only.');
  }
  const file = 'build/index.html';
  const html = fs.readFileSync(file, 'utf8');
  const tag = `<meta name="google-site-verification" content="${token}">`;
  fs.writeFileSync(file, html.replace('</head>', tag + '</head>'));
}
