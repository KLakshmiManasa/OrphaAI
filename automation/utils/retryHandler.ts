import { APPIUM_CONFIG } from '../config/appium.config';
import { Logger } from './logger';

export interface RetryOutcome<T> {
  success: boolean;
  value?: T;
  error?: Error;
  attemptsUsed: number;
}

export async function executeWithRetry<T>(
  testCaseId: string,
  operation: (attemptIndex: number) => Promise<T>,
  logger: Logger,
  maxRetries = APPIUM_CONFIG.maxRetries,
  onRetryHook?: (attemptIndex: number, err: Error) => Promise<void>
): Promise<RetryOutcome<T>> {
  let lastError: Error | undefined;
  const totalAttempts = Math.max(1, maxRetries + 1);

  for (let attempt = 1; attempt <= totalAttempts; attempt += 1) {
    try {
      const value = await operation(attempt);
      return {
        success: true,
        value,
        attemptsUsed: attempt - 1,
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < totalAttempts) {
        logger.warn(`Retrying ${testCaseId} after attempt ${attempt} failure`, {
          attempt,
          maxRetries,
          error: lastError.message,
        });
        if (onRetryHook) {
          await onRetryHook(attempt, lastError).catch(() => {});
        }
      }
    }
  }

  return {
    success: false,
    error: lastError || new Error('Unknown test execution failure'),
    attemptsUsed: totalAttempts - 1,
  };
}
