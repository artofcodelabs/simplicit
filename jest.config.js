export default {
  modulePaths: ["src"],
  moduleNameMapper: {
    "^Simplicit$": "<rootDir>/src/index.js",
    "^Restmo$": "restmo",
  },
  testEnvironment: "jsdom",
  testMatch: ["**/*.test.js"],
};
