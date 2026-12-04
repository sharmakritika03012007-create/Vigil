// Guards the design-system rule: colours live in src/styles/tokens.css only.
// Scans every .css and .tsx file under src/ (except tokens.css) for raw hex colours.
// Add the comment "allow-hex" to a line to exempt it. Exits with code 1 if any are found.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(process.cwd(), 'src');
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const hits = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (!/\.(css|tsx)$/.test(name) || name === 'tokens.css') continue;
    readFileSync(path, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (line.includes('allow-hex')) return;
        for (const match of line.matchAll(HEX)) {
          hits.push(`${relative(process.cwd(), path)}:${i + 1}  ${match[0]}`);
        }
      });
  }
}

try {
  walk(root);
} catch {
  console.log('No src/ folder yet: nothing to check.');
  process.exit(0);
}

if (hits.length) {
  console.error('Raw hex colours found. Use a variable from src/styles/tokens.css instead (var(--lamp), var(--bone), ...):');
  for (const h of hits) console.error(`  ${h}`);
  process.exit(1);
}
console.log('OK: no raw hex colours outside tokens.css.');
