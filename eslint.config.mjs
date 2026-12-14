// @ts-check
import { createConfigForNuxt } from '@nuxt/eslint-config/flat'

// Run `npx @eslint/config-inspector` to inspect the resolved config interactively
export default createConfigForNuxt({
  features: {
    // Rules for module authors
    tooling: true,
    // Rules for formatting
    stylistic: true
  },
  dirs: {
    src: [
      './playground'
    ]
  }
})
  .append(
    {
      rules: {
        '@stylistic/indent': 'off',
        '@stylistic/comma-dangle': 'off',
        '@stylistic/brace-style': 'off',
        'vue/html-self-closing': 'off',
        'vue/max-attributes-per-line': 'off',
        'vue/singleline-html-element-content-newline': 'off'
      }
    }
  )
