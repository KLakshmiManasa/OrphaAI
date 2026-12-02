/**
 * Post-processes Expo Web export (`OrphaAI/dist`) for GitHub Pages project hosting:
 * 1. Creates `.nojekyll` so `_expo/` directories are served instead of ignored by Jekyll.
 * 2. Rewrites root-relative asset paths (`/favicon.ico`, `/_expo/`, `/assets/`) to `<basePath>/...`
 *    derived from `GITHUB_PAGES_BASE_PATH` or `GITHUB_REPOSITORY` (forbids hardcoded domains).
 * 3. Creates `404.html` SPA fallback alongside `index.html`.
 */
const fs = require('fs');
const path = require('path');

const distDir = path.resolve(__dirname, '..', 'dist');
if (!fs.existsSync(distDir)) {
  console.error(`[!] Missing Expo web build output at ${distDir}`);
  process.exit(1);
}

let basePath = (process.env.GITHUB_PAGES_BASE_PATH || '').trim();
if (!basePath && process.env.GITHUB_REPOSITORY) {
  const repoName = process.env.GITHUB_REPOSITORY.split('/')[1];
  if (repoName) basePath = `/${repoName}`;
}
if (basePath && !basePath.startsWith('/')) basePath = `/${basePath}`;
basePath = basePath.replace(/\/+$/, '');

// 1. Critical for GitHub Pages: ensure `_expo/` folder is NOT skipped by Jekyll
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

// 2. Rewrite root-absolute references in index.html & JS bundles for subpath hosting
if (basePath) {
  const indexPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    let html = fs.readFileSync(indexPath, 'utf8');
    html = html
      .replace(/href="\/favicon\.ico"/g, `href="${basePath}/favicon.ico"`)
      .replace(/src="\/_expo\//g, `src="${basePath}/_expo/`)
      .replace(/href="\/_expo\//g, `href="${basePath}/_expo/`)
      .replace(/href="\/assets\//g, `href="${basePath}/assets/`);
    fs.writeFileSync(indexPath, html, 'utf8');
    fs.copyFileSync(indexPath, path.join(distDir, '404.html'));
  }

  const jsDir = path.join(distDir, '_expo', 'static', 'js', 'web');
  if (fs.existsSync(jsDir)) {
    for (const file of fs.readdirSync(jsDir)) {
      if (!file.endsWith('.js')) continue;
      const p = path.join(jsDir, file);
      let js = fs.readFileSync(p, 'utf8');
      js = js
        .replace(/"\/assets\//g, `"${basePath}/assets/`)
        .replace(/'\/assets\//g, `'${basePath}/assets/`);
      fs.writeFileSync(p, js, 'utf8');
    }
  }
}

console.log(`Prepared GitHub Pages dist bundle (${basePath || '/'}) with .nojekyll & 404.html`);
