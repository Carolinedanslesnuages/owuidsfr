import { onBeforeUnmount, ref } from 'vue'

interface ResultatReconnaissance {
  readonly length: number
  [index: number]: { readonly transcript: string }
}

interface EvenementReconnaissance {
  readonly results: { readonly length: number; [index: number]: ResultatReconnaissance }
}

interface ReconnaissanceVocale {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((evenement: EvenementReconnaissance) => void) | null
  onerror: ((evenement: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type FabriqueReconnaissance = new () => ReconnaissanceVocale

function trouverFabrique(): FabriqueReconnaissance | undefined {
  const fenetre = window as unknown as {
    SpeechRecognition?: FabriqueReconnaissance
    webkitSpeechRecognition?: FabriqueReconnaissance
  }
  return fenetre.SpeechRecognition ?? fenetre.webkitSpeechRecognition
}

const messagesErreur: Record<string, string> = {
  'not-allowed': 'L’accès au microphone est refusé. Autorisez-le dans votre navigateur pour dicter.',
  'service-not-allowed': 'L’accès au microphone est refusé. Autorisez-le dans votre navigateur pour dicter.',
  'no-speech': 'Je n’ai rien entendu. Réessayez en parlant près du microphone.',
  'audio-capture': 'Aucun microphone n’a été trouvé.',
  network: 'La dictée a besoin d’une connexion internet.',
}

/** Dictée vocale en français, grâce à la reconnaissance vocale du navigateur. */
export function useDictee() {
  const fabrique = trouverFabrique()
  const dicteePossible = fabrique !== undefined
  const dicteeEnCours = ref(false)
  const erreurDictee = ref('')
  let reconnaissance: ReconnaissanceVocale | null = null

  function demarrer(texteExistant: string, quandTexteChange: (texte: string) => void) {
    if (!fabrique || dicteeEnCours.value) return
    erreurDictee.value = ''
    const base = texteExistant.trim() === '' ? '' : `${texteExistant.trimEnd()} `
    reconnaissance = new fabrique()
    reconnaissance.lang = 'fr-FR'
    reconnaissance.continuous = true
    reconnaissance.interimResults = true
    reconnaissance.onresult = (evenement) => {
      let dicte = ''
      for (let rang = 0; rang < evenement.results.length; rang++) {
        dicte += evenement.results[rang]?.[0]?.transcript ?? ''
      }
      quandTexteChange(base + dicte.trimStart())
    }
    reconnaissance.onerror = (evenement) => {
      erreurDictee.value = messagesErreur[evenement.error] ?? 'La dictée s’est arrêtée de façon inattendue.'
    }
    reconnaissance.onend = () => {
      dicteeEnCours.value = false
      reconnaissance = null
    }
    dicteeEnCours.value = true
    reconnaissance.start()
  }

  function arreter() {
    reconnaissance?.stop()
  }

  onBeforeUnmount(arreter)

  return { dicteePossible, dicteeEnCours, erreurDictee, demarrer, arreter }
}
