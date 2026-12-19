import { defineConfig } from 'vitest/config'

const name = 'v-clipboard'

export default defineConfig({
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
})
