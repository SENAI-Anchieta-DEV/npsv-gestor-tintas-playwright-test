import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, 
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL || 'https://npsv-gestor-tintas-front-ba401.web.app', 
    trace: 'on',
    screenshot: 'only-on-failure',
    video: 'on',
    headless: true, // Pode alterar para false se quiser ver o browser durante os testes
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    viewport: null,
    launchOptions: { 
      args: ['--start-maximized'], 
      slowMo: 1000
    }
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});