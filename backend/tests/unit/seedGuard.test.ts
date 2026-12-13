import { seedRefusal } from '@/lib/seedGuard';

describe('seedRefusal', () => {
  test('refuse en production par défaut', () => {
    expect(seedRefusal('production', undefined)).toMatch(/ALLOW_PRODUCTION_SEED=1/);
    expect(seedRefusal('production', 'true')).not.toBeNull();
    expect(seedRefusal('production', '')).not.toBeNull();
  });

  test('autorise en production avec ALLOW_PRODUCTION_SEED=1', () => {
    expect(seedRefusal('production', '1')).toBeNull();
  });

  test('autorise en développement et en test', () => {
    expect(seedRefusal('development', undefined)).toBeNull();
    expect(seedRefusal(undefined, undefined)).toBeNull();
    expect(seedRefusal('test', undefined)).toBeNull();
  });
});
