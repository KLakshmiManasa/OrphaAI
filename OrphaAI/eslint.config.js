const { defineConfig } = require('eslint/config');
const globals = require('globals');
const coreConfig = require('eslint-config-expo/flat/utils/core.js');
const reactConfig = require('eslint-config-expo/flat/utils/react.js');
const expoConfig = require('eslint-config-expo/flat/utils/expo.js');

module.exports = defineConfig([
  ...coreConfig,
  ...reactConfig,
  ...expoConfig,
  {
    settings: {
      'import/extensions': ['.js', '.jsx'],
      'import/resolver': {
        node: { extensions: ['.js', '.jsx'] },
      },
    },
    languageOptions: {
      globals: {
        ...globals.browser,
        __DEV__: 'readonly',
        ErrorUtils: false,
        FormData: false,
        XMLHttpRequest: false,
        alert: false,
        cancelAnimationFrame: false,
        cancelIdleCallback: false,
        clearImmediate: false,
        fetch: false,
        navigator: false,
        process: false,
        requestAnimationFrame: false,
        requestIdleCallback: false,
        setImmediate: false,
        window: false,
        'shared-node-browser': true,
      },
    },
  },
  {
    ignores: ['dist/*', 'android/*', 'ios/*', 'node_modules/*', '.expo/*'],
  },
]);
