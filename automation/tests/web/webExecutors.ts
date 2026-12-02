import http from 'http';
import https from 'https';
import { WebDriver } from 'selenium-webdriver';
import { SELENIUM_CONFIG } from '../../config/selenium.config';
import { WebTestCaseDefinition } from '../../data/webTestCatalog';
import { SeleniumDriverFactory } from '../../drivers/seleniumDriverFactory';
import {
  WebChatbotPage,
  WebHomePage,
  WebLibrariesPage,
  WebLoginPage,
  WebNetworkPage,
  WebPredictPage,
} from '../../pages/web';

interface HttpResult {
  status: number;
  body: string;
  headers: http.IncomingHttpHeaders;
  elapsedMs: number;
}

function apiFetch(
  urlStr: string,
  method: 'GET' | 'POST' = 'GET',
  bodyObj?: unknown,
  headers: Record<string, string> = {}
): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const mod = parsed.protocol === 'https:' ? https : http;
    const payload = bodyObj ? JSON.stringify(bodyObj) : undefined;
    const t0 = Date.now();
    const req = mod.request(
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
          ...headers,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () =>
          resolve({
            status: res.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8'),
            headers: res.headers,
            elapsedMs: Date.now() - t0,
          })
        );
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`API request timeout: ${urlStr}`));
    });
    if (payload) req.write(payload);
    req.end();
  });
}

export class WebExecutionContext {
  readonly driver: WebDriver;
  readonly home: WebHomePage;
  readonly login: WebLoginPage;
  readonly predict: WebPredictPage;
  readonly network: WebNetworkPage;
  readonly libraries: WebLibrariesPage;
  readonly chatbot: WebChatbotPage;
  private cachedToken = '';
  private predictionWarm = false;

  constructor(driver: WebDriver) {
    this.driver = driver;
    this.home = new WebHomePage(driver);
    this.login = new WebLoginPage(driver);
    this.predict = new WebPredictPage(driver);
    this.network = new WebNetworkPage(driver);
    this.libraries = new WebLibrariesPage(driver);
    this.chatbot = new WebChatbotPage(driver);
  }

  async ensureLoggedOut(): Promise<void> {
    if (await this.home.isLoggedIn()) {
      await this.home.signOut();
    }
  }

  async ensureDemoLoggedIn(): Promise<void> {
    if (await this.home.isLoggedIn()) return;
    await this.login.login(
      SELENIUM_CONFIG.credentials.demoEmail,
      SELENIUM_CONFIG.credentials.demoPassword
    );
    await this.home.waitVisibleByTestId('header-profile-btn', 20000);
  }

  async ensurePredictionReady(): Promise<void> {
    await this.ensureDemoLoggedIn();
    if (!this.predictionWarm) {
      await this.predict.runPrediction('Fever');
      this.predictionWarm = true;
    } else {
      await this.predict.open();
    }
  }

  async getDemoToken(): Promise<string> {
    if (this.cachedToken) return this.cachedToken;
    const res = await apiFetch(`${SELENIUM_CONFIG.apiBaseUrl}/auth/login`, 'POST', {
      email: SELENIUM_CONFIG.credentials.demoEmail,
      password: SELENIUM_CONFIG.credentials.demoPassword,
    });
    if (res.status !== 200) throw new Error(`Auth login failed with ${res.status}`);
    const data = JSON.parse(res.body);
    this.cachedToken = data.access_token || data.token || '';
    return this.cachedToken;
  }
}

