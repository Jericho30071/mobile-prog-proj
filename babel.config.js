module.exports = function (api) {
  api.cache(true);
  return {
    // NativeWind v4 is a BABEL PRESET with Expo SDK 54
    presets: ["babel-preset-expo", "nativewind/babel"],
    // Reanimated must be the last plugin
    plugins: ["react-native-reanimated/plugin"],
  };
};
