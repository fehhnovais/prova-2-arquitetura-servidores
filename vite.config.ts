import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  root: 'resources',
  plugins: [react()],
  build: {
    outDir: '../public',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        login: resolve(__dirname, 'resources/login.html'),
        users: resolve(__dirname, 'resources/users.html'),
        me: resolve(__dirname, 'resources/me.html'),
        picture: resolve(__dirname, 'resources/picture.html'),
        'my-doctor': resolve(__dirname, 'resources/my-doctor.html'),
        specialties: resolve(__dirname, 'resources/specialties.html'),
        doctors: resolve(__dirname, 'resources/doctors.html'),
        enroll: resolve(__dirname, 'resources/enroll.html'),
        search: resolve(__dirname, 'resources/search.html'),
        chat: resolve(__dirname, 'resources/chat.html'),
      },
    },
  },
})
