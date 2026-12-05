import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import prettierConfig from 'eslint-config-prettier'

export default defineConfigWithVueTs(
  {
    ignores: ['dist/**', 'unpackage/**', 'node_modules/**', 'server/**'],
  },
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  prettierConfig,
  {
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    // uni-app/Vue 类型垫片中的空接口声明是惯例写法
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },
)
