const { readFileSync, readdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const filename = readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (!filename) throw new Error('Missing .in file');

const input = readFileSync(join(inputDir, filename));
const chunks = [];
let outputLength = 0;
const lf = Buffer.from([0x0a]);

function isWhitespace(byte) {
  return byte === 0x20 || byte === 0x09 || byte === 0x0d;
}

for (let start = 0; start < input.length;) {
  const newline = input.indexOf(0x0a, start);
  const end = newline === -1 ? input.length : newline;
  let first = start;
  let last = end - 1;
  while (first < end && isWhitespace(input[first])) first++;
  while (last >= first && isWhitespace(input[last])) last--;

  if (first <= last && input[first] === 0x7b && input[last] === 0x7d) {
    try {
      const value = JSON.parse(input.toString('utf8', start, end));
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        chunks.push(input.subarray(start, end), lf);
        outputLength += end - start + 1;
      }
    } catch {
      // Malformed JSON drops only this line; keep scanning the file.
    }
  }
  start = end + 1;
}

writeFileSync(
  join(outputDir, filename.slice(0, -3) + '.out'),
  Buffer.concat(chunks, outputLength),
);
