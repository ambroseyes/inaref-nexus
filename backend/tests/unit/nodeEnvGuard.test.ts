import { explicitNodeEnvProblem } from '@/config/nodeEnvGuard';

describe('explicitNodeEnvProblem', () => {
  test('refuse le code compilé sans NODE_ENV', () => {
    expect(explicitNodeEnvProblem(undefined, '/app/dist/config/env.js')).toMatch(/NODE_ENV/);
    expect(explicitNodeEnvProblem('  ', '/app/dist/config/env.js')).toMatch(/NODE_ENV/);
  });

  test('accepte le code compilé avec NODE_ENV explicite', () => {
    expect(explicitNodeEnvProblem('production', '/app/dist/config/env.js')).toBeNull();
  });

  test('ne gêne pas le développement ni les tests (sources .ts)', () => {
    expect(explicitNodeEnvProblem(undefined, '/app/src/config/env.ts')).toBeNull();
  });
});
