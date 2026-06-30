// SQL runner using sql.js (SQLite in WebAssembly)
import type { Runner, ExecutionResult, ProjectFile } from '@/types';
import initSqlJs from 'sql.js';

let SQL: any = null;
let db: any = null;

export class SQLRunner implements Runner {
  private initialized = false;

  isInitialized(): boolean {
    return this.initialized;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    SQL = await initSqlJs({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
    });

    // Create a fresh database with sample data
    db = new SQL.Database();

    // Create sample tables
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        city TEXT
      );
    `);

    db.run(`
      INSERT OR IGNORE INTO users (id, name, age, city) VALUES 
        (1, 'Alice', 30, 'New York'),
        (2, 'Bob', 25, 'London'),
        (3, 'Charlie', 35, 'Tokyo'),
        (4, 'Diana', 28, 'Paris'),
        (5, 'Eve', 32, 'Sydney');
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL,
        category TEXT
      );
    `);

    db.run(`
      INSERT OR IGNORE INTO products (id, name, price, category) VALUES 
        (1, 'Laptop', 999.99, 'Electronics'),
        (2, 'Coffee', 4.50, 'Food'),
        (3, 'Book', 15.00, 'Education'),
        (4, 'Headphones', 79.99, 'Electronics'),
        (5, 'Plant', 12.50, 'Home');
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        order_date TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      );
    `);

    db.run(`
      INSERT OR IGNORE INTO orders (id, user_id, product_id, quantity, order_date) VALUES 
        (1, 1, 1, 1, '2024-01-15'),
        (2, 1, 2, 3, '2024-01-16'),
        (3, 2, 3, 2, '2024-01-17'),
        (4, 3, 4, 1, '2024-01-18'),
        (5, 4, 5, 5, '2024-01-19');
    `);

    this.initialized = true;
  }

  async run(
    code: string,
    _stdin: string = '',
    _files: ProjectFile[] = []
  ): Promise<ExecutionResult> {
    const startTime = performance.now();

    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const statements = code.split(';').filter((s) => s.trim());
      const results: string[] = [];

      for (const stmt of statements) {
        const trimmed = stmt.trim();
        if (!trimmed || trimmed.startsWith('--')) continue;

        try {
          const result = db.exec(trimmed + ';');

          if (result && result.length > 0) {
            for (const table of result) {
              // Format as ASCII table
              const columns = table.columns;
              const values = table.values;

              if (values.length === 0) {
                results.push(`Query OK. 0 rows returned.`);
                continue;
              }

              // Calculate column widths
              const widths = columns.map((col: string, i: number) => {
                const maxDataWidth = Math.max(
                  ...values.map((row: any[]) => String(row[i]).length)
                );
                return Math.max(col.length, maxDataWidth, 3);
              });

              // Build separator
              const sep =
                '+' +
                widths.map((w: number) => '-'.repeat(w + 2)).join('+') +
                '+';

              // Build header
              const header =
                '| ' +
                columns
                  .map((col: string, i: number) => col.padEnd(widths[i]))
                  .join(' | ') +
                ' |';

              // Build rows
              const rows = values.map(
                (row: any[]) =>
                  '| ' +
                  row
                    .map((val, i) => String(val).padEnd(widths[i]))
                    .join(' | ') +
                  ' |'
              );

              results.push(
                [sep, header, sep, ...rows, sep].join('\n') +
                  `\n${values.length} row(s) returned.`
              );
            }
          } else {
            results.push(`Query OK.`);
          }
        } catch (stmtError: any) {
          results.push(`Error: ${stmtError.message}`);
        }
      }

      return {
        stdout: results.join('\n\n'),
        stderr: '',
        images: [],
        exitCode: 0,
        executionTime: Math.round(performance.now() - startTime),
      };
    } catch (error: any) {
      return {
        stdout: '',
        stderr: error.message || String(error),
        images: [],
        exitCode: 1,
        executionTime: Math.round(performance.now() - startTime),
      };
    }
  }

  // Reset database to initial state
  reset(): void {
    if (db) {
      db.close();
      db = null;
    }
    this.initialized = false;
  }
}

export const sqlRunner = new SQLRunner();
