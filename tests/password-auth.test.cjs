const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

function auth(signIn, signUp) {
  const source = readFileSync(`${__dirname}/../src/context/DatabaseContext.js`, 'utf8');
  const start = source.indexOf('  const signInOrCreate = async');
  const end = source.indexOf('  const loginWithGoogle = async', start);
  const calls = [];
  const context = { MIN_PASSWORD_LENGTH: 5, supabase: { auth: {
    signInWithPassword: async args => { calls.push(['password', args]); return signIn; },
    signUp: async args => { calls.push(['signup', args]); return signUp; },
  } } };
  vm.createContext(context);
  vm.runInContext(source.slice(start, end) + '\nthis.run = signInOrCreate;', context);
  return { run: context.run, calls };
}

test('existing password sign-in never sends signup or a magic link', async () => {
  const a = auth({ data: { session: { user: {} } } });
  assert.equal((await a.run(' buyer@example.org ', 'secret')).success, true);
  assert.equal(a.calls.length, 1);
  assert.equal(a.calls[0][1].email, 'buyer@example.org');
});
test('new password accounts continue immediately when confirmation is disabled', async () => {
  const a = auth({ error: { code: 'invalid_credentials' } }, { data: { session: { user: {} } } });
  const result = await a.run('new@example.org', 'secret');
  assert.equal(result.success, true); assert.equal(result.created, true);
  assert.equal(a.calls[1][1].password, 'secret');
  assert.equal(a.calls[1][1].options?.emailRedirectTo, undefined);
});
test('unconfirmed existing accounts do not trigger repeated confirmation emails', async () => {
  const a = auth({ error: { code: 'email_not_confirmed' } });
  assert.equal((await a.run('buyer@example.org', 'secret')).code, 'confirm-email');
  assert.equal(a.calls.length, 1);
});
test('an absent session never becomes an authenticated checkout', async () => {
  const a = auth({ error: { code: 'invalid_credentials' } }, { data: { user: { identities: [{ id: 'new' }] } } });
  const result = await a.run('new@example.org', 'secret');
  assert.equal(result.success, false); assert.equal(result.code, 'confirm-email');
});
test('short passwords cannot submit auth requests', async () => {
  const a = auth();
  assert.equal((await a.run('buyer@example.org', '1234')).code, 'short');
  assert.equal(a.calls.length, 0);
});
