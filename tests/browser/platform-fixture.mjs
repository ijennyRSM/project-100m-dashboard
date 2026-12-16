export function fixture() {
  const date = new Date().toLocaleDateString('en-CA');
  return { version: 2, activeProfileId: 'qa-one', profiles: [
    { id: 'qa-one', name: 'QA · ข้อมูลทดสอบ', activePlanId: 'qa-plan', recovery: [], legacyHealth: {},
      plans: [{ id: 'qa-plan', templateId: 'sprint100', startedAt: date, records: [
        { id: 'qa-run', key: 'w1-1', at: date + 'T09:00:00Z', date, status: 'completed', duration: 36, distanceKm: 3, avgHr: 142, maxHr: 167, rpe: 5, sprintMeters: 100, sprintSeconds: 15.4, notes: 'ข้อมูลสังเคราะห์สำหรับทดสอบเท่านั้น <img src=x onerror="window.qaXss=true">' },
        { id: 'qa-partial', key: 'w1-2', at: date + 'T10:00:00Z', date, status: 'partial', duration: null, distanceKm: null, notes: 'QA missing metrics' },
        { id: 'qa-skip', key: 'w1-3', at: date + 'T11:00:00Z', date, status: 'skipped', duration: 999, distanceKm: 999 }
      ] }],
      appleWorkouts: [{ id: 'qa-apple', kind: 'Running', date, duration: 30, distanceKm: 5, avgHr: null, source: 'apple-health' }],
      legacyWorkouts: [{ id: 'qa-legacy', type: 'Walking', date, minutes: 20 }]
    },
    { id: 'qa-two', name: 'QA · โปรไฟล์ว่าง', plans: [], activePlanId: null, recovery: [], legacyWorkouts: [], legacyHealth: {} }
  ], createdAt: date, updatedAt: date };
}
export async function seed(page) {
  await page.addInitScript(state => {
    if (!localStorage.getItem('project100m-v2:guest')) localStorage.setItem('project100m-v2:guest', JSON.stringify(state));
    localStorage.setItem('project100m-v2:legacy-migrated', '1');
  }, fixture());
}
