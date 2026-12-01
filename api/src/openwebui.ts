export type FonctionFetch = typeof fetch;

export interface ConfigurationOpenWebUi {
  /** Adresse du serveur Open WebUI, sans barre finale. */
  adresse: string;
  /** Clé d'accès, gardée côté serveur : jamais renvoyée au navigateur. */
  cle: string;
  /** Modèle par défaut (un seul pour l'instant). */
  modele: string;
  fonctionFetch?: FonctionFetch;
}

const DELAI_MAXIMUM_MS = 60_000;

export class ErreurOpenWebUi extends Error {}

function extraireTexte(corps: unknown): string | undefined {
  if (typeof corps !== 'object' || corps === null) return undefined;
  const choix = (corps as { choices?: unknown }).choices;
  if (!Array.isArray(choix)) return undefined;
  const message = (choix[0] as { message?: { content?: unknown } } | undefined)?.message;
  return typeof message?.content === 'string' ? message.content : undefined;
}

/** Envoie la question au serveur Open WebUI et renvoie le texte de la réponse. */
export async function demanderReponse(question: string, configuration: ConfigurationOpenWebUi): Promise<string> {
  const fonctionFetch = configuration.fonctionFetch ?? fetch;
  let reponse: Response;
  try {
    reponse = await fonctionFetch(`${configuration.adresse}/api/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${configuration.cle}` },
      body: JSON.stringify({
        model: configuration.modele,
        messages: [{ role: 'user', content: question }],
        stream: false,
      }),
      signal: AbortSignal.timeout(DELAI_MAXIMUM_MS),
    });
  } catch {
    throw new ErreurOpenWebUi('Le serveur Open WebUI ne répond pas');
  }
  if (!reponse.ok) throw new ErreurOpenWebUi(`Open WebUI a répondu ${reponse.status}`);
  const texte = extraireTexte(await reponse.json().catch(() => undefined));
  if (texte === undefined) throw new ErreurOpenWebUi('Réponse Open WebUI inattendue');
  return texte;
}
