"""
OrphaAI — Single-Cell Google Colab Prototype Script
Copy-paste this entire file into a single Google Colab code cell and run it,
OR upload OrphaAI_Colab_Prototype.ipynb via Colab -> File -> Upload notebook.
"""

import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

# 1. Clone OrphaAI repository in Colab (if running in /content)
REPO_URL = "https://github.com/KLakshmiManasa/OrphaAI.git"
REPO_ROOT = Path("/content/OrphaAI") if Path("/content").exists() else Path.cwd()

if Path("/content").exists() and not REPO_ROOT.exists():
    print(f"Cloning {REPO_URL} into {REPO_ROOT}...")
    subprocess.run(["git", "clone", "--depth", "1", REPO_URL, str(REPO_ROOT)], check=True)

os.chdir(REPO_ROOT)

# 2. Install required packages if not already present
REQUIRED_PACKAGES = [
    ("flask", "flask"),
    ("flask_sqlalchemy", "flask-sqlalchemy"),
    ("flask_jwt_extended", "flask-jwt-extended"),
    ("flask_cors", "flask-cors"),
    ("flask_limiter", "flask-limiter"),
    ("bcrypt", "bcrypt"),
    ("requests", "requests"),
    ("dotenv", "python-dotenv"),
    ("numpy", "numpy"),
    ("rdkit", "rdkit"),
    ("reportlab", "reportlab"),
    ("thefuzz", "thefuzz"),
    ("Levenshtein", "python-Levenshtein"),
    ("google.auth", "google-auth"),
    ("gradio", "gradio"),
    ("networkx", "networkx"),
    ("matplotlib", "matplotlib"),
    ("pandas", "pandas"),
]

missing = []
for mod_name, pkg_name in REQUIRED_PACKAGES:
    try:
        __import__(mod_name)
    except ImportError:
        missing.append(pkg_name)

if missing:
    print(f"Installing packages: {', '.join(missing)}...")
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", *missing], check=True)

import gradio as gr
import matplotlib.pyplot as plt
import networkx as nx
import pandas as pd

# 3. Seed Broad Institute Drug Repurposing Hub SQLite DB & load OrphaAI backend
BACKEND_DIR = REPO_ROOT / "backend" / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.scripts.seed_db import seed_database

seeded_count = seed_database()
print(f"Seeded repurposing_records count: {seeded_count:,}")

import app as orpha_app
from services.cheminformatics import (
    RDKIT_AVAILABLE,
    calculate_tanimoto_similarity,
    profile_molecular_properties,
)
from services.pdf_exporter import generate_repurposing_pdf_dossier

flask_app = orpha_app.app
client = flask_app.test_client()
stats_json = client.get("/api/v1/meta/stats").get_json()
print("RDKit available:", RDKIT_AVAILABLE)
print("Platform stats:", json.dumps(stats_json, indent=2))

# 4. Gradio Interactive Prototype Helpers
EXAMPLE_DISEASES = [
    "Alzheimer's Disease",
    "Parkinson's Disease",
    "Amyotrophic Lateral Sclerosis (ALS)",
    "Pancreatic Cancer",
    "Breast Cancer",
    "Duchenne Muscular Dystrophy",
    "Fabry Disease",
    "Cystic Fibrosis",
    "Fever",
]


def _format_candidate_df(items):
    rows = []
    for c in items:
        rows.append(
            {
                "Rank": c.get("rank", ""),
                "Drug": c.get("drug_name") or c.get("name"),
                "Phase": c.get("clinical_phase") or c.get("clinicalPhase") or "N/A",
                "Confidence %": c.get("confidencePct", ""),
                "Evidence": c.get("evidence_strength") or c.get("evidenceLevel") or "",
                "Action": c.get("action_type") or "Unknown",
                "CNS MPO (/6)": c.get("cns_mpo_score", ""),
                "BBB": c.get("bbb_label") or "",
                "L1000 Reversal": c.get("transcriptomic_reversal_score", ""),
                "Targets": c.get("targetGenes") or c.get("target_genes") or "",
                "NCT ID": c.get("trial_id") or c.get("nct_id") or "",
                "Rationale": c.get("rationale") or "",
            }
        )
    return pd.DataFrame(rows)


