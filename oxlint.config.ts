import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...(cloudflare.ignorePatterns ?? []), '.agents/**'],
  rules: {
    'react/rules-of-hooks': 'error',
    'react/only-export-components': ['warn', { allowConstantExport: true }],
    'typescript/no-non-null-assertion': 'off',
    'typescript/array-type': 'off',
    'quality/no-known-value-widening': 'off',
    'import/consistent-type-specifier-style': 'off',
    curly: 'off',
    '@nkzw/no-instanceof': 'off',
    'typescript/no-unsafe-type-assertion': 'off',
  },
});
