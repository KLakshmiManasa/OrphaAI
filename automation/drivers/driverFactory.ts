import fs from 'fs';
import http from 'http';
import path from 'path';
import { execFileSync } from 'child_process';
import { remote } from 'webdriverio';
import { APPIUM_CONFIG } from '../config/appium.config';
import { buildAndroidCapabilities } from '../config/capabilities';
import { DeviceEnvironmentInfo } from '../config/types';
import { Logger } from '../utils/logger';

export type AppDriver = Awaited<ReturnType<typeof remote>>;

export function findAdbExecutable(): string {
  const sdk =
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
  const binName = process.platform === 'win32' ? 'adb.exe' : 'adb';
  const candidate = path.join(sdk, 'platform-tools', binName);
  return sdk && fs.existsSync(candidate) ? candidate : 'adb';
}

export function runAdbCommand(args: string[], udid?: string, timeoutMs = 15000): string {
  const adb = findAdbExecutable();
  const fullArgs = udid ? ['-s', udid, ...args] : args;
  return execFileSync(adb, fullArgs, { encoding: 'utf8', timeout: timeoutMs });
}

export function getConnectedAndroidDevices(): string[] {
  try {
    const out = runAdbCommand(['devices'], undefined, 6000);
    return out
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && /\tdevice$/.test(line))
      .map((line) => line.split(/\t/)[0]);
  } catch {
    return [];
  }
}

export function checkAppiumHealth(
  host = APPIUM_CONFIG.appiumHost,
  port = APPIUM_CONFIG.appiumPort
): Promise<boolean> {
  return new Promise((resolve) => {
    const base = APPIUM_CONFIG.appiumBasePath === '/' ? '' : APPIUM_CONFIG.appiumBasePath;
    const req = http.get(`http://${host}:${port}${base}/status`, { timeout: 3000 }, (res) => {
      resolve((res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 500);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

export function collectDeviceMetadata(udid: string): DeviceEnvironmentInfo {
  const safeAdbProp = (prop: string, fallback: string): string => {
    try {
      const val = runAdbCommand(['shell', 'getprop', prop], udid, 5000).trim();
      return val || fallback;
    } catch {
      return fallback;
    }
  };

  let apkVersion = process.env.APK_VERSION || '1.0.0';
  let apkVersionCode = '1';
  try {
    const dump = runAdbCommand(
      ['shell', 'dumpsys', 'package', APPIUM_CONFIG.appPackage],
      udid,
      8000
    );
    const verMatch = dump.match(/versionName=([^\s]+)/);
    const codeMatch = dump.match(/versionCode=(\d+)/);
    if (verMatch?.[1]) apkVersion = verMatch[1];
    if (codeMatch?.[1]) apkVersionCode = codeMatch[1];
  } catch {
    // Package may not yet be queried before launch
  }

  let gitCommit = process.env.GITHUB_SHA || 'local-dev';
  let gitBranch = process.env.GITHUB_REF_NAME || 'main';
  if (gitCommit === 'local-dev') {
    try {
      gitCommit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
        cwd: APPIUM_CONFIG.paths.repoRoot,
        encoding: 'utf8',
      }).trim();
      gitBranch = execFileSync('git', ['branch', '--show-current'], {
        cwd: APPIUM_CONFIG.paths.repoRoot,
        encoding: 'utf8',
      }).trim();
    } catch {
      // Ignore git lookup error outside repository
    }
  } else {
    gitCommit = gitCommit.slice(0, 10);
  }

  return {
    deviceName: safeAdbProp('ro.product.model', udid || 'Android Emulator'),
    udid,
    androidVersion: safeAdbProp('ro.build.version.release', 'Unknown'),
    apiLevel: safeAdbProp('ro.build.version.sdk', 'Unknown'),
    appPackage: APPIUM_CONFIG.appPackage,
    appActivity: APPIUM_CONFIG.appActivity,
    apkVersion,
    apkVersionCode,
    appiumUrl: `http://${APPIUM_CONFIG.appiumHost}:${APPIUM_CONFIG.appiumPort}`,
    apiBaseUrl: APPIUM_CONFIG.apiBaseUrl,
    ollamaUrl: APPIUM_CONFIG.ollamaBaseUrl,
    buildNumber: process.env.GITHUB_RUN_NUMBER || 'local-1',
    gitCommit,
    gitBranch,
    repository: process.env.GITHUB_REPOSITORY || 'KLakshmiManasa/OrphaAI',
    executionDate: new Date().toISOString(),
    hostPlatform: `${process.platform} (${process.arch})`,
    nodeVersion: process.version,
  };
}

export function saveDeviceLogcatSlice(udid: string, fileName: string): string | undefined {
  try {
    fs.mkdirSync(APPIUM_CONFIG.paths.logsDir, { recursive: true });
    const outPath = path.join(APPIUM_CONFIG.paths.logsDir, fileName);
    const logs = runAdbCommand(['logcat', '-d', '-t', '180'], udid, 8000);
    fs.writeFileSync(outPath, logs, 'utf8');
    return outPath;
  } catch {
    return undefined;
  }
}

export function clearDeviceLogcat(udid: string): void {
  try {
    runAdbCommand(['logcat', '-c'], udid, 5000);
  } catch {
    // Non-fatal
  }
}

export class DriverFactory {
  static async createDriver(
    udid: string,
    logger: Logger,
    options: { systemPort?: number; installApk?: boolean; noReset?: boolean } = {}
  ): Promise<AppDriver> {
    const capabilities = buildAndroidCapabilities({
      udid,
      systemPort: options.systemPort ?? 8200,
      installApk: options.installApk ?? true,
      noReset: options.noReset ?? true,
    });

    logger.info('Creating Appium UiAutomator2 session', {
      appiumHost: APPIUM_CONFIG.appiumHost,
      appiumPort: APPIUM_CONFIG.appiumPort,
      udid,
      systemPort: options.systemPort ?? 8200,
      appPackage: APPIUM_CONFIG.appPackage,
    });

    const driver = await remote({
      hostname: APPIUM_CONFIG.appiumHost,
      port: APPIUM_CONFIG.appiumPort,
      path: APPIUM_CONFIG.appiumBasePath,
      logLevel: 'warn',
      capabilities,
    });

    return driver;
  }

  static async closeDriver(driver: AppDriver | undefined, logger: Logger): Promise<void> {
    if (!driver) return;
    try {
      await driver.deleteSession();
      logger.info('Closed Appium session cleanly');
    } catch (err) {
      logger.warn('Failed closing Appium session cleanly', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
}
