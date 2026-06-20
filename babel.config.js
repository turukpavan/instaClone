module.exports = {
  presets: ['module:@react-native/babel-preset'],
   plugins: [
    'react-native-worklets/plugin', // if using worklets
    'react-native-reanimated/plugin', // MUST be last
  ],
};
