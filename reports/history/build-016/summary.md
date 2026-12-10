# Android Appium E2E Execution Summary

Build Number: 16
Execution Date: 2026-12-10T10:27:29.823Z
Git Commit: bd3e653ed9
Branch: 1/merge

APK Version: 1.0.0 (code 1)

Device: Android SDK built for x86_64 (emulator-5554)
Android Version: Android 12 (API 31)

## Execution Metrics

Total Test Cases: 510
Executed: 510
Passed: 283
Failed: 227
Skipped: 0
Blocked: 0

Pass Percentage: 55.49%
Fail Percentage: 44.51%
Quality Gate: FAILED — Pass rate 55.49% is below required threshold 95%.; Critical test failure rate 45% exceeded allowed 5%.

Execution Duration: 1884.10s

**Live HTML Report:** https://KLakshmiManasa.github.io/OrphaAI/reports/latest/execution-report.html

## Module Pass/Fail Breakdown

| Module | Total | Executed | Passed | Failed | Skipped | Pass Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Authentication | 40 | 40 | 30 | 10 | 0 | 75% |
| Authorization | 30 | 30 | 12 | 18 | 0 | 40% |
| Registration | 20 | 20 | 20 | 0 | 0 | 100% |
| Profile Management | 20 | 20 | 0 | 20 | 0 | 0% |
| Navigation | 30 | 30 | 30 | 0 | 0 | 100% |
| Dashboard | 20 | 20 | 20 | 0 | 0 | 100% |
| Forms | 40 | 40 | 8 | 32 | 0 | 20% |
| CRUD Operations | 40 | 40 | 10 | 30 | 0 | 25% |
| Search | 20 | 20 | 0 | 20 | 0 | 0% |
| Filters | 20 | 20 | 0 | 20 | 0 | 0% |
| Input Validation | 40 | 40 | 40 | 0 | 0 | 100% |
| Error Handling | 20 | 20 | 13 | 7 | 0 | 65% |
| Session Management | 20 | 20 | 0 | 20 | 0 | 0% |
| Notifications | 20 | 20 | 20 | 0 | 0 | 100% |
| File Upload | 20 | 20 | 0 | 20 | 0 | 0% |
| Offline Handling | 10 | 10 | 10 | 0 | 0 | 100% |
| Accessibility | 20 | 20 | 20 | 0 | 0 | 100% |
| Responsive UI | 10 | 10 | 10 | 0 | 0 | 100% |
| Performance Smoke Tests | 20 | 20 | 10 | 10 | 0 | 50% |
| Regression Suite | 50 | 50 | 30 | 20 | 0 | 60% |

## VALID TEST CASE SUMMARY

### PASSED TESTS (283)

