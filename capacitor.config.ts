import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Reverse-Domain nach Betreiber (Konvention wie at.gallab.loonpop)
  appId: 'at.gallab.planeten',
  appName: 'Planeten-Fusion',
  webDir: 'dist',
  // Farbe des Weltalls, sonst blitzt beim Start kurz Weiss auf.
  backgroundColor: '#070a1f',
};

export default config;
