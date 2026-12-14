import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'js/**/*', 'server.js', 'sw.js', '*.ts'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