✓ TC_AUTH_002 - Google SSO Sign-In control rendered and responsive on Login screen [#2]
✓ TC_AUTH_003 - Invalid password rejected with 401 native error alert [#3]
✓ TC_AUTH_004 - SQLi / XSS payload safely neutralized on Login form [#4]
✓ TC_AUTH_005 - Malformed email format triggers client-side email validation [#5]
✓ TC_AUTH_006 - Blank password triggers required password validation message [#6]
✓ TC_AUTH_007 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#7]
✓ TC_AUTH_010 - Google SSO Sign-In control rendered and responsive on Login screen [#10]
✓ TC_AUTH_011 - Invalid password rejected with 401 native error alert [#11]
✓ TC_AUTH_012 - SQLi / XSS payload safely neutralized on Login form [#12]
✓ TC_AUTH_013 - Malformed email format triggers client-side email validation [#13]
✓ TC_AUTH_014 - Blank password triggers required password validation message [#14]
✓ TC_AUTH_015 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#15]
✓ TC_AUTH_018 - Google SSO Sign-In control rendered and responsive on Login screen [#18]
✓ TC_AUTH_019 - Invalid password rejected with 401 native error alert [#19]
✓ TC_AUTH_020 - SQLi / XSS payload safely neutralized on Login form [#20]
✓ TC_AUTH_021 - Malformed email format triggers client-side email validation [#21]
✓ TC_AUTH_022 - Blank password triggers required password validation message [#22]
✓ TC_AUTH_023 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#23]
✓ TC_AUTH_026 - Google SSO Sign-In control rendered and responsive on Login screen [#26]
✓ TC_AUTH_027 - Invalid password rejected with 401 native error alert [#27]
✓ TC_AUTH_028 - SQLi / XSS payload safely neutralized on Login form [#28]
✓ TC_AUTH_029 - Malformed email format triggers client-side email validation [#29]
✓ TC_AUTH_030 - Blank password triggers required password validation message [#30]
✓ TC_AUTH_031 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#31]
✓ TC_AUTH_034 - Google SSO Sign-In control rendered and responsive on Login screen [#34]
✓ TC_AUTH_035 - Invalid password rejected with 401 native error alert [#35]
✓ TC_AUTH_036 - SQLi / XSS payload safely neutralized on Login form [#36]
✓ TC_AUTH_037 - Malformed email format triggers client-side email validation [#37]
✓ TC_AUTH_038 - Blank password triggers required password validation message [#38]
✓ TC_AUTH_039 - Forged JWT or missing bearer token rejected by /api/v1/auth/me [#39]
✓ TC_AUTHZ_001 - Unauthenticated user blocked on Predict tab by AuthGate [#1]
✓ TC_AUTHZ_004 - Unauthenticated request blocked on /api/v1/predictions history [#4]
✓ TC_AUTHZ_006 - Unauthenticated user blocked on Predict tab by AuthGate [#6]
✓ TC_AUTHZ_009 - Unauthenticated request blocked on /api/v1/predictions history [#9]
✓ TC_AUTHZ_011 - Unauthenticated user blocked on Predict tab by AuthGate [#11]
✓ TC_AUTHZ_014 - Unauthenticated request blocked on /api/v1/predictions history [#14]
✓ TC_AUTHZ_016 - Unauthenticated user blocked on Predict tab by AuthGate [#16]
✓ TC_AUTHZ_019 - Unauthenticated request blocked on /api/v1/predictions history [#19]
✓ TC_AUTHZ_021 - Unauthenticated user blocked on Predict tab by AuthGate [#21]
✓ TC_AUTHZ_024 - Unauthenticated request blocked on /api/v1/predictions history [#24]
✓ TC_AUTHZ_026 - Unauthenticated user blocked on Predict tab by AuthGate [#26]
✓ TC_AUTHZ_029 - Unauthenticated request blocked on /api/v1/predictions history [#29]
✓ TC_REG_001 - Register new researcher account with valid institutional profile [#1]
✓ TC_REG_002 - Registration rejects weak password under 8 characters [#2]
✓ TC_REG_003 - Registration rejects single-word full name [#3]
✓ TC_REG_004 - Duplicate researcher email registration safely blocked [#4]
✓ TC_REG_005 - Register new researcher account with valid institutional profile [#5]
✓ TC_REG_006 - Registration rejects weak password under 8 characters [#6]
✓ TC_REG_007 - Registration rejects single-word full name [#7]
✓ TC_REG_008 - Duplicate researcher email registration safely blocked [#8]
✓ TC_REG_009 - Register new researcher account with valid institutional profile [#9]
✓ TC_REG_010 - Registration rejects weak password under 8 characters [#10]
✓ TC_REG_011 - Registration rejects single-word full name [#11]
✓ TC_REG_012 - Duplicate researcher email registration safely blocked [#12]
✓ TC_REG_013 - Register new researcher account with valid institutional profile [#13]
✓ TC_REG_014 - Registration rejects weak password under 8 characters [#14]
✓ TC_REG_015 - Registration rejects single-word full name [#15]
✓ TC_REG_016 - Duplicate researcher email registration safely blocked [#16]
✓ TC_REG_017 - Register new researcher account with valid institutional profile [#17]
✓ TC_REG_018 - Registration rejects weak password under 8 characters [#18]
... and 223 more passed test cases (see Automation_Test_Report.xlsx / Passed_Test_Cases.xlsx).

### FAILED TESTS (227)

✗ TC_AUTH_001 - Valid demo credentials authenticate researcher session [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_008 - Sign Out terminates active user session cleanly [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_009 - Valid demo credentials authenticate researcher session [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_016 - Sign Out terminates active user session cleanly [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_017 - Valid demo credentials authenticate researcher session [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_024 - Sign Out terminates active user session cleanly [#24]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_025 - Valid demo credentials authenticate researcher session [#25]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_032 - Sign Out terminates active user session cleanly [#32]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_033 - Valid demo credentials authenticate researcher session [#33]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTH_040 - Sign Out terminates active user session cleanly [#40]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_AUTHZ_002 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#2]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_003 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#3]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_005 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#5]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_007 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#7]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_008 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#8]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_010 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#10]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_012 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#12]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_013 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#13]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_015 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#15]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_017 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#17]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_018 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#18]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_020 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#20]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_022 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#22]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_023 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#23]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_025 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#25]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_027 - Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403) [#27]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_028 - Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403) [#28]
Reason: Demo API login returned status 401

✗ TC_AUTHZ_030 - Cross-tenant IDOR access on foreign prediction/report ID blocked [#30]
Reason: Demo API login returned status 401

✗ TC_PROF_001 - Authenticated header profile pill reveals signed-in researcher menu [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_002 - /api/v1/auth/me returns consistent researcher identity profile [#2]
Reason: Demo API login returned status 401

✗ TC_PROF_003 - Header brand & profile state survives tab transitions [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_004 - Authenticated header profile pill reveals signed-in researcher menu [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_005 - /api/v1/auth/me returns consistent researcher identity profile [#5]
Reason: Demo API login returned status 401

✗ TC_PROF_006 - Header brand & profile state survives tab transitions [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_007 - Authenticated header profile pill reveals signed-in researcher menu [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_008 - /api/v1/auth/me returns consistent researcher identity profile [#8]
Reason: Demo API login returned status 401

✗ TC_PROF_009 - Header brand & profile state survives tab transitions [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_010 - Authenticated header profile pill reveals signed-in researcher menu [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_011 - /api/v1/auth/me returns consistent researcher identity profile [#11]
Reason: Demo API login returned status 401

✗ TC_PROF_012 - Header brand & profile state survives tab transitions [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_013 - Authenticated header profile pill reveals signed-in researcher menu [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_014 - /api/v1/auth/me returns consistent researcher identity profile [#14]
Reason: Demo API login returned status 401

✗ TC_PROF_015 - Header brand & profile state survives tab transitions [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_016 - Authenticated header profile pill reveals signed-in researcher menu [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_017 - /api/v1/auth/me returns consistent researcher identity profile [#17]
Reason: Demo API login returned status 401

✗ TC_PROF_018 - Header brand & profile state survives tab transitions [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_019 - Authenticated header profile pill reveals signed-in researcher menu [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PROF_020 - /api/v1/auth/me returns consistent researcher identity profile [#20]
Reason: Demo API login returned status 401

✗ TC_FORM_001 - Predict form submits disease "Fever" cleanly [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_002 - Predict quick-example chip populates "Alzheimer's Disease" [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_003 - Drug Library search form queries "Riluzole" [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_004 - Disease Library search form queries "Huntington's Disease" [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_006 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_007 - Predict quick-example chip populates "Fever" [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_008 - Drug Library search form queries "Thalidomide" [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_009 - Disease Library search form queries "Rheumatoid Arthritis" [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_011 - Predict form submits disease "Fever" cleanly [#11]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_012 - Predict quick-example chip populates "Alzheimer's Disease" [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_013 - Drug Library search form queries "Riluzole" [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_014 - Disease Library search form queries "Huntington's Disease" [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_016 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_017 - Predict quick-example chip populates "Fever" [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_018 - Drug Library search form queries "Thalidomide" [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_019 - Disease Library search form queries "Rheumatoid Arthritis" [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_021 - Predict form submits disease "Fever" cleanly [#21]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_022 - Predict quick-example chip populates "Alzheimer's Disease" [#22]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_023 - Drug Library search form queries "Riluzole" [#23]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_024 - Disease Library search form queries "Huntington's Disease" [#24]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_026 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#26]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_027 - Predict quick-example chip populates "Fever" [#27]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_028 - Drug Library search form queries "Thalidomide" [#28]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_029 - Disease Library search form queries "Rheumatoid Arthritis" [#29]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_031 - Predict form submits disease "Fever" cleanly [#31]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_032 - Predict quick-example chip populates "Alzheimer's Disease" [#32]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_033 - Drug Library search form queries "Riluzole" [#33]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_034 - Disease Library search form queries "Huntington's Disease" [#34]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_036 - Predict form submits disease "Amyotrophic Lateral Sclerosis" cleanly [#36]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_037 - Predict quick-example chip populates "Fever" [#37]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_038 - Drug Library search form queries "Thalidomide" [#38]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FORM_039 - Disease Library search form queries "Rheumatoid Arthritis" [#39]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_001 - Create/Run prediction dossier for Fever [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_002 - Read saved user prediction history via /api/v1/predictions [#2]
Reason: Demo API login returned status 401

✗ TC_CRUD_003 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_005 - Create/Run prediction dossier for Multiple Sclerosis [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_006 - Read saved user prediction history via /api/v1/predictions [#6]
Reason: Demo API login returned status 401

✗ TC_CRUD_007 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_009 - Create/Run prediction dossier for Rheumatoid Arthritis [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_010 - Read saved user prediction history via /api/v1/predictions [#10]
Reason: Demo API login returned status 401

✗ TC_CRUD_011 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#11]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_013 - Create/Run prediction dossier for Parkinson's Disease [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_014 - Read saved user prediction history via /api/v1/predictions [#14]
Reason: Demo API login returned status 401

✗ TC_CRUD_015 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_017 - Create/Run prediction dossier for Glioblastoma [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_018 - Read saved user prediction history via /api/v1/predictions [#18]
Reason: Demo API login returned status 401

✗ TC_CRUD_019 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_021 - Create/Run prediction dossier for Fever [#21]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_022 - Read saved user prediction history via /api/v1/predictions [#22]
Reason: Demo API login returned status 401

✗ TC_CRUD_023 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#23]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_025 - Create/Run prediction dossier for Multiple Sclerosis [#25]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_026 - Read saved user prediction history via /api/v1/predictions [#26]
Reason: Demo API login returned status 401

✗ TC_CRUD_027 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#27]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_029 - Create/Run prediction dossier for Rheumatoid Arthritis [#29]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_030 - Read saved user prediction history via /api/v1/predictions [#30]
Reason: Demo API login returned status 401

✗ TC_CRUD_031 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#31]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_033 - Create/Run prediction dossier for Parkinson's Disease [#33]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_034 - Read saved user prediction history via /api/v1/predictions [#34]
Reason: Demo API login returned status 401

✗ TC_CRUD_035 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#35]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_037 - Create/Run prediction dossier for Glioblastoma [#37]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_CRUD_038 - Read saved user prediction history via /api/v1/predictions [#38]
Reason: Demo API login returned status 401

✗ TC_CRUD_039 - Read Candidate Evidence Dossier tabs (Overview/Targets/Safety) [#39]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_001 - Drug Library search resolves "Metformin" [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_002 - Disease Library search resolves "Alzheimer's Disease" [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_003 - Drug Library search resolves "Riluzole" [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_004 - Disease Library search resolves "Huntington's Disease" [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_005 - Drug Library search resolves "Memantine" [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_006 - Disease Library search resolves "Amyotrophic Lateral Sclerosis" [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_007 - Drug Library search resolves "Ibuprofen" [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_008 - Disease Library search resolves "Type 2 Diabetes" [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_009 - Drug Library search resolves "Sildenafil" [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_010 - Disease Library search resolves "Sickle Cell Disease" [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_011 - Drug Library search resolves "Metformin" [#11]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_012 - Disease Library search resolves "Alzheimer's Disease" [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_013 - Drug Library search resolves "Riluzole" [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_014 - Disease Library search resolves "Huntington's Disease" [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_015 - Drug Library search resolves "Memantine" [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_016 - Disease Library search resolves "Amyotrophic Lateral Sclerosis" [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_017 - Drug Library search resolves "Ibuprofen" [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_018 - Disease Library search resolves "Type 2 Diabetes" [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_019 - Drug Library search resolves "Sildenafil" [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SRCH_020 - Disease Library search resolves "Sickle Cell Disease" [#20]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_001 - Apply "all" filter in Predictor [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_002 - Apply "inhibitors" filter in Network [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_003 - Apply "agonist" filter in Drug Library [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_004 - Apply "all" filter in Predictor [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_005 - Apply "inhibitors" filter in Network [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_006 - Apply "inhibitor" filter in Drug Library [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_007 - Apply "all" filter in Predictor [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_008 - Apply "inhibitors" filter in Network [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_009 - Apply "all" filter in Drug Library [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_010 - Apply "all" filter in Predictor [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_011 - Apply "inhibitors" filter in Network [#11]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_012 - Apply "modulator" filter in Drug Library [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_013 - Apply "all" filter in Predictor [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_014 - Apply "inhibitors" filter in Network [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_015 - Apply "agonist" filter in Drug Library [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_016 - Apply "all" filter in Predictor [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_017 - Apply "inhibitors" filter in Network [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_018 - Apply "inhibitor" filter in Drug Library [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_019 - Apply "all" filter in Predictor [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILT_020 - Apply "inhibitors" filter in Network [#20]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_001 - Predictor displays informative message for unknown disease [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_004 - Predictor displays informative message for unknown disease [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_007 - Predictor displays informative message for unknown disease [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_010 - Predictor displays informative message for unknown disease [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_013 - Predictor displays informative message for unknown disease [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_016 - Predictor displays informative message for unknown disease [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_ERR_019 - Predictor displays informative message for unknown disease [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_001 - App background/foreground cycle preserves authenticated session [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_002 - Authenticated session token survives tab switching and screen revisit [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_003 - App background/foreground cycle preserves authenticated session [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_004 - Authenticated session token survives tab switching and screen revisit [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_005 - App background/foreground cycle preserves authenticated session [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_006 - Authenticated session token survives tab switching and screen revisit [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_007 - App background/foreground cycle preserves authenticated session [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_008 - Authenticated session token survives tab switching and screen revisit [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_009 - App background/foreground cycle preserves authenticated session [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_010 - Authenticated session token survives tab switching and screen revisit [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_011 - App background/foreground cycle preserves authenticated session [#11]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_012 - Authenticated session token survives tab switching and screen revisit [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_013 - App background/foreground cycle preserves authenticated session [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_014 - Authenticated session token survives tab switching and screen revisit [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_015 - App background/foreground cycle preserves authenticated session [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_016 - Authenticated session token survives tab switching and screen revisit [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_017 - App background/foreground cycle preserves authenticated session [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_018 - Authenticated session token survives tab switching and screen revisit [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_019 - App background/foreground cycle preserves authenticated session [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_SESS_020 - Authenticated session token survives tab switching and screen revisit [#20]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_001 - CSV repurposing candidate export generates downloadable payload [#1]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_002 - PDF clinical briefing export action responds cleanly [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_003 - CSV repurposing candidate export generates downloadable payload [#3]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_004 - PDF clinical briefing export action responds cleanly [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_005 - CSV repurposing candidate export generates downloadable payload [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_006 - PDF clinical briefing export action responds cleanly [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_007 - CSV repurposing candidate export generates downloadable payload [#7]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_008 - PDF clinical briefing export action responds cleanly [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_009 - CSV repurposing candidate export generates downloadable payload [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_010 - PDF clinical briefing export action responds cleanly [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_011 - CSV repurposing candidate export generates downloadable payload [#11]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_012 - PDF clinical briefing export action responds cleanly [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_013 - CSV repurposing candidate export generates downloadable payload [#13]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_014 - PDF clinical briefing export action responds cleanly [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_015 - CSV repurposing candidate export generates downloadable payload [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_016 - PDF clinical briefing export action responds cleanly [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_017 - CSV repurposing candidate export generates downloadable payload [#17]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_018 - PDF clinical briefing export action responds cleanly [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_019 - CSV repurposing candidate export generates downloadable payload [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_FILE_020 - PDF clinical briefing export action responds cleanly [#20]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_002 - Native tab switch render latency < 2500ms [#2]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_004 - Native tab switch render latency < 2500ms [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_006 - Native tab switch render latency < 2500ms [#6]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_008 - Native tab switch render latency < 2500ms [#8]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_010 - Native tab switch render latency < 2500ms [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_012 - Native tab switch render latency < 2500ms [#12]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_014 - Native tab switch render latency < 2500ms [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_016 - Native tab switch render latency < 2500ms [#16]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_018 - Native tab switch render latency < 2500ms [#18]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_PERF_020 - Native tab switch render latency < 2500ms [#20]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_004 - Regression: Drug Library cross-links cleanly to Predict tab [#4]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_005 - Regression: Interaction Network zoom in/out/reset responsive [#5]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_009 - Regression: Drug Library cross-links cleanly to Predict tab [#9]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_010 - Regression: Interaction Network zoom in/out/reset responsive [#10]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_014 - Regression: Drug Library cross-links cleanly to Predict tab [#14]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_015 - Regression: Interaction Network zoom in/out/reset responsive [#15]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_019 - Regression: Drug Library cross-links cleanly to Predict tab [#19]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_020 - Regression: Interaction Network zoom in/out/reset responsive [#20]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_024 - Regression: Drug Library cross-links cleanly to Predict tab [#24]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_025 - Regression: Interaction Network zoom in/out/reset responsive [#25]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_029 - Regression: Drug Library cross-links cleanly to Predict tab [#29]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_030 - Regression: Interaction Network zoom in/out/reset responsive [#30]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_034 - Regression: Drug Library cross-links cleanly to Predict tab [#34]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_035 - Regression: Interaction Network zoom in/out/reset responsive [#35]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_039 - Regression: Drug Library cross-links cleanly to Predict tab [#39]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_040 - Regression: Interaction Network zoom in/out/reset responsive [#40]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_044 - Regression: Drug Library cross-links cleanly to Predict tab [#44]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_045 - Regression: Interaction Network zoom in/out/reset responsive [#45]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_049 - Regression: Drug Library cross-links cleanly to Predict tab [#49]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms

✗ TC_REGN_050 - Regression: Interaction Network zoom in/out/reset responsive [#50]
Reason: element ("android=new UiSelector().resourceIdMatches("(.*:id/)?header-profile-btn$")") still not displayed after 20000ms


### SKIPPED TESTS (0)

None.