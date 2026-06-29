module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'react-native/no-raw-text': ['error', {
      'skip': [] // Add any custom components that safely wrap text here
    }],
  },
};
