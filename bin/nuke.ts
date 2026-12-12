/* eslint-disable no-console */
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { absoluteWorkspaceRoot } from './config';

async function findNodeModules(directory: string, matches: string[]) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    // Skip hidden directories and never follow links outside the workspace.
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

    const path = join(directory, entry.name);
    if (entry.name === 'node_modules') {
      matches.push(path);
    } else {
      await findNodeModules(path, matches);
    }
  }
}

async function main() {
  const matches: string[] = [];
  await findNodeModules(absoluteWorkspaceRoot, matches);
  for (const path of matches) {
    await rm(path, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
