export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  [key: string]: unknown;
}

export interface ErrorDefinition {
  code: string;
  status: number;
  title: string;
  type?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly type: string;
  readonly detail?: string;
  readonly extras: Record<string, unknown>;

  constructor(def: ErrorDefinition, detail?: string, extras: Record<string, unknown> = {}) {
    super(detail ?? def.title);
    this.name = 'ApiError';
    this.status = def.status;
    this.code = def.code;
    this.type = def.type ?? `https://api.example.test/problems/${def.code}`;
    this.detail = detail;
    this.extras = extras;
  }

  toProblem(instance?: string): ProblemDetails {
    return {
      type: this.type,
      title: this.message,
      status: this.status,
      ...(this.detail ? { detail: this.detail } : {}),
      ...(instance ? { instance } : {}),
      code: this.code,
      ...this.extras,
    };
  }
}

const TEXT_TITLES: Record<number, string> = {
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found',
  409: 'Conflict', 422: 'Unprocessable Content', 429: 'Too Many Requests',
  500: 'Internal Server Error', 503: 'Service Unavailable',
};

export class ErrorCatalog {
  private defs = new Map<string, ErrorDefinition>();

  constructor(definitions: ErrorDefinition[] = []) {
    for (const def of definitions) this.register(def);
  }

  register(def: ErrorDefinition): this {
    if (!def.code) throw new Error('error definition requires a code');
    this.defs.set(def.code, def);
    return this;
  }

  get(code: string): ErrorDefinition | undefined {
    return this.defs.get(code);
  }

  create(code: string, detail?: string, extras: Record<string, unknown> = {}): ApiError {
    const def = this.defs.get(code);
    if (!def) {
      return new ApiError({ code, status: 500, title: 'Internal Server Error' }, detail, extras);
    }
    return new ApiError(def, detail, extras);
  }

  statusFor(code: string): number {
    return this.defs.get(code)?.status ?? 500;
  }

  codes(): string[] {
    return [...this.defs.keys()].sort();
  }

  toProblem(code: string, detail?: string, extras: Record<string, unknown> = {}, instance?: string): ProblemDetails {
    return this.create(code, detail, extras).toProblem(instance);
  }
}

export function defaultCatalog(): ErrorCatalog {
  return new ErrorCatalog([
    { code: 'validation_failed', status: 422, title: 'Validation failed' },
    { code: 'unauthenticated', status: 401, title: 'Authentication required' },
    { code: 'forbidden', status: 403, title: 'Forbidden' },
    { code: 'not_found', status: 404, title: 'Resource not found' },
    { code: 'conflict', status: 409, title: 'Conflict' },
    { code: 'rate_limited', status: 429, title: 'Rate limited' },
  ]);
}

export function titleForStatus(status: number): string {
  return TEXT_TITLES[status] ?? 'Error';
}
