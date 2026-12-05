import fs from 'fs';
import { APPIUM_CONFIG } from './appium.config';

export interface CapabilityOptions {
  udid: string;
  systemPort?: number;
  noReset?: boolean;
  fullReset?: boolean;
  installApk?: boolean;
}

export function buildAndroidCapabilities(opts: CapabilityOptions): Record<string, unknown> {
  const apkExists = Boolean(APPIUM_CONFIG.apkPath && fs.existsSync(APPIUM_CONFIG.apkPath));

  const caps: Record<string, unknown> = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': opts.udid || 'Android Emulator',
    'appium:udid': opts.udid,
    'appium:appPackage': APPIUM_CONFIG.appPackage,
    'appium:appActivity': APPIUM_CONFIG.appActivity,
    'appium:noReset': opts.noReset ?? true,
    'appium:fullReset': opts.fullReset ?? false,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': APPIUM_CONFIG.newCommandTimeoutSec,
    'appium:systemPort': opts.systemPort ?? 8200,
    'appium:uiautomator2ServerLaunchTimeout': 60000,
    'appium:uiautomator2ServerInstallTimeout': 60000,
    'appium:adbExecTimeout': 45000,
    'appium:disableWindowAnimation': true,
    'appium:ignoreHiddenApiPolicyError': true,
    'appium:unicodeKeyboard': true,
    'appium:resetKeyboard': true,
  };

  if (opts.installApk !== false && apkExists) {
    caps['appium:app'] = APPIUM_CONFIG.apkPath;
  }

  return caps;
}
