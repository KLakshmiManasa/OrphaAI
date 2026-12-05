#!/usr/bin/env python3
"""
Evaluates SAST (Semgrep, Bandit) and SCA (Trivy, pip-audit, npm audit) JSON outputs.
- Produces a transparent findings summary table into Vulnerability Test Results/security-gate-summary.md
- Clearly separates accepted low/moderate exceptions (security-exceptions.json) from unresolved Critical/High issues
- Emits GitHub Actions ::error:: / ::warning:: annotations and writes directly to GITHUB_STEP_SUMMARY
- Exits non-zero if any required scanner failed to produce output OR any Critical/High/Error vulnerability exists.
"""

import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "Vulnerability Test Results")
EXCEPTIONS_PATH = os.path.join(ROOT, "security-exceptions.json")


def load_json(path):
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as f:
        raw = f.read().strip()
        if not raw:
            return {}
        return json.loads(raw)


def main():
    exceptions = load_json(EXCEPTIONS_PATH) or {"acceptedFindings": []}
    accepted_pkgs = {x.get("package") for x in exceptions.get("acceptedFindings", []) if x.get("package")}
    unresolved_high_crit = []
    report_rows = []
    visible_notes = []

    # 1. Semgrep
    semgrep = load_json(os.path.join(OUT_DIR, "semgrep-report.json"))
    if semgrep is None:
        unresolved_high_crit.append("Semgrep report missing")
    else:
        results = semgrep.get("results", [])
        errors = [
            r for r in results
            if str(r.get("extra", {}).get("severity", "")).upper() in ("ERROR", "CRITICAL", "HIGH")
        ]
        report_rows.append((
            "Semgrep SAST",
            len(results),
            len(errors),
            "Clean" if not errors else f"{len(errors)} High/Error findings",
        ))
        for r in results:
            sev = str(r.get("extra", {}).get("severity", "")).upper()
            loc = f"{r.get('path')}:{r.get('start', {}).get('line')}"
            msg = f"Semgrep [{sev}] {r.get('check_id')} @ {loc}"
            visible_notes.append(msg)
            if sev in ("ERROR", "CRITICAL", "HIGH"):
                unresolved_high_crit.append(msg)

    # 2. Bandit (Medium + High JSON report)
    bandit = load_json(os.path.join(OUT_DIR, "bandit-sast-report.json"))
    if bandit is None:
        unresolved_high_crit.append("Bandit report missing")
    else:
        b_res = bandit.get("results", [])
        b_hc = [r for r in b_res if str(r.get("issue_severity", "")).upper() in ("HIGH", "MEDIUM")]
        report_rows.append((
            "Bandit Python SAST (Med/High)",
            len(b_res),
            len(b_hc),
            "Clean" if not b_hc else f"{len(b_hc)} Medium/High issues",
        ))
        for r in b_hc:
            unresolved_high_crit.append(
                f"Bandit {r.get('test_id')} ({r.get('issue_severity')}) @ {r.get('filename')}:{r.get('line_number')}"
            )

    # 3. Trivy
    trivy = load_json(os.path.join(OUT_DIR, "trivy-report.json"))
    if trivy is None:
        unresolved_high_crit.append("Trivy report missing")
    else:
        t_vulns = []
        for res in trivy.get("Results") or []:
            t_vulns.extend(res.get("Vulnerabilities") or [])
        t_hc = [v for v in t_vulns if str(v.get("Severity", "")).upper() in ("CRITICAL", "HIGH")]
        report_rows.append((
            "Trivy FS SCA (Critical/High)",
            len(t_vulns),
            len(t_hc),
            "Clean" if not t_hc else f"{len(t_hc)} Critical/High CVEs",
        ))
        for v in t_hc:
            unresolved_high_crit.append(f"Trivy {v.get('VulnerabilityID')} ({v.get('Severity')}) in {v.get('PkgName')}")

    # 4. pip-audit
    pip_audit = load_json(os.path.join(OUT_DIR, "dependency-audit.json"))
    if pip_audit is None:
        unresolved_high_crit.append("pip-audit report missing")
    else:
        deps_with_vulns = [d for d in pip_audit.get("dependencies", []) if d.get("vulns")]
        total_v = sum(len(d["vulns"]) for d in deps_with_vulns)
        report_rows.append((
            "pip-audit Python Deps",
            total_v,
            total_v,
            "Clean" if total_v == 0 else f"{total_v} CVEs",
        ))
        for d in deps_with_vulns:
            for v in d["vulns"]:
                unresolved_high_crit.append(f"pip-audit {v.get('id')} in {d.get('name')}=={d.get('version')}")

    # 5. npm audit JSON reports
    for scope in ("OrphaAI", "automation", "appium-tests", "selenium-tests"):
        npm_data = load_json(os.path.join(OUT_DIR, f"npm-audit-{scope}.json"))
        if npm_data is None:
            unresolved_high_crit.append(f"npm-audit-{scope}.json report missing")
            continue
        meta = npm_data.get("metadata", {}).get("vulnerabilities", {})
        crit_high = int(meta.get("critical", 0)) + int(meta.get("high", 0))
        mod_low = int(meta.get("moderate", 0)) + int(meta.get("low", 0))
        vulns = npm_data.get("vulnerabilities", {})
        unaccepted_mod = [k for k, v in vulns.items() if v.get("severity") == "moderate" and k not in accepted_pkgs]
        note = "0 Critical/High" if crit_high == 0 else f"{crit_high} Critical/High"
        if mod_low:
            note += f"; {mod_low} Moderate/Low ({'documented accepted transitive' if not unaccepted_mod else 'review moderate'})"
        report_rows.append((f"npm audit ({scope})", int(meta.get("total", 0)), crit_high, note))
        for k, v in vulns.items():
            if v.get("severity") in ("critical", "high"):
                unresolved_high_crit.append(f"npm({scope}) {k} ({v.get('severity')})")

    md = [
        "## Security Scanner Gate Summary",
        "",
        "| Scanner | Total Findings | Unresolved High/Critical | Status / Details |",
        "| :--- | :---: | :---: | :--- |",
    ]
    for name, tot, hc, note in report_rows:
        md.append(f"| {name} | {tot} | {hc} | {note} |")

    if visible_notes:
        md.extend(["", "### Scanner Advisories Detail", *[f"- {x}" for x in visible_notes[:30]]])

    if unresolved_high_crit:
        md.extend(["", "### Unresolved Security Gate Blockers", *[f"- {x}" for x in unresolved_high_crit]])

    out_md = os.path.join(OUT_DIR, "security-gate-summary.md")
    os.makedirs(OUT_DIR, exist_ok=True)
    summary_text = "\n".join(md) + "\n"
    with open(out_md, "w", encoding="utf-8") as f:
        f.write(summary_text)

    step_summary = os.getenv("GITHUB_STEP_SUMMARY")
    if step_summary:
        with open(step_summary, "a", encoding="utf-8") as sf:
            sf.write(summary_text)

    print(summary_text)
    if unresolved_high_crit:
        for blocker in unresolved_high_crit:
            print(f"::error::{blocker}")
        print(f"SECURITY_GATE_FAILED: {len(unresolved_high_crit)} unresolved blocker(s).")
        sys.exit(1)
    print("SECURITY_GATE_PASSED: 0 unresolved Critical/High vulnerabilities.")


if __name__ == "__main__":
    main()
