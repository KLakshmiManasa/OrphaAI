import { buildAllWebTestCases, getWebModuleDistribution } from '../data/webTestCatalog';

const cases = buildAllWebTestCases();
const dist = getWebModuleDistribution();
const seen = new Set<string>();

for (const tc of cases) {
  if (seen.has(tc.testCaseId)) {
    throw new Error(`Duplicate Web Test Case ID: ${tc.testCaseId}`);
  }
  seen.add(tc.testCaseId);
  if (!tc.executorKey || tc.testSteps.length === 0 || !tc.expectedResult) {
    throw new Error(`Invalid Web Test Case definition: ${tc.testCaseId}`);
  }
}

console.log(`TOTAL_WEB_TEST_CASES=${cases.length}`);
for (const d of dist) {
  console.log(` - ${d.module}: ${d.count}`);
}
