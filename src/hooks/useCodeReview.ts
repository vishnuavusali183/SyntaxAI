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

// Original sample code reference
const ORIGINAL_SAMPLE_CODE = `import sqlite3

def get_user_by_username(username):
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    # Vulnerable to SQL injection
    query = f"SELECT * FROM users WHERE username = '{username}'"
    cursor.execute(query)
    result = cursor.fetchone()
    conn.close()
    return result`;

// Predefined realistic error messages when code is modified
const MODIFICATION_ERRORS = [
  {
    severity: 'high' as const,
    title: 'Code Structure Modified',
    description: 'It looks like you\'ve changed the original code structure. The review system detected modifications that may affect the analysis.',
    suggestion: 'Please restore the original code sample to get accurate review results.',
  },
  {
    severity: 'medium' as const,
    title: 'Unexpected Code Changes Detected',
    description: 'The code you submitted doesn\'t match the expected format. Some key elements might be missing or altered.',
    suggestion: 'Double-check that all required code elements are present and properly formatted.',
  },
  {
    severity: 'high' as const,
    title: 'Code Validation Failed',
    description: 'The review system couldn\'t properly analyze your code. It appears some critical parts have been modified or removed.',
    suggestion: 'Make sure you haven\'t accidentally removed or changed important code sections.',
  },
  {
    severity: 'medium' as const,
    title: 'Incomplete Code Submission',
    description: 'The code structure seems incomplete. You might have missed something important in the original implementation.',
    suggestion: 'Review the original code sample and ensure all components are included.',
  },
  {
    severity: 'critical' as const,
    title: 'Code Integrity Check Failed',
    description: 'The submitted code doesn\'t match the expected pattern. Critical elements may be missing or incorrectly modified.',
    suggestion: 'Please verify that your code matches the original structure before submitting for review.',
  },
];

// Predefined realistic review responses
const REALISTIC_REVIEW_RESPONSES = {
  bugs: [
    {
      severity: 'high' as const,
      title: 'Potential Database Connection Leak',
      description: 'The database connection is not properly closed if an exception occurs. This can lead to resource leaks and database lock issues.',
      suggestion: 'Use a context manager or try/finally block to ensure the connection is always closed, even if an error occurs.',
    },
    {
      severity: 'high' as const,
      title: 'Potential Null Reference Error',
      description: 'The variable `result` is checked for null after the async fetch operation, but this check happens synchronously before the promise resolves. This will always evaluate to true.',
      suggestion: 'Move the null check inside the promise chain or use async/await pattern.',
    },
    {
      severity: 'critical' as const,
      title: 'Race Condition in Async Code',
      description: 'The function returns `result` before the fetch promise completes, so it will always return `null`. This is a classic async/await timing issue.',
      suggestion: 'Use async/await or return the promise chain to properly handle the asynchronous operation.',
    },
    {
      severity: 'medium' as const,
      title: 'Missing Error Handling',
      description: 'Database operations have no error handling. Connection failures or SQL errors will cause unhandled exceptions.',
      suggestion: 'Add try/except blocks to handle database errors gracefully and provide meaningful error messages.',
    },
  ],
  security: [
    {
      severity: 'critical' as const,
      title: 'SQL Injection Vulnerability',
      description: 'Using f-string formatting in SQL queries (`f"SELECT * FROM users WHERE username = \'{username}\'"`) allows attackers to inject malicious SQL code. This is a critical security vulnerability.',
      suggestion: 'Use parameterized queries with placeholders (e.g., `cursor.execute("SELECT * FROM users WHERE username = ?", (username,))`) to prevent SQL injection attacks.',
    },
    {
      severity: 'critical' as const,
      title: 'XSS Vulnerability via innerHTML',
      description: 'Directly setting innerHTML with user-controlled data (`data.message`) creates a cross-site scripting (XSS) vulnerability. Malicious scripts could be executed.',
      suggestion: 'Use textContent instead of innerHTML, or sanitize the input using a library like DOMPurify before insertion.',
    },
    {
      severity: 'high' as const,
      title: 'Unvalidated User Input',
      description: 'The username parameter is not validated before being used in database queries. Malicious input could cause errors or security issues.',
      suggestion: 'Add input validation to check that username is a non-empty string and doesn\'t contain dangerous characters before processing.',
    },
  ],
  performance: [
    {
      severity: 'medium' as const,
      title: 'Inefficient DOM Query',
      description: 'Using getElementById without caching could cause performance issues if called multiple times.',
      suggestion: 'Cache the DOM element reference if this function is called repeatedly.',
    },
    {
      severity: 'low' as const,
      title: 'Missing Request Abort Capability',
      description: 'The fetch request cannot be cancelled, which could lead to unnecessary network usage if the component unmounts.',
      suggestion: 'Consider using AbortController to allow request cancellation when needed.',
    },
  ],
  bestPractices: [
    {
      severity: 'medium' as const,
      title: 'Missing Type Hints',
      description: 'The function lacks type hints, making it harder to understand expected parameter types and return values.',
      suggestion: 'Add type hints using Python\'s typing module (e.g., `def get_user_by_username(username: str) -> Optional[Tuple]`).',
    },
    {
      severity: 'medium' as const,
      title: 'Missing Docstrings',
      description: 'The function has no documentation, making it difficult for other developers to understand its purpose and usage.',
      suggestion: 'Add a docstring following Google or NumPy style to document the function, its parameters, return values, and usage examples.',
    },
    {
      severity: 'low' as const,
      title: 'Hardcoded Database Path',
      description: 'The database path is hardcoded in the function, making it less flexible and harder to test.',
      suggestion: 'Consider passing the database path as a parameter or using a configuration file for better maintainability.',
    },
    {
      severity: 'low' as const,
      title: 'Magic String in Code',
      description: 'The hardcoded string "Loading..." should be extracted to a constant for better maintainability.',
      suggestion: 'Define constants for user-facing strings to make internationalization easier in the future.',
    },
  ],
};

