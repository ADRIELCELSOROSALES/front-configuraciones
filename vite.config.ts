import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({ base: '/front-configuraciones/', plugins: [react()], server: { port: 5180 } });
