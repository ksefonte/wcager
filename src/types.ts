export interface WCAGConfig {
  level: 'AA' | 'AAA' | 'custom';
  normalTextRatio?: number;
  largeTextRatio?: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface ContrastViolation {
  element: Element;
  selector: string;
  textContent: string;
  foregroundColor: RGB;
  backgroundColor: RGB;
  contrastRatio: number;
  requiredRatio: number;
  isLargeText: boolean;
  wcagLevel: 'AA' | 'AAA';
  boundingRect: DOMRect;
}

export interface LinterOptions {
  wcagConfig?: WCAGConfig;
  includeHidden?: boolean;
  rootElement?: Element;
  highlightViolations?: boolean;
}

export interface LinterResult {
  violations: ContrastViolation[];
  totalElements: number;
  timestamp: number;
}
