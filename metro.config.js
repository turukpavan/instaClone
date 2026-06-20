const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  resolver: {
    ...defaultConfig.resolver,
    blockList: [
      /android\/app\/build\/.*/,
      /android\/build\/.*/,
      /node_modules\/react-native-worklets\/android\/.cxx\/.*/,
    ],
  },
};

module.exports = mergeConfig(defaultConfig, config);