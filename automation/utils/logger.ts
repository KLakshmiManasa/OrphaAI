import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

export class Logger {
  private readonly logFilePath: string;
  private readonly mirrorLogFilePath: string;

  constructor(fileName = `automation-${new Date().toISOString().replace(/[:.]/g, '-')}.log`) {
    fs.mkdirSync(APPIUM_CONFIG.paths.localLogsDir, { recursive: true });
    fs.mkdirSync(APPIUM_CONFIG.paths.logsDir, { recursive: true });
    this.logFilePath = path.join(APPIUM_CONFIG.paths.localLogsDir, fileName);
    this.mirrorLogFilePath = path.join(APPIUM_CONFIG.paths.logsDir, fileName);
  }

  getFilePath(): string {
    return this.mirrorLogFilePath;
  }

  private write(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const ts = new Date().toISOString();
    const suffix = context ? ` ${JSON.stringify(context)}` : '';
    const line = `[${ts}] [${level}] ${message}${suffix}`;
    if (level === 'ERROR') {
      console.error(line);
    } else if (level === 'WARN') {
      console.warn(line);
    } else {
      console.log(line);
    }
    try {
      fs.appendFileSync(this.logFilePath, line + '\n', 'utf8');
      fs.appendFileSync(this.mirrorLogFilePath, line + '\n', 'utf8');
    } catch {
      // Never abort test execution due to secondary file logging errors
    }
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.write('INFO', message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.write('WARN', message, context);
  }

  error(message: string, context?: Record<string, unknown>): void {
    this.write('ERROR', message, context);
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (process.env.DEBUG_LOGS === 'true') {
      this.write('DEBUG', message, context);
    }
  }
}

export const rootLogger = new Logger('execution.log');
