import { ModuleName, TestCaseDefinition, TestPriority } from '../config/types';
import testData from './testData.json';

interface ModuleSpec {
  module: ModuleName;
  prefix: string;
  count: number;
  buildCase: (index: number, globalIdx: number) => Omit<TestCaseDefinition, 'testCaseId' | 'module'>;
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

function priorityByIndex(idx: number, blockerThreshold = 8): TestPriority {
  if (idx < blockerThreshold) return 'Critical';
  if (idx % 3 === 0) return 'High';
  if (idx % 3 === 1) return 'Medium';
  return 'Low';
}

const MODULE_SPECS: ModuleSpec[] = [
  {
    module: 'Authentication',
    prefix: 'TC_AUTH',
    count: 40,
    buildCase: (i) => {
      const variants = [
        {
          name: 'Valid demo credentials authenticate researcher session',
          exec: 'auth_valid_demo_login',
          data: { email: 'demo@orphaai.com', scenario: i },
          expected: 'User authenticates and header switches to Profile pill',
        },
        {
          name: 'Google SSO Sign-In control rendered and responsive on Login screen',
          exec: 'auth_google_sso_visible',
          data: { scenario: i },
          expected: 'Google Sign-In button is visible and enabled',
        },
        {
          name: 'Invalid password rejected with 401 native error alert',
          exec: 'auth_wrong_password',
          data: { email: 'demo@orphaai.com', password: `BadPass_${i}!` },
          expected: 'Login denied and auth-error-text displays error message',
        },
        {
          name: 'SQLi / XSS payload safely neutralized on Login form',
          exec: 'auth_sqli_defense',
          data: { payload: pick(testData.sqliAndXssPayloads, i) },
          expected: 'Application does not crash or leak SQL error; auth rejected cleanly',
        },
        {
          name: 'Malformed email format triggers client-side email validation',
          exec: 'auth_invalid_email_client',
          data: { email: pick(testData.malformedEmails, i) },
          expected: 'Client-side validation message instructs valid email format',
        },
        {
          name: 'Blank password triggers required password validation message',
          exec: 'auth_blank_password',
          data: { email: 'demo@orphaai.com', password: '' },
          expected: 'auth-error-text reports password is required',
        },
        {
          name: 'Forged JWT or missing bearer token rejected by /api/v1/auth/me',
          exec: 'api_forged_jwt_rejected',
          data: { variant: i },
          expected: 'Backend returns HTTP 401 Unauthorized',
        },
        {
          name: 'Sign Out terminates active user session cleanly',
          exec: 'auth_logout_flow',
          data: { cycle: i },
          expected: 'Header reverts from profile button back to Sign In button',
        },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 10),
        preconditions: 'OrphaAI APK launched and Flask backend reachable',
        testSteps: [
          'Navigate to Login screen or invoke Auth API',
          `Supply test payload variant #${i + 1}`,
          'Submit credentials and verify response state',
        ],
        testData: v.data,
        expectedResult: v.expected,
        executorKey: v.exec,
        tags: ['auth', 'security'],
      };
    },
  },
  {
    module: 'Authorization',
    prefix: 'TC_AUTHZ',
    count: 30,
    buildCase: (i) => {
      const variants = [
        {
          name: 'Unauthenticated user blocked on Predict tab by AuthGate',
          exec: 'authz_predict_gate',
          data: { tab: 'Predict', variant: i },
          expected: 'AuthGate renders authgate-signin-button without exposing protected workspace',
        },
        {
          name: 'Standard researcher JWT denied access to /api/v1/admin/stats (HTTP 403)',
          exec: 'authz_admin_stats_rbac',
          data: { endpoint: '/admin/stats', variant: i },
          expected: 'Role-Based Access Control returns HTTP 403 Forbidden',
        },
        {
          name: 'Standard researcher JWT denied access to /api/v1/admin/users (HTTP 403)',
          exec: 'authz_admin_users_rbac',
          data: { endpoint: '/admin/users', variant: i },
          expected: 'Role-Based Access Control returns HTTP 403 Forbidden',
        },
        {
          name: 'Unauthenticated request blocked on /api/v1/predictions history',
          exec: 'authz_predictions_unauth',
          data: { endpoint: '/predictions', variant: i },
          expected: 'Protected user history rejects anonymous caller with HTTP 401',
        },
        {
          name: 'Cross-tenant IDOR access on foreign prediction/report ID blocked',
          exec: 'authz_idor_check',
          data: { foreignId: 999900 + i },
          expected: 'API enforces ownership check and returns HTTP 403/404',
        },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 8),
        preconditions: 'Role context prepared (anonymous or standard researcher)',
        testSteps: ['Attempt restricted UI route or API call', 'Inspect authorization enforcement'],
        testData: v.data,
        expectedResult: v.expected,
        executorKey: v.exec,
        tags: ['rbac', 'security'],
      };
    },
  },
  {
    module: 'Registration',
    prefix: 'TC_REG',
    count: 20,
    buildCase: (i) => {
      const variants = [
        {
          name: 'Register new researcher account with valid institutional profile',
          exec: 'reg_valid_signup',
          data: { institution: pick(testData.validInstitutions, i), seq: i },
          expected: 'Account registers and header displays authenticated researcher profile',
        },
        {
          name: 'Registration rejects weak password under 8 characters',
          exec: 'reg_weak_password',
          data: { password: pick(testData.weakPasswords, i) },
          expected: 'Validation error states password must be 8+ characters',
        },
        {
          name: 'Registration rejects single-word full name',
          exec: 'reg_single_word_name',
          data: { fullName: pick(testData.singleWordNames, i) },
          expected: 'Validation error requests first and last name',
        },
        {
          name: 'Duplicate researcher email registration safely blocked',
          exec: 'reg_duplicate_email',
          data: { email: 'demo@orphaai.com' },
          expected: 'Registration rejects duplicate email without overwriting existing user',
        },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 5),
        preconditions: 'Auth screen switched to Register tab',
        testSteps: ['Tap auth-tab-register', 'Fill registration fields', 'Tap submit & assert result'],
        testData: v.data,
        expectedResult: v.expected,
        executorKey: v.exec,
      };
    },
  },
  {
    module: 'Profile Management',
    prefix: 'TC_PROF',
    count: 20,
    buildCase: (i) => {
      const variants = [
        {
          name: 'Authenticated header profile pill reveals signed-in researcher menu',
          exec: 'profile_menu_toggle',
          data: { cycle: i },
          expected: 'Profile dropdown displays user details and Sign Out action',
        },
        {
          name: '/api/v1/auth/me returns consistent researcher identity profile',
          exec: 'profile_api_me',
          data: { checkIdx: i },
          expected: 'HTTP 200 with email, full_name, and non-privileged role',
        },
        {
          name: 'Header brand & profile state survives tab transitions',
          exec: 'profile_tab_persistence',
          data: { tab: pick(['home', 'drugs', 'diseases', 'network'], i) },
          expected: 'Authenticated profile indicator remains intact across tabs',
        },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 4),
        preconditions: 'Demo researcher signed into OrphaAI',
        testSteps: ['Open header profile menu or fetch profile API', 'Verify profile metadata'],
        testData: v.data,
        expectedResult: v.expected,
        executorKey: v.exec,
      };
    },
  },
  {
    module: 'Navigation',
    prefix: 'TC_NAV',
    count: 30,
    buildCase: (i) => {
      const tabs = ['home', 'predict', 'network', 'drugs', 'diseases'] as const;
      const targetTab = tabs[i % tabs.length];
      const modIdx = i % 3;
      const mode =
        modIdx === 0
          ? { key: 'nav_bottom_tab_switch', label: `Bottom tab switch to ${targetTab}` }
          : modIdx === 1
          ? { key: 'nav_brand_home_reset', label: 'Top header brand tap returns cleanly to Home' }
          : { key: 'nav_header_no_copilot', label: 'Verify mobile header omits desktop Copilot button' };
      return {
        testName: `${mode.label} [#${i + 1}]`,
        priority: priorityByIndex(i, 6),
        preconditions: 'App loaded on MainTabsNavigator',
        testSteps: [`Navigate via bottom tab bar (${targetTab})`, 'Verify target view rendered'],
        testData: { targetTab, iteration: i },
        expectedResult: 'Navigation transition completes without overlap or unhandled exception',
        executorKey: mode.key,
      };
    },
  },
  {
    module: 'Dashboard',
    prefix: 'TC_DASH',
    count: 20,
    buildCase: (i) => {
      const checks = [
        { key: 'dash_hero_kpis', name: 'Home dashboard renders 3,897 records & curated KPI cards', data: { metric: '3,897' } },
        { key: 'dash_module_cards', name: 'Home workbench module cards present and clickable', data: { idx: i } },
        { key: 'dash_stats_api', name: 'Backend /api/v1/stats returns live dataset counters', data: { check: i } },
        { key: 'dash_header_clean', name: 'Dashboard top bar and floating CapsuleBot launcher rendered', data: { check: i } },
      ];
      const c = checks[i % checks.length];
      return {
        testName: `${c.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 5),
        preconditions: 'HomeScreen active',
        testSteps: ['Inspect Home dashboard KPIs and quick modules', 'Cross-check stats API'],
        testData: c.data,
        expectedResult: 'All biomedical KPI counters and navigation cards display accurately',
        executorKey: c.key,
      };
    },
  },
  {
    module: 'Forms',
    prefix: 'TC_FORM',
    count: 40,
    buildCase: (i) => {
      const disease = pick(testData.diseases, i);
      const drug = pick(testData.drugs, i);
      const variants = [
        { key: 'form_predict_submit', name: `Predict form submits disease "${disease}" cleanly`, data: { disease } },
        { key: 'form_predict_example_chip', name: `Predict quick-example chip populates "${pick(['Fever', "Alzheimer's Disease"], i)}"`, data: { example: pick(['Fever', "Alzheimer's Disease"], i) } },
        { key: 'form_drug_search_submit', name: `Drug Library search form queries "${drug}"`, data: { drug } },
        { key: 'form_disease_search_submit', name: `Disease Library search form queries "${disease}"`, data: { disease } },
        { key: 'form_chatbot_input', name: 'CapsuleBot chat input accepts biomedical query and enables Send', data: { prompt: pick(testData.chatbotPrompts, i) } },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 6),
        preconditions: 'Demo researcher signed in and target screen visible',
        testSteps: ['Focus input field', 'Enter test data', 'Submit form & assert screen reaction'],
        testData: v.data,
        expectedResult: 'Form accepts valid input, submits cleanly, and renders expected output',
        executorKey: v.key,
      };
    },
  },
  {
    module: 'CRUD Operations',
    prefix: 'TC_CRUD',
    count: 40,
    buildCase: (i) => {
      const disease = pick(testData.diseases, i);
      const variants = [
        { key: 'crud_create_prediction', name: `Create/Run prediction dossier for ${disease}`, data: { disease } },
        { key: 'crud_read_predictions_api', name: 'Read saved user prediction history via /api/v1/predictions', data: { page: 1 } },
        { key: 'crud_read_dossier_modal', name: 'Read Candidate Evidence Dossier tabs (Overview/Targets/Safety)', data: { idx: i } },
        { key: 'crud_chatbot_message_clear', name: 'Create & Clear CapsuleBot conversation history in UI', data: { prompt: pick(testData.chatbotPrompts, i) } },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 8),
        preconditions: 'Authenticated researcher session active',
        testSteps: ['Execute create/read/clear lifecycle action', 'Assert persisted or cleared state'],
        testData: v.data,
        expectedResult: 'Record lifecycle action completes cleanly with accurate server/UI state',
        executorKey: v.key,
      };
    },
  },
  {
    module: 'Search',
    prefix: 'TC_SRCH',
    count: 20,
    buildCase: (i) => {
      const drug = pick(testData.drugs, i);
      const disease = pick(testData.diseases, i);
      const isDrug = i % 2 === 0;
      return {
        testName: isDrug
          ? `Drug Library search resolves "${drug}" [#${i + 1}]`
          : `Disease Library search resolves "${disease}" [#${i + 1}]`,
        priority: priorityByIndex(i, 4),
        preconditions: 'Library tab accessible',
        testSteps: ['Open library tab', 'Enter search query & tap Search', 'Verify matching item renders'],
        testData: { query: isDrug ? drug : disease, library: isDrug ? 'drugs' : 'diseases' },
        expectedResult: 'Relevant matching compound or indication records appear',
        executorKey: isDrug ? 'search_drug_library' : 'search_disease_library',
      };
    },
  },
  {
    module: 'Filters',
    prefix: 'TC_FILT',
    count: 20,
    buildCase: (i) => {
      const predictFilters = ['all', 'inhibitors', 'agonists'] as const;
      const networkFilters = ['all', 'inhibitors', 'activators'] as const;
      const drugFilters = ['all', 'inhibitor', 'agonist', 'modulator'] as const;
      const mode = i % 3;
      const key =
        mode === 0
          ? 'filter_predict_mechanism'
          : mode === 1
          ? 'filter_network_edges'
          : 'filter_drug_cns_mpo';
      const filterValue =
        mode === 0
          ? pick([...predictFilters], i)
          : mode === 1
          ? pick([...networkFilters], i)
          : pick([...drugFilters], i);
      return {
        testName: `Apply "${filterValue}" filter in ${mode === 0 ? 'Predictor' : mode === 1 ? 'Network' : 'Drug Library'} [#${i + 1}]`,
        priority: priorityByIndex(i, 3),
        preconditions: 'Target screen loaded with dataset records',
        testSteps: [`Tap filter pill "${filterValue}"`, 'Verify filtered result view updates'],
        testData: { filter: filterValue, mode },
        expectedResult: 'Filter toggle highlights cleanly without blanking UI container',
        executorKey: key,
      };
    },
  },
  {
    module: 'Input Validation',
    prefix: 'TC_VAL',
    count: 40,
    buildCase: (i) => {
      const mode = i % 4;
      const payload =
        mode === 0
          ? pick(testData.malformedEmails, i)
          : mode === 1
          ? pick(testData.sqliAndXssPayloads, i)
          : mode === 2
          ? 'X'.repeat(260)
          : '';
      return {
        testName: `Input validation boundary check (${mode === 0 ? 'Email' : mode === 1 ? 'Injection' : mode === 2 ? 'Oversized' : 'Empty'}) [#${i + 1}]`,
        priority: priorityByIndex(i, 6),
        preconditions: 'Input field focused in Login/Predict/API',
        testSteps: ['Inject boundary/malformed string', 'Trigger submit/API call', 'Verify safe rejection'],
        testData: { payloadLength: payload.length, sample: payload.slice(0, 40), mode },
        expectedResult: 'Validation blocks invalid payload gracefully without unhandled crash',
        executorKey: mode === 1 ? 'val_pubchem_kegg_sanitization' : 'val_login_boundary',
      };
    },
  },
  {
    module: 'Error Handling',
    prefix: 'TC_ERR',
    count: 20,
    buildCase: (i) => {
      const variants = [
        { key: 'err_unknown_disease', name: 'Predictor displays informative message for unknown disease', data: { disease: `UnknownMalady_${i}` } },
        { key: 'err_invalid_api_route', name: 'Unknown API endpoint returns clean JSON 404 without stack trace', data: { path: `/nonexistent_${i}` } },
        { key: 'err_bad_login_feedback', name: 'Bad credentials show readable user error banner', data: { attempt: i } },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 4),
        preconditions: 'Application and backend operational',
        testSteps: ['Trigger fault condition', 'Verify graceful error presentation'],
        testData: v.data,
        expectedResult: 'Readable error feedback returned; no uncaught exception or stack dump',
        executorKey: v.key,
      };
    },
  },
  {
    module: 'Session Management',
    prefix: 'TC_SESS',
    count: 20,
    buildCase: (i) => {
      const mode = i % 2;
      return {
        testName:
          mode === 0
            ? `App background/foreground cycle preserves authenticated session [#${i + 1}]`
            : `Authenticated session token survives tab switching and screen revisit [#${i + 1}]`,
        priority: priorityByIndex(i, 5),
        preconditions: 'Demo researcher logged into APK',
        testSteps: [mode === 0 ? 'Background Android app 1s and resume' : 'Cycle tabs & verify header profile state'],
        testData: { cycle: i },
        expectedResult: 'JWT stored in AsyncStorage retains authenticated session state',
        executorKey: mode === 0 ? 'sess_background_resume' : 'sess_token_retention',
      };
    },
  },
  {
    module: 'Notifications',
    prefix: 'TC_NOTIF',
    count: 20,
    buildCase: (i) => {
      const mode = i % 2;
      return {
        testName:
          mode === 0
            ? `In-app Ollama status & validation status banners render cleanly [#${i + 1}]`
            : `Android notification shade open/dismiss leaves OrphaAI state intact [#${i + 1}]`,
        priority: priorityByIndex(i, 2),
        preconditions: 'OrphaAI foregrounded on Android device/emulator',
        testSteps: [
          mode === 0 ? 'Trigger CapsuleBot health check notification badge' : 'Open system notification shade then navigate back',
          'Assert app remains responsive',
        ],
        testData: { check: i },
        expectedResult: 'Status banner / system notification interaction causes zero state corruption',
        executorKey: mode === 0 ? 'notif_chatbot_status_banner' : 'notif_system_shade_recovery',
      };
    },
  },
  {
    module: 'File Upload',
    prefix: 'TC_FILE',
    count: 20,
    buildCase: (i) => {
      const mode = i % 2;
      return {
        testName:
          mode === 0
            ? `CSV repurposing candidate export generates downloadable payload [#${i + 1}]`
            : `PDF clinical briefing export action responds cleanly [#${i + 1}]`,
        priority: priorityByIndex(i, 4),
        preconditions: 'Prediction results rendered on PredictScreen',
        testSteps: ['Tap predict-export-csv or predict-export-pdf', 'Verify export feedback/dialog'],
        testData: { format: mode === 0 ? 'CSV' : 'PDF', iteration: i },
        expectedResult: 'Document export handler succeeds cleanly on Android without crash',
        executorKey: mode === 0 ? 'file_export_csv' : 'file_export_pdf',
      };
    },
  },
  {
    module: 'Offline Handling',
    prefix: 'TC_OFFL',
    count: 10,
    buildCase: (i) => ({
      testName: `Unreachable API host override triggers graceful offline error & restores [#${i + 1}]`,
      priority: priorityByIndex(i, 3),
      preconditions: 'LoginScreen custom API host panel accessible',
      testSteps: [
        'Configure unreachable local API override port (10.0.2.2:59999)',
        'Submit login attempt & verify non-crashing timeout/network feedback',
        'Restore healthy API URL',
      ],
      testData: { unreachableUrl: 'http://10.0.2.2:59999/api/v1', idx: i },
      expectedResult: 'Timeout/network error caught cleanly and restored to healthy API base',
      executorKey: 'offline_api_override_recovery',
    }),
  },
  {
    module: 'Accessibility',
    prefix: 'TC_A11Y',
    count: 20,
    buildCase: (i) => {
      const targetIds = [
        'header-brand-home',
        'tab-home',
        'tab-predict',
        'tab-network',
        'tab-drugs',
        'tab-diseases',
        'chatbot-floating-launcher',
      ];
      const testId = pick(targetIds, i);
      return {
        testName: `Accessibility enabled/clickable & hit-target check on ${testId} [#${i + 1}]`,
        priority: priorityByIndex(i, 2),
        preconditions: 'Target control visible on current viewport',
        testSteps: [`Inspect Android View attributes & bounding box for ${testId}`],
        testData: { testId },
        expectedResult: 'Control is enabled, visible, and meets >= 24px touch dimension',
        executorKey: 'a11y_control_audit',
      };
    },
  },
  {
    module: 'Responsive UI',
    prefix: 'TC_RESP',
    count: 10,
    buildCase: (i) => ({
      testName: `Mobile portrait viewport hides desktop top nav & fits within screen width [#${i + 1}]`,
      priority: priorityByIndex(i, 3),
      preconditions: 'OrphaAI running on Android phone/emulator portrait viewport',
      testSteps: ['Measure window width & element bounds', 'Confirm desktop-top-nav hidden and bottom tabs visible'],
      testData: { viewportCheck: i },
      expectedResult: 'Responsive layout renders native bottom tab bar with zero horizontal overflow',
      executorKey: 'resp_mobile_layout_check',
    }),
  },
  {
    module: 'Performance Smoke Tests',
    prefix: 'TC_PERF',
    count: 20,
    buildCase: (i) => {
      const mode = i % 2;
      return {
        testName:
          mode === 0
            ? `Backend /api/v1/health response SLA < 1500ms [#${i + 1}]`
            : `Native tab switch render latency < 2500ms [#${i + 1}]`,
        priority: priorityByIndex(i, 4),
        preconditions: 'APK and backend warm',
        testSteps: ['Measure elapsed wall-clock latency of target operation', 'Assert SLA compliance'],
        testData: { slaMs: mode === 0 ? 1500 : 2500, sample: i },
        expectedResult: 'Operation completes within defined mobile SLA budget',
        executorKey: mode === 0 ? 'perf_api_health_sla' : 'perf_tab_transition_sla',
      };
    },
  },
  {
    module: 'Regression Suite',
    prefix: 'TC_REGN',
    count: 50,
    buildCase: (i) => {
      const checks = [
        { key: 'regn_security_headers', name: 'Regression: Security response headers present on Flask API' },
        { key: 'regn_cors_origin_check', name: 'Regression: Untrusted CORS origin rejected properly' },
        { key: 'regn_home_no_copilot', name: 'Regression: Top header omits duplicate Copilot pill on Android' },
        { key: 'regn_drugs_cross_predict', name: 'Regression: Drug Library cross-links cleanly to Predict tab' },
        { key: 'regn_network_zoom_controls', name: 'Regression: Interaction Network zoom in/out/reset responsive' },
      ];
      const c = checks[i % checks.length];
      return {
        testName: `${c.name} [#${i + 1}]`,
        priority: priorityByIndex(i, 8),
        preconditions: 'Core OrphaAI build deployed',
        testSteps: ['Run end-to-end regression assertion', 'Verify baseline contract unbroken'],
        testData: { regressionIndex: i },
        expectedResult: 'Zero regression against verified OrphaAI baseline behaviors',
        executorKey: c.key,
      };
    },
  },
];

export function buildAllTestCases(): TestCaseDefinition[] {
  const all: TestCaseDefinition[] = [];
  let globalIdx = 0;

  for (const spec of MODULE_SPECS) {
    for (let i = 0; i < spec.count; i += 1) {
      const base = spec.buildCase(i, globalIdx);
      all.push({
        testCaseId: `${spec.prefix}_${pad3(i + 1)}`,
        module: spec.module,
        ...base,
      });
      globalIdx += 1;
    }
  }
  return all;
}

export function getModuleDistributionSummary(): Array<{ module: ModuleName; count: number }> {
  return MODULE_SPECS.map((s) => ({ module: s.module, count: s.count }));
}
