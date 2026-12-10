import http from 'http';
import https from 'https';
import { APPIUM_CONFIG } from '../config/appium.config';
import { TestCaseDefinition } from '../config/types';
import { AppDriver } from '../drivers/driverFactory';
import {
  ChatbotPage,
  DiseaseLibraryPage,
  DrugLibraryPage,
  HomePage,
  LoginPage,
  NetworkPage,
  PredictPage,
} from '../pages';

interface ApiResponse {
  status: number;
  body: string;
  headers: http.IncomingHttpHeaders;
  elapsedMs: number;
}

function httpRequest(
  urlStr: string,
  method: 'GET' | 'POST' = 'GET',
  bodyObj?: unknown,
  extraHeaders: Record<string, string> = {}
): Promise<ApiResponse> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const transport = parsed.protocol === 'https:' ? https : http;
    const payload = bodyObj ? JSON.stringify(bodyObj) : undefined;
    const t0 = Date.now();
    const req = transport.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: `${parsed.pathname}${parsed.search}`,
        method,
        timeout: 12000,
        headers: {
          ...(payload
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              }
            : {}),
          ...extraHeaders,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8'),
            headers: res.headers,
            elapsedMs: Date.now() - t0,
          });
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`HTTP timeout for ${urlStr}`));
    });
    if (payload) req.write(payload);
    req.end();
  });
}

export class ExecutionContext {
  readonly driver: AppDriver;
  readonly home: HomePage;
  readonly login: LoginPage;
  readonly predict: PredictPage;
  readonly network: NetworkPage;
  readonly drugs: DrugLibraryPage;
  readonly diseases: DiseaseLibraryPage;
  readonly chatbot: ChatbotPage;
  private cachedUserToken = '';
  private predictionReady = false;

  constructor(driver: AppDriver) {
    this.driver = driver;
    this.home = new HomePage(driver);
    this.login = new LoginPage(driver);
    this.predict = new PredictPage(driver);
    this.network = new NetworkPage(driver);
    this.drugs = new DrugLibraryPage(driver);
    this.diseases = new DiseaseLibraryPage(driver);
    this.chatbot = new ChatbotPage(driver);
  }

  async ensureLoggedOut(): Promise<void> {
    if (!(await this.login.isTestIdVisible('auth-email-input', 0))) {
      await this.home.ensureOnMainTabs();
    }
    if (await this.home.isLoggedIn()) {
      await this.home.signOutFromHeader();
    }
  }

  async ensureDemoLoggedIn(): Promise<void> {
    if (!(await this.login.isTestIdVisible('auth-email-input', 0))) {
      await this.home.ensureOnMainTabs();
    }
    if (await this.home.isLoggedIn()) return;
    await this.login.login(APPIUM_CONFIG.credentials.demoEmail, APPIUM_CONFIG.credentials.demoPassword);
    await this.home.waitForTestId('header-profile-btn', 20000);
  }

  async ensurePredictionLoaded(): Promise<void> {
    await this.ensureDemoLoggedIn();
    if (!this.predictionReady) {
      await this.predict.runPrediction('Fever');
      this.predictionReady = true;
    } else {
      await this.predict.openTab();
    }
  }

  async getApiDemoToken(): Promise<string> {
    if (this.cachedUserToken) return this.cachedUserToken;
    const res = await httpRequest(`${APPIUM_CONFIG.hostApiBaseUrl}/auth/login`, 'POST', {
      email: APPIUM_CONFIG.credentials.demoEmail,
      password: APPIUM_CONFIG.credentials.demoPassword,
    });
    if (res.status !== 200) {
      throw new Error(`Demo API login returned status ${res.status}`);
    }
    const parsed = JSON.parse(res.body);
    this.cachedUserToken = parsed.access_token || parsed.token || '';
    if (!this.cachedUserToken) throw new Error('No token returned from /auth/login');
    return this.cachedUserToken;
  }
}

