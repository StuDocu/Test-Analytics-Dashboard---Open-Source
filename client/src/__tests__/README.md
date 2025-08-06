# Client-Side Tests

This directory contains all tests for the client-side application. The tests are organized in a structured way to make it easy to find and maintain them.

## Directory Structure

```
__tests__/
├── components/       # Tests for UI components
│   ├── LoadingSpinner.test.tsx
│   └── ErrorDisplay.test.tsx
├── pages/           # Tests for page components
│   └── App.test.tsx
└── utils/           # Tests for utility functions
    └── formatters.test.ts
```

## Running Tests

To run all tests:

```bash
# From the client directory
npm test -- --watchAll=false
```

To run tests with coverage:

```bash
# From the client directory
npm test -- --coverage
```

## Test Conventions

1. Test files should be named after the file they're testing with `.test.ts` or `.test.tsx` extension
2. Use descriptive test names that clearly indicate what is being tested
3. Follow the Arrange-Act-Assert pattern in test cases
4. Mock external dependencies to isolate the code being tested
5. Use Jest's snapshot testing sparingly and only for stable UI components 