# Android Appium E2E Execution Summary

Build Number: 17
Execution Date: 2026-12-10T11:21:08.541Z
Git Commit: 0ea049da4e
Branch: 1/merge

APK Version: 1.0.0 (code 1)

Device: Android SDK built for x86_64 (emulator-5554)
Android Version: Android 12 (API 31)

## Execution Metrics

Total Test Cases: 510
Executed: 510
Passed: 390
Failed: 120
Skipped: 0
Blocked: 0

Pass Percentage: 76.47%
Fail Percentage: 23.53%
Quality Gate: FAILED — Pass rate 76.47% is below required threshold 95%.; Critical test failure rate 19% exceeded allowed 5%.

Execution Duration: 1917.90s

**Live HTML Report:** https://KLakshmiManasa.github.io/OrphaAI/reports/latest/execution-report.html

## Module Pass/Fail Breakdown

| Module | Total | Executed | Passed | Failed | Skipped | Pass Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Authentication | 40 | 40 | 40 | 0 | 0 | 100% |
| Authorization | 30 | 30 | 30 | 0 | 0 | 100% |
| Registration | 20 | 20 | 20 | 0 | 0 | 100% |
| Profile Management | 20 | 20 | 20 | 0 | 0 | 100% |
| Navigation | 30 | 30 | 30 | 0 | 0 | 100% |
| Dashboard | 20 | 20 | 15 | 5 | 0 | 75% |
| Forms | 40 | 40 | 10 | 30 | 0 | 25% |
| CRUD Operations | 40 | 40 | 20 | 20 | 0 | 50% |
| Search | 20 | 20 | 3 | 17 | 0 | 15% |
| Filters | 20 | 20 | 12 | 8 | 0 | 60% |
| Input Validation | 40 | 40 | 40 | 0 | 0 | 100% |
| Error Handling | 20 | 20 | 20 | 0 | 0 | 100% |
| Session Management | 20 | 20 | 20 | 0 | 0 | 100% |
| Notifications | 20 | 20 | 20 | 0 | 0 | 100% |
| File Upload | 20 | 20 | 0 | 20 | 0 | 0% |
| Offline Handling | 10 | 10 | 0 | 10 | 0 | 0% |
| Accessibility | 20 | 20 | 20 | 0 | 0 | 100% |
| Responsive UI | 10 | 10 | 10 | 0 | 0 | 100% |
| Performance Smoke Tests | 20 | 20 | 20 | 0 | 0 | 100% |
| Regression Suite | 50 | 50 | 40 | 10 | 0 | 80% |

## VALID TEST CASE SUMMARY

### PASSED TESTS (390)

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
... and 330 more passed test cases (see Automation_Test_Report.xlsx / Passed_Test_Cases.xlsx).

### FAILED TESTS (120)