def ui_run_prediction(disease_name, action_filter, top_n):
    q = (disease_name or "").strip()
    if not q:
        return "Please enter a disease or indication.", pd.DataFrame(), pd.DataFrame(), None

    data = client.post(
        "/api/v1/predictions/run", json={"disease_name": q, "top_n": int(top_n)}
    ).get_json()
    soc = data.get("currentTreatments") or []
    rep = data.get("repurposedPredictions") or []

    def _match_filter(c):
        if action_filter == "All":
            return True
        at = (c.get("action_type") or "").lower()
        td = (c.get("therapeutic_direction") or "").lower()
        if action_filter == "Inhibitors":
            return any(
                k in at or k in td
                for k in ["inhibitor", "antagonist", "blocker", "inhibition", "downregulation"]
            )
        if action_filter == "Activators / Agonists":
            return any(
                k in at or k in td
                for k in ["agonist", "activator", "activation", "upregulation"]
            )
        return True

    soc_f = [c for c in soc if _match_filter(c)]
    rep_f = [c for c in rep if _match_filter(c)]

    summary = (
        f"**Matched Indication:** {data.get('matched_disease', q)} | "
        f"**Match Score:** {data.get('match_score', 0)}% | "
        f"**Latency:** {data.get('execution_time_ms', 0)} ms\n\n"
        f"**Standard of Care:** {len(soc_f)} | **Repurposed Candidates:** {len(rep_f)}"
    )
    if data.get("novel_discovery_mode"):
        summary += f"\n\n{data.get('novel_banner_message', '')}"

    pdf_bytes = generate_repurposing_pdf_dossier(
        {
            "disease_name": data.get("matched_disease", q),
            "candidates": data.get("candidates") or [],
        }
    )
    safe_name = re.sub(r"[^A-Za-z0-9_.-]+", "_", q).strip("_") or "Report"
    pdf_path = os.path.join(tempfile.gettempdir(), f"OrphaAI_{safe_name}_Dossier.pdf")
    with open(pdf_path, "wb") as f:
        f.write(pdf_bytes)

    return summary, _format_candidate_df(soc_f), _format_candidate_df(rep_f), pdf_path


