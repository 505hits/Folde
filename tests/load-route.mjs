import { readFile } from 'node:fs/promises';
const moduleUrl = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
let sequence = 0;

export async function loadRoute(file, db) {
  const key = `__foldeTest${sequence++}`;
  globalThis[key] = db;
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
  const client = moduleUrl(`export const createClient = () => globalThis.${key};`);
  const databaseSource = (await readFile(new URL('../src/lib/server-database.js', import.meta.url), 'utf8')).replace("'@supabase/supabase-js'", JSON.stringify(client));
  const dbUrl = moduleUrl(databaseSource);
  const seatingUrl = moduleUrl(await readFile(new URL('../src/lib/seating.mjs', import.meta.url), 'utf8'));
  const securityUrl = moduleUrl((await readFile(new URL('../src/lib/request-security.js', import.meta.url), 'utf8')).replace("'botid/server'", JSON.stringify(moduleUrl('export const checkBotId = async () => ({isBot:false});'))));
  const imageUrl = moduleUrl(await readFile(new URL('../src/lib/image-file.mjs', import.meta.url), 'utf8'));
  const aiAccessUrl = moduleUrl((await readFile(new URL('../src/lib/ai-access.js', import.meta.url), 'utf8')).replace("'./request-security'", JSON.stringify(securityUrl)).replace("'./server-database'", JSON.stringify(dbUrl)));
  const creditsUrl = moduleUrl((await readFile(new URL('../src/lib/ai-credits.js', import.meta.url), 'utf8')).replaceAll("'@/lib/server-database'", JSON.stringify(dbUrl)));
  const nextUrl = moduleUrl('export const NextResponse = Response;');
  const affiliateUrl = moduleUrl(await readFile(new URL('../src/lib/affiliate.mjs', import.meta.url), 'utf8'));
  const emailUrl = moduleUrl((await readFile(new URL('../src/lib/affiliate-email.js', import.meta.url), 'utf8')).replaceAll("'@/lib/affiliate.mjs'", JSON.stringify(affiliateUrl)));
  const saleUrl = moduleUrl((await readFile(new URL('../src/lib/affiliate-sale.js', import.meta.url), 'utf8')).replaceAll("'@/lib/server-database'", JSON.stringify(dbUrl)).replaceAll("'@/lib/affiliate.mjs'", JSON.stringify(affiliateUrl)).replaceAll("'@/lib/affiliate-email'", JSON.stringify(emailUrl)));
  const scratchUrl = moduleUrl(await readFile(new URL('../src/lib/scratch-designs.mjs', import.meta.url), 'utf8'));
  let source = await readFile(new URL(`../src/${file}`, import.meta.url), 'utf8');
  source = source.replaceAll("'@/lib/server-database'", JSON.stringify(dbUrl)).replaceAll("'@/lib/seating.mjs'", JSON.stringify(seatingUrl));
  source = source.replaceAll("'@/lib/request-security'", JSON.stringify(securityUrl)).replaceAll("'@/lib/image-file.mjs'", JSON.stringify(imageUrl));
  source = source.replaceAll("'@/lib/ai-access'", JSON.stringify(aiAccessUrl)).replaceAll("'@/lib/ai-credits'", JSON.stringify(creditsUrl)).replaceAll("'next/server'", JSON.stringify(nextUrl));
  source = source.replaceAll("'@/lib/affiliate-sale'", JSON.stringify(saleUrl)).replaceAll("'@/lib/affiliate-email'", JSON.stringify(emailUrl)).replaceAll("'@/lib/affiliate.mjs'", JSON.stringify(affiliateUrl));
  source = source.replaceAll("'@/lib/scratch-designs.mjs'", JSON.stringify(scratchUrl));
  return import(moduleUrl(`${source}\n// test ${key}`));
}

export function mockDatabase(responses = [], user = { id: 'owner', email: 'owner@example.org', email_confirmed_at: '2026-01-01' }) {
  const calls = [];
  return {
    calls,
    rpc(name, args) {
      calls.push({ table: name, operation: 'rpc', value: args });
      return Promise.resolve(responses.length ? responses.shift() : { data: null, error: { message: `Unexpected rpc ${name}` } });
    },
    auth: { getUser: async token => ({ data: { user: token === 'valid' ? user : null }, error: token === 'valid' ? null : new Error('Invalid session') }) },
    from(table) {
      const call = { table, operation: 'select', filters: [] }; calls.push(call);
      const builder = {
        select() { return builder; },
        insert(value) { call.operation = 'insert'; call.value = value; return builder; },
        update(value) { call.operation = 'update'; call.value = value; return builder; },
        delete() { call.operation = 'delete'; return builder; },
        eq(key, value) { call.filters.push([key, value]); return builder; },
        limit() { return builder; },
        is(key, value) { call.filters.push([key, value]); return builder; },
        order() { return builder; }, maybeSingle() { return builder; }, single() { return builder; },
        then(resolve, reject) {
          if (!responses.length) return Promise.reject(new Error(`Unexpected query ${table}/${call.operation}`)).then(resolve, reject);
          return Promise.resolve(responses.shift()).then(resolve, reject);
        },
      };
      return builder;
    },
  };
}
export function request(body, method = 'POST', token = 'valid', query = '') {
  return new Request(`http://localhost/api/test${query}`, { method, ...(body ? { body: JSON.stringify(body) } : {}), headers: token ? { authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : {} });
}
export const order = { id: 'order-1', slug: 'couple', user_email: 'owner@example.org', paid: true, status: 'Live', updated_at:'2026-01-01T00:00:00.123456+00:00', details: { partner1: 'Alice', publishedData: { partner1: 'Alice' } } };
export const ok = data => ({ data, error: null });
export const failure = { data: null, error: { message: 'Database refused operation' } };
