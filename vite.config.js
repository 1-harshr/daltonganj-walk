import {defineConfig} from 'vite';
export default defineConfig({base:'./',server:{port:5199,strictPort:true,fs:{strict:false}},build:{target:'esnext',chunkSizeWarningLimit:2000}});
