declare module 'sql.js' {
  interface SqlJsConfig {
    locateFile?: (file: string) => string;
  }

  interface QueryResult {
    columns: string[];
    values: any[][];
  }

  class Database {
    constructor(data?: Uint8Array);
    run(sql: string): void;
    exec(sql: string): QueryResult[];
    close(): void;
    export(): Uint8Array;
  }

  interface SqlJsStatic {
    Database: typeof Database;
  }

  export default function initSqlJs(config?: SqlJsConfig): Promise<SqlJsStatic>;
}
