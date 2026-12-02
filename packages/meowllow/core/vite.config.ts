import { cpSync, globSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { compile } from 'sass';
import { defineConfig as defineViteConfig, mergeConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import { defineConfig as defineVitestConfig } from 'vitest/config';

// Published compiled only (`compileBase`), so the source isn't copied.
const BASE_STYLES = join('src', 'base', 'base.scss');

const copyStyles = (): Plugin => ({
  name: 'meowllow:copy-styles',
  apply: 'build',
  writeBundle(): void {
    // File by file, so that only folders holding a stylesheet are created.
    for (const file of globSync('src/**/*.{css,scss}')) {
      if (file !== BASE_STYLES) {
        cpSync(file, join('dist', relative('src', file)));
      }
    }
    // The fonts entry (`@meowllow/core/fonts`) is published as it is: the stylesheet, the font
    // files and their license. The loop above only copies stylesheets.
    cpSync('src/fonts', 'dist/fonts', { recursive: true });
  },
});

// Apps import the base styles as plain CSS, so the build compiles the Sass.
const compileBase = (): Plugin => ({
  name: 'meowllow:compile-base',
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
