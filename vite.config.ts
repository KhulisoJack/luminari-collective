import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({build:{target:'es2022'},plugins:[react(),tailwind()],ssr:{noExternal:['framer-motion','lucide-react']}})
