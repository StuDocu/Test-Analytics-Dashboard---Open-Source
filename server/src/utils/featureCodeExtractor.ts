/**
 * Utility functions to extract feature codes from test names and suite names
 */

export interface ExtractedFeatureCode {
  featureCode: string;
  position: 'title' | 'fullName' | 'suite';
  confidence: 'high' | 'medium' | 'low';
}

/**
 * Extract feature codes from test information
 * Supports multiple patterns:
 * - @FTR-123 in test titles
 * - FTR-123 in test names
 * - FTR-123 in suite names
 */
export function extractFeatureCodes(
  testTitle: string,
  fullName: string,
  suiteName: string
): ExtractedFeatureCode[] {
  const results: ExtractedFeatureCode[] = [];
  
  // Pattern 1: @FTR-123 in test title (highest confidence)
  const titlePattern = /@(FTR-\d+)/g;
  let match: RegExpExecArray | null;
  while ((match = titlePattern.exec(testTitle)) !== null) {
    results.push({
      featureCode: match[1],
      position: 'title',
      confidence: 'high'
    });
  }
  
  // Pattern 2: FTR-123 in test title (medium confidence)
  const titleFtrPattern = /\b(FTR-\d+)\b/g;
  while ((match = titleFtrPattern.exec(testTitle)) !== null) {
    // Skip if already found with @ prefix
    if (!results.some(r => r.featureCode === match![1] && r.position === 'title')) {
      results.push({
        featureCode: match[1],
        position: 'title',
        confidence: 'medium'
      });
    }
  }
  
  // Pattern 3: FTR-123 in full name (medium confidence)
  while ((match = titleFtrPattern.exec(fullName)) !== null) {
    if (!results.some(r => r.featureCode === match![1])) {
      results.push({
        featureCode: match[1],
        position: 'fullName',
        confidence: 'medium'
      });
    }
  }
  
  // Pattern 4: FTR-123 in suite name (lower confidence)
  while ((match = titleFtrPattern.exec(suiteName)) !== null) {
    if (!results.some(r => r.featureCode === match![1])) {
      results.push({
        featureCode: match[1],
        position: 'suite',
        confidence: 'low'
      });
    }
  }
  
  return results;
}

/**
 * Extract all unique feature codes from test information
 */
export function getAllFeatureCodes(
  testTitle: string,
  fullName: string,
  suiteName: string
): string[] {
  const results = extractFeatureCodes(testTitle, fullName, suiteName);
  return [...new Set(results.map(r => r.featureCode))];
} 