/**
 * @module    logger
 * @purpose   Lightweight structured logger for test execution traceability.
 * @responsibility
 *   Appends newline-delimited JSON (JSONL) entries to a file on disk so that
 *   every test start, finish and notable event has a timestamped, machine-parseable record.
 * @inputs    Log level, message string, and an optional context object.
 * @outputs   Appended entries in test-results/execution-log.jsonl.
 * @dependencies  node:fs, node:path
 * @risk
 *   Log file grows unbounded across runs; the clean script removes it between runs.
 *   Writing is synchronous — acceptable for a test helper; avoid in production servers.
 * @testCoverage  Exercised indirectly through every test that calls logger.info().
 */
import fs from 'node:fs';
import path from 'node:path';

/** Severity levels supported by the logger. */
export type LogLevel = 'INFO' | 'WARN' | 'ERROR';

/** Shape of a single structured log entry written to disk. */
interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
}

/** Options accepted by the {@link TestLogger} constructor. */
interface TestLoggerOptions {
  /**
   * Absolute path to the JSONL file where log entries are appended.
   * Defaults to `<cwd>/test-results/execution-log.jsonl`.
   */
  logFilePath?: string;
}

/**
 * Appends structured log entries to a JSONL file.
 * The target directory is created automatically on first use.
 */
export class TestLogger {
  private readonly logFilePath: string;

  constructor({ logFilePath }: TestLoggerOptions = {}) {
    this.logFilePath =
      logFilePath ?? path.join(process.cwd(), 'test-results', 'execution-log.jsonl');
    fs.mkdirSync(path.dirname(this.logFilePath), { recursive: true });
  }

  /**
   * Records an informational event.
   *
   * @param message - Short description of what happened.
   * @param context - Optional key/value pairs for structured querying.
   */
  info(message: string, context?: Record<string, unknown>): void {
    this.write('INFO', message, context);
  }

  /**
   * Records a warning — something unexpected that did not cause a failure.
   *
   * @param message - Description of the anomaly.
   * @param context - Optional key/value pairs for structured querying.
   */
  warn(message: string, context?: Record<string, unknown>): void {
    this.write('WARN', message, context);
  }

  /**
   * Records an error — a condition that caused or may cause a test failure.
   *
   * @param message - Description of the failure.
   * @param context - Optional key/value pairs for structured querying.
   */
  error(message: string, context?: Record<string, unknown>): void {
    this.write('ERROR', message, context);
  }

  private write(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(context !== undefined && { context }),
    };
    fs.appendFileSync(this.logFilePath, `${JSON.stringify(entry)}\n`, 'utf8');
  }
}

/** Shared logger instance used across the test suite. */
export const logger = new TestLogger();
