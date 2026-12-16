# Android Appium E2E Execution Summary

Build Number: 38
Execution Date: 2026-12-16T10:14:41.437Z
Git Commit: 77c1f1c369
Branch: main

APK Version: 1.0.0 (code 1)

Device: Android SDK built for x86_64 (emulator-5554)
Android Version: Android 12 (API 31)

## Execution Metrics

Total Test Cases: 459
Executed: 459
Passed: 438
Failed: 21
Skipped: 0
Blocked: 0

Pass Percentage: 95.42%
Fail Percentage: 4.58%
Quality Gate: FAILED — Missing shard output file shard-6.json (shard 7/10 aborted or crashed).; Expected 510 test execution records across 10 shards, but merged 459.

Execution Duration: 830.92s

**Live HTML Report:** https://KLakshmiManasa.github.io/OrphaAI/reports/latest/execution-report.html

## Module Pass/Fail Breakdown

| Module | Total | Executed | Passed | Failed | Skipped | Pass Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Authentication | 40 | 40 | 40 | 0 | 0 | 100% |
| Authorization | 30 | 30 | 30 | 0 | 0 | 100% |
| Registration | 20 | 20 | 20 | 0 | 0 | 100% |
| Profile Management | 20 | 20 | 20 | 0 | 0 | 100% |
| Navigation | 30 | 30 | 30 | 0 | 0 | 100% |
| Dashboard | 20 | 20 | 20 | 0 | 0 | 100% |
| Forms | 40 | 40 | 40 | 0 | 0 | 100% |
| CRUD Operations | 40 | 40 | 40 | 0 | 0 | 100% |
| Search | 20 | 20 | 20 | 0 | 0 | 100% |
| Filters | 20 | 20 | 19 | 1 | 0 | 95% |
| Input Validation | 26 | 26 | 26 | 0 | 0 | 100% |
| Session Management | 3 | 3 | 3 | 0 | 0 | 100% |
| Notifications | 20 | 20 | 20 | 0 | 0 | 100% |
| File Upload | 20 | 20 | 20 | 0 | 0 | 100% |
| Offline Handling | 10 | 10 | 0 | 10 | 0 | 0% |
| Accessibility | 20 | 20 | 20 | 0 | 0 | 100% |
| Responsive UI | 10 | 10 | 10 | 0 | 0 | 100% |
| Performance Smoke Tests | 20 | 20 | 20 | 0 | 0 | 100% |
| Regression Suite | 50 | 50 | 40 | 10 | 0 | 80% |

## VALID TEST CASE SUMMARY

### PASSED TESTS (438)

