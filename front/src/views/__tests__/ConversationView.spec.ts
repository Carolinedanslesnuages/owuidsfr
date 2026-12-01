import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import VueDsfr from '@gouvminint/vue-dsfr'
import ConversationView from '../ConversationView.vue'
import { violationsAccessibilite } from '@/__tests__/accessibilite'

const reponseServeur = (texte: string) => Response.json({ reponse: texte })

const monter = () => mount(ConversationView, { global: { plugins: [createPinia(), VueDsfr] }, attachTo: document.body })

describe('Écran de conversation', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('envoie le message avec le bouton et affiche la réponse sous la question', async () => {
    const fonctionFetch = vi.fn<typeof fetch>(async () => reponseServeur('Bonjour, que puis-je faire ?'))
    vi.stubGlobal('fetch', fonctionFetch)
    const wrapper = monter()
    await wrapper.find('textarea').setValue('Bonjour')
    await wrapper.find('button[type="submit"]').trigger('click')
    await flushPromises()
    expect(fonctionFetch).toHaveBeenCalledTimes(1)
    const textes = wrapper.findAll('li').map((element) => element.text())
    expect(textes).toEqual(['VousBonjour', 'AssistantBonjour, que puis-je faire ?'])
    expect(wrapper.find('[role="status"]').text()).toContain('L’assistant a répondu')
    wrapper.unmount()
  })

  it('envoie le message avec la touche Entrée (envoi du formulaire)', async () => {
    const fonctionFetch = vi.fn<typeof fetch>(async () => reponseServeur('Réponse'))
    vi.stubGlobal('fetch', fonctionFetch)
    const wrapper = monter()
    await wrapper.find('textarea').setValue('Question')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(fonctionFetch).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('li')).toHaveLength(2)
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
    wrapper.unmount()
  })

  it('n’envoie rien quand le message est vide', async () => {
    const fonctionFetch = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fonctionFetch)
    const wrapper = monter()
    await wrapper.find('form').trigger('submit')
    expect(fonctionFetch).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('affiche une erreur claire si le serveur ne répond pas, puis permet de réessayer', async () => {
    const fonctionFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('réseau coupé'))
      .mockResolvedValueOnce(reponseServeur('Enfin !'))
    vi.stubGlobal('fetch', fonctionFetch)
    const wrapper = monter()
    await wrapper.find('textarea').setValue('Ma question')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('Le serveur ne répond pas')

    const boutonReessayer = wrapper.findAll('button').find((bouton) => bouton.text().includes('Réessayer'))
    expect(boutonReessayer).toBeDefined()
    await boutonReessayer?.trigger('click')
    await flushPromises()

    const corpsEnvoyes = fonctionFetch.mock.calls.map((appel) => JSON.parse(String(appel[1]?.body)))
    expect(corpsEnvoyes).toEqual([{ message: 'Ma question' }, { message: 'Ma question' }])
    expect(wrapper.find('[role="alert"]').text()).toBe('')
    expect(wrapper.findAll('li').map((element) => element.text())).toEqual(['VousMa question', 'AssistantEnfin !'])
    wrapper.unmount()
  })

  it('aucune violation d’accessibilité automatique (page, puis erreur affichée)', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('réseau coupé')))
    const wrapper = monter()
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(await violationsAccessibilite(document.body)).toEqual([])
    await wrapper.find('textarea').setValue('Question')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(await violationsAccessibilite(document.body)).toEqual([])
    wrapper.unmount()
  })
})
