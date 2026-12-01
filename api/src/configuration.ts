import type { ConfigurationOpenWebUi } from './openwebui.ts';

/** Lit l'accès à Open WebUI dans l'environnement du serveur (jamais dans le navigateur). */
export function lireConfigurationOpenWebUi(environnement: NodeJS.ProcessEnv = process.env): ConfigurationOpenWebUi {
  return {
    adresse: (environnement.OPEN_WEBUI_URL ?? 'http://localhost:8080').replace(/\/+$/, ''),
    cle: environnement.OPEN_WEBUI_API_KEY ?? '',
    modele: environnement.OPEN_WEBUI_MODELE ?? 'default',
  };
}
