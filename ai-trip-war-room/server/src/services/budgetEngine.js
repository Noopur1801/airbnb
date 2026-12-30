function splitEvenly(totalAmount, participantIds) {
  if (!Array.isArray(participantIds) || participantIds.length === 0) {
    throw new Error('At least one participant is required');
  }
  const totalCents = Math.round(Number(totalAmount) * 100);
  const count = participantIds.length;
  const baseShare = Math.floor(totalCents / count);
  let remainder = totalCents % count;

  const shares = {};
  for (const id of participantIds) {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    shares[id] = (baseShare + extra) / 100;
  }
  return shares;
}

function splitWeighted(totalAmount, weightsByUserId) {
  const entries = Object.entries(weightsByUserId || {});
  const weightSum = entries.reduce((acc, [, w]) => acc + Number(w), 0);
  if (entries.length === 0 || weightSum <= 0) {
    throw new Error('Weights must sum to a positive number');
  }

  const totalCents = Math.round(Number(totalAmount) * 100);
  const raw = entries.map(([id, w]) => {
    const exact = (totalCents * Number(w)) / weightSum;
    const floor = Math.floor(exact);
    return { id, floor, frac: exact - floor };
  });

  let remainder = totalCents - raw.reduce((acc, r) => acc + r.floor, 0);
  raw.sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < remainder; i += 1) {
    raw[i].floor += 1;
  }

  return Object.fromEntries(raw.map((r) => [r.id, r.floor / 100]));
}

module.exports = { splitEvenly, splitWeighted };