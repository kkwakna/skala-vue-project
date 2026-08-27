import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    // Element Plus 를 전역 등록하지 않고 템플릿에 실제로 쓴 <el-*> 만 번들에 포함시킨다.
    // 스타일도 해당 컴포넌트 것만 따라 들어온다.
    // ElMessage 처럼 스크립트에서 호출하는 API 는 자동 주입 시 ESLint 가 no-undef 로 잡으므로
    // 파일에서 직접 import 한다.
    Components({ resolvers: [ElementPlusResolver()] }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
