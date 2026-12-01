export function absHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getCnsMpo(candidate, props = {}) {
  const rawCns =
    (typeof candidate.cns_mpo === 'object' ? candidate.cns_mpo : undefined) ||
    candidate.cnsMpo ||
    candidate.bbbPermeability ||
    props.cns_mpo;

  if (rawCns && typeof (rawCns.score ?? rawCns.cns_mpo_score) === 'number') {
    const numScore = rawCns.score ?? rawCns.cns_mpo_score;
    return {
      ...rawCns,
      score: numScore,
      cns_mpo_score: rawCns.cns_mpo_score ?? numScore,
    };
  }

  const numericCandidateScore =
    typeof candidate.cns_mpo === 'number'
      ? candidate.cns_mpo
      : candidate.cns_mpo_score ?? candidate.cnsMpoScore;

  if (typeof numericCandidateScore === 'number' && !Number.isNaN(numericCandidateScore)) {
    const score = Number(Math.min(6.0, Math.max(1.0, numericCandidateScore)).toFixed(2));
    const isPerm = score >= 4.0;
    const isNon = score < 2.5;
    return {
      score,
      cns_mpo_score: score,
      bbb_status: isPerm ? 'Permeant' : isNon ? 'Non-Permeant' : 'Moderate',
      bbb_label: isPerm
        ? 'CNS Permeant / Likely Crosses BBB'
        : isNon
        ? 'Non-Permeant / Unlikely to Cross BBB'
        : 'Moderate / Uncertain BBB Penetration',
      bbb_badge: isPerm ? '🟢 CNS Permeant' : isNon ? '🔴 Non-Permeant' : '🟡 Moderate Penetration',
      color: isPerm ? 'green' : isNon ? 'red' : 'yellow',
    };
  }

  const mw = Number(props.mw || candidate.drug?.molecularWeight || 340.2);
  const logp = Number(props.logp ?? 2.15);
  const tpsa = Number(props.tpsa || 65.4);
  const hbd = Number(props.hbd ?? 1);
  const pka = 7.5;

  const mw_s = mw <= 360 ? 1.0 : mw <= 500 ? (500 - mw) / 140 : 0;
  const logp_s =
    logp >= 2 && logp <= 4
      ? 1.0
      : logp < 2
      ? Math.max(0, logp / 2)
      : logp <= 5
      ? 1 - (logp - 4)
      : 0;
  const tpsa_s =
    tpsa >= 40 && tpsa <= 90
      ? 1.0
      : tpsa < 40
      ? Math.max(0, tpsa / 40)
      : tpsa <= 120
      ? (120 - tpsa) / 30
      : 0;
  const hbd_s = hbd <= 1 ? 1.0 : hbd === 2 ? 0.5 : 0;
  const pka_s = 1.0;

  const raw = mw_s + logp_s + tpsa_s + hbd_s + pka_s;
  const score = Number(Math.min(6.0, Math.max(1.0, 1.0 + raw)).toFixed(2));

  let status = 'Moderate';
  let label = 'Moderate / Uncertain BBB Penetration';
  let badge = '🟡 Moderate Penetration';
  let color = 'yellow';

  if (score >= 4.0) {
    status = 'Permeant';
    label = 'CNS Permeant / Likely Crosses BBB';
    badge = '🟢 CNS Permeant';
    color = 'green';
  } else if (score < 2.5) {
    status = 'Non-Permeant';
    label = 'Non-Permeant / Unlikely to Cross BBB';
    badge = '🔴 Non-Permeant';
    color = 'red';
  }

  return {
    score,
    cns_mpo_score: score,
    bbb_status: status,
    bbb_label: label,
    bbb_badge: badge,
    color,
    components: {
      mw: { value: mw, score: Math.round(mw_s * 100) / 100, optimal: '≤ 360 Da' },
      logp: { value: logp, score: Math.round(logp_s * 100) / 100, optimal: '2.0 - 4.0' },
      tpsa: { value: tpsa, score: Math.round(tpsa_s * 100) / 100, optimal: '40 - 90 Å²' },
      hbd: { value: hbd, score: Math.round(hbd_s * 100) / 100, optimal: '≤ 1' },
      pka: { value: pka, score: Math.round(pka_s * 100) / 100, optimal: 'basic pKa ≤ 8' },
    },
  };
}