def ui_render_network(mode, target_name, direction_filter):
    endpoint = (
        "/api/v1/network/disease"
        if mode == "Disease Tri-Partite"
        else "/api/v1/network/drug"
    )
    q_name = urllib.parse.quote((target_name or "Alzheimer's Disease").strip())
    net = client.get(f"{endpoint}?name={q_name}").get_json()
    raw_nodes = net.get("nodes") or []
    raw_edges = net.get("edges") or []

    if direction_filter == "Inhibitors":
        keep_drugs = {
            n["id"]
            for n in raw_nodes
            if n.get("type") == "drug"
            and any(
                k in (n.get("actionType") or "").lower()
                for k in ["inhibitor", "antagonist", "blocker"]
            )
        }
    elif direction_filter == "Activators":
        keep_drugs = {
            n["id"]
            for n in raw_nodes
            if n.get("type") == "drug"
            and any(
                k in (n.get("actionType") or "").lower()
                for k in ["activator", "agonist"]
            )
        }
    else:
        keep_drugs = {n["id"] for n in raw_nodes if n.get("type") == "drug"}

    nodes = [
        n for n in raw_nodes if n.get("type") != "drug" or n["id"] in keep_drugs
    ]
    node_ids = {n["id"] for n in nodes}
    edges = [
        e
        for e in raw_edges
        if e.get("source") in node_ids and e.get("target") in node_ids
    ]

    fig, ax = plt.subplots(figsize=(11, 6.5), dpi=130)
    ax.set_facecolor("#F8FAFC")
    G = nx.Graph()
    pos = {}

    diseases = [n for n in nodes if n.get("type") == "disease"]
    genes = [n for n in nodes if n.get("type") in ("gene", "protein")]
    drugs = [n for n in nodes if n.get("type") == "drug"]

    for col_x, group in [(0.0, diseases), (1.0, genes), (2.0, drugs)]:
        count = max(len(group), 1)
        for idx, n in enumerate(group):
            y = 0.0 if count == 1 else 1.0 - (2.0 * idx / (count - 1))
            G.add_node(n["id"], **n)
            pos[n["id"]] = (col_x, y)

    for e in edges:
        G.add_edge(
            e["source"],
            e["target"],
            color=e.get("color", "#94A3B8"),
            label=e.get("label", ""),
        )
        ax.plot(
            [pos[e["source"]][0], pos[e["target"]][0]],
            [pos[e["source"]][1], pos[e["target"]][1]],
            color=e.get("color", "#94A3B8"),
            linewidth=1.8,
            alpha=0.75,
            zorder=1,
        )

    for nid, attrs in G.nodes(data=True):
        x, y = pos[nid]
        ntype = attrs.get("type")
        fill = (
            "#0F172A"
            if ntype == "disease"
            else ("#EEF2FF" if ntype in ("gene", "protein") else "#ECFDF5")
        )
        edge_c = attrs.get("color", "#0EA5E9")
        txt_c = "#38BDF8" if ntype == "disease" else "#0F172A"
        ax.scatter(
            [x],
            [y],
            s=750 if ntype == "disease" else 520,
            facecolor=fill,
            edgecolor=edge_c,
            linewidth=2.2,
            zorder=3,
        )
        ax.text(
            x,
            y - 0.14,
            attrs.get("label", nid)[:22],
            ha="center",
            va="top",
            fontsize=8.5,
            fontweight="bold",
            color="#06182B",
            zorder=4,
        )
        if ntype in ("gene", "protein"):
            ax.text(
                x,
                y,
                attrs.get("label", nid)[:6],
                ha="center",
                va="center",
                fontsize=7.5,
                fontweight="bold",
                color="#4F46E5",
                zorder=4,
            )
        elif ntype == "disease":
            ax.text(
                x,
                y,
                "D",
                ha="center",
                va="center",
                fontsize=10,
                fontweight="bold",
                color=txt_c,
                zorder=4,
            )

    ax.text(
        0.0, 1.22, "INDICATION", ha="center", fontsize=10, fontweight="bold", color="#06182B"
    )
    ax.text(
        1.0, 1.22, "TARGET GENES", ha="center", fontsize=10, fontweight="bold", color="#0EA5E9"
    )
    ax.text(
        2.0, 1.22, "CANDIDATE DRUGS", ha="center", fontsize=10, fontweight="bold", color="#8B5CF6"
    )
    ax.set_xlim(-0.35, 2.35)
    ax.set_ylim(-1.3, 1.35)
    ax.axis("off")
    ax.set_title(
        f"{mode}: {target_name} (Blue=Causal | Red=Inhibits | Green=Activates | Purple=Modulates)",
        fontsize=10,
    )
    plt.tight_layout()

    node_df = pd.DataFrame(
        [
            {
                "Type": n.get("type"),
                "Label": n.get("label"),
                "Action": n.get("actionType", ""),
                "CNS MPO": n.get("cnsMpo", ""),
                "L1000": n.get("cmapScore", ""),
            }
            for n in drugs
        ]
    )
    return fig, node_df


def ui_search_drugs(q, action_type):
    url = f"/api/v1/drugs?per_page=30&q={urllib.parse.quote(q or '')}"
    if action_type and action_type != "All":
        url += f"&action_type={urllib.parse.quote(action_type)}"
    data = client.get(url).get_json()
    rows = [
        {
            "Drug": d.get("name"),
            "Phase": d.get("clinicalPhase"),
            "Action": d.get("actionType"),
            "CNS MPO (/6)": d.get("cnsMpoScore"),
            "Targets": d.get("targetGenes"),
            "Area": d.get("diseaseArea"),
            "Sample Indications": d.get("indication"),
        }
        for d in (data.get("drugs") or [])
    ]
    return f"Total matching compounds: **{data.get('total', 0)}**", pd.DataFrame(rows)


