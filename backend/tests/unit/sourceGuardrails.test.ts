import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const BACKEND_ROOT = path.resolve(import.meta.dirname, '../..');
const SRC_ROOT = path.join(BACKEND_ROOT, 'src');
const MAX_LINES = 300;

function collectTypeScriptFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...collectTypeScriptFiles(fullPath));
    } else if (entry.endsWith('.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractImportSpecifiers(content: string): string[] {
  const specifiers: string[] = [];
  const pattern = /(?:import|export)\s+(?:type\s+)?[\s\S]*?\s+from\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content)) !== null) {
    if (match[1]) {
      specifiers.push(match[1]);
    }
  }
  return specifiers;
}

describe('backend source guardrails', () => {
  const allSrcFiles = collectTypeScriptFiles(SRC_ROOT);

  it('keeps every backend/src TypeScript file at or under 300 lines', () => {
    const offenders = allSrcFiles
      .map((file) => {
        const lines = readFileSync(file, 'utf8').replace(/\n$/, '').split('\n').length;
        return { path: path.relative(BACKEND_ROOT, file), lines };
      })
      .filter((item) => item.lines > MAX_LINES);

    expect(offenders).toEqual([]);
  });

  it('keeps domain/ completely pure (no external libs, node built-ins, or outer layers)', () => {
    const domainFiles = collectTypeScriptFiles(path.join(SRC_ROOT, 'domain'));
    const violations: string[] = [];

    for (const file of domainFiles) {
      const content = readFileSync(file, 'utf8');
      for (const spec of extractImportSpecifiers(content)) {
        const isAllowed = spec.startsWith('@domain/') || spec.startsWith('./') || spec.startsWith('../');
        if (!isAllowed || spec.includes('application/') || spec.includes('infrastructure/') || spec.includes('presentation/')) {
          violations.push(`${path.relative(BACKEND_ROOT, file)} -> ${spec}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('restricts application/ imports strictly to @domain/* or @application/*', () => {
    const appFiles = collectTypeScriptFiles(path.join(SRC_ROOT, 'application'));
    const violations: string[] = [];

    for (const file of appFiles) {
      const content = readFileSync(file, 'utf8');
      for (const spec of extractImportSpecifiers(content)) {
        const isAllowed =
          spec.startsWith('@domain/') ||
          spec.startsWith('@application/') ||
          spec.startsWith('./') ||
          spec.startsWith('../');
        if (
          !isAllowed ||
          spec.includes('infrastructure/') ||
          spec.includes('presentation/')
        ) {
          violations.push(`${path.relative(BACKEND_ROOT, file)} -> ${spec}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
