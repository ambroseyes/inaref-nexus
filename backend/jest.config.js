/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFiles: ['<rootDir>/tests/setupEnv.ts'],
  clearMocks: true,
  // Obligatoire : tous les fichiers de test partagent la même base MySQL de test
  // (inaref_nexus_test). En parallèle, un fichier peut vider la base pendant qu'un
  // autre est en train de vérifier ses données → faux échecs aléatoires. On force donc
  // l'exécution séquentielle ici, indépendamment de la commande utilisée pour lancer jest.
  maxWorkers: 1,
};