def ui_cheminformatics_lab(smiles_1, smiles_2):
    p1 = profile_molecular_properties(smiles_1)
    tanimoto = (
        calculate_tanimoto_similarity(smiles_1, smiles_2)
        if (smiles_1 and smiles_2)
        else 0.0
    )
    cns = p1.get("cns_mpo", {})
    ro5 = p1.get("rule_of_5", {})
    return (
        f"### RDKit Molecular Profile (`{p1.get('engine')}`)\n"
        f"- **MW:** {p1.get('mw')} Da | **LogP:** {p1.get('logp')} | **TPSA:** {p1.get('tpsa')} A^2\n"
        f"- **HBD / HBA / Rotatable Bonds:** {p1.get('hbd')} / {p1.get('hba')} / {p1.get('rotatable_bonds')}\n"
        f"- **Lipinski Rule of 5:** {ro5.get('status')} (Violations: {ro5.get('violations_count')})\n"
        f"- **Pfizer CNS MPO (BBB):** {cns.get('cns_mpo_score')} / 6.0 — {cns.get('bbb_label')}\n\n"
        f"### ECFP4 (2048-bit Morgan) Tanimoto Similarity\n"
        f"- **Similarity(SMILES 1, SMILES 2):** `{tanimoto:.4f}`"
    )


def ui_search_diseases(q, area):
    url = f"/api/v1/diseases?per_page=30&q={urllib.parse.quote(q or '')}"
    if area and area != "All":
        url += f"&type={urllib.parse.quote(area)}"
    data = client.get(url).get_json()
    rows = [
        {
            "Disease": d.get("name"),
            "Area": d.get("diseaseType"),
            "Rare/Orphan": d.get("isRare"),
            "Candidates": d.get("candidateCount"),
            "Causal Genes": ", ".join(
                g.get("symbol", "") for g in (d.get("associatedGenes") or [])
            ),
            "Top Drugs": ", ".join(d.get("topCandidates") or []),
        }
        for d in (data.get("diseases") or [])
    ]
    return f"Total matching indications: **{data.get('total', 0)}**", pd.DataFrame(rows)


def ui_chatbot(question):
    if not (question or "").strip():
        return "Ask about any disease, drug (e.g. Metformin, Rapamycin, Imatinib), CNS MPO, or L1000 scoring."
    return orpha_app._get_response(question)


