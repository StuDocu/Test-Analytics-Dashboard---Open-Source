export const testLayer = {
    "e2e": "e2e",
    "visual": "visual",
    "integration": "integration",
    "unit": "unit",
    "api": "api",
    "backend-integration": "backend-integration",
    "backend-unit": "backend-unit"
} as const;
export type TestLayer = (typeof testLayer)[keyof typeof testLayer];