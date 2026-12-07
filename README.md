# Inboxroad SDK for Node.js

Requires Node.js 20 or newer. The client includes TypeScript declarations and uses the built-in Fetch API.

From this checkout, install it with `npm install /path/to/inboxroad-node`. Set `INBOXROAD_API_KEY` in your environment and replace the example sender with a verified address.

```js
import { Inboxroad } from '@inboxroad/sdk';

const inboxroad = new Inboxroad();
const result = await inboxroad.send({
  from_email: 'sender@example.com',
  to_email: 'recipient@example.com',
  subject: 'Hello from Inboxroad',
  text: 'Your first email from Node.js.',
});
console.log(result.message_id);
```

The client also supports bounces, complaints, contact lists, contacts and template lookup. API errors expose `status`, `body` and `retryAfter`. The client does not retry failed sends automatically.

Run `npm test` to test against simulated responses. See the [API documentation](https://webapi.inboxroad.com/overview/) for fields and filters.
