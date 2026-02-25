import { defineConfig } from 'vitest/config';
export default defineConfig({
    test: {
        environment: 'node',
        globals: true,
    },
    resolve: {
        alias: {
            '@shared': '/mnt/d/project/ai-chatbot-assistant/shared',
        },
    },
});
//# sourceMappingURL=vitest.config.js.map