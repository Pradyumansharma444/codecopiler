import type { LanguageConfig } from '@/types';

export const languageConfigs: Record<string, LanguageConfig> = {
  python: {
    id: 'python',
    name: 'Python',
    extension: 'py',
    monacoLanguage: 'python',
    engineType: 'wasm',
    loadSize: '~8MB',
    description: 'Python 3.12 with numpy, pandas, matplotlib',
    icon: 'Braces',
    defaultCode: `# Welcome to Python 3.12!
import math

def greet(name):
    return f"Hello, {name}!"

# Try plotting!
# import matplotlib.pyplot as plt
# plt.plot([1, 2, 3, 4])
# plt.show()

print(greet("World"))
print(f"Pi = {math.pi:.6f}")
`,
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    extension: 'js',
    monacoLanguage: 'javascript',
    engineType: 'iframe',
    loadSize: '0KB',
    description: 'Vanilla JavaScript in sandboxed iframe',
    icon: 'FileCode',
    defaultCode: `// Welcome to JavaScript!
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));

// Try array methods
const nums = [1, 2, 3, 4, 5];
const doubled = nums.map(n => n * 2);
console.log("Doubled:", doubled);

// Async example
async function fetchData() {
  console.log("Fetching data...");
  return new Promise(resolve => setTimeout(() => resolve("Done!"), 100));
}

fetchData().then(result => console.log(result));
`,
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    extension: 'ts',
    monacoLanguage: 'typescript',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'TypeScript via Wandbox API',
    icon: 'FileType',
    defaultCode: `// Welcome to TypeScript!
interface Person {
  name: string;
  age: number;
}

function greet(person: Person): string {
  return \`Hello, \${person.name}! You are \${person.age} years old.\`;
}

const user: Person = { name: "World", age: 25 };
console.log(greet(user));

// Generic example
function identity<T>(arg: T): T {
  return arg;
}

console.log(identity<string>("TypeScript is awesome!"));
`,
  },
  c: {
    id: 'c',
    name: 'C',
    extension: 'c',
    monacoLanguage: 'c',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'C via Wandbox API',
    icon: 'Cpu',
    defaultCode: `#include <stdio.h>
#include <math.h>

int main() {
    printf("Hello, World!\\n");
    
    // Calculate factorial
    int n = 5;
    long long fact = 1;
    for(int i = 1; i <= n; i++) {
        fact *= i;
    }
    printf("%d! = %lld\\n", n, fact);
    
    printf("Pi = %.6f\\n", M_PI);
    
    return 0;
}
`,
  },
  cpp: {
    id: 'cpp',
    name: 'C++',
    extension: 'cpp',
    monacoLanguage: 'cpp',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'C++ via Wandbox API',
    icon: 'Cpu',
    defaultCode: `#include <iostream>
#include <vector>
#include <algorithm>
#include <numeric>

int main() {
    std::cout << "Hello, World!" << std::endl;
    
    // Modern C++ features
    std::vector<int> nums = {1, 2, 3, 4, 5};
    
    // Auto and range-based for loop
    for(const auto& n : nums) {
        std::cout << n << " ";
    }
    std::cout << std::endl;
    
    // Lambda
    auto sum = std::accumulate(nums.begin(), nums.end(), 0);
    std::cout << "Sum: " << sum << std::endl;
    
    return 0;
}
`,
  },
  rust: {
    id: 'rust',
    name: 'Rust',
    extension: 'rs',
    monacoLanguage: 'rust',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'Rust via Rust Playground API',
    icon: 'Cog',
    defaultCode: `fn main() {
    println!("Hello, World!");
    
    // Vector operations
    let nums = vec![1, 2, 3, 4, 5];
    let doubled: Vec<i32> = nums.iter().map(|x| x * 2).collect();
    println!("Doubled: {:?}", doubled);
    
    // Pattern matching
    let number = 7;
    match number {
        1 => println!("One!"),
        2..=5 => println!("Two to five!"),
        6 | 7 | 8 => println!("Six to eight!"),
        _ => println!("Something else!"),
    }
}
`,
  },
  go: {
    id: 'go',
    name: 'Go',
    extension: 'go',
    monacoLanguage: 'go',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'Go via Wandbox API',
    icon: 'Globe',
    defaultCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Println("Hello, World!")
	
	// String manipulation
	msg := "Hello, Go!"
	fmt.Println(strings.ToUpper(msg))
	fmt.Println(strings.Repeat("*", 20))
	
	// Slice operations
	nums := []int{1, 2, 3, 4, 5}
	var sum int
	for _, n := range nums {
		sum += n
	}
	fmt.Printf("Sum: %d\\n", sum)
}
`,
  },
  php: {
    id: 'php',
    name: 'PHP',
    extension: 'php',
    monacoLanguage: 'php',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'PHP via Wandbox API',
    icon: 'Server',
    defaultCode: `<?php
// Welcome to PHP 8.2!

function greet(string $name): string {
    return "Hello, $name!";
}

echo greet("World") . "\\n";

// Array operations
$fruits = ["apple", "banana", "cherry"];
echo "Fruits: " . implode(", ", $fruits) . "\\n";

// Modern PHP features
$numbers = [1, 2, 3, 4, 5];
$doubled = array_map(fn($x) => $x * 2, $numbers);
echo "Doubled: " . implode(", ", $doubled) . "\\n";

// Named arguments (PHP 8+)
echo str_repeat("-", 30) . "\\n";

?>
`,
  },
  ruby: {
    id: 'ruby',
    name: 'Ruby',
    extension: 'rb',
    monacoLanguage: 'ruby',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'Ruby via Wandbox API',
    icon: 'Gem',
    defaultCode: `# Welcome to Ruby 3.3!
def greet(name)
  "Hello, #{name}!"
end

puts greet("World")

# Array operations
nums = [1, 2, 3, 4, 5]
doubled = nums.map { |n| n * 2 }
puts "Doubled: #{doubled.inspect}"

# Block and yield
def with_timing
  start = Time.now
  yield
  puts "Took #{Time.now - start} seconds"
end

with_timing { puts "Running block..." }

# Symbol to proc
words = ["hello", "world", "ruby"]
puts words.map(&:upcase).inspect
`,
  },
  lua: {
    id: 'lua',
    name: 'Lua',
    extension: 'lua',
    monacoLanguage: 'lua',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'Lua via Wandbox API',
    icon: 'Moon',
    defaultCode: `-- Welcome to Lua!
function greet(name)
    return "Hello, " .. name .. "!"
end

print(greet("World"))

-- Table operations
local nums = {1, 2, 3, 4, 5}
for i, v in ipairs(nums) do
    print(string.format("nums[%d] = %d", i, v))
end

-- Metatable example
local t = {10, 20, 30}
local mt = {
    __tostring = function(tbl)
        local parts = {}
        for _, v in ipairs(tbl) do
            table.insert(parts, tostring(v))
        end
        return "{" .. table.concat(parts, ", ") .. "}"
    end
}
setmetatable(t, mt)
print(t)
`,
  },
  sql: {
    id: 'sql',
    name: 'SQL',
    extension: 'sql',
    monacoLanguage: 'sql',
    engineType: 'wasm',
    loadSize: '~1MB',
    description: 'SQLite with sample databases',
    icon: 'Database',
    defaultCode: `-- Welcome to SQLite!
-- Sample database is pre-loaded with tables

-- See all tables
SELECT name FROM sqlite_master WHERE type='table';

-- Create a sample table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER,
    city TEXT
);

