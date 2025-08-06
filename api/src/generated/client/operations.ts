// @ts-nocheck
export const operations = {
    "getDetailedTestReport": {
        "path": "/reports/detailed",
        "method": "get"
    },
    "getIntegrationTestReport": {
        "path": "/reports/integration",
        "method": "get"
    },
    "getSonarTestReport": {
        "path": "/reports/sonar",
        "method": "get"
    },
    "getPhpXmlTestReport": {
        "path": "/reports/php-xml",
        "method": "get"
    },
    "getBugs": {
        "path": "/bugs",
        "method": "get"
    },
    "getDetailedUnitTestReport": {
        "path": "/unit-tests/detailed",
        "method": "get"
    },
    "getFeatureOwnership": {
        "path": "/unit-tests/feature-ownership",
        "method": "get"
    },
    "getTeamByFeatureCode": {
        "path": "/unit-tests/feature-ownership/:featureCode",
        "method": "get"
    }
} as const;