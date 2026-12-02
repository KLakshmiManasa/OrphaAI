import fs from 'fs';
import { TestCaseDefinition } from '../config/types';
import { runTestShard } from './testRunner';

async function runWorker(): Promise<void> {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    throw new Error('Usage: workerProcess <inputCasesJson> <outputShardJson>');
  }

  const cases = JSON.parse(fs.readFileSync(inputPath, 'utf8')) as TestCaseDefinition[];
  await runTestShard(cases, {
    udid: process.env.ANDROID_UDID,
    systemPort: Number(process.env.ANDROID_SYSTEM_PORT || 8200),
    workerId: process.env.WORKER_ID || 'worker-1',
    shardIndex: Number(process.env.WORKER_INDEX || 0),
    outputShardJsonPath: outputPath,
  });
}

runWorker().catch((err) => {
  console.error('[WORKER FATAL]', err);
  process.exit(1);
});