✓ TC_AUTH_001 - Valid demo credentials authenticate researcher session [#1]
✓ TC_AUTH_002 - Google SSO Sign-In control rendered and responsive on Login screen [#2]
✓ TC_AUTH_003 - Invalid password rejected with 401 native error alert [#3]
✓ TC_AUTH_004 - SQLi / XSS payload safely neutralized on Login form [#4]
✓ TC_AUTH_005 - Malformed email format triggers client-side email validation [#5]
✓ TC_AUTH_006 - Blank password triggers required password validation message [#6]
✓ TC_AUTH_007 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#7]
✓ TC_AUTH_008 - Sign Out terminates active user session cleanly [#8]
✓ TC_AUTH_009 - Valid demo credentials authenticate researcher session [#9]
✓ TC_AUTH_010 - Google SSO Sign-In control rendered and responsive on Login screen [#10]
✓ TC_AUTH_011 - Invalid password rejected with 401 native error alert [#11]
✓ TC_AUTH_012 - SQLi / XSS payload safely neutralized on Login form [#12]
✓ TC_AUTH_013 - Malformed email format triggers client-side email validation [#13]
✓ TC_AUTH_014 - Blank password triggers required password validation message [#14]
✓ TC_AUTH_015 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#15]
✓ TC_AUTH_016 - Sign Out terminates active user session cleanly [#16]
✓ TC_AUTH_017 - Valid demo credentials authenticate researcher session [#17]
✓ TC_AUTH_018 - Google SSO Sign-In control rendered and responsive on Login screen [#18]
✓ TC_AUTH_019 - Invalid password rejected with 401 native error alert [#19]
✓ TC_AUTH_020 - SQLi / XSS payload safely neutralized on Login form [#20]
✓ TC_AUTH_021 - Malformed email format triggers client-side email validation [#21]
✓ TC_AUTH_022 - Blank password triggers required password validation message [#22]
✓ TC_AUTH_023 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#23]
✓ TC_AUTH_024 - Sign Out terminates active user session cleanly [#24]
✓ TC_AUTH_025 - Valid demo credentials authenticate researcher session [#25]
✓ TC_AUTH_026 - Google SSO Sign-In control rendered and responsive on Login screen [#26]
✓ TC_AUTH_027 - Invalid password rejected with 401 native error alert [#27]
✓ TC_AUTH_028 - SQLi / XSS payload safely neutralized on Login form [#28]
✓ TC_AUTH_029 - Malformed email format triggers client-side email validation [#29]
✓ TC_AUTH_030 - Blank password triggers required password validation message [#30]
✓ TC_AUTH_031 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#31]
✓ TC_AUTH_032 - Sign Out terminates active user session cleanly [#32]
✓ TC_AUTH_033 - Valid demo credentials authenticate researcher session [#33]
✓ TC_AUTH_034 - Google SSO Sign-In control rendered and responsive on Login screen [#34]
✓ TC_AUTH_035 - Invalid password rejected with 401 native error alert [#35]
✓ TC_AUTH_036 - SQLi / XSS payload safely neutralized on Login form [#36]
✓ TC_AUTH_037 - Malformed email format triggers client-side email validation [#37]
✓ TC_AUTH_038 - Blank password triggers required password validation message [#38]
✓ TC_AUTH_039 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#39]
✓ TC_AUTH_040 - Sign Out terminates active user session cleanly [#40]
✓ TC_AUTHZ_001 - Unauthenticated user blocked on Predict tab by AuthGate [#1]
✓ TC_AUTHZ_002 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#2]
✓ TC_AUTHZ_003 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#3]
✓ TC_AUTHZ_004 - Unauthenticated request blocked on /api/v1/predictions history [#4]
✓ TC_AUTHZ_005 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#5]
✓ TC_AUTHZ_006 - Unauthenticated user blocked on Predict tab by AuthGate [#6]
✓ TC_AUTHZ_007 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#7]
✓ TC_AUTHZ_008 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#8]
✓ TC_AUTHZ_009 - Unauthenticated request blocked on /api/v1/predictions history [#9]
✓ TC_AUTHZ_010 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#10]
✓ TC_AUTHZ_011 - Unauthenticated user blocked on Predict tab by AuthGate [#11]
✓ TC_AUTHZ_012 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#12]
✓ TC_AUTHZ_013 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#13]
✓ TC_AUTHZ_014 - Unauthenticated request blocked on /api/v1/predictions history [#14]
✓ TC_AUTHZ_015 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#15]
✓ TC_AUTHZ_016 - Unauthenticated user blocked on Predict tab by AuthGate [#16]
✓ TC_AUTHZ_017 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#17]
✓ TC_AUTHZ_018 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#18]
✓ TC_AUTHZ_019 - Unauthenticated request blocked on /api/v1/predictions history [#19]
✓ TC_AUTHZ_020 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#20]
... and 378 more passed test cases (see Automation_Test_Report.xlsx / Passed_Test_Cases.xlsx).

### FAILED TESTS (21)

✗ TC_FILT_012 - Apply "modulator" filter in Drug Library [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-filter-modulator$")") still not displayed after 12000ms

✗ TC_OFFL_001 - Unreachable API host override triggers graceful offline error & restores [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_002 - Unreachable API host override triggers graceful offline error & restores [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_003 - Unreachable API host override triggers graceful offline error & restores [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_004 - Unreachable API host override triggers graceful offline error & restores [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_005 - Unreachable API host override triggers graceful offline error & restores [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_006 - Unreachable API host override triggers graceful offline error & restores [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_007 - Unreachable API host override triggers graceful offline error & restores [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_008 - Unreachable API host override triggers graceful offline error & restores [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_009 - Unreachable API host override triggers graceful offline error & restores [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_OFFL_010 - Unreachable API host override triggers graceful offline error & restores [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?auth-email-input$")") still not displayed after 12000ms

✗ TC_REGN_004 - Regression: Drug Library cross-links cleanly to Predict tab [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_009 - Regression: Drug Library cross-links cleanly to Predict tab [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_014 - Regression: Drug Library cross-links cleanly to Predict tab [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_019 - Regression: Drug Library cross-links cleanly to Predict tab [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_024 - Regression: Drug Library cross-links cleanly to Predict tab [#24]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_029 - Regression: Drug Library cross-links cleanly to Predict tab [#29]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_034 - Regression: Drug Library cross-links cleanly to Predict tab [#34]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_039 - Regression: Drug Library cross-links cleanly to Predict tab [#39]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_044 - Regression: Drug Library cross-links cleanly to Predict tab [#44]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms

✗ TC_REGN_049 - Regression: Drug Library cross-links cleanly to Predict tab [#49]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-search-input$")") still not displayed after 12000ms


### SKIPPED TESTS (0)

None.