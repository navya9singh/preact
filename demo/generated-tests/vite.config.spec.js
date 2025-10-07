import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import path from 'node:path';
// Mock vite module
vi.mock('vite', () => ({
    defineConfig: vi.fn((config) => config)
}));
describe('vite.config.js', () => {
    let originalDirname;
    let mockDefineConfig;
    beforeEach(() => {
        originalDirname = global.__dirname;
        global.__dirname = '/test/project';
        mockDefineConfig = vi.fn((config) => config);
        vi.doMock('vite', () => ({
            defineConfig: mockDefineConfig
        }));
    });
    afterEach(() => {
        global.__dirname = originalDirname;
        vi.resetAllMocks();
        vi.clearAllMocks();
    });
    it('should import defineConfig from vite successfully', async () => {
        const { defineConfig } = await import('vite');
        expect(defineConfig).toBeDefined();
        expect(typeof defineConfig).toBe('function');
    });
    it('should create a valid vite configuration with defineConfig', async () => {
        // Dynamically import the config
        const configModule = await import('../vite.config.js');
        expect(mockDefineConfig).toHaveBeenCalledTimes(1);
        expect(configModule.default).toBeDefined();
    });
    it('should exclude preact-router from optimizeDeps', async () => {
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        expect(config.optimizeDeps).toBeDefined();
        expect(config.optimizeDeps.exclude).toContain('preact-router');
    });
    it('should have correct optimizeDeps exclude configuration', async () => {
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        const expectedExcludes = [
            'preact',
            'preact/compat',
            'preact/debug',
            'preact/hooks',
            'preact/devtools',
            'preact/jsx-runtime',
            'preact/jsx-dev-runtime',
            'preact-router',
            'react',
            'react-dom'
        ];
        expectedExcludes.forEach(pkg => {
            expect(config.optimizeDeps.exclude).toContain(pkg);
        });
    });
    it('should configure resolve aliases correctly', async () => {
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        expect(config.resolve).toBeDefined();
        expect(config.resolve.alias).toBeDefined();
        expect(config.resolve.alias.react).toBeDefined();
        expect(config.resolve.alias['react-dom']).toBeDefined();
        expect(config.resolve.alias.preact).toBeDefined();
    });
    it('should configure esbuild jsx settings for preact', async () => {
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        expect(config.esbuild).toBeDefined();
        expect(config.esbuild.jsx).toBe('automatic');
        expect(config.esbuild.jsxImportSource).toBe('preact');
    });
    it('should handle path resolution correctly', async () => {
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        // Verify that path-based aliases are strings
        Object.values(config.resolve.alias).forEach(aliasPath => {
            expect(typeof aliasPath).toBe('string');
            expect(aliasPath).toBeTruthy();
        });
    });
    it('should create valid path aliases using resolvePkg helper', async () => {
        // Test the resolvePkg function behavior indirectly through config
        global.__dirname = '/mock/project';
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        // Verify preact alias points to a valid path structure
        expect(config.resolve.alias.preact).toMatch(/src\/index\.js$/);
        expect(config.resolve.alias['preact/hooks']).toMatch(/hooks\/src\/index\.js$/);
    });
    it('should handle __dirname correctly in path resolution', async () => {
        const testDirname = '/test/custom/path';
        global.__dirname = testDirname;
        // Clear module cache to force re-evaluation
        delete require.cache[require.resolve('../vite.config.js')];
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        // All paths should be based on the parent of __dirname
        Object.values(config.resolve.alias).forEach(aliasPath => {
            if (typeof aliasPath === 'string') {
                expect(aliasPath).toMatch(new RegExp(path.dirname(testDirname)));
            }
        });
    });
    it('should maintain consistent configuration structure', async () => {
        const configModule = await import('../vite.config.js');
        const config = configModule.default;
        // Verify top-level structure
        expect(config).toHaveProperty('optimizeDeps');
        expect(config).toHaveProperty('resolve');
        expect(config).toHaveProperty('esbuild');
        // Verify nested structure
        expect(config.optimizeDeps).toHaveProperty('exclude');
        expect(config.resolve).toHaveProperty('alias');
        expect(Array.isArray(config.optimizeDeps.exclude)).toBe(true);
        expect(typeof config.resolve.alias).toBe('object');
    });
});