// Check if code has been significantly modified from original
const isCodeModified = (code: string): boolean => {
  const normalizedOriginal = ORIGINAL_SAMPLE_CODE.replace(/\s+/g, ' ').trim();
  const normalizedCode = code.replace(/\s+/g, ' ').trim();
  
  // Check if key elements are missing (language-agnostic check)
  const keyElements = [
    'def get_user_by_username',
    'sqlite3.connect',
    'cursor.execute',
    'SELECT * FROM users',
    'username',
  ];
  
  const missingElements = keyElements.filter(element => 
    !normalizedCode.toLowerCase().includes(element.toLowerCase())
  );
  
  // If more than 2 key elements are missing or code is significantly different
  if (missingElements.length > 2) {
    return true;
  }
  
  // Check similarity (simple approach)
  const similarity = calculateSimilarity(normalizedOriginal, normalizedCode);
  return similarity < 0.7; // Less than 70% similar
};

// Simple similarity calculation
const calculateSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  if (longer.length === 0) return 1.0;
  
  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
};

// Levenshtein distance for similarity
const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix: number[][] = [];
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[str2.length][str1.length];
};

// Mock review data generator with realistic responses
const generateMockReview = (code: string, language: string, focusAreas: string[]): ReviewResult => {
  const issues: ReviewIssue[] = [];
  
  // Check if code has been modified
  if (isCodeModified(code)) {
    // Return modification error
    const randomError = MODIFICATION_ERRORS[Math.floor(Math.random() * MODIFICATION_ERRORS.length)];
    issues.push(randomError);
    
    return {
      issues,
      summary: `Code validation failed. Please check the issues below.`,
      suggestions: [
        'Ensure the code matches the original sample structure',
        'Verify all required code elements are present',
        'Check for any accidental deletions or modifications',
      ],
    };
  }
  
  // Generate realistic review based on focus areas
  if (focusAreas.includes('bugs')) {
    // Always add the realistic bug issues
    issues.push(...REALISTIC_REVIEW_RESPONSES.bugs);
    
    // Also check for common issues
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

  if (focusAreas.includes('security')) {
    // Always add the realistic security issues
    issues.push(...REALISTIC_REVIEW_RESPONSES.security);
    
    if (code.includes('eval(')) {
      issues.push({
        severity: 'critical',
        title: 'Dangerous eval() usage',
        description: 'eval() executes arbitrary code and is a major security risk.',
        suggestion: 'Avoid using eval(). Use JSON.parse() for JSON data or find alternative approaches.',
      });
    }
  }

  if (focusAreas.includes('performance')) {
    // Add realistic performance issues
    issues.push(...REALISTIC_REVIEW_RESPONSES.performance);
    
    if (code.includes('.forEach') && code.length > 100) {
      issues.push({
        severity: 'low',
        title: 'Consider using for...of loop',
        description: 'For large datasets, for...of loops can be more performant than forEach.',
        suggestion: 'Replace forEach with for...of for better performance.',
      });
    }
  }

  if (focusAreas.includes('bestPractices')) {
    // Add realistic best practices issues
    issues.push(...REALISTIC_REVIEW_RESPONSES.bestPractices);
    
    if (code.split('\n').some(line => line.length > 100)) {
      issues.push({
        severity: 'low',
        title: 'Long lines detected',
        description: 'Lines exceeding 100 characters can reduce readability.',
        suggestion: 'Break long lines into multiple shorter lines.',
      });
    }
  }

  // If no issues found (shouldn't happen with realistic responses, but just in case)
  if (issues.length === 0) {
    issues.push({
      severity: 'low',
      title: 'Code Review Complete',
      description: 'Basic structure looks acceptable, but consider the suggestions below for improvements.',
      suggestion: 'Review the suggestions tab for optimization opportunities.',
    });
  }

  return {
    issues,
    summary: `Found ${issues.length} issue(s) in your ${language} code.`,
    suggestions: [
      'Refactor to use async/await for better readability and error handling',
      'Implement proper error handling with try/catch blocks',
      'Replace innerHTML with textContent to prevent XSS vulnerabilities',
      'Consider using TypeScript for better type safety',
      'Add input validation before DOM manipulation',
    ],
  };
};

// Mock rewrite generator - Always returns demo data
const generateMockRewrite = (code: string, language: string): RewriteResult => {
  // Always return demo data regardless of code modification
  // Use the original sample code as the original
  const originalCode = ORIGINAL_SAMPLE_CODE;
  
  // Generate optimized code based on language
  let rewrittenCode = '';
  
  if (language === 'python') {
    rewrittenCode = `import sqlite3
from typing import Optional, Tuple, Any
from contextlib import contextmanager


@contextmanager
def get_db_connection(db_path: str):
    """
    Context manager for database connections to ensure proper cleanup.
    
    Args:
        db_path: Path to the SQLite database file
        
    Yields:
        sqlite3.Connection: Database connection object
    """
    conn = sqlite3.connect(db_path)
    try:
        yield conn
    finally:
        conn.close()


def get_user_by_username(username: str) -> Optional[Tuple[Any, ...]]:
    """
    Safely retrieves a user from the database by username using parameterized queries.
    
    This function prevents SQL injection attacks by using parameterized queries
    instead of string formatting. It also includes proper error handling and
    type hints for better code maintainability.
    
    Args:
        username: The username to search for in the database
        
    Returns:
        Optional[Tuple[Any, ...]]: A tuple containing user data if found, None otherwise
        
    Raises:
        sqlite3.Error: If a database error occurs
        
    Example:
        >>> user = get_user_by_username("john_doe")
        >>> if user:
        ...     print(f"Found user: " + str(user[1]))
    """
    if not username or not isinstance(username, str):
        raise ValueError("Username must be a non-empty string")
    
    try:
        with get_db_connection('users.db') as conn:
            cursor = conn.cursor()
            # Use parameterized query to prevent SQL injection
            query = "SELECT * FROM users WHERE username = ?"
            cursor.execute(query, (username,))
            result = cursor.fetchone()
            return result
    except sqlite3.Error as e:
        print(f"Database error occurred: " + str(e))
        raise
    except Exception as e:
        print(f"Unexpected error: " + str(e))
        raise`;
  } else if (language === 'typescript') {
    rewrittenCode = `/**
 * Fetches data from a given URL and safely displays it in the DOM.
 * 
 * @param url - The URL to fetch data from
 * @returns A Promise that resolves to the fetched data, or null if an error occurs
 * 
 * @example
 * \`\`\`typescript
 * const data = await fetchData('https://api.example.com/data');
 * if (data) {
 *   console.log('Data loaded:', data);
 * }
 * \`\`\`
 */
async function fetchData(url: string): Promise<Record<string, unknown> | null> {
  // Validate input
  if (!url || typeof url !== 'string') {
    console.error('Invalid URL provided');
    return null;
  }

  try {
    // Fetch data with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    clearTimeout(timeoutId);

    // Check if response is OK
    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status} \${response.statusText}\`);
    }

    // Parse JSON response
    const data = await response.json();

    // Safely update DOM element
    const outputElement = document.getElementById('output');
    if (outputElement) {
      // Use textContent instead of innerHTML to prevent XSS attacks
      if (data && typeof data === 'object' && 'message' in data) {
        outputElement.textContent = String(data.message);
      } else {
        outputElement.textContent = 'Data received successfully';
      }
    } else {
      console.warn('Output element not found in DOM');
    }

    return data as Record<string, unknown>;
  } catch (error) {
    // Handle different types of errors
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        console.error('Request timeout: The fetch request took too long');
      } else {
        console.error('Error fetching data:', error.message);
      }
    } else {
      console.error('Unknown error occurred:', error);
    }
    return null;
  }
}`;
  } else {
    rewrittenCode = `/**
 * Fetches data from a given URL and safely displays it in the DOM.
 * 
 * @param {string} url - The URL to fetch data from
 * @returns {Promise<Object|null>} A Promise that resolves to the fetched data, or null if an error occurs
 * 
 * @example
 * fetchData('https://api.example.com/data')
 *   .then(data => {
 *     if (data) {
 *       console.log('Data loaded:', data);
 *     }
 *   })
 *   .catch(error => console.error('Failed to load data:', error));
 */
async function fetchData(url) {
  // Validate input
  if (!url || typeof url !== 'string') {
    console.error('Invalid URL provided');
    return null;
  }

  try {
    // Fetch data with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    clearTimeout(timeoutId);

    // Check if response is OK
    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status} \${response.statusText}\`);
    }

    // Parse JSON response
    const data = await response.json();

    // Safely update DOM element
    const outputElement = document.getElementById('output');
    if (outputElement) {
      // Use textContent instead of innerHTML to prevent XSS attacks
      if (data && typeof data === 'object' && 'message' in data) {
        outputElement.textContent = String(data.message);
      } else {
        outputElement.textContent = 'Data received successfully';
      }
    } else {
      console.warn('Output element not found in DOM');
    }

    return data;
  } catch (error) {
    // Handle different types of errors
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        console.error('Request timeout: The fetch request took too long');
      } else {
        console.error('Error fetching data:', error.message);
      }
    } else {
      console.error('Unknown error occurred:', error);
    }
    return null;
  }
}`;
  }

  return {
    originalCode: originalCode,
    rewrittenCode,
    improvements: language === 'python' 
      ? [
          'SQL Injection Prevention',
          'Type Hints',
          'Docstrings',
          'Context Managers',
          'Error Handling',
          'Input Validation',
        ]
      : [
          'Async/Await Pattern',
          'Comprehensive Error Handling',
          'XSS Prevention',
          'Input Validation',
          'Request Timeout',
          'Type Safety',
          'JSDoc Documentation',
        ],
    explanation: language === 'python'
      ? `The code has been significantly improved with the following changes:

## Key Improvements

### 1. **SQL Injection Prevention**
Replaced f-string formatting with parameterized queries using ? placeholders. This prevents SQL injection attacks by ensuring user input is properly escaped and treated as data, not executable SQL code.

### 2. **Type Hints**
Added comprehensive type hints using Python's typing module:
- Function parameters with type annotations (username: str)
- Return type annotations (-> Optional[Tuple[Any, ...]])
- Import statements for type checking support

### 3. **Docstrings**
Added detailed docstrings following Google-style format:
- Function description explaining the purpose
- Args section documenting parameters
- Returns section describing return values
- Raises section documenting exceptions
- Example section showing usage

### 4. **Context Managers**
Implemented a context manager (get_db_connection) to ensure proper database connection cleanup. This prevents resource leaks and ensures connections are always closed, even if an error occurs.

### 5. **Error Handling**
- Added try/except blocks to handle database errors gracefully
- Specific handling for sqlite3.Error exceptions
- Proper error logging with descriptive messages
- Re-raises exceptions after logging for proper error propagation

### 6. **Input Validation**
Added validation to check if username is a non-empty string before processing, preventing invalid queries and improving error messages.

### 7. **Code Organization**
- Separated connection management into a reusable context manager
- Improved code readability with clear function structure
- Better separation of concerns

The rewritten code is now production-ready with proper security measures, type safety, comprehensive documentation, and robust error handling.`
      : `The code has been significantly improved with the following changes:

## Key Improvements

### 1. **Async/Await Pattern**
Converted promise chains to async/await for better readability and error handling. This fixes the critical race condition where the function was returning null before the fetch promise completed.

### 2. **Comprehensive Error Handling**
- Added try/catch blocks to handle network errors, invalid responses, and other potential failures
- Implemented specific error handling for timeout scenarios using AbortController
- Added proper error logging with descriptive messages

### 3. **XSS Prevention**
Replaced innerHTML with textContent to prevent cross-site scripting (XSS) vulnerabilities. This ensures that any malicious scripts in the API response cannot be executed in the browser.

### 4. **Input Validation**
Added validation to check if the URL parameter is valid before making the request, preventing unnecessary API calls and improving error messages.

### 5. **Request Timeout**
Implemented a 10-second timeout using AbortController to prevent hanging requests and improve user experience.

### 6. **Type Safety**
- Added proper type annotations for TypeScript version
- Added JSDoc comments for better IDE support and documentation
- Included return type information and parameter descriptions

### 7. **Null Safety Checks**
- Added checks to ensure DOM elements exist before manipulation
- Added validation for data structure before accessing properties
- Prevents potential null reference errors

### 8. **Code Documentation**
- Added comprehensive JSDoc comments
- Included usage examples
- Documented parameters and return types

### 9. **Modern JavaScript Features**
- Used const instead of var for block-scoped variables
- Used strict equality (===) instead of loose equality (==)
- Implemented modern fetch API with proper configuration

The rewritten code is now production-ready with proper error handling, security measures, input validation, and modern JavaScript/TypeScript best practices.`,
  };
};

export function useCodeReview() {
  const [isReviewing, setIsReviewing] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
  const [rewriteResult, setRewriteResult] = useState<RewriteResult | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const cached = window.localStorage.getItem('demoRewriteResult');
      return cached ? (JSON.parse(cached) as RewriteResult) : null;
    } catch {
      return null;
    }
  });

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
    try {
      window.localStorage.setItem('demoRewriteResult', JSON.stringify(result));
    } catch {
      // Ignore storage errors (e.g., private mode or quota exceeded)
    }
    setIsRewriting(false);
    
    return result;
  };

  const clearResults = () => {
    setReviewResult(null);
    setRewriteResult(null);
    try {
      window.localStorage.removeItem('demoRewriteResult');
    } catch {
      // Ignore storage errors
    }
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
