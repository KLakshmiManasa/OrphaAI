export const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
export const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export function userLabel(user) {
  if (!user) return '';
  return `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || user.email || 'User';
}

export function getCleanDrugName(item) {
  if (typeof item === 'string') return item;
  if (!item || typeof item !== 'object') return 'Unknown Drug';
  const candidates = [
    item.drug_name,
    item.name,
    item.drug?.name,
    item.drugName,
    item.pert_iname,
  ];
  for (const val of candidates) {
    if (val && typeof val === 'string' && !val.includes('|') && val.trim().length > 0) {
      const clean = val.replace(/[-_]/g, ' ').trim();
      return clean.charAt(0).toUpperCase() + clean.slice(1);
    }
  }
  return 'Standard Therapy';
}

export function getCleanIndicationClass(item) {
  if (!item || typeof item !== 'object') return 'FDA Approved Indication';
  const raw =
    item.original_indication ||
    item.originalIndication ||
    item.primary_indication ||
    item.drug?.drugClass ||
    item.drugClass ||
    item.category ||
    item.therapeutic_field ||
    item.disease_area ||
    '';
  const clean = String(raw || '').replace(/\|/g, ' / ').trim();
  const parts = clean
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length > 2) {
    return `${parts[0]} / ${parts[1]}`;
  }
  return clean || 'FDA Approved Indication';
}

export function extractTargetGenesList(targetGenes, primaryTargets) {
  let genes = [];
  if (typeof targetGenes === 'string' && targetGenes.trim()) {
    genes = targetGenes
      .split(/[|,;\s]+/)
      .map((g) => g.trim())
      .filter(Boolean);
  } else if (Array.isArray(primaryTargets) && primaryTargets.length > 0) {
    genes = primaryTargets
      .map((t) => (typeof t === 'string' ? t : t?.symbol || ''))
      .filter(Boolean);
  } else if (Array.isArray(targetGenes)) {
    genes = targetGenes
      .map((g) => (typeof g === 'string' ? g : g?.symbol || ''))
      .filter(Boolean);
  }
  return Array.from(new Set(genes));
}
