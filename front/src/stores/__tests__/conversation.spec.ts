import { beforeEach, describe, it, expect, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useConversationStore } from '../conversation'
import * as serviceConversation from '@/services/conversation'

describe('Store de conversation', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('ajoute la question puis la réponse, dans l’ordre', async () => {
    vi.spyOn(serviceConversation, 'envoyerMessage').mockResolvedValue('Voici la réponse')
    const store = useConversationStore()
    await store.envoyer('  Ma question  ')
    expect(store.messages.map((message) => [message.auteur, message.texte])).toEqual([
      ['utilisateur', 'Ma question'],
      ['assistant', 'Voici la réponse'],
    ])
  })

  it('signale l’erreur puis renvoie la même question sans la dupliquer', async () => {
    const envoi = vi
      .spyOn(serviceConversation, 'envoyerMessage')
      .mockRejectedValueOnce(new Error('panne'))
      .mockResolvedValueOnce('Réponse')
    const store = useConversationStore()
    await store.envoyer('Question')
    expect(store.erreurEnvoi).toBe(true)
    await store.reessayer()
    expect(store.erreurEnvoi).toBe(false)
    expect(envoi).toHaveBeenNthCalledWith(2, 'Question')
    expect(store.messages).toHaveLength(2)
  })
})
