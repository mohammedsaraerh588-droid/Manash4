import '@testing-library/jest-dom';
import { jest } from '@jest/globals';

jest.useFakeTimers({
  doNotFake: ['performance'],
});

global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
  log: jest.fn(),
};

export {};
