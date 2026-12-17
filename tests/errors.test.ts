import { describe, expect, it } from 'vitest';
import { ApiError, defaultCatalog, titleForStatus } from '../src/index';

describe('ErrorCatalog', () => {
  it('maps codes to statuses and problem details', () => {
    const catalog = defaultCatalog();
    expect(catalog.statusFor('not_found')).toBe(404);
    const problem = catalog.toProblem('validation_failed', 'email is invalid', { field: 'email' }, '/users');
    expect(problem.status).toBe(422);
    expect(problem.code).toBe('validation_failed');
    expect(problem.detail).toBe('email is invalid');
    expect(problem.instance).toBe('/users');
    expect(problem.type).toContain('validation_failed');
  });

  it('unknown codes fall back to 500 ApiError', () => {
    const catalog = defaultCatalog();
    const err = catalog.create('mystery');
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(500);
    expect(titleForStatus(404)).toBe('Not Found');
    expect(titleForStatus(599)).toBe('Error');
  });

  it('registers custom definitions', () => {
    const catalog = defaultCatalog();
    catalog.register({ code: 'teapot', status: 418, title: "I'm a teapot" });
    expect(catalog.codes()).toContain('teapot');
  });
});
