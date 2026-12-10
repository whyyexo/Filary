const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.watchFolders = [__dirname];
config.resolver.extraNodeModules = {
  "blvck-glass-navbar": path.resolve(__dirname, "modules/blvck-glass-navbar"),
};

// iCloud conflict copies are named "node_modules 2" and are not real dependencies.
// Metro's default ignore only skips folders named exactly node_modules.
const conflictCopy = /\/node_modules [^/]+\//;
const current = config.resolver.blockList;
if (Array.isArray(current)) {
  config.resolver.blockList = [...current, conflictCopy];
} else if (current instanceof RegExp) {
  config.resolver.blockList = new RegExp(`${current.source}|${conflictCopy.source}`);
} else {
  config.resolver.blockList = conflictCopy;
}

module.exports = config;
