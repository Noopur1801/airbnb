function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return toMinutes(aStart) < toMinutes(bEnd) && toMinutes(bStart) < toMinutes(aEnd);
}

function detectScheduleConflicts(items) {
  const conflicts = [];
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      if (a.dayIndex === b.dayIndex && overlaps(a.startTime, a.endTime, b.startTime, b.endTime)) {
        conflicts.push({
          conflictType: 'overlap',
          itemIds: [String(a._id || a.id), String(b._id || b.id)],
          details: `Day ${a.dayIndex} overlap between ${a.startTime}-${a.endTime} and ${b.startTime}-${b.endTime}`,
        });
      }
    }
  }
  return conflicts;
}

function detectBudgetBreaches(perPersonTotals, ceilingsByUserId) {
  const breaches = [];
  for (const [userId, total] of Object.entries(perPersonTotals || {})) {
    const ceiling = ceilingsByUserId?.[userId];
    if (typeof ceiling === 'number' && total > ceiling) {
      breaches.push({
        conflictType: 'budgetBreach',
        userId,
        total,
        ceiling,
        details: `User ${userId} at ${total} exceeds ceiling ${ceiling}`,
      });
    }
  }
  return breaches;
}

module.exports = { detectScheduleConflicts, detectBudgetBreaches };