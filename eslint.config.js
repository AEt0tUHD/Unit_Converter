export default [
  { ignores: ["node_modules/**", "coverage/**"] },
  { files: ["src/**/*.js", "test/**/*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_" }] }
  }
];