import './assets/index.css';

import { createApp } from 'vue';
import { retrieveLaunchParams } from '@tma.js/sdk-vue';

import App from './App.vue';
import router from './router';
import { errorHandler } from './errorHandler';
import { init } from './init';
import { TonConnectUIPlugin } from './tonconnect';
import { publicUrl } from './helperts/publicUrl';

// Mock the environment in case, we are outside Telegram.
// import './mockEnv';

let launchParams: any = {};
let platform = 'android';
let debug = import.meta.env.DEV;

try {
  launchParams = retrieveLaunchParams();
  platform = launchParams.tgWebAppPlatform || 'android';
  debug = (launchParams.tgWebAppStartParam || '').includes('debug') || import.meta.env.DEV;
  console.log('[Mini App] Launch params retrieved:', launchParams);
} catch (e) {
  console.error('[Mini App] Failed to retrieve launch params:', e);
}

// Configure all application dependencies.
init({
  debug,
  eruda: debug && ['ios', 'android'].includes(platform),
  mockForMacOS: platform === 'macos',
})
  .then(() => {
    console.log('[Mini App] Init completed, mounting app...');
    const app = createApp(App);
    app.config.errorHandler = errorHandler;
    app.use(router);
    app.use(TonConnectUIPlugin, { manifestUrl: publicUrl('tonconnect-manifest.json') });
    app.mount('#app');
    console.log('[Mini App] App mounted!');
  })
  .catch((e) => {
    console.error('[Mini App] Init failed:', e);
    // Mount app anyway even if init fails
    const app = createApp(App);
    app.use(router);
    app.mount('#app');
    console.log('[Mini App] App mounted (fallback)!');
  });
