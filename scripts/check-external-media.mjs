import { readFile, writeFile } from 'node:fs/promises';
const reportUrl = new URL('../docs/external-media.json', import.meta.url);
const items = JSON.parse(await readFile(reportUrl, 'utf8'));
let cursor = 0;
async function worker() {
  while (cursor < items.length) {
    const item = items[cursor++];
    try {
      let requestUrl;
      try { requestUrl = encodeURI(decodeURI(item.url)); } catch { requestUrl = encodeURI(item.url); }
      const response = await fetch(requestUrl, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
      item.status = response.status; item.ok = response.ok; item.contentType = response.headers.get('content-type');
    } catch (error) { item.status = 'error'; item.ok = false; item.error = error.message; }
  }
}
await Promise.all(Array.from({ length: 32 }, worker));
await writeFile(reportUrl, `${JSON.stringify(items, null, 2)}\n`);
console.log(`Checked ${items.length} external images; ${items.filter((item) => !item.ok).length} require review.`);