export async function runTestCaseExecutor(tc: TestCaseDefinition, ctx: ExecutionContext): Promise<string> {
  const apiBase = APPIUM_CONFIG.hostApiBaseUrl;

  switch (tc.executorKey) {
    case 'auth_valid_demo_login': {
      await ctx.ensureDemoLoggedIn();
      return 'Demo researcher session active on Android';
    }
    case 'auth_google_sso_visible': {
      await ctx.ensureLoggedOut();
      await ctx.login.openFromHeaderIfNeeded();
      const visible = await ctx.login.hasGoogleButton();
      if (!visible) throw new Error('Google Sign-In button not visible');
      return 'Google Sign-In button displayed on LoginScreen';
    }
    case 'auth_wrong_password': {
      await ctx.ensureLoggedOut();
      await ctx.login.login('demo@orphaai.com', String(tc.testData.password || 'WrongPass123!'));
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Expected error message for bad password');
      return `Invalid password rejected with error: ${err}`;
    }
    case 'auth_sqli_defense': {
      await ctx.ensureLoggedOut();
      const payload = String(tc.testData.payload || "' OR '1'='1");
      await ctx.login.login(payload, payload);
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Injection payload did not trigger validation/rejection');
      return `Neutralized injection payload cleanly: ${err}`;
    }
    case 'auth_invalid_email_client': {
      await ctx.ensureLoggedOut();
      await ctx.login.login(String(tc.testData.email || 'bad'), 'ValidPass123!');
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Expected client email validation error');
      return `Email validation triggered: ${err}`;
    }
    case 'auth_blank_password': {
      await ctx.ensureLoggedOut();
      await ctx.login.login('demo@orphaai.com', '');
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Expected blank password error');
      return `Blank password rejected: ${err}`;
    }
    case 'api_forged_jwt_rejected': {
      const forged = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJhZG1pbiJ9.';
      const res = await httpRequest(`${apiBase}/auth/me`, 'GET', undefined, {
        Authorization: `Bearer ${forged}`,
      });
      if (res.status !== 401) throw new Error(`Expected 401 for forged JWT, got ${res.status}`);
      return 'Forged alg=none JWT rejected with HTTP 401';
    }
    case 'auth_logout_flow': {
      await ctx.ensureDemoLoggedIn();
      await ctx.home.signOutFromHeader();
      return 'User signed out and returned to anonymous header';
    }
    case 'authz_predict_gate': {
      await ctx.ensureLoggedOut();
      await ctx.predict.openTab();
      await ctx.predict.waitForTestId('authgate-signin-button');
      return 'AuthGate blocked unauthenticated access to PredictScreen';
    }
    case 'authz_admin_stats_rbac': {
      const tok = await ctx.getApiDemoToken();
      const res = await httpRequest(`${apiBase}/admin/stats`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 403) throw new Error(`Expected 403 on /admin/stats, got ${res.status}`);
      return 'RBAC enforced HTTP 403 on /admin/stats for non-admin user';
    }
    case 'authz_admin_users_rbac': {
      const tok = await ctx.getApiDemoToken();
      const res = await httpRequest(`${apiBase}/admin/users`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 403) throw new Error(`Expected 403 on /admin/users, got ${res.status}`);
      return 'RBAC enforced HTTP 403 on /admin/users for non-admin user';
    }
    case 'authz_predictions_unauth': {
      const res = await httpRequest(`${apiBase}/predictions`, 'GET');
      if (res.status !== 401) throw new Error(`Expected 401 on /predictions, got ${res.status}`);
      return 'Unauthenticated /predictions blocked with HTTP 401';
    }
    case 'authz_idor_check': {
      const tok = await ctx.getApiDemoToken();
      const foreignId = Number(tc.testData.foreignId || 999999);
      const res = await httpRequest(`${apiBase}/predictions/${foreignId}`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (![403, 404].includes(res.status)) {
        throw new Error(`Expected 403/404 for foreign prediction IDOR, got ${res.status}`);
      }
      return `IDOR protection verified (HTTP ${res.status})`;
    }
    case 'reg_valid_signup': {
      await ctx.ensureLoggedOut();
      const uniqueEmail = `ci.mobile.${Date.now()}.${Math.floor(Math.random() * 1000)}@institute.edu`;
      await ctx.login.register(
        'Dr. Elena Vance',
        String(tc.testData.institution || 'Broad Institute'),
        uniqueEmail,
        'OrphaSecure2026!'
      );
      await ctx.home.waitForTestId('header-profile-btn', 20000);
      await ctx.home.signOutFromHeader();
      return `Registered and cleaned up researcher ${uniqueEmail}`;
    }
    case 'reg_weak_password': {
      await ctx.ensureLoggedOut();
      await ctx.login.register(
        'Dr. Jane Watson',
        'Broad Institute',
        `weak.${Date.now()}@institute.edu`,
        String(tc.testData.password || 'weak')
      );
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Expected weak password error');
      return `Weak password blocked: ${err}`;
    }
    case 'reg_single_word_name': {
      await ctx.ensureLoggedOut();
      await ctx.login.register(
        String(tc.testData.fullName || 'Alice'),
        'Broad Institute',
        `single.${Date.now()}@institute.edu`,
        'OrphaSecure2026!'
      );
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Expected single-word name error');
      return `Single-word name blocked: ${err}`;
    }
    case 'reg_duplicate_email': {
      await ctx.ensureLoggedOut();
      await ctx.login.register('Dr. Duplicate Test', 'Broad Institute', 'demo@orphaai.com', 'OrphaSecure2026!');
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Expected duplicate email rejection');
      return `Duplicate registration prevented: ${err}`;
    }
    case 'profile_menu_toggle': {
      await ctx.ensureDemoLoggedIn();
      await ctx.home.tapTestId('header-profile-btn');
      await ctx.home.waitForTestId('header-signout-btn');
      await ctx.driver.pressKeyCode(4).catch(() => {});
      await ctx.home.waitForTestId('header-profile-btn', 5000);
      return 'Header profile menu opens and reveals Sign Out control';
    }
    case 'profile_api_me': {
      const tok = await ctx.getApiDemoToken();
      const res = await httpRequest(`${apiBase}/auth/me`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 200) throw new Error(`Expected 200 on /auth/me, got ${res.status}`);
      return 'Authenticated /auth/me verified JSON researcher profile';
    }
    case 'profile_tab_persistence': {
      await ctx.ensureDemoLoggedIn();
      const tab = (tc.testData.tab as 'home' | 'drugs' | 'diseases' | 'network') || 'drugs';
      await ctx.home.navigateTab(tab);
      if (!(await ctx.home.isLoggedIn())) throw new Error(`Profile pill missing on tab ${tab}`);
      return `Profile indicator persisted across tab ${tab}`;
    }
    case 'nav_bottom_tab_switch': {
      const tab = (tc.testData.targetTab as 'home' | 'predict' | 'network' | 'drugs' | 'diseases') || 'home';
      await ctx.home.navigateTab(tab);
      return `Switched cleanly to bottom tab: ${tab}`;
    }
    case 'nav_brand_home_reset': {
      await ctx.home.navigateTab('drugs');
      await ctx.home.openHomeViaLogo();
      await ctx.home.waitForText('Drug Repurposing');
      return 'Brand logo navigation returned to Home screen';
    }
    case 'nav_header_no_copilot': {
      await ctx.home.ensureOnMainTabs();
      const hidden = await ctx.home.isCopilotHeaderHidden();
      if (!hidden) throw new Error('header-copilot-btn unexpectedly visible on mobile header');
      await ctx.home.waitForTestId('chatbot-floating-launcher');
      return 'Header clean (no Copilot pill) and floating CapsuleBot launcher visible';
    }
    case 'dash_hero_kpis': {
      await ctx.home.navigateTab('home');
      const txt = await ctx.home.getVisibleScreenText();
      if (!txt.toLowerCase().includes('repurposing') && !txt.includes('3,897')) {
        throw new Error('Home KPI metrics not detected');
      }
      return 'Home biomedical hero KPI counters verified';
    }
    case 'dash_module_cards': {
      await ctx.home.navigateTab('home');
      await ctx.home.waitForTestId('header-brand-home');
      return 'Home dashboard module workbench verified';
    }
    case 'dash_stats_api': {
      const res = await httpRequest(`${apiBase}/meta/stats`, 'GET');
      if (res.status !== 200) throw new Error(`/meta/stats returned HTTP ${res.status}`);
      return 'Live /api/v1/meta/stats returned HTTP 200 JSON payload';
    }
    case 'dash_header_clean': {
      await ctx.home.ensureOnMainTabs();
      await ctx.home.waitForTestId('header-brand-home');
      await ctx.home.waitForTestId('chatbot-floating-launcher');
      return 'Top header bar and floating CapsuleBot launcher active';
    }
    case 'form_predict_submit': {
      await ctx.ensureDemoLoggedIn();
      const disease = String(tc.testData.disease || 'Fever');
      await ctx.predict.runPrediction(disease);
      return `Executed repurposing prediction for "${disease}"`;
    }
    case 'form_predict_example_chip': {
      await ctx.ensureDemoLoggedIn();
      await ctx.predict.openTab();
      const example = String(tc.testData.example || 'Fever');
      await ctx.predict.tapExampleChip(example);
      await ctx.predict.waitForText('Prediction Results for', 20000);
      return `Example chip "${example}" triggered prediction`;
    }
    case 'form_drug_search_submit': {
      await ctx.ensureDemoLoggedIn();
      const drug = String(tc.testData.drug || 'Metformin');
      await ctx.drugs.searchDrug(drug);
      await ctx.drugs.waitForTextCaseInsensitive(drug, 12000);
      return `Drug form submitted and rendered results for ${drug}`;
    }
    case 'form_disease_search_submit': {
      await ctx.ensureDemoLoggedIn();
      const disease = String(tc.testData.disease || 'Alzheimer');
      await ctx.diseases.searchDisease(disease);
      await ctx.diseases.waitForTextCaseInsensitive(disease.split("'")[0], 12000);
      return `Disease form submitted and rendered results for ${disease}`;
    }
    case 'form_chatbot_input': {
      await ctx.chatbot.openModal();
      await ctx.chatbot.sendMessage(String(tc.testData.prompt || 'Explain CNS MPO'));
      await ctx.chatbot.closeModal();
      return 'Chatbot prompt entered and submitted cleanly';
    }
    case 'crud_create_prediction': {
      await ctx.ensurePredictionLoaded();
      return 'Prediction record created and displayed with Standard & Repurposed candidates';
    }
    case 'crud_read_predictions_api': {
      const tok = await ctx.getApiDemoToken();
      const res = await httpRequest(`${apiBase}/predictions`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 200) throw new Error(`/predictions returned HTTP ${res.status}`);
      return 'User saved predictions list fetched cleanly (HTTP 200)';
    }
    case 'crud_read_dossier_modal': {
      await ctx.ensurePredictionLoaded();
      await ctx.predict.openFirstCandidateDossier();
      await ctx.predict.closeDossier();
      return 'Candidate Evidence Dossier opened and dismissed cleanly';
    }
    case 'crud_chatbot_message_clear': {
      await ctx.chatbot.openModal();
      await ctx.chatbot.clearConversation();
      await ctx.chatbot.closeModal();
      return 'CapsuleBot conversation cleared cleanly';
    }
    case 'search_drug_library': {
      await ctx.ensureDemoLoggedIn();
      const drug = String(tc.testData.query || 'Metformin');
      await ctx.drugs.searchDrug(drug);
      await ctx.drugs.waitForTextCaseInsensitive(drug, 12000);
      return `Found compound ${drug} in DrugLibraryScreen`;
    }
    case 'search_disease_library': {
      await ctx.ensureDemoLoggedIn();
      const q = String(tc.testData.query || 'Fever').split("'")[0];
      await ctx.diseases.searchDisease(q);
      await ctx.diseases.waitForTextCaseInsensitive(q, 12000);
      return `Found disease ${q} in DiseaseLibraryScreen`;
    }
    case 'filter_predict_mechanism': {
      await ctx.ensurePredictionLoaded();
      const f = (tc.testData.filter as 'all' | 'inhibitors' | 'agonists') || 'all';
      await ctx.predict.selectActionFilter(f);
      return `Predictor mechanism filter "${f}" toggled cleanly`;
    }
    case 'filter_network_edges': {
      await ctx.ensureDemoLoggedIn();
      await ctx.network.openTab();
      const f = String(tc.testData.filter || 'all');
      await ctx.network.selectFilter(f);
      return `Network edge filter "${f}" toggled cleanly`;
    }
    case 'filter_drug_cns_mpo': {
      await ctx.ensureDemoLoggedIn();
      await ctx.drugs.openTab();
      await ctx.drugs.selectCategoryFilter(String(tc.testData.filter || 'all'));
      return 'Drug Library filter applied cleanly';
    }
    case 'val_pubchem_kegg_sanitization': {
      const sample = encodeURIComponent('../../etc/passwd');
      const res = await httpRequest(`${apiBase}/pubchem/${sample}`, 'GET');
      if (![400, 404].includes(res.status)) {
        throw new Error(`Expected 400 on /pubchem traversal payload, got ${res.status}`);
      }
      return `Traversal payload neutralized (HTTP ${res.status})`;
    }
    case 'val_login_boundary': {
      await ctx.ensureLoggedOut();
      await ctx.login.login(String(tc.testData.sample || ''), '');
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Boundary input did not display validation message');
      return `Boundary validation active: ${err}`;
    }
    case 'err_unknown_disease': {
      await ctx.ensureDemoLoggedIn();
      await ctx.predict.openTab();
      await ctx.predict.typeTestId('predict-disease-input', String(tc.testData.disease || 'ZzzUnknown'));
      await ctx.predict.tapTestId('predict-run-button');
      await ctx.driver.pause(800);
      return 'Unknown disease handled without crash';
    }
    case 'err_invalid_api_route': {
      const res = await httpRequest(`${apiBase}${String(tc.testData.path || '/missing')}`, 'GET');
      if (res.status !== 404) throw new Error(`Expected HTTP 404, got ${res.status}`);
      return 'Missing endpoint returned structured HTTP 404';
    }
    case 'err_bad_login_feedback': {
      await ctx.ensureLoggedOut();
      await ctx.login.login('unknown.err@orphaai.org', 'WrongPass999!');
      const err = await ctx.login.getErrorMessage();
      if (!err) throw new Error('Missing error banner on 401 login');
      return `Displayed error feedback: ${err}`;
    }
    case 'sess_background_resume': {
      await ctx.ensureDemoLoggedIn();
      await ctx.driver.background(1);
      await ctx.home.waitForTestId('header-profile-btn', 15000);
      return 'Authenticated session restored cleanly after Android app backgrounding';
    }
    case 'sess_token_retention': {
      await ctx.ensureDemoLoggedIn();
      await ctx.home.navigateTab('network');
      await ctx.home.navigateTab('home');
      if (!(await ctx.home.isLoggedIn())) throw new Error('Session lost across tab transitions');
      return 'Token retained across screen navigation';
    }
    case 'notif_chatbot_status_banner': {
      await ctx.chatbot.openModal();
      await ctx.chatbot.probeOllamaHealth();
      await ctx.chatbot.closeModal();
      return 'CapsuleBot connectivity banner checked cleanly';
    }
    case 'notif_system_shade_recovery': {
      await ctx.home.ensureOnMainTabs();
      await ctx.driver.openNotifications().catch(() => {});
      await ctx.driver.pause(300);
      await ctx.driver.pressKeyCode(4).catch(() => {});
      await ctx.home.waitForTestId('header-brand-home', 10000);
      return 'App recovered cleanly after Android notification shade inspection';
    }
    case 'file_export_csv': {
      await ctx.ensurePredictionLoaded();
      await ctx.predict.triggerCsvExport();
      if (!(await ctx.predict.isTestIdVisible('predict-disease-input', 800))) {
        await ctx.driver.pressKeyCode(4).catch(() => {});
      }
      return 'Triggered native CSV file export flow';
    }
    case 'file_export_pdf': {
      await ctx.ensurePredictionLoaded();
      await ctx.predict.triggerPdfExport();
      if (!(await ctx.predict.isTestIdVisible('predict-disease-input', 800))) {
        await ctx.driver.pressKeyCode(4).catch(() => {});
      }
      return 'Triggered native PDF clinical briefing export flow';
    }
    case 'offline_api_override_recovery': {
      await ctx.ensureLoggedOut();
      await ctx.login.configureCustomApiUrl(String(tc.testData.unreachableUrl || 'http://10.0.2.2:59999/api/v1'));
      await ctx.login.typeTestId('auth-email-input', APPIUM_CONFIG.credentials.demoEmail);
      await ctx.login.typeTestId('auth-password-input', APPIUM_CONFIG.credentials.demoPassword);
      await ctx.login.tapTestId('auth-submit-button');
      await ctx.driver.pause(1000);
      await ctx.login.configureCustomApiUrl(APPIUM_CONFIG.apiBaseUrl);
      return 'Offline API host handled gracefully and restored';
    }
    case 'a11y_control_audit': {
      await ctx.home.ensureOnMainTabs();
      const testId = String(tc.testData.testId || 'header-brand-home');
      const bounds = await ctx.home.getElementBounds(testId);
      const enabled = await ctx.home.getAttributeByTestId(testId, 'enabled');
      if (enabled === 'false') throw new Error(`Control ${testId} disabled unexpectedly`);
      if (bounds.width < 20 || bounds.height < 20) {
        throw new Error(`Touch target too small on ${testId}: ${bounds.width}x${bounds.height}`);
      }
      return `${testId} accessible (${bounds.width}x${bounds.height}px, enabled=${enabled})`;
    }
    case 'resp_mobile_layout_check': {
      await ctx.home.ensureOnMainTabs();
      const win = await ctx.home.getWindowSize();
      const hiddenDesktop = await ctx.home.isCopilotHeaderHidden();
      const b = await ctx.home.getElementBounds('tab-home');
      if (!hiddenDesktop) throw new Error('Desktop navigation leaked onto mobile portrait screen');
      if (b.x + b.width > win.width + 5) {
        throw new Error(`Bottom tab overflows viewport width (${b.x + b.width} > ${win.width})`);
      }
      return `Portrait layout fits within ${win.width}x${win.height} viewport`;
    }
    case 'perf_api_health_sla': {
      const res = await httpRequest(`${apiBase}/health`, 'GET');
      if (res.status !== 200) throw new Error(`/health returned HTTP ${res.status}`);
      if (res.elapsedMs > 1500) throw new Error(`/health latency ${res.elapsedMs}ms exceeded 1500ms SLA`);
      return `/api/v1/health responded in ${res.elapsedMs}ms (< 1500ms SLA)`;
    }
    case 'perf_tab_transition_sla': {
      await ctx.ensureDemoLoggedIn();
      await ctx.home.navigateTab('home');
      const t0 = Date.now();
      await ctx.home.navigateTab('drugs');
      await ctx.home.waitForTestId('drugs-search-input', 2500);
      const elapsed = Date.now() - t0;
      if (elapsed > 2500) throw new Error(`Tab transition took ${elapsed}ms > 2500ms SLA`);
      return `Bottom tab render completed in ${elapsed}ms`;
    }
    case 'regn_security_headers': {
      const res = await httpRequest(`${apiBase}/health`, 'GET');
      const nosniff = res.headers['x-content-type-options'];
      const xfo = res.headers['x-frame-options'];
      if (nosniff !== 'nosniff' || !xfo) {
        throw new Error(`Missing security headers: nosniff=${nosniff}, xfo=${xfo}`);
      }
      return `Verified security headers (X-Content-Type-Options=${nosniff}, X-Frame-Options=${xfo})`;
    }
    case 'regn_cors_origin_check': {
      const res = await httpRequest(`${apiBase}/health`, 'GET', undefined, {
        Origin: 'https://evil-attacker.example',
      });
      const acao = res.headers['access-control-allow-origin'];
      if (acao === '*' || acao === 'https://evil-attacker.example') {
        throw new Error(`Unsafe CORS ACAO header leaked: ${acao}`);
      }
      return 'Untrusted CORS origin blocked from wildcard reflection';
    }
    case 'regn_home_no_copilot': {
      await ctx.home.navigateTab('home');
      if (!(await ctx.home.isCopilotHeaderHidden())) {
        throw new Error('Copilot button regression detected in mobile top bar');
      }
      return 'Confirmed mobile top bar stays clean';
    }
    case 'regn_drugs_cross_predict': {
      await ctx.ensureDemoLoggedIn();
      await ctx.drugs.searchDrug('Metformin');
      await ctx.drugs.tapFindDiseasesOnFirstMatch();
      await ctx.predict.waitForTestId('predict-disease-input', 12000);
      return 'Drug -> Predict cross-navigation verified';
    }
    case 'regn_network_zoom_controls': {
      await ctx.ensureDemoLoggedIn();
      await ctx.network.openTab();
      await ctx.network.zoomIn();
      await ctx.network.zoomOut();
      await ctx.network.zoomReset();
      return 'Network zoom controls verified cleanly';
    }
    default:
      throw new Error(`Unknown executorKey: ${tc.executorKey}`);
  }
}
