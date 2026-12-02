import { buildAllTestCases, getModuleDistributionSummary } from '../data/testCatalog';

const cases = buildAllTestCases();
const dist = getModuleDistributionSummary();

const seenIds = new Set<string>();
for (const tc of cases) {
  if (seenIds.has(tc.testCaseId)) {
    throw new Error(`Duplicate Test Case ID detected: ${tc.testCaseId}`);
  }
  seenIds.add(tc.testCaseId);
  if (!tc.executorKey || tc.testSteps.length === 0 || !tc.expectedResult) {
    throw new Error(`Incomplete Test Case definition: ${tc.testCaseId}`);
  }
}

console.log(`TOTAL_TEST_CASES=${cases.length}`);
for (const item of dist) {
  console.log(` - ${item.module}: ${item.count}`);
}
