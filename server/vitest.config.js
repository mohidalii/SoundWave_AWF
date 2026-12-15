/*
* FILE : vitest.config.js
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping chien, najaf ali
* FIRST VERSION : 2026-12-14
* DESCRIPTION :
* Settings for the automated API tests run with "npm test".
* The JWT secret here is only for tests, it is NOT the real one.
*/

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      JWT_SECRET: 'test-secret',
    },
  },
});