// AI Error Explainer with offline pattern matching + online Gemini API
import type { AIErrorExplanation } from '@/types';

// Offline error patterns - common errors with explanations
const errorPatterns: Array<{
  pattern: RegExp;
  summary: string;
  explanation: string;
  suggestion: string;
}> = [
  {
    pattern: /SyntaxError|syntax error|unexpected/i,
    summary: 'Syntax Error',
    explanation: 'Your code has a syntax error — the programming language doesn\'t understand what you wrote. This usually means a missing bracket, quote, or keyword.',
    suggestion: 'Check for missing parentheses `()`, brackets `[]`, or braces `{}`. Make sure all strings are properly quoted.',
  },
  {
    pattern: /NameError|name .* is not defined|undefined variable|ReferenceError.*not defined/i,
    summary: 'Undefined Variable',
    explanation: 'You\'re trying to use a variable or function that hasn\'t been created yet. The program doesn\'t know what this name refers to.',
    suggestion: 'Make sure you define the variable before using it. Check for typos in variable names. Remember that variable names are case-sensitive!',
  },
  {
    pattern: /TypeError|type mismatch|cannot .* type|incompatible types/i,
    summary: 'Type Error',
    explanation: 'You\'re trying to do something with a value that doesn\'t support that operation. For example, adding a number to a string.',
    suggestion: 'Check the types of your variables. Use `type()` or `typeof` to see what type a value is. Convert types if needed (e.g., `int()`, `str()`).',
  },
  {
    pattern: /IndexError|index out of range|bounds|list index/i,
    summary: 'Index Out of Range',
    explanation: 'You\'re trying to access an element in a list/array that doesn\'t exist. For example, trying to get the 5th element of a 3-element list.',
    suggestion: 'Check the length of your list before accessing it. Remember that indexing starts at 0! Use `len()` to check the size.',
  },
  {
    pattern: /ZeroDivisionError|division by zero|divide by zero/i,
    summary: 'Division by Zero',
    explanation: 'You\'re trying to divide a number by zero, which is mathematically impossible.',
    suggestion: 'Add a check to make sure the divisor is not zero before dividing. Use an if-statement: `if x != 0: result = y / x`',
  },
  {
    pattern: /ImportError|ModuleNotFoundError|cannot import|No module named/i,
    summary: 'Import Error',
    explanation: 'Python can\'t find the module or library you\'re trying to import. It might not be installed or the name might be wrong.',
    suggestion: 'Check the spelling of the module name. Some libraries need to be installed first. In this compiler, pre-installed packages include: numpy, pandas, matplotlib, scipy, scikit-learn.',
  },
  {
    pattern: /IndentationError|unexpected indent|expected an indented block/i,
    summary: 'Indentation Error',
    explanation: 'Python uses indentation (spaces at the beginning of lines) to define code blocks. Your indentation is inconsistent or missing.',
    suggestion: 'Make sure all lines in the same block have the same indentation. Use 4 spaces per level. Don\'t mix tabs and spaces!',
  },
  {
    pattern: /AttributeError|has no attribute|object has no/i,
    summary: 'Attribute Error',
    explanation: 'You\'re trying to access a property or method that doesn\'t exist on this object. For example, calling `.append()` on a string.',
    suggestion: 'Check the type of the object. Use `dir(obj)` to see available methods. Make sure you\'re using the right method for the data type.',
  },
  {
    pattern: /KeyError|key not found|No such key/i,
    summary: 'Key Error',
    explanation: 'You\'re trying to access a key in a dictionary/object that doesn\'t exist.',
    suggestion: 'Use `.get()` with a default value: `my_dict.get("key", "default")`. Or check if the key exists first: `if "key" in my_dict:`.',
  },
  {
    pattern: /FileNotFoundError|No such file|cannot open file/i,
    summary: 'File Not Found',
    explanation: 'Your code is trying to open a file that doesn\'t exist at the specified path.',
    suggestion: 'Check the file path. Use relative paths or create the file first. In this online compiler, you can create files in the file manager on the left.',
  },
  {
    pattern: /RecursionError|maximum recursion depth|stack overflow/i,
    summary: 'Infinite Recursion',
    explanation: 'A function is calling itself too many times without stopping. This usually means the base case in a recursive function is never reached.',
    suggestion: 'Add a base case to your recursive function that stops the recursion. Make sure the recursive calls move closer to the base case.',
  },
  {
    pattern: /TimeoutError|timed out|timeout/i,
    summary: 'Timeout',
    explanation: 'Your code took too long to run and was stopped to prevent freezing the browser.',
    suggestion: 'Check for infinite loops. Make sure your loop conditions will eventually become false. Consider optimizing your algorithm.',
  },
  {
    pattern: /MemoryError|out of memory|memory allocation/i,
    summary: 'Out of Memory',
    explanation: 'Your code used too much memory. This can happen with large data structures or infinite loops that create objects.',
    suggestion: 'Work with smaller datasets. Use generators instead of lists for large data. Clear unused variables with `del`.',
  },
  {
    pattern: /ValueError|invalid value|invalid literal/i,
    summary: 'Value Error',
    explanation: 'A function received an argument of the right type but an inappropriate value. For example, `int("hello")` is a string but not a valid integer.',
    suggestion: 'Check the values you\'re passing to functions. Use try/except to handle invalid conversions gracefully.',
  },
];

// Offline error explanation using pattern matching
export function explainErrorOffline(stderr: string, language: string): AIErrorExplanation | null {
  for (const { pattern, summary, explanation, suggestion } of errorPatterns) {
    if (pattern.test(stderr)) {
      return {
        summary,
        explanation,
        suggestion,
        confidence: 'high',
      };
    }
  }

  // Generic fallback for unrecognized errors
  if (stderr.trim().length > 0) {
    return {
      summary: 'Execution Error',
      explanation: `Your ${language} code encountered an error during execution. The error message above contains details about what went wrong.`,
      suggestion: 'Read the error message carefully — it usually tells you which line caused the problem. Try searching the error message online for more specific help.',
      confidence: 'low',
    };
  }

  return null;
}

// Online error explanation via Cloudflare Worker → Gemini Flash API
export async function explainErrorOnline(
  stderr: string,
  code: string,
  language: string
): Promise<AIErrorExplanation | null> {
  try {
    // Try Cloudflare Worker proxy (free tier)
    const response = await fetch('https://codecraft-ai.your-worker.workers.dev/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: stderr, code, language }),
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    return {
      summary: data.summary || 'AI Analysis',
      explanation: data.explanation,
      suggestion: data.suggestion,
      confidence: data.confidence || 'medium',
    };
  } catch {
    // Fall back to offline explanation
    return explainErrorOffline(stderr, language);
  }
}

// Main entry point - tries online first, falls back to offline
export async function explainError(
  stderr: string,
  code: string,
  language: string,
  online: boolean = true
): Promise<AIErrorExplanation | null> {
  if (online && navigator.onLine) {
    const result = await explainErrorOnline(stderr, code, language);
    if (result) return result;
  }
  return explainErrorOffline(stderr, language);
}
