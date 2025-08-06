import { defineConfig } from '@kubb/core';
import createSwagger from '@kubb/swagger';
import createSwaggerTs from '@kubb/swagger-ts';
import createSwaggerClient from '@kubb/swagger-client';

export default defineConfig({
  root: '.',
  input: {
    path: './openapi.yaml',
  },
  output: {
    path: './src/generated',
    clean: true,
  },
  plugins: [
    createSwagger({}),
    createSwaggerTs({
      output: {
        path: './models',
      },
    }),
    createSwaggerClient({
      output: {
        path: './client',
      },
      client: {
        importPath: '../../client',
      },
    }),
  ],
}); 