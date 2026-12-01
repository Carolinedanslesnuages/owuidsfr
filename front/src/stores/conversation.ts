import { ref } from 'vue'
import { defineStore } from 'pinia'
import { envoyerMessage } from '@/services/conversation'

export interface MessageConversation {
  identifiant: number
  auteur: 'utilisateur' | 'assistant'
  texte: string
}

/** Conversation en cours (non conservée au rechargement : l'historique viendra plus tard). */
export const useConversationStore = defineStore('conversation', () => {
  const messages = ref<MessageConversation[]>([])
  const reponseEnAttente = ref(false)
  const erreurEnvoi = ref(false)
  let questionEnEchec = ''
  let prochainIdentifiant = 1

  function ajouterMessage(auteur: MessageConversation['auteur'], texte: string) {
    messages.value.push({ identifiant: prochainIdentifiant++, auteur, texte })
  }

  async function demanderReponse(question: string) {
    reponseEnAttente.value = true
    erreurEnvoi.value = false
    try {
      ajouterMessage('assistant', await envoyerMessage(question))
    } catch {
      questionEnEchec = question
      erreurEnvoi.value = true
    } finally {
      reponseEnAttente.value = false
    }
  }

  async function envoyer(texte: string) {
    const question = texte.trim()
    if (question === '' || reponseEnAttente.value) return
    ajouterMessage('utilisateur', question)
    await demanderReponse(question)
  }

  /** Renvoie la même question, sans la réafficher dans la conversation. */
  async function reessayer() {
    if (!erreurEnvoi.value || reponseEnAttente.value) return
    await demanderReponse(questionEnEchec)
  }

  return { messages, reponseEnAttente, erreurEnvoi, envoyer, reessayer }
})
