import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src')
        }
    },
    build: {
        target: 'esnext',
        minify: 'terser',
        rollupOptions: {
            output: {
                manualChunks: {
                    'vue-vendor': ['vue', 'pinia'],
                    'animation': ['gsap']
                }
            }
        }
    },
    // 优化像素图加载
    assetsInclude: ['**/*.png', '**/*.wav', '**/*.mp3']
});