with gr.Blocks(title="OrphaAI — Colab Prototype", theme=gr.themes.Soft()) as demo:
    gr.Markdown(
        f"# OrphaAI — Drug Repurposing & Cheminformatics Prototype\n"
        f"**Records:** `{stats_json.get('repurposing_records', 0):,}` | "
        f"**Indications:** `{stats_json.get('unique_indications', 0):,}` | "
        f"**Compounds:** `{stats_json.get('unique_compounds', 0):,}` | "
        f"**ADMET:** `{stats_json.get('admet_scoring')}` | "
        f"**Omics:** `{stats_json.get('transcriptomic_method')}`"
    )

    with gr.Tab("1. Drug Repurposer"):
        with gr.Row():
            dis_in = gr.Dropdown(
                choices=EXAMPLE_DISEASES,
                value="Alzheimer's Disease",
                allow_custom_value=True,
                label="Target Disease or Rare Indication",
            )
            act_in = gr.Radio(
                ["All", "Inhibitors", "Activators / Agonists"],
                value="All",
                label="Action Filter",
            )
            topn_in = gr.Slider(5, 25, value=12, step=1, label="Top N")
        run_btn = gr.Button("Run Repurposing Prediction", variant="primary")
        pred_summary = gr.Markdown()
        gr.Markdown("### Approved Standard of Care (Frontline Baseline)")
        soc_tbl = gr.Dataframe(interactive=False)
        gr.Markdown("### Novel Repurposing Candidates & Negative Controls")
        rep_tbl = gr.Dataframe(interactive=False)
        pdf_out = gr.File(label="Download ReportLab Research Dossier (PDF)")
        run_btn.click(
            ui_run_prediction,
            [dis_in, act_in, topn_in],
            [pred_summary, soc_tbl, rep_tbl, pdf_out],
        )

    with gr.Tab("2. Tri-Partite Interaction Network"):
        with gr.Row():
            net_mode = gr.Radio(
                ["Disease Tri-Partite", "Drug Radial View"],
                value="Disease Tri-Partite",
                label="Network Mode",
            )
            net_target = gr.Textbox(
                value="Alzheimer's Disease", label="Disease or Drug Name"
            )
            net_dir = gr.Radio(
                ["All", "Inhibitors", "Activators"],
                value="All",
                label="Edge Direction Filter",
            )
        net_btn = gr.Button("Render Interactome Graph", variant="primary")
        net_plot = gr.Plot()
        net_tbl = gr.Dataframe(interactive=False)
        net_btn.click(
            ui_render_network, [net_mode, net_target, net_dir], [net_plot, net_tbl]
        )

    with gr.Tab("3. Drug Library & Cheminformatics Lab"):
        with gr.Row():
            drug_q = gr.Textbox(
                placeholder="e.g. Metformin, Donepezil, Imatinib",
                label="Search Drug / Target / MoA",
            )
            drug_act = gr.Dropdown(
                ["All", "Inhibitor", "Agonist", "Modulator"],
                value="All",
                label="Action Type",
            )
        drug_btn = gr.Button("Search Drug Library", variant="primary")
        drug_count = gr.Markdown()
        drug_tbl = gr.Dataframe(interactive=False)
        drug_btn.click(ui_search_drugs, [drug_q, drug_act], [drug_count, drug_tbl])

        gr.Markdown("### RDKit Lipinski Rule of 5, CNS MPO & ECFP4 Tanimoto Calculator")
        with gr.Row():
            sm1 = gr.Textbox(
                value="CN(C)C(=N)NC(=N)N", label="Compound 1 SMILES (Metformin)"
            )
            sm2 = gr.Textbox(
                value="CC(=O)OC1=CC=CC=C1C(=O)O", label="Compound 2 SMILES (Aspirin)"
            )
        chem_btn = gr.Button("Compute Cheminformatics Profile")
        chem_out = gr.Markdown()
        chem_btn.click(ui_cheminformatics_lab, [sm1, sm2], chem_out)

    with gr.Tab("4. Disease Library & Biomedical Assistant"):
        with gr.Row():
            dis_q = gr.Textbox(
                placeholder="e.g. Alzheimer, ALS, Huntington",
                label="Search Disease or Gene",
            )
            dis_area = gr.Dropdown(
                [
                    "All",
                    "Oncology",
                    "Neurology",
                    "Metabolic",
                    "Cardiovascular",
                    "Rare / Orphan",
                    "Immunology",
                ],
                value="All",
                label="Therapeutic Area",
            )
        dis_btn = gr.Button("Search Disease Library", variant="primary")
        dis_count = gr.Markdown()
        dis_tbl = gr.Dataframe(interactive=False)
        dis_btn.click(ui_search_diseases, [dis_q, dis_area], [dis_count, dis_tbl])

        gr.Markdown("### OrphaAI Biomedical Knowledge Assistant")
        chat_in = gr.Textbox(
            placeholder="Ask about Metformin, Rapamycin, ALS, CNS MPO, or L1000...",
            label="Question",
        )
        chat_btn = gr.Button("Ask OrphaAI")
        chat_out = gr.Markdown()
        chat_btn.click(ui_chatbot, chat_in, chat_out)

_, local_url, share_url = demo.launch(
    share=True,
    inline=False,
    debug=False,
    prevent_thread_lock=True,
)
external_url = share_url or local_url
print(f"\nOrphaAI is running in the background! Open it in a full browser tab:\n{external_url}")
try:
    from IPython.display import HTML, display
    display(
        HTML(
            f'<div style="padding:12px;border-radius:8px;background:#ECFDF5;border:1px solid #10B981;">'
            f'<b>OrphaAI Prototype Ready (Running Outside Cell):</b> '
            f'<a href="{external_url}" target="_blank" rel="noopener noreferrer" '
            f'style="color:#0F6E56;font-weight:bold;text-decoration:underline;">'
            f'Open OrphaAI App in New Tab ({external_url})</a></div>'
        )
    )
except Exception:
    pass
