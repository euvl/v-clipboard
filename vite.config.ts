import { defineConfig } from 'vitest/config'

const name = 'v-clipboard'

/**
 * The package has two entries that are built separately:
 *
 *   vite build               v-clipboard        (Vue plugin, ES + UMD)
 *   vite build --mode react  v-clipboard/react  (React hook, ES + CJS)
 */
export default defineConfig(({ mode }) => {
  if (mode === 'react') {
    return {
      build: {
        sourcemap: true,
        emptyOutDir: false,
        lib: {
          entry: 'src/react.ts',
          formats: ['es', 'cjs'],
          fileName: (format) => (format === 'cjs' ? 'react.cjs' : 'react.es.js')
        },
        rollupOptions: {
          external: ['react']
        }
      }
    }
  }

  return {
    build: {
      sourcemap: true,
      lib: {
        name,
        entry: 'src/index.ts',
        formats: ['es', 'umd'],
        fileName: (format) =>
          `${name}.${format}.${format === 'umd' ? 'cjs' : 'js'}`
      },
      rollupOptions: {
        external: ['vue'],
        output: {
          // src/index.ts has both a default and named exports
          exports: 'named',
          globals: { vue: 'Vue' }
        }
      }
    },
    test: {
      environment: 'happy-dom'
    }
  }
})