✗ TC_DASH_003 - Backend /api/v1/stats returns live dataset counters [#3]
Reason: /meta/stats returned HTTP 500

✗ TC_DASH_007 - Backend /api/v1/stats returns live dataset counters [#7]
Reason: /meta/stats returned HTTP 500

✗ TC_DASH_011 - Backend /api/v1/stats returns live dataset counters [#11]
Reason: /meta/stats returned HTTP 500

✗ TC_DASH_015 - Backend /api/v1/stats returns live dataset counters [#15]
Reason: /meta/stats returned HTTP 500

✗ TC_DASH_019 - Backend /api/v1/stats returns live dataset counters [#19]
Reason: /meta/stats returned HTTP 500

✗ TC_FORM_001 - Predict form submits disease "Fever" cleanly [#1]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_002 - Predict quick-example chip populates "Alzheimer's Disease" [#2]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_006 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#6]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_007 - Predict quick-example chip populates "Fever" [#7]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_008 - Drug Library search form queries "Thalidomide" [#8]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_009 - Disease Library search form queries "Rheumatoid Arthritis" [#9]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_011 - Predict form submits disease "Fever" cleanly [#11]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_012 - Predict quick-example chip populates "Alzheimer's Disease" [#12]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_013 - Drug Library search form queries "Riluzole" [#13]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_014 - Disease Library search form queries "Huntington's Disease" [#14]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_016 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#16]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_017 - Predict quick-example chip populates "Fever" [#17]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_018 - Drug Library search form queries "Thalidomide" [#18]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_019 - Disease Library search form queries "Rheumatoid Arthritis" [#19]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_021 - Predict form submits disease "Fever" cleanly [#21]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_022 - Predict quick-example chip populates "Alzheimer's Disease" [#22]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_023 - Drug Library search form queries "Riluzole" [#23]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_024 - Disease Library search form queries "Huntington's Disease" [#24]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_026 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#26]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_027 - Predict quick-example chip populates "Fever" [#27]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_028 - Drug Library search form queries "Thalidomide" [#28]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_029 - Disease Library search form queries "Rheumatoid Arthritis" [#29]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_031 - Predict form submits disease "Fever" cleanly [#31]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_032 - Predict quick-example chip populates "Alzheimer's Disease" [#32]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_033 - Drug Library search form queries "Riluzole" [#33]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_034 - Disease Library search form queries "Huntington's Disease" [#34]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_036 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#36]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FORM_037 - Predict quick-example chip populates "Fever" [#37]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 20000ms

✗ TC_FORM_038 - Drug Library search form queries "Thalidomide" [#38]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Thalidomide.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FORM_039 - Disease Library search form queries "Rheumatoid Arthritis" [#39]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Rheumatoid Arthritis.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_CRUD_001 - Create/Run prediction dossier for Fever [#1]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_003 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#3]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_005 - Create/Run prediction dossier for Multiple Sclerosis [#5]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_007 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#7]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_009 - Create/Run prediction dossier for Rheumatoid Arthritis [#9]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_011 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#11]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_013 - Create/Run prediction dossier for Parkinson's Disease [#13]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_015 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#15]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_017 - Create/Run prediction dossier for Glioblastoma [#17]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_019 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#19]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_021 - Create/Run prediction dossier for Fever [#21]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_023 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#23]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_025 - Create/Run prediction dossier for Multiple Sclerosis [#25]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_027 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#27]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_029 - Create/Run prediction dossier for Rheumatoid Arthritis [#29]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_031 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#31]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_033 - Create/Run prediction dossier for Parkinson's Disease [#33]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_035 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#35]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_037 - Create/Run prediction dossier for Glioblastoma [#37]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_CRUD_039 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#39]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_SRCH_003 - Drug Library search resolves "Riluzole" [#3]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_004 - Disease Library search resolves "Huntington's Disease" [#4]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_005 - Drug Library search resolves "Memantine" [#5]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_006 - Disease Library search resolves "Amyotrophic Lateral Sclerosis" [#6]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Amyotrophic Lateral Sclerosis.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Amyotrophic Lateral Sclerosis.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Amyotrophic Lateral Sclerosis.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Amyotrophic Lateral Sclerosis.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_007 - Drug Library search resolves "Ibuprofen" [#7]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_008 - Disease Library search resolves "Diabetes Mellitus" [#8]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_009 - Drug Library search resolves "Sildenafil" [#9]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_010 - Disease Library search resolves "Breast Cancer" [#10]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_011 - Drug Library search resolves "Metformin" [#11]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Metformin.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Metformin.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Metformin.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Metformin.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_012 - Disease Library search resolves "Alzheimer's Disease" [#12]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Alzheimer.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Alzheimer.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Alzheimer.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Alzheimer.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_013 - Drug Library search resolves "Riluzole" [#13]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Riluzole.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_014 - Disease Library search resolves "Huntington's Disease" [#14]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Huntington.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_015 - Drug Library search resolves "Memantine" [#15]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Memantine.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_017 - Drug Library search resolves "Ibuprofen" [#17]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Ibuprofen.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_018 - Disease Library search resolves "Diabetes Mellitus" [#18]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Diabetes Mellitus.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_019 - Drug Library search resolves "Sildenafil" [#19]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Sildenafil.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_SRCH_020 - Disease Library search resolves "Breast Cancer" [#20]
Reason: strict mode violation: `$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")")` resolved to 2 elements, expected 1.
Use `$$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")")` to work with all matches, `$$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")")[0]` if you explicitly want the first one, or narrow down the selector so it matches a single element.
Opt out for a single call with `$("android=new UiSelector().textMatches(\"(?is).*Breast Cancer.*\")", { strict: false })` or globally by setting `strictSelectors: false` in your WebdriverIO config.

✗ TC_FILT_001 - Apply "all" filter in Predictor [#1]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILT_004 - Apply "all" filter in Predictor [#4]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILT_007 - Apply "all" filter in Predictor [#7]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILT_010 - Apply "all" filter in Predictor [#10]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILT_012 - Apply "modulator" filter in Drug Library [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?drugs-filter-modulator$")") still not displayed after 12000ms

✗ TC_FILT_013 - Apply "all" filter in Predictor [#13]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILT_016 - Apply "all" filter in Predictor [#16]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILT_019 - Apply "all" filter in Predictor [#19]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_001 - CSV repurposing candidate export generates downloadable payload [#1]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_002 - PDF clinical briefing export action responds cleanly [#2]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_003 - CSV repurposing candidate export generates downloadable payload [#3]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_004 - PDF clinical briefing export action responds cleanly [#4]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_005 - CSV repurposing candidate export generates downloadable payload [#5]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_006 - PDF clinical briefing export action responds cleanly [#6]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_007 - CSV repurposing candidate export generates downloadable payload [#7]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_008 - PDF clinical briefing export action responds cleanly [#8]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_009 - CSV repurposing candidate export generates downloadable payload [#9]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_010 - PDF clinical briefing export action responds cleanly [#10]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_011 - CSV repurposing candidate export generates downloadable payload [#11]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_012 - PDF clinical briefing export action responds cleanly [#12]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_013 - CSV repurposing candidate export generates downloadable payload [#13]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_014 - PDF clinical briefing export action responds cleanly [#14]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_015 - CSV repurposing candidate export generates downloadable payload [#15]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_016 - PDF clinical briefing export action responds cleanly [#16]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_017 - CSV repurposing candidate export generates downloadable payload [#17]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_018 - PDF clinical briefing export action responds cleanly [#18]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_019 - CSV repurposing candidate export generates downloadable payload [#19]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

✗ TC_FILE_020 - PDF clinical briefing export action responds cleanly [#20]
Reason: element ("android=new UiSelector().textContains("Prediction Results for")") still not displayed after 25000ms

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