import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
  },
  resolve: {
    alias: {
      '@shared': '/mnt/d/project/ai-chatbot-assistant/shared',
    },
  },
});
