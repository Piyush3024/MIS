import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api":{
        target: "http://localhost:5000",
      }
    }
  }
})

// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     proxy: {
//       "/api": {
//         target: "http://localhost:5000",
//       }
//     }
//   },
//   optimizeDeps: {
//     exclude: ['@mapbox/node-pre-gyp', 'mock-aws-s3', 'aws-sdk', 'nock']
//   },
//   build: {
//     rollupOptions: {
//       external: ['@mapbox/node-pre-gyp', 'mock-aws-s3', 'aws-sdk', 'nock']
//     }
//   }
// })