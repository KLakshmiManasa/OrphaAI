import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { APPIUM_CONFIG } from '../config/appium.config';
import { AppDriver, findAdbExecutable } from '../drivers/driverFactory';

export interface CapturedScreenshots {
  appiumScreenshotPath?: string;
  deviceScreenshotPath?: string;
}

function sanitizeFileName(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export class ScreenshotUtil {
  static ensureDirectories(): void {
    fs.mkdirSync(APPIUM_CONFIG.paths.screenshotsDir, { recursive: true });
    fs.mkdirSync(APPIUM_CONFIG.paths.localScreenshotsDir, { recursive: true });
  }

  static async captureFailureEvidence(
    driver: AppDriver,
    testCaseId: string,
    udid?: string
  ): Promise<CapturedScreenshots> {
    this.ensureDirectories();
    const safeId = sanitizeFileName(testCaseId);
    const stamp = Date.now();
    const baseName = `${safeId}_${stamp}`;
    const result: CapturedScreenshots = {};

    const appiumTarget = path.join(APPIUM_CONFIG.paths.screenshotsDir, `${baseName}_appium.png`);
    const localMirror = path.join(APPIUM_CONFIG.paths.localScreenshotsDir, `${baseName}_appium.png`);
    try {
      await driver.saveScreenshot(appiumTarget);
      fs.copyFileSync(appiumTarget, localMirror);
      result.appiumScreenshotPath = appiumTarget;
    } catch {
      // Driver session may have crashed on app crash; device screencap still runs below
    }

    if (udid) {
      const deviceTarget = path.join(APPIUM_CONFIG.paths.screenshotsDir, `${baseName}_device.png`);
      try {
        const adb = findAdbExecutable();
        const pngBuffer = execFileSync(adb, ['-s', udid, 'exec-out', 'screencap', '-p'], {
          timeout: 8000,
          maxBuffer: 25 * 1024 * 1024,
        });
        if (pngBuffer && pngBuffer.length > 100) {
          fs.writeFileSync(deviceTarget, pngBuffer);
          result.deviceScreenshotPath = deviceTarget;
        }
      } catch {
        // Non-fatal fallback
      }
    }

    return result;
  }

  static async captureMilestone(
    driver: AppDriver,
    label: string
  ): Promise<string | undefined> {
    if (!APPIUM_CONFIG.captureMilestoneScreenshots) return undefined;
    this.ensureDirectories();
    const fileName = `milestone_${sanitizeFileName(label)}.png`;
    const target = path.join(APPIUM_CONFIG.paths.screenshotsDir, fileName);
    const localMirror = path.join(APPIUM_CONFIG.paths.localScreenshotsDir, fileName);
    try {
      await driver.saveScreenshot(target);
      fs.copyFileSync(target, localMirror);
      return target;
    } catch {
      return undefined;
    }
  }
}
