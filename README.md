# sdk-error-catalog

Structured API error taxonomy serializing to RFC-9457 Problem Details with HTTP status mapping and custom codes. Written in TypeScript for TypeScript SDK primitives, auth, telemetry, and developer tooling, it runs locally and is fully testable offline with Vitest.

## Problem

Ad-hoc error strings leak internals and confuse clients. A catalog maps stable codes to statuses/titles and serializes RFC-9457 problems consistently.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { defaultCatalog } from './src/index';
const catalog = defaultCatalog();
const problem = catalog.toProblem('not_found', 'User 42 missing');
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Definitions carry `code/status/title/type`. `ApiError` extends `Error` with `toProblem()` merging detail/instance/extras; unknown codes degrade safely to 500.

## Usage

```ts
throw catalog.create('validation_failed', 'email is invalid', { field: 'email' });
```

## License

Apache-2.0. See [LICENSE](LICENSE).
