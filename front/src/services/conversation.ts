/** Envoie une question à l'API et renvoie le texte de la réponse de l'assistant. */
export async function envoyerMessage(message: string): Promise<string> {
  const reponse = await fetch('/api/conversation/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  })
  if (!reponse.ok) throw new Error(`Réponse ${reponse.status}`)
  const corps: unknown = await reponse.json()
  const texteReponse = (corps as { reponse?: unknown }).reponse
  if (typeof texteReponse !== 'string') throw new Error('Réponse inattendue')
  return texteReponse
}
