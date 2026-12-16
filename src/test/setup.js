import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Démonte les composants entre deux tests (pas de variables globales de test, imports explicites).
afterEach(() => cleanup());
