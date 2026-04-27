import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

type RuntimeLogPayload = Record<string, unknown>;

const LOG_DIRECTORY = 'logs';
const LOG_FILE = 'runtime-issues.log';

export const writeRuntimeLog = async (
  event: string,
  payload: RuntimeLogPayload,
): Promise<void> => {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const timestamp = new Date().toISOString();
  const logDirPath = join(process.cwd(), LOG_DIRECTORY);
  const logFilePath = join(logDirPath, LOG_FILE);

  const line = JSON.stringify({
    timestamp,
    event,
    ...payload,
  });

  try {
    await mkdir(logDirPath, { recursive: true });
    await appendFile(logFilePath, `${line}\n`, 'utf8');
  } catch {
    // Avoid breaking request flow if file logging fails.
  }
};
