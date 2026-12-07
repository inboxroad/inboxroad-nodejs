export class InboxroadError extends Error {
  constructor(status, body, retryAfter) {
    super(`Inboxroad API returned HTTP ${status}`);
    this.name = 'InboxroadError';
    this.status = status;
    this.body = body;
    this.retryAfter = retryAfter;
  }
}

export class Inboxroad {
  #apiKey;
  #baseURL;
  #timeout;
  #fetch;

  constructor({ apiKey = process.env.INBOXROAD_API_KEY, baseURL = 'https://webapi.inboxroad.com', timeout = 30000, fetch: fetchImpl = globalThis.fetch } = {}) {
    if (!apiKey?.trim()) throw new TypeError('An Inboxroad API key is required.');
    this.#apiKey = apiKey;
    this.#baseURL = new URL(baseURL);
    this.#timeout = timeout;
    this.#fetch = fetchImpl;
  }

  send(message) {
    return this.#request('POST', '/api/v1/messages', undefined, message);
  }

  bounces(query) {
    return this.#request('GET', '/api/v1/bounces', query);
  }

  complaints(query) {
    return this.#request('GET', '/api/v1/fbl', query);
  }

  contactLists(query) {
    return this.#request('GET', '/api/v2/contacts-lists/', query);
  }

  contactList(id) {
    return this.#request('GET', `/api/v2/contacts-lists/${encodeURIComponent(id)}/`);
  }

  createContactList(list) {
    return this.#request('POST', '/api/v2/contacts-lists/', undefined, list);
  }

  contacts(listId, query) {
    return this.#request('GET', `/api/v2/contacts-lists/${encodeURIComponent(listId)}/contacts/`, query);
  }

  createContact(listId, contact) {
    return this.#request('POST', `/api/v2/contacts-lists/${encodeURIComponent(listId)}/contacts/`, undefined, contact);
  }

  async emailTemplates(query) {
    const response = await this.#request('GET', '/api/v2/email-templates/', query);
    return Array.isArray(response) ? response : (response?.results ?? []);
  }

  emailTemplateUsage(id) {
    return this.#request('GET', `/api/v2/email-templates/${encodeURIComponent(id)}/usage/`);
  }

  async #request(method, path, query, body) {
    const url = new URL(path, this.#baseURL);
    for (const [name, value] of Object.entries(query ?? {})) {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item != null) url.searchParams.append(name, String(item));
      }
    }

    const headers = { 'X-API-Key': this.#apiKey, Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await this.#fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(this.#timeout),
    });

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        if (response.ok) throw new Error('Inboxroad returned an invalid JSON response.');
        data = text;
      }
    }
    if (!response.ok) throw new InboxroadError(response.status, data, response.headers.get('Retry-After'));
    return data;
  }
}
