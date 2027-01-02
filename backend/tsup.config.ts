import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/presentation/server.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  splitting: false,
  dts: false,
  tsconfig: 'tsconfig.json',
  skipNodeModulesBundle: true,
});
