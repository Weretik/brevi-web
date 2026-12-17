import { parseArgs } from 'node:util';

import { mainHelp, version } from './help.ts';
import { login, logout, whoami } from '../commands/auth.ts';
import { listFabrics } from '../commands/fabrics.ts';
import { apiCall } from '../openapi/call.ts';
import { apiDescribe } from '../openapi/describe.ts';
import { apiList } from '../openapi/list.ts';
import { loadSpec } from '../openapi/spec.ts';
import { createApiClient } from '../runtime/client.ts';
import { loadCredentials } from '../runtime/credentials.ts';
import { usageError } from '../runtime/output.ts';
import { readSecret } from '../runtime/prompt.ts';

import type { CommandResult } from '../runtime/output.ts';

const options = {
  search: { type: 'string' },
  all: { type: 'boolean' },
  table: { type: 'boolean' },
  tag: { type: 'string' },
  param: { type: 'string', short: 'p', multiple: true },
  body: { type: 'string' },
  yes: { type: 'boolean' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
} as const;

/** Turns `brevi <group> <action> --options` into one command call. No business rules here. */
export async function route(argv: readonly string[]): Promise<CommandResult> {
  let parsed;
  try {
    parsed = parseArgs({ args: [...argv], options, allowPositionals: true, strict: true });
  } catch (error) {
    return usageError((error as Error).message);
  }

  const { positionals, values } = parsed;
  const [group, action, target] = positionals;
  if (values.version) return { exitCode: 0, stdout: version };
  if (values.help || !group) return { exitCode: 0, stdout: mainHelp };

  switch (`${group} ${action ?? ''}`.trim()) {
    case 'login':
      return login(() => readSecret('Вставте токен brv_… і натисніть Enter: '));
    case 'whoami':
      return whoami();
    case 'logout':
      return logout();
    case 'fabrics list': {
      const credentials = await loadCredentials();
      if (!credentials) return { exitCode: 1, stderr: 'Токена немає. Запустіть `brevi login`.' };
      return listFabrics(createApiClient(credentials), values);
    }
    case 'api list':
      return apiList(await loadSpec(), values);
    case 'api describe':
      return apiDescribe(await loadSpec(), target);
    case 'api call': {
      const credentials = await loadCredentials();
      if (!credentials) return { exitCode: 1, stderr: 'Токена немає. Запустіть `brevi login`.' };
      return apiCall(await loadSpec(), credentials, target, values);
    }
    default:
      return usageError(`Невідома команда: ${positionals.join(' ')}`);
  }
}
