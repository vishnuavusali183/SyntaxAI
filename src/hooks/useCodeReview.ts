import { useState } from 'react';

export interface ReviewIssue {
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  line?: number;
  suggestion?: string;
}

export interface ReviewResult {
  issues: ReviewIssue[];
  summary: string;
  suggestions: string[];
}

export interface RewriteResult {
  originalCode: string;
  rewrittenCode: string;
  improvements: string[];
  explanation: string;
}

// Mock review data generator
const generateMockReview = (code: string, language: string, focusAreas: string[]): ReviewResult => {
  const issues: ReviewIssue[] = [];
  
  if (focusAreas.includes('bugs')) {
    if (code.includes('==') && !code.includes('===')) {
      issues.push({
        severity: 'high',
        title: 'Loose Equality Operator',
        description: 'Using == instead of === can lead to unexpected type coercion.',
        suggestion: 'Replace == with === for strict equality comparison.',
      });
    }
    if (code.includes('var ')) {
      issues.push({
        severity: 'medium',
        title: 'Use of var keyword',
        description: 'The var keyword has function scope which can lead to bugs.',
        suggestion: 'Use const or let instead of var for block-scoped variables.',
      });
    }
  }

  if (focusAreas.includes('performance')) {
    if (code.includes('.forEach') && code.length > 100) {
      issues.push({
        severity: 'low',
        title: 'Consider using for...of loop',
        description: 'For large datasets, for...of loops can be more performant than forEach.',
        suggestion: 'Replace forEach with for...of for better performance.',
      });
    }
  }

  if (focusAreas.includes('security')) {
    if (code.includes('innerHTML')) {
      issues.push({
        severity: 'critical',
        title: 'XSS Vulnerability',
        description: 'Using innerHTML with user input can lead to XSS attacks.',
        suggestion: 'Use textContent or sanitize the input before using innerHTML.',
      });
    }
    if (code.includes('eval(')) {
      issues.push({
        severity: 'critical',
        title: 'Dangerous eval() usage',
        description: 'eval() executes arbitrary code and is a major security risk.',
        suggestion: 'Avoid using eval(). Use JSON.parse() for JSON data or find alternative approaches.',
      });
    }
  }

  if (focusAreas.includes('bestPractices')) {
    if (!code.includes('const') && !code.includes('let')) {
      issues.push({
        severity: 'medium',
        title: 'Missing variable declarations',
        description: 'Variables should be declared with const or let.',
        suggestion: 'Always declare variables with const (preferred) or let.',
      });
    }
    if (code.split('\n').some(line => line.length > 100)) {
      issues.push({
        severity: 'low',
        title: 'Long lines detected',
        description: 'Lines exceeding 100 characters can reduce readability.',
        suggestion: 'Break long lines into multiple shorter lines.',
      });
    }
  }

  // Add some generic issues if none found
  if (issues.length === 0) {
    issues.push({
      severity: 'low',
      title: 'Code looks good!',
      description: 'No major issues detected in the provided code.',
      suggestion: 'Consider adding comments for complex logic.',
    });
  }

  return {
    issues,
    summary: `Found ${issues.length} issue(s) in your ${language} code.`,
    suggestions: [
      'Consider adding JSDoc comments for functions',
      'Add error handling for edge cases',
      'Consider extracting reusable logic into separate functions',
    ],
  };
};

// Mock rewrite generator
const generateMockRewrite = (code: string, language: string): RewriteResult => {
  let rewrittenCode = code;

  // Simple transformations
  rewrittenCode = rewrittenCode.replace(/var /g, 'const ');
  rewrittenCode = rewrittenCode.replace(/==/g, '===');
  rewrittenCode = rewrittenCode.replace(/!=/g, '!==');

  // Add type annotations for TypeScript
  if (language === 'typescript') {
    rewrittenCode = rewrittenCode.replace(
      /function (\w+)\((\w+)\)/g,
      'function $1($2: unknown): void'
    );
  }

  return {
    originalCode: code,
    rewrittenCode,
    improvements: [
      'Type Hints',
      'Strict Equality',
      'Block-Scoped Variables',
      'Clean Formatting',
    ],
    explanation: `The code has been improved with the following changes:

1. **Variable Declarations**: Replaced \`var\` with \`const\` for immutable bindings and block scoping.

2. **Strict Equality**: Changed \`==\` to \`===\` to prevent type coercion bugs.

3. **Type Safety**: Added type annotations where applicable for better IDE support and error catching.

4. **Code Formatting**: Applied consistent formatting for better readability.`,
  };
};

export function useCodeReview() {
  const [isReviewing, setIsReviewing] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
  const [rewriteResult, setRewriteResult] = useState<RewriteResult | null>(null);

  const reviewCode = async (code: string, language: string, focusAreas: string[]) => {
    setIsReviewing(true);
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const result = generateMockReview(code, language, focusAreas);
    setReviewResult(result);
    setIsReviewing(false);
    
    return result;
  };

  const rewriteCode = async (code: string, language: string) => {
    setIsRewriting(true);
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const result = generateMockRewrite(code, language);
    setRewriteResult(result);
    setIsRewriting(false);
    
    return result;
  };

  const clearResults = () => {
    setReviewResult(null);
    setRewriteResult(null);
  };

  return {
    isReviewing,
    isRewriting,
    reviewResult,
    rewriteResult,
    reviewCode,
    rewriteCode,
    clearResults,
  };
}
