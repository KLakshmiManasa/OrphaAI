import { TestPriority } from '../config/types';
import testData from './testData.json';

export type WebModuleName =
  | 'Authentication'
  | 'Authorization'
  | 'Navigation'
  | 'UI Validation'
  | 'Forms'
  | 'CRUD Operations'
  | 'Input Validation'
  | 'Error Handling'
  | 'Session Management'
  | 'File Upload'
  | 'Accessibility'
  | 'Responsive Design'
  | 'Performance Smoke Tests'
  | 'Regression';

export interface WebTestCaseDefinition {
  testCaseId: string;
  module: WebModuleName;
  testName: string;
  priority: TestPriority;
  preconditions: string;
  testSteps: string[];
  testData: Record<string, unknown>;
  expectedResult: string;
  executorKey: string;
}

interface WebModuleSpec {
  module: WebModuleName;
  prefix: string;
  count: number;
  build: (i: number) => Omit<WebTestCaseDefinition, 'testCaseId' | 'module'>;
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

function prio(idx: number, critCut = 8): TestPriority {
  if (idx < critCut) return 'Critical';
  if (idx % 3 === 0) return 'High';
  if (idx % 3 === 1) return 'Medium';
  return 'Low';
}

const WEB_SPECS: WebModuleSpec[] = [
  {
    module: 'Authentication',
    prefix: 'TC_WEB_AUTH',
    count: 40,
    build: (i) => {
      const variants = [
        { name: 'Valid demo sign-in on live GitHub Pages UI', key: 'web_auth_valid_demo', data: { email: 'demo@orphaai.com' }, exp: 'Authenticated researcher badge renders in TopHeaderBar' },
        { name: 'Google SSO Sign-In button displayed & interactive', key: 'web_auth_google_btn', data: {}, exp: 'google-signin-button visible on LoginScreen' },
        { name: 'Invalid password rejected cleanly with HTTP 401 message', key: 'web_auth_bad_password', data: { password: `Wrong_${i}!` }, exp: 'auth-error-text displays invalid credential feedback' },
        { name: 'Malformed email triggers client validation', key: 'web_auth_bad_email', data: { email: pick(testData.malformedEmails, i) }, exp: 'Client validation prevents submission and shows error text' },
        { name: 'Forged alg=none JWT rejected by /api/v1/auth/me', key: 'web_api_forged_jwt', data: { i }, exp: 'API rejects tampered JWT with HTTP 401' },
        { name: 'Blank password rejected prior to API request', key: 'web_auth_blank_pw', data: {}, exp: 'Password required error message displayed' },
        { name: 'Sign out clears live browser localStorage/AsyncStorage token', key: 'web_auth_signout', data: { i }, exp: 'header-signin-btn returns after signing out' },
        { name: 'SQLi login payload safely neutralized', key: 'web_auth_sqli', data: { payload: pick(testData.sqliAndXssPayloads, i) }, exp: 'No SQL leakage or unhandled UI crash' },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: prio(i, 10),
        preconditions: 'Live GitHub Pages URL loaded via BASE_URL',
        testSteps: ['Navigate to BASE_URL Login view', `Execute case variant #${i + 1}`, 'Verify auth outcome'],
        testData: v.data,
        expectedResult: v.exp,
        executorKey: v.key,
      };
    },
  },
  {
    module: 'Authorization',
    prefix: 'TC_WEB_AUTHZ',
    count: 40,
    build: (i) => {
      const variants = [
        { name: 'Anonymous access to Predict gated by AuthGate prompt', key: 'web_authz_predict_gate', exp: 'authgate-signin-button displayed when signed out' },
        { name: 'Non-admin JWT receives 403 on /api/v1/admin/stats', key: 'web_authz_admin_stats', exp: 'RBAC returns HTTP 403 Forbidden' },
        { name: 'Non-admin JWT receives 403 on /api/v1/admin/users', key: 'web_authz_admin_users', exp: 'RBAC returns HTTP 403 Forbidden' },
        { name: 'Unauthenticated request blocked on /api/v1/predictions', key: 'web_authz_preds_unauth', exp: 'Protected endpoint returns HTTP 401' },
        { name: 'Cross-user IDOR prediction lookup blocked', key: 'web_authz_idor', exp: 'Foreign prediction access returns HTTP 403 or 404' },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: prio(i, 10),
        preconditions: 'Role context active (guest or non-admin researcher)',
        testSteps: ['Attempt protected route or API request', 'Assert access control enforcement'],
        testData: { variant: i },
        expectedResult: v.exp,
        executorKey: v.key,
      };
    },
  },
  {
    module: 'Navigation',
    prefix: 'TC_WEB_NAV',
    count: 30,
    build: (i) => {
      const routes = ['home', 'predict', 'network', 'drugs', 'diseases'] as const;
      const route = pick([...routes], i);
      return {
        testName: `Desktop navbar routes cleanly to "${route}" view [#${i + 1}]`,
        priority: prio(i, 6),
        preconditions: 'Desktop viewport (1440x900) on live BASE_URL',
        testSteps: [`Click desktop-nav-${route}`, 'Verify target screen mounts without console errors'],
        testData: { route },
        expectedResult: `Route ${route} active with expected view elements`,
        executorKey: 'web_nav_desktop_route',
      };
    },
  },
  {
    module: 'UI Validation',
    prefix: 'TC_WEB_UI',
    count: 50,
    build: (i) => {
      const variants = [
        { name: 'Home hero title & curated biomedical KPIs rendered', key: 'web_ui_home_hero' },
        { name: 'Desktop top header hides Copilot duplicate button', key: 'web_ui_no_copilot_header' },
        { name: 'Floating CapsuleBot pill visible in bottom-right viewport', key: 'web_ui_floating_bot' },
        { name: 'Drug Library grid renders pharmacological compound cards', key: 'web_ui_drugs_cards' },
        { name: 'Tri-Partite SVG Interaction Network canvas renders clean nodes', key: 'web_ui_network_svg' },
      ];
      const v = variants[i % variants.length];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: prio(i, 8),
        preconditions: 'Live GitHub Pages site loaded in Headless Chrome',
        testSteps: ['Inspect rendered DOM elements & computed styles', 'Assert non-empty visual state'],
        testData: { idx: i },
        expectedResult: 'Expected UI components visible with zero broken layout',
        executorKey: v.key,
      };
    },
  },
  {
    module: 'Forms',
    prefix: 'TC_WEB_FORM',
    count: 50,
    build: (i) => {
      const disease = pick(testData.diseases, i);
      const drug = pick(testData.drugs, i);
      const mode = i % 5;
      const variants = [
        { name: `Predict query form submits disease "${disease}"`, key: 'web_form_predict', data: { disease } },
        { name: `Drug Library search submits compound "${drug}"`, key: 'web_form_drug_search', data: { drug } },
        { name: `Disease Library search submits indication "${disease}"`, key: 'web_form_disease_search', data: { disease } },
        { name: 'CapsuleBot modal message input accepts biomedical question', key: 'web_form_chatbot', data: { prompt: pick(testData.chatbotPrompts, i) } },
        { name: 'Login custom API override form toggles & preserves URL input', key: 'web_form_api_override', data: { idx: i } },
      ];
      const v = variants[mode];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: prio(i, 8),
        preconditions: 'Target form mounted in browser',
        testSteps: ['Fill form control', 'Submit form', 'Verify expected DOM/state update'],
        testData: v.data,
        expectedResult: 'Form input accepted and submitted cleanly',
        executorKey: v.key,
      };
    },
  },
  {
    module: 'CRUD Operations',
    prefix: 'TC_WEB_CRUD',
    count: 50,
    build: (i) => {
      const mode = i % 4;
      const variants = [
        { name: `Create Fever/Alzheimer prediction & separate Standard vs Repurposed`, key: 'web_crud_create_pred' },
        { name: 'Read saved predictions history via authenticated API', key: 'web_crud_read_preds' },
        { name: 'Open & Read Candidate Evidence Dossier Modal tabs', key: 'web_crud_read_dossier' },
        { name: 'Clear CapsuleBot conversation log in browser modal', key: 'web_crud_clear_chat' },
      ];
      const v = variants[mode];
      return {
        testName: `${v.name} [#${i + 1}]`,
        priority: prio(i, 8),
        preconditions: 'Demo researcher signed into live GitHub Pages deployment',
        testSteps: ['Invoke create/read/clear workflow', 'Verify UI & API consistency'],
        testData: { seq: i },
        expectedResult: 'Record operation succeeds and renders accurate state',
        executorKey: v.key,
      };
    },
  },
  {
    module: 'Input Validation',
    prefix: 'TC_WEB_VAL',
    count: 40,
    build: (i) => {
      const payload = i % 2 === 0 ? pick(testData.sqliAndXssPayloads, i) : pick(testData.malformedEmails, i);
      return {
        testName: `Sanitization & validation blocks malformed/injection string [#${i + 1}]`,
        priority: prio(i, 8),
        preconditions: 'Login/Search/API validation active',
        testSteps: ['Submit suspicious/malformed string', 'Confirm safe rejection without XSS/SQL leak'],
        testData: { sample: payload.slice(0, 40) },
        expectedResult: 'Invalid input cleanly rejected without script execution',
        executorKey: i % 2 === 0 ? 'web_val_api_sanitization' : 'web_val_form_boundary',
      };
    },
  },
  {
    module: 'Error Handling',
    prefix: 'TC_WEB_ERR',
    count: 20,
    build: (i) => ({
      testName: `Graceful HTTP 404 / unknown entity error feedback without crash [#${i + 1}]`,
      priority: prio(i, 4),
      preconditions: 'Live deployment active',
      testSteps: ['Request invalid route or unknown disease query', 'Verify fallback handling'],
      testData: { idx: i },
      expectedResult: 'Structured error handled cleanly without white-screen React crash',
      executorKey: i % 2 === 0 ? 'web_err_unknown_api' : 'web_err_spa_route',
    }),
  },
  {
    module: 'Session Management',
    prefix: 'TC_WEB_SESS',
    count: 20,
    build: (i) => ({
      testName: `Browser page reload preserves authenticated researcher session [#${i + 1}]`,
      priority: prio(i, 5),
      preconditions: 'Demo user authenticated in browser storage',
      testSteps: ['Reload live GitHub Pages URL via driver.navigate().refresh()', 'Verify header retains Profile pill'],
      testData: { reloadCount: i + 1 },
      expectedResult: 'Session token persists cleanly across full browser refresh',
      executorKey: 'web_sess_reload_persistence',
    }),
  },
  {
    module: 'File Upload',
    prefix: 'TC_WEB_FILE',
    count: 20,
    build: (i) => ({
      testName:
        i % 2 === 0
          ? `CSV prediction export button triggers browser download cleanly [#${i + 1}]`
          : `PDF clinical briefing export button responds cleanly [#${i + 1}]`,
      priority: prio(i, 4),
      preconditions: 'Prediction results rendered on PredictScreen',
      testSteps: ['Click export action button', 'Verify browser remains stable without console error'],
      testData: { format: i % 2 === 0 ? 'CSV' : 'PDF' },
      expectedResult: 'Export action executes cleanly without uncaught exception',
      executorKey: i % 2 === 0 ? 'web_file_export_csv' : 'web_file_export_pdf',
    }),
  },
  {
    module: 'Accessibility',
    prefix: 'TC_WEB_A11Y',
    count: 20,
    build: (i) => {
      const targetId = pick(
        ['header-brand-home', 'desktop-nav-home', 'desktop-nav-predict', 'desktop-nav-drugs', 'chatbot-floating-launcher'],
        i
      );
      return {
        testName: `Accessibility hit-target, visibility & document landmark audit on ${targetId} [#${i + 1}]`,
        priority: prio(i, 3),
        preconditions: 'Live DOM rendered in Chrome',
        testSteps: [`Inspect bounding box & interactive cursor/role of [data-testid="${targetId}"]`],
        testData: { targetId },
        expectedResult: 'Element visible, clickable, and >= 24px target size',
        executorKey: 'web_a11y_audit',
      };
    },
  },
  {
    module: 'Responsive Design',
    prefix: 'TC_WEB_RESP',
    count: 20,
    build: (i) => {
      const isMobile = i % 2 === 1;
      const width = isMobile ? 390 : 1440;
      const height = isMobile ? 844 : 900;
      return {
        testName: `Responsive ${isMobile ? 'Mobile (390x844)' : 'Desktop (1440x900)'} layout & zero horizontal overflow [#${i + 1}]`,
        priority: prio(i, 4),
        preconditions: 'Live GitHub Pages URL loaded',
        testSteps: [`Resize Chrome viewport to ${width}x${height}`, 'Verify correct nav bar & scrollWidth <= innerWidth'],
        testData: { width, height, isMobile },
        expectedResult: isMobile ? 'Bottom tab bar visible, desktop nav hidden, no horizontal scroll' : 'Desktop nav bar visible with clean grid layout',
        executorKey: 'web_resp_viewport_check',
      };
    },
  },
  {
    module: 'Performance Smoke Tests',
    prefix: 'TC_WEB_PERF',
    count: 20,
    build: (i) => ({
      testName:
        i % 2 === 0
          ? `Live GitHub Pages DOMContentLoaded under 4000ms SLA [#${i + 1}]`
          : `Backend /api/v1/health latency under 1500ms SLA [#${i + 1}]`,
      priority: prio(i, 4),
      preconditions: 'Live GitHub Pages site warm in browser',
      testSteps: ['Read window.performance navigation timing / API health RTT', 'Assert within SLA'],
      testData: { slaMs: i % 2 === 0 ? 4000 : 1500 },
      expectedResult: 'Latency meets enterprise web performance SLA',
      executorKey: i % 2 === 0 ? 'web_perf_navigation' : 'web_perf_api_health',
    }),
  },
  {
    module: 'Regression',
    prefix: 'TC_WEB_REGN',
    count: 50,
    build: (i) => {
      const checks = [
        { name: 'Regression: Zero severe browser console errors on live Home load', key: 'web_regn_no_console_err' },
        { name: 'Regression: Security response headers present on Flask API', key: 'web_regn_sec_headers' },
        { name: 'Regression: Untrusted CORS Origin blocked properly', key: 'web_regn_cors' },
        { name: 'Regression: Drug Library cross-links to Predictor with compound prefilled', key: 'web_regn_drug_to_predict' },
        { name: 'Regression: Interaction Network zoom controls remain responsive', key: 'web_regn_network_zoom' },
      ];
      const c = checks[i % checks.length];
      return {
        testName: `${c.name} [#${i + 1}]`,
        priority: prio(i, 10),
        preconditions: 'Full production web bundle deployed to GitHub Pages',
        testSteps: ['Execute regression verification', 'Assert parity with baseline release'],
        testData: { seq: i },
        expectedResult: 'Zero regressions detected on live production site',
        executorKey: c.key,
      };
    },
  },
];

export function buildAllWebTestCases(): WebTestCaseDefinition[] {
  const all: WebTestCaseDefinition[] = [];
  for (const spec of WEB_SPECS) {
    for (let i = 0; i < spec.count; i += 1) {
      all.push({
        testCaseId: `${spec.prefix}_${pad3(i + 1)}`,
        module: spec.module,
        ...spec.build(i),
      });
    }
  }
  return all;
}

export function getWebModuleDistribution(): Array<{ module: WebModuleName; count: number }> {
  return WEB_SPECS.map((s) => ({ module: s.module, count: s.count }));
}
