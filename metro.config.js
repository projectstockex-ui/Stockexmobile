const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Avoid Metro crashes on transient expo package temp folders during npm install.
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /node_modules[/\\]\.expo-[^/\\]+[/\\].*/,
];

module.exports = config;
