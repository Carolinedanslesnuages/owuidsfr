<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDictee } from '@/composables/useDictee'

const props = defineProps<{ envoiBloque: boolean }>()
const emit = defineEmits<{ envoyer: [texte: string] }>()

const texteSaisi = ref('')
const { dicteePossible, dicteeEnCours, erreurDictee, demarrer, arreter } = useDictee()

const libelleDictee = computed(() => (dicteeEnCours.value ? 'Arrêter la dictée' : 'Dicter votre message'))
const messageDictee = computed(() => (dicteeEnCours.value ? 'Dictée en cours : parlez, votre texte s’écrit.' : ''))

function basculerDictee() {
  if (dicteeEnCours.value) arreter()
  else demarrer(texteSaisi.value, (texte) => (texteSaisi.value = texte))
}

function envoyerSaisie() {
  const question = texteSaisi.value
  if (question.trim() === '' || props.envoiBloque) return
  arreter()
  texteSaisi.value = ''
  emit('envoyer', question)
}

/** Entrée envoie ; Maj + Entrée passe à la ligne. */
function surToucheEntree(evenement: KeyboardEvent) {
  if (evenement.shiftKey || evenement.isComposing) return
  evenement.preventDefault()
  envoyerSaisie()
}
</script>

<template>
  <form class="zone-saisie fr-p-2w" @submit.prevent="envoyerSaisie">
    <DsfrInput
      id="message-conversation"
      v-model="texteSaisi"
      is-textarea
      rows="3"
      label="Votre message"
      hint="Entrée pour envoyer, Maj + Entrée pour passer à la ligne"
      required
      :label-visible="true"
      @keydown.enter="surToucheEntree"
    />
    <p v-if="dicteePossible" role="status" class="fr-mt-1w fr-mb-0">{{ messageDictee }}</p>
    <p v-if="erreurDictee" role="alert" class="fr-error-text fr-mt-1w fr-mb-0">{{ erreurDictee }}</p>
    <p v-if="!dicteePossible" class="fr-hint-text fr-mt-1w fr-mb-0">
      La dictée n’est pas disponible dans ce navigateur. Essayez Chrome, Edge ou Safari.
    </p>
    <div class="zone-saisie__actions fr-mt-2w">
      <DsfrButton
        v-if="dicteePossible"
        type="button"
        tertiary
        icon-only
        :icon="dicteeEnCours ? 'ri-stop-circle-fill' : 'ri-mic-line'"
        :label="libelleDictee"
        :title="libelleDictee"
        @click="basculerDictee"
      />
      <DsfrButton
        type="submit"
        icon-only
        icon="ri-send-plane-2-fill"
        label="Envoyer le message"
        title="Envoyer le message"
        :disabled="envoiBloque"
      />
    </div>
  </form>
</template>

<style scoped>
.zone-saisie {
  border: 1px solid var(--border-default-grey);
  border-radius: 1.5rem;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
}
.zone-saisie__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
.zone-saisie__actions :deep(button) {
  border-radius: 50%;
}
</style>
