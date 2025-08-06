export interface PyramidData {
  unitTests: number;
  integrationTests: number;
  apiTests?: number;
  visualTests?: number;
  e2eTests?: number;
}

export interface PyramidSection {
  backend: {
    current: PyramidData;
    ideal: PyramidData;
  };
  frontend: {
    current: PyramidData;
    ideal: PyramidData;
  };
} 