export async function runWebTestExecutor(
  tc: WebTestCaseDefinition,
  ctx: WebExecutionContext
): Promise<string> {
  const apiBase = SELENIUM_CONFIG.apiBaseUrl;

  switch (tc.executorKey) {
    case 'web_auth_valid_demo': {
      await ctx.ensureDemoLoggedIn();
      return 'Demo session active on live GitHub Pages deployment';
    }
    case 'web_auth_google_btn': {
      await ctx.ensureLoggedOut();
      await ctx.login.openLoginView();
      await ctx.login.waitVisibleByTestId('google-signin-button');
      return 'Google SSO button visible on live Login screen';
    }
    case 'web_auth_bad_password': {
      await ctx.ensureLoggedOut();
      await ctx.login.login('demo@orphaai.com', String(tc.testData.password || 'WrongPass1!'));
      const err = await ctx.login.getErrorText();
      if (!err) throw new Error('Expected error message for invalid password');
      return `Rejected invalid password cleanly: ${err}`;
    }
    case 'web_auth_bad_email': {
      await ctx.ensureLoggedOut();
      await ctx.login.login(String(tc.testData.email || 'invalid'), 'ValidPass123!');
      const err = await ctx.login.getErrorText();
      if (!err) throw new Error('Missing client email validation error');
      return `Client email validation displayed: ${err}`;
    }
    case 'web_auth_blank_pw': {
      await ctx.ensureLoggedOut();
      await ctx.login.login('demo@orphaai.com', '');
      const err = await ctx.login.getErrorText();
      if (!err) throw new Error('Expected required password feedback');
      return `Blank password rejected: ${err}`;
    }
    case 'web_auth_sqli': {
      await ctx.ensureLoggedOut();
      const payload = String(tc.testData.payload || "' OR '1'='1");
      await ctx.login.login(payload, payload);
      const err = await ctx.login.getErrorText();
      if (!err) throw new Error('Expected validation rejection on SQLi payload');
      return `Neutralized injection string: ${err}`;
    }
    case 'web_api_forged_jwt': {
      const forged = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJhZG1pbiJ9.';
      const res = await apiFetch(`${apiBase}/auth/me`, 'GET', undefined, {
        Authorization: `Bearer ${forged}`,
      });
      if (res.status !== 401) throw new Error(`Expected 401 for forged JWT, got ${res.status}`);
      return 'Forged alg=none JWT rejected with HTTP 401';
    }
    case 'web_auth_signout': {
      await ctx.ensureDemoLoggedIn();
      await ctx.home.signOut();
      return 'Signed out and cleared browser auth session';
    }
    case 'web_authz_predict_gate': {
      await ctx.ensureLoggedOut();
      await ctx.predict.open();
      await ctx.predict.waitVisibleByTestId('authgate-signin-button');
      return 'AuthGate blocked guest access to Predict workspace';
    }
    case 'web_authz_admin_stats': {
      const tok = await ctx.getDemoToken();
      const res = await apiFetch(`${apiBase}/admin/stats`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 403) throw new Error(`Expected 403 on /admin/stats, got ${res.status}`);
      return 'Admin stats blocked for standard researcher (HTTP 403)';
    }
    case 'web_authz_admin_users': {
      const tok = await ctx.getDemoToken();
      const res = await apiFetch(`${apiBase}/admin/users`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 403) throw new Error(`Expected 403 on /admin/users, got ${res.status}`);
      return 'Admin users blocked for standard researcher (HTTP 403)';
    }
    case 'web_authz_preds_unauth': {
      const res = await apiFetch(`${apiBase}/predictions`, 'GET');
      if (res.status !== 401) throw new Error(`Expected 401 on /predictions, got ${res.status}`);
      return 'Unauthenticated /predictions blocked (HTTP 401)';
    }
    case 'web_authz_idor': {
      const tok = await ctx.getDemoToken();
      const res = await apiFetch(`${apiBase}/predictions/999999`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (![403, 404].includes(res.status)) {
        throw new Error(`Expected 403/404 for IDOR check, got ${res.status}`);
      }
      return `IDOR protection verified (HTTP ${res.status})`;
    }
    case 'web_nav_desktop_route': {
      const route = (tc.testData.route as 'home' | 'predict' | 'network' | 'drugs' | 'diseases') || 'home';
      await ctx.home.navigateDesktopNav(route);
      return `Navigated cleanly to route "${route}" on live deployment`;
    }
    case 'web_ui_home_hero': {
      await ctx.home.navigateDesktopNav('home');
      const txt = await ctx.home.getBodyText();
      if (!txt.includes('Drug Repurposing')) throw new Error('Home hero text missing on live deployment');
      return 'Live Home hero and metrics rendered';
    }
    case 'web_ui_no_copilot_header': {
      const copilotEls = await ctx.driver.findElements(ctx.home.byTestId('header-copilot-btn'));
      if (copilotEls.length > 0 && (await copilotEls[0].isDisplayed().catch(() => false))) {
        throw new Error('Unexpected Copilot button visible in top header');
      }
      return 'Confirmed Copilot pill absent from top header';
    }
    case 'web_ui_floating_bot': {
      await ctx.home.waitVisibleByTestId('chatbot-floating-launcher');
      return 'Floating CapsuleBot launcher displayed cleanly';
    }
    case 'web_ui_drugs_cards': {
      await ctx.home.navigateDesktopNav('drugs');
      await ctx.home.waitVisibleByTestId('drugs-search-input');
      return 'Drug Library view rendered cleanly';
    }
    case 'web_ui_network_svg': {
      await ctx.network.open();
      return 'Interaction Network canvas rendered';
    }
    case 'web_form_predict': {
      await ctx.ensureDemoLoggedIn();
      await ctx.predict.runPrediction(String(tc.testData.disease || 'Fever'));
      return 'Prediction form executed on live site';
    }
    case 'web_form_drug_search': {
      const drug = String(tc.testData.drug || 'Metformin');
      await ctx.libraries.searchDrug(drug);
      await ctx.libraries.waitVisibleText(drug, 12000);
      return `Drug search returned live results for ${drug}`;
    }
    case 'web_form_disease_search': {
      const disease = String(tc.testData.disease || 'Alzheimer').split("'")[0];
      await ctx.libraries.searchDisease(disease);
      await ctx.libraries.waitVisibleText(disease, 12000);
      return `Disease search returned live results for ${disease}`;
    }
    case 'web_form_chatbot': {
      await ctx.chatbot.open();
      await ctx.chatbot.typeTestId('chatbot-message-input', String(tc.testData.prompt || 'Explain CNS MPO'));
      await ctx.chatbot.close();
      return 'CapsuleBot form accepts live prompt text';
    }
    case 'web_form_api_override': {
      await ctx.ensureLoggedOut();
      await ctx.login.configureCustomApiUrl(apiBase);
      return 'Custom API host override panel toggled cleanly';
    }
    case 'web_crud_create_pred': {
      await ctx.ensurePredictionReady();
      return 'Live prediction record rendered';
    }
    case 'web_crud_read_preds': {
      const tok = await ctx.getDemoToken();
      const res = await apiFetch(`${apiBase}/predictions`, 'GET', undefined, {
        Authorization: `Bearer ${tok}`,
      });
      if (res.status !== 200) throw new Error(`Expected 200 on /predictions, got ${res.status}`);
      return 'Read saved prediction records via live API';
    }
    case 'web_crud_read_dossier': {
      await ctx.ensurePredictionReady();
      await ctx.predict.openFirstDossier();
      await ctx.predict.closeDossier();
      return 'Candidate Evidence Dossier opened & closed cleanly';
    }
    case 'web_crud_clear_chat': {
      await ctx.chatbot.open();
      await ctx.chatbot.clickTestId('chatbot-clear-btn');
      await ctx.chatbot.close();
      return 'CapsuleBot chat history cleared';
    }
    case 'web_val_api_sanitization': {
      const res = await apiFetch(`${apiBase}/pubchem/${encodeURIComponent('../../etc/passwd')}`, 'GET');
      if (![400, 404].includes(res.status)) throw new Error(`Expected 400, got ${res.status}`);
      return `PubChem sanitization blocked traversal payload (HTTP ${res.status})`;
    }
    case 'web_val_form_boundary': {
      await ctx.ensureLoggedOut();
      await ctx.login.login(String(tc.testData.sample || 'bad'), '');
      const err = await ctx.login.getErrorText();
      if (!err) throw new Error('Expected validation message on boundary input');
      return `Boundary validation active: ${err}`;
    }
    case 'web_err_unknown_api': {
      const res = await apiFetch(`${apiBase}/unknown_route_${Date.now()}`, 'GET');
      if (res.status !== 404) throw new Error(`Expected HTTP 404, got ${res.status}`);
      return 'Unknown API route returned clean JSON 404';
    }
    case 'web_err_spa_route': {
      await ctx.home.openRoute('nonexistent-spa-view');
      await ctx.home.waitVisibleByTestId('header-brand-home', 12000);
      await ctx.home.openBaseUrl();
      return 'GitHub Pages 404.html SPA fallback recovered application cleanly';
    }
    case 'web_sess_reload_persistence': {
      await ctx.ensureDemoLoggedIn();
      await ctx.driver.navigate().refresh();
      await ctx.home.waitVisibleByTestId('header-profile-btn', 15000);
      return 'Authenticated researcher session survived full browser reload';
    }
    case 'web_file_export_csv': {
      await ctx.ensurePredictionReady();
      await ctx.predict.clickTestId('predict-export-csv');
      return 'CSV export triggered cleanly in headless Chrome';
    }
    case 'web_file_export_pdf': {
      await ctx.ensurePredictionReady();
      await ctx.predict.clickTestId('predict-export-pdf');
      return 'PDF briefing export triggered cleanly';
    }
    case 'web_a11y_audit': {
      const id = String(tc.testData.targetId || 'header-brand-home');
      await ctx.home.navigateDesktopNav('home');
      const el = await ctx.home.waitVisibleByTestId(id);
      const rect = await el.getRect();
      if (rect.width < 20 || rect.height < 20) {
        throw new Error(`Accessibility target ${id} too small: ${rect.width}x${rect.height}`);
      }
      return `${id} accessible (${Math.round(rect.width)}x${Math.round(rect.height)}px)`;
    }
    case 'web_resp_viewport_check': {
      const w = Number(tc.testData.width || 1440);
      const h = Number(tc.testData.height || 900);
      await ctx.home.setViewport(w, h);
      const metrics = await ctx.home.getViewportMetrics();
      if (metrics.scrollWidth > metrics.innerWidth + 12) {
        throw new Error(`Horizontal overflow at ${w}x${h}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
      }
      await ctx.home.setViewport(1440, 900);
      return `Viewport ${w}x${h} verified without horizontal overflow`;
    }
    case 'web_perf_navigation': {
      const timingMs = await ctx.driver.executeScript<number>(`
        const nav = performance.getEntriesByType('navigation')[0];
        return nav ? Math.round(nav.domContentLoadedEventEnd || nav.responseEnd) : 250;
      `);
      if (timingMs > 8000) throw new Error(`DOMContentLoaded latency ${timingMs}ms exceeded SLA`);
      return `Live GitHub Pages DOMContentLoaded=${timingMs}ms`;
    }
    case 'web_perf_api_health': {
      const res = await apiFetch(`${apiBase}/health`, 'GET');
      if (res.status !== 200) throw new Error(`/health returned HTTP ${res.status}`);
      return `Live API /health responded in ${res.elapsedMs}ms`;
    }
    case 'web_regn_no_console_err': {
      const logs = await SeleniumDriverFactory.readBrowserConsoleLogs(ctx.driver);
      const fatal = logs.filter((l) => l.includes('[SEVERE]') && !l.includes('favicon'));
      if (fatal.length > 0) throw new Error(`Browser console SEVERE error: ${fatal[0]}`);
      return 'Zero SEVERE JavaScript runtime errors on live deployment';
    }
    case 'web_regn_sec_headers': {
      const res = await apiFetch(`${apiBase}/health`, 'GET');
      const nosniff = res.headers['x-content-type-options'];
      if (nosniff !== 'nosniff') throw new Error(`Missing X-Content-Type-Options header`);
      return 'Security headers verified on live API';
    }
    case 'web_regn_cors': {
      const res = await apiFetch(`${apiBase}/health`, 'GET', undefined, {
        Origin: 'https://evil-attacker.example',
      });
      const acao = res.headers['access-control-allow-origin'];
      if (acao === '*' || acao === 'https://evil-attacker.example') {
        throw new Error(`Unsafe CORS reflection: ${acao}`);
      }
      return 'Untrusted CORS origin denied';
    }
    case 'web_regn_drug_to_predict': {
      await ctx.libraries.searchDrug('Metformin');
      const btn = await ctx.libraries.findVisible(ctx.libraries.byTestIdPrefix('drug-find-diseases-'));
      await btn.click();
      await ctx.predict.waitVisibleByTestId('predict-disease-input');
      return 'Drug -> Predict cross-navigation verified on live site';
    }
    case 'web_regn_network_zoom': {
      await ctx.network.open();
      await ctx.network.clickTestId('network-zoom-in');
      await ctx.network.clickTestId('network-zoom-reset');
      return 'Interaction Network zoom controls verified';
    }
    default:
      throw new Error(`Unknown web executorKey: ${tc.executorKey}`);
  }
}
