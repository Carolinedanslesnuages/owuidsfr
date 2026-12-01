import { afterEach, describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import VueDsfr from '@gouvminint/vue-dsfr'
import ZoneSaisieMessage from '../ZoneSaisieMessage.vue'
import { violationsAccessibilite } from '@/__tests__/accessibilite'

class FausseReconnaissance {
  static derniere: FausseReconnaissance | null = null
  lang = ''
  continuous = false
  interimResults = false
  onresult: ((evenement: unknown) => void) | null = null
  onerror: ((evenement: { error: string }) => void) | null = null
  onend: (() => void) | null = null
  constructor() {
    FausseReconnaissance.derniere = this
  }
  start() {}
  stop() {
    this.onend?.()
  }
}

const monter = () => mount(ZoneSaisieMessage, { props: { envoiBloque: false }, global: { plugins: [VueDsfr] }, attachTo: document.body })
const boutonDictee = (wrapper: ReturnType<typeof monter>) =>
  wrapper.findAll('button').find((bouton) => bouton.text().includes('ictée') || bouton.text().includes('Dicter'))

describe('Zone de saisie du message', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
    FausseReconnaissance.derniere = null
  })

  it('Maj + Entrée passe à la ligne sans envoyer le message', async () => {
    const wrapper = monter()
    await wrapper.find('textarea').setValue('Ligne 1')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter', shiftKey: true })
    expect(wrapper.emitted('envoyer')).toBeUndefined()
    wrapper.unmount()
  })

  it('Entrée envoie le message et vide le champ', async () => {
    const wrapper = monter()
    await wrapper.find('textarea').setValue('Bonjour')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('envoyer')).toEqual([['Bonjour']])
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
    wrapper.unmount()
  })

  it('indique que la dictée est indisponible si le navigateur ne la gère pas', () => {
    const wrapper = monter()
    expect(boutonDictee(wrapper)).toBeUndefined()
    expect(wrapper.text()).toContain('La dictée n’est pas disponible')
    wrapper.unmount()
  })

  it('dicte le message en français, à la suite du texte déjà saisi, puis s’arrête', async () => {
    vi.stubGlobal('SpeechRecognition', FausseReconnaissance)
    const wrapper = monter()
    await wrapper.find('textarea').setValue('Bonjour')
    await boutonDictee(wrapper)?.trigger('click')
    expect(FausseReconnaissance.derniere?.lang).toBe('fr-FR')
    expect(wrapper.find('[role="status"]').text()).toContain('Dictée en cours')

    FausseReconnaissance.derniere?.onresult?.({ results: [[{ transcript: 'je voudrais' }], [{ transcript: ' de l’aide' }]] })
    await wrapper.vm.$nextTick()
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('Bonjour je voudrais de l’aide')

    await boutonDictee(wrapper)?.trigger('click')
    expect(wrapper.find('[role="status"]').text()).toBe('')
    wrapper.unmount()
  })

  it('explique clairement un refus d’accès au microphone', async () => {
    vi.stubGlobal('SpeechRecognition', FausseReconnaissance)
    const wrapper = monter()
    await boutonDictee(wrapper)?.trigger('click')
    FausseReconnaissance.derniere?.onerror?.({ error: 'not-allowed' })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[role="alert"]').text()).toContain('accès au microphone est refusé')
    wrapper.unmount()
  })

  it('aucune violation d’accessibilité automatique', async () => {
    vi.stubGlobal('SpeechRecognition', FausseReconnaissance)
    const wrapper = monter()
    expect(await violationsAccessibilite(document.body)).toEqual([])
    wrapper.unmount()
  })
})
