import { Router } from 'express';
import { demanderReponse, type ConfigurationOpenWebUi } from '../openwebui.ts';

const LONGUEUR_MAXIMUM_MESSAGE = 4000;

/** Route de conversation : POST /api/conversation/messages { message } → { reponse }. */
export function routeConversation(configuration: ConfigurationOpenWebUi): Router {
  const routeur = Router();

  routeur.post('/messages', async (requete, reponse) => {
    const message: unknown = (requete.body as { message?: unknown } | undefined)?.message;
    if (typeof message !== 'string' || message.trim() === '') {
      reponse.status(400).json({ erreur: 'Le message est obligatoire' });
      return;
    }
    if (message.length > LONGUEUR_MAXIMUM_MESSAGE) {
      reponse.status(400).json({ erreur: `Le message ne doit pas dépasser ${LONGUEUR_MAXIMUM_MESSAGE} caractères` });
      return;
    }
    try {
      const texteReponse = await demanderReponse(message.trim(), configuration);
      reponse.json({ reponse: texteReponse });
    } catch (erreur) {
      console.error(erreur);
      reponse.status(502).json({ erreur: "Le serveur de l'assistant ne répond pas" });
    }
  });

  return routeur;
}
