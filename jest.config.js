module.exports = {
  projects: [
    {
      displayName: 'server',
      preset: 'ts-jest',
      testEnvironment: 'node',
      roots: ['<rootDir>/server/src'],
      testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
      moduleFileExtensions: ['ts', 'js', 'json', 'node'],
      setupFiles: ['dotenv/config'],
      transform: {
        '^.+\\\\.ts$': ['ts-jest', {
          tsconfig: './server/tsconfig.json'
        }]
      }
    }
  ]
}; 