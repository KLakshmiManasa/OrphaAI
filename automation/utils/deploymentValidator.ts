import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { SELENIUM_CONFIG } from '../config/selenium.config';

interface HttpFetchResult {
  url: string;
  status: number;
  contentType: string;
  body: string;
}

function fetchUrl(targetUrl: string): Promise<HttpFetchResult> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const mod = parsed.protocol === 'https:' ? https : http;
    const req = mod.get(
      targetUrl,
      {
        timeout: 15000,
        headers: { 'User-Agent': 'OrphaAI-Deployment-Verifier/2.0', Accept: '*/*' },
      },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          const redirectUrl = new URL(res.headers.location, targetUrl).toString();
          resolve(fetchUrl(redirectUrl));
          return;
        }
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            url: targetUrl,
            status: res.statusCode ?? 0,
            contentType: String(res.headers['content-type'] || ''),
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Timeout fetching ${targetUrl}`));
    });
  });
}

export interface DeploymentVerificationResult {
  baseUrl: string;
  httpStatus: number;
  rootRendered: boolean;
  checkedAssets: Array<{ url: string; status: number; kind: string }>;
  verifiedAt: string;
}

export async function waitAndVerifyLiveDeployment(
  maxWaitSec = SELENIUM_CONFIG.deployWaitMaxSec
): Promise<DeploymentVerificationResult> {
  const baseUrl = SELENIUM_CONFIG.baseUrl;
  const deadline = Date.now() + maxWaitSec * 1000;
  let lastErr = '';
  let rootPage: HttpFetchResult | null = null;

  while (Date.now() < deadline) {
    try {
      const res = await fetchUrl(baseUrl);
      if (res.status === 200 && res.body.includes('id="root"')) {
        rootPage = res;
        break;
      }
      lastErr = `Received HTTP ${res.status} (hasRoot=${res.body.includes('id="root"')})`;
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }

  if (!rootPage) {
    throw new Error(
      `DEPLOYMENT_VERIFICATION_FAILED: Live URL ${baseUrl} did not return healthy HTTP 200 within ${maxWaitSec}s (Last error: ${lastErr}). If using GitHub Pages, verify Settings -> Pages is configured to serve from branch 'gh-pages' / (root).`
    );
  }

  const assetMatches: Array<{ raw: string; kind: string }> = [];
  const scriptRe = /<script[^>]+src=["']([^"']+)["']/gi;
  const linkRe = /<link[^>]+href=["']([^"']+)["'][^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = scriptRe.exec(rootPage.body)) !== null) {
    assetMatches.push({ raw: m[1], kind: 'JavaScript' });
  }
  while ((m = linkRe.exec(rootPage.body)) !== null) {
    const tag = m[0].toLowerCase();
    const kind = tag.includes('stylesheet') ? 'CSS' : 'Asset';
    assetMatches.push({ raw: m[1], kind });
  }

  const checkedAssets: Array<{ url: string; status: number; kind: string }> = [];
  for (const item of assetMatches) {
    const resolved = new URL(item.raw, baseUrl).toString();
    const assetRes = await fetchUrl(resolved);
    checkedAssets.push({ url: resolved, status: assetRes.status, kind: item.kind });
    if (assetRes.status !== 200) {
      throw new Error(
        `DEPLOYMENT_ASSET_FAILED: ${item.kind} asset returned HTTP ${assetRes.status} at ${resolved}`
      );
    }
  }

  const result: DeploymentVerificationResult = {
    baseUrl,
    httpStatus: rootPage.status,
    rootRendered: rootPage.body.includes('<div id="root"') || rootPage.body.includes('id="root"'),
    checkedAssets,
    verifiedAt: new Date().toISOString(),
  };

  fs.mkdirSync(SELENIUM_CONFIG.paths.logsDir, { recursive: true });
  fs.writeFileSync(
    path.join(SELENIUM_CONFIG.paths.logsDir, 'deployment-verification.json'),
    JSON.stringify(result, null, 2),
    'utf8'
  );

  return result;
}

if (require.main === module) {
  waitAndVerifyLiveDeployment()
    .then((res) => {
      console.log(`DEPLOYMENT_VERIFIED: ${res.baseUrl} -> HTTP ${res.httpStatus}, ${res.checkedAssets.length} assets OK`);
    })
    .catch((err) => {
      console.error('[FATAL]', err.message || err);
      process.exit(1);
    });
}
