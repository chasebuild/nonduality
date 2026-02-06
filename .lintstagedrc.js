module.exports = {
  '*.{js,jsx,ts,tsx}': [
    'eslint --fix',
    'prettier --config .prettierrc.js --write',
  ],
  '*.{json,md,yml,yaml}': [
    'prettier --config .prettierrc.js --write',
  ],
};
