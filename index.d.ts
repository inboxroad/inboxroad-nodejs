export type Query = Record<string, string | number | boolean | readonly (string | number | boolean)[] | null | undefined>;
export type Data = Record<string, unknown>;
export type Page = { results: Data[]; count?: number; next?: string | null; previous?: string | null };
export type Attachment = { filename: string; mime_type: string; file_data: string };
export type Message = {
  from_email: string;
  to_email: string;
  from_name?: string;
  to_name?: string;
  subject?: string;
  reply_to_email?: string;
  reply_to_name?: string;
  cc?: string[];
  bcc?: string[];
  headers?: Record<string, string>;
  attachments?: Attachment[];
} & ({ text: string; html?: string } | { text?: string; html: string });

export class InboxroadError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly retryAfter: string | null;
}

export class Inboxroad {
  constructor(options?: { apiKey?: string; baseURL?: string; timeout?: number; fetch?: typeof globalThis.fetch });
  send(message: Message): Promise<{ message_id: string }>;
  bounces(query?: Query): Promise<Page>;
  complaints(query?: Query): Promise<Page>;
  contactLists(query?: Query): Promise<Page>;
  contactList(id: string): Promise<Data>;
  createContactList(list: Data & { label: string; color: string }): Promise<Data>;
  contacts(listId: string, query?: Query): Promise<Page>;
  createContact(listId: string, contact: Data & { email: string }): Promise<Data>;
  emailTemplates(query?: Query): Promise<Data[]>;
  emailTemplateUsage(id: string): Promise<Data>;
}
