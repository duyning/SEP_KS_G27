// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.agents/**', '.codex/**', '.expo/**'],
  },
  {files:['scripts/**/*.{js,cjs,mjs}'],languageOptions:{globals:{__dirname:'readonly',__filename:'readonly',Buffer:'readonly',process:'readonly',require:'readonly',module:'readonly',exports:'readonly'}}},
]);
