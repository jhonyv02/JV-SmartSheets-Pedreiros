import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Carrega variáveis de ambiente (se existirem num arquivo .env)
  const env = loadEnv(mode, '.', '');
  
  return {
    plugins: [react()],
    define: {
      // Impede erros de 'process is not defined' no navegador
      'process.env': {},
      // Injeta a chave fornecida pelo usuário. O sistema usa a do .env se existir, senão usa a sua chave fixa.
      'process.env.API_KEY': JSON.stringify(env.API_KEY || "AIzaSyD64y-rocbW3_FAgCEwhuN7B28O1jZ2F_w") 
    },
    server: {
      host: true, // Permite acesso via IP na rede local
    }
  };
});