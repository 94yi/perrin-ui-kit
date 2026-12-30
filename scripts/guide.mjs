import {readFile,writeFile} from 'node:fs/promises';
const content=await readFile(new URL('../docs/agent.md',import.meta.url),'utf8');
const serialized=JSON.stringify(content).replaceAll('<','\\u003c');
await writeFile(new URL('../src/agent-guide.js',import.meta.url),
  '// Generated from docs/agent.md by scripts/guide.mjs\nexport const guide='+serialized+';\n');
