// jest.config.cjs
module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/jest.setup.js'],
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  
  transformIgnorePatterns: [
    'node_modules/(?!(react-router|react-router-dom|@babel|@testing-library)/)',
  ],
  
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/'
  ],
  
  moduleFileExtensions: ['js', 'jsx', 'json', 'node'],
  
  // Mock environment variables
  globals: {
    'process.env': {
      VITE_API_URL: 'http://localhost:5000',
      NODE_ENV: 'test'
    }
  },
  
  // Add module directories for module resolution
  moduleDirectories: ['node_modules', 'src'],
  
  // Reset mocks between tests
  resetMocks: true,
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Report test results
  verbose: true
};