-- Insert sample data
INSERT OR IGNORE INTO users (name, age, city) VALUES 
    ('Alice', 30, 'New York'),
    ('Bob', 25, 'London'),
    ('Charlie', 35, 'Tokyo');

-- Query the data
SELECT * FROM users;

-- Aggregate query
SELECT city, COUNT(*) as count, AVG(age) as avg_age 
FROM users 
GROUP BY city;
`,
  },
  r: {
    id: 'r',
    name: 'R',
    extension: 'r',
    monacoLanguage: 'r',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'R via Wandbox API',
    icon: 'BarChart3',
    defaultCode: `# Welcome to R!
# Pre-loaded with tidyverse and ggplot2

# Basic operations
nums <- c(1, 2, 3, 4, 5)
print(paste("Mean:", mean(nums)))
print(paste("Sum:", sum(nums)))

# Data frame operations
df <- data.frame(
  name = c("Alice", "Bob", "Charlie"),
  age = c(30, 25, 35),
  city = c("NYC", "London", "Tokyo")
)
print(df)

# Try plotting!
# library(ggplot2)
# ggplot(df, aes(x=name, y=age)) + 
#   geom_col(fill="steelblue") +
#   ggtitle("Ages")
# ggsave("plot.png")
`,
  },
  zig: {
    id: 'zig',
    name: 'Zig',
    extension: 'zig',
    monacoLanguage: 'zig',
    engineType: 'api',
    loadSize: 'Cloud',
    description: 'Zig via Wandbox API',
    icon: 'Zap',
    defaultCode: `const std = @import("std");

pub fn main() !void {
    const stdout = std.io.getStdOut().writer();
    try stdout.print("Hello, World!\\n", .{});
    
    // Array operations
    const nums = [_]i32{ 1, 2, 3, 4, 5 };
    var sum: i32 = 0;
    for (nums) |n| {
        sum += n;
    }
    try stdout.print("Sum: {d}\\n", .{sum});
    
    // Optional type
    const maybe: ?i32 = 42;
    if (maybe) |value| {
        try stdout.print("Value: {d}\\n", .{value});
    }
}
`,
  },
};

export const defaultLanguage = 'python';

export function getLanguageConfig(lang: string): LanguageConfig {
  return languageConfigs[lang] || languageConfigs[defaultLanguage];
}

export function getMonacoLanguage(lang: string): string {
  return getLanguageConfig(lang).monacoLanguage;
}
