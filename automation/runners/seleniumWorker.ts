import fs from 'fs';
import { WebTestCaseDefinition } from '../data/webTestCatalog';
import { runWebShard } from './seleniumRunner';

async function main(): Promise<void> {
  const [workerId, inputJson, outputJson] = process.argv.slice(2);
  if (!workerId || !inputJson || !outputJson) {
    throw new Error('Usage: seleniumWorker <workerId> <inputJson> <outputJson>');
  }
  const cases = JSON.parse(fs.readFileSync(inputJson, 'utf8')) as WebTestCaseDefinition[];
  await runWebShard(cases, workerId, outputJson);
}

main().catch((err) => {
  console.error('[SELENIUM WORKER FATAL]', err);
  process.exit(1);
});
