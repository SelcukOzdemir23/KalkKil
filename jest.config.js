module.exports = {
  preset: 'react-native',
  // Yalnızca *.test.* dosyaları test; __tests__ altındaki yardımcılar ve veri dosyaları değil.
  modulePathIgnorePatterns: ['<rootDir>/site/'],
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
};
