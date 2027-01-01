// Refresh the Skyboard demo: build its web version and copy it to
// public/skyboard/. Nothing in Skyboard is changed except its build output.
//
//   pnpm update:skyboard [path to Skyboard]     (default: ../whiteboard)

import { execSync } from 'node:child_process';
import console from 'node:console';
import { cp, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';

const DEFAULT_SOURCE = '../whiteboard';
const TARGET = resolve('public/skyboard');

const source = resolve(process.argv[2] ?? DEFAULT_SOURCE);

execSync('npm run build:web', { cwd: source, stdio: 'inherit' });

await rm(TARGET, { recursive: true, force: true });
await cp(resolve(source, 'web'), TARGET, { recursive: true });

console.log(`Copied Skyboard from ${source} to ${TARGET}`);
