import test from 'node:test';
import assert from 'node:assert/strict';
import { Inboxroad, InboxroadError } from './index.js';

test('sends one authenticated JSON request and exposes the message ID', async () => {
  const message = { from_email: 'from@example.com', to_email: 'to@example.com', text: 'Hello' };
  const client = new Inboxroad({ apiKey: 'test', fetch: async (url, options) => {
    assert.equal(url.pathname, '/api/v1/messages');
    assert.equal(options.headers['X-API-Key'], 'test');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(JSON.parse(options.body), message);
    return Response.json({ message_id: 'sample' });
  } });
  assert.equal((await client.send(message)).message_id, 'sample');
});

test('encodes path parameters and repeats filters', async () => {
  const requests = [];
  const client = new Inboxroad({ apiKey: 'test', fetch: async (url) => {
    requests.push(url);
    return Response.json([]);
  } });
  await client.contacts('list/one');
  await client.emailTemplates({ categories: ['transactional', 'newsletters'] });
  assert.equal(requests[0].pathname, '/api/v2/contacts-lists/list%2Fone/contacts/');
  assert.deepEqual(requests[1].searchParams.getAll('categories'), ['transactional', 'newsletters']);
});

test('preserves rate-limit metadata without retrying', async () => {
  let calls = 0;
  const client = new Inboxroad({ apiKey: 'test', fetch: async () => {
    calls += 1;
    return Response.json({ detail: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '8' } });
  } });
  await assert.rejects(client.bounces(), (error) => error instanceof InboxroadError &&
    error.status === 429 && error.retryAfter === '8' && error.body.detail === 'Too many requests');
  assert.equal(calls, 1);
});
