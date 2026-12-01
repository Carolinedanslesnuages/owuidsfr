# Relecture : Écran de conversation de base

**Branche :** story/2-ecran-de-conversation-de-base
**Story :** En tant qu'agent public utilisateur du chat, je veux écrire une question et lire la réponse de l'assistant dans une page de conversation aux couleurs du DSFR, afin de dialoguer avec l'assistant dans une interface administrative cohérente. Hypothèse : les réponses arrivent depuis le serveur Open WebUI existant. Issue de #1 (découpage).

## Critères d'acceptation
- [x] Envoi avec le bouton — `front/src/views/__tests__/ConversationView.spec.ts` « envoie le message avec le bouton et affiche la réponse sous la question »
- [x] Envoi avec la touche Entrée — même fichier « envoie le message avec la touche Entrée (envoi du formulaire) » (Entrée envoie le formulaire ; le test déclenche cet envoi)
- [x] Réponse affichée sous le message — même test que le bouton ; `api/test/conversation.e2e.spec.ts` « renvoie la réponse du serveur Open WebUI »
- [x] Erreur claire et possibilité de réessayer — `ConversationView.spec.ts` « affiche une erreur claire si le serveur ne répond pas, puis permet de réessayer » ; `api/test/conversation.e2e.spec.ts` « répond 502… »
- [x] Réponses depuis Open WebUI — `api/test/conversation.e2e.spec.ts` (serveur simulé, clé envoyée côté serveur uniquement)
- Autres : message vide refusé (API et écran), logique de la conversation (`front/src/stores/__tests__/conversation.spec.ts`).

## Accessibilité (RGAA)
Contrôle automatique (axe-core) : aucune violation, états testés : page vide, puis erreur affichée.
Vérifications manuelles (thèmes touchés uniquement) :
- [x] Un seul h1, titres sans saut (h1, h2) ; titre de page inchangé (thèmes 8, 9)
- [x] Champ avec étiquette visible liée, marqué obligatoire (thème 11)
- [x] Bouton à l'intitulé explicite ; erreur dite par un texte et une alerte, pas par la couleur seule (thèmes 3, 11)
- [x] Réponse et erreur annoncées (role="status", role="alert") (thème 7)
- [ ] **À vérifier par un humain** : titre de page (`<title>`) encore générique, à préciser pour cet écran
- [ ] **À vérifier par un humain** : annonce vocale de l'alerte et de l'état « rédige sa réponse » avec un lecteur d'écran
- [ ] **À vérifier par un humain** : navigation clavier, focus visible, affichage à 320 px et zoom 200 %
- [ ] **À vérifier par un humain** : l'envoi par Entrée dans le navigateur réel

## Périmètre
Fichiers modifiés : API (configuration, client Open WebUI, route, exemple de variables), front (écran, store, service, routeur), tests. Retiré car remplacé : la page d'accueil provisoire et son test. Dépendances ajoutées : aucune.
À traiter séparément : ajouter la nouvelle page à la liste du contrôle d'accessibilité en CI (dossier réservé aux développeurs) ; la page d'accueil étant remplacée, la conversation est servie sur « / ».

## État partagé
Store Pinia `conversation` : la conversation en cours est lue par l'écran et pourra servir à l'historique (#4). Non conservée au rechargement.

## À vérifier en priorité par le développeur
- Variables serveur à renseigner : OPEN_WEBUI_URL, OPEN_WEBUI_API_KEY, OPEN_WEBUI_MODELE (clé jamais exposée au navigateur).
- Format d'appel supposé : `POST {url}/api/chat/completions` (compatible OpenAI), un seul modèle, sans flux, délai maximum 60 s.
- Aucune authentification de l'utilisateur ici (prévue en #3) : la route est ouverte.

## Résultat du contrôle final
- Tests : API 18 réussis, front tous réussis (dont 1 test d'accessibilité) — code de retour 0
- Lint : code de retour 0
- Compilation : code de retour 0
- Anti-fuite (gitleaks) : aucun secret
