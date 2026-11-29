import { cpSync, globSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { compile } from 'sass';
import { defineConfig as defineViteConfig, mergeConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import { defineConfig as defineVitestConfig } from 'vitest/config';

// Published compiled only (`compileBase`), so the source isn't copied.
const BASE_STYLES = join('src', 'base', 'base.scss');

const copyStyles = (): Plugin => ({
  name: 'namui:copy-styles',
  apply: 'build',
  writeBundle(): void {
    cpSync('src', 'dist', {
      recursive: true,
      filter: (source) =>
        source !== BASE_STYLES &&
        (statSync(source).isDirectory() || source.endsWith('.scss') || source.endsWith('.css')),
    });
    // The fonts entry (`@namui/core/fonts`) is published as it is: the stylesheet, the font
    // files and their license. The filter above only lets stylesheets through.
    cpSync('src/fonts', 'dist/fonts', { recursive: true });
  },
});

// Apps import the base styles as plain CSS, so the build compiles the Sass.
const compileBase = (): Plugin => ({
  name: 'namui:compile-base',
  apply: 'build',
  writeBundle(): void {
    mkdirSync('dist/base', { recursive: true });
    writeFileSync('dist/base/base.css', compile(BASE_STYLES).css);
  },
});

const viteConfig = defineViteConfig({
  plugins: [
    dts({
      entryRoot: 'src',
      tsconfigPath: 'tsconfig.lib.json',
      outDirs: 'dist/types',
      copyDtsFiles: true,
      afterDiagnostic: (diagnostics) => {
        if (diagnostics.length) {
          throw new Error('Type error in build. Please run check-types for more info');
        }
      },
    }),
    copyStyles(),
    compileBase(),
  ],
  build: {
    lib: {
      // Everything under generated/js is public through the `./js/*` export, so each file is an
      // entry. Otherwise only the files that index.ts happens to import get built.
      entry: ['src/index.ts', ...globSync('src/generated/js/**/*.js')],
      formats: ['es'],
    },
    rollupOptions: {
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
    emptyOutDir: true,
    sourcemap: true,
    outDir: 'dist',
    reportCompressedSize: true,
    minify: true,
  },
});

const vitestConfig = defineVitestConfig({
  test: {
    watch: false,
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: { reportsDirectory: 'coverage', provider: 'v8' },
  },
});

export default mergeConfig(viteConfig, vitestConfig);
