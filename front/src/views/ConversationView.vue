<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useConversationStore } from '@/stores/conversation'

const conversationStore = useConversationStore()
const { messages, reponseEnAttente, erreurEnvoi } = storeToRefs(conversationStore)
const texteSaisi = ref('')

const libellesAuteur = { utilisateur: 'Vous', assistant: 'Assistant' } as const

async function envoyerSaisie() {
  const question = String(texteSaisi.value)
  if (question.trim() === '') return
  texteSaisi.value = ''
  await conversationStore.envoyer(question)
}
</script>

<template>
  <h1>Conversation avec l’assistant</h1>

  <section aria-labelledby="titre-echanges">
    <h2 id="titre-echanges" class="fr-sr-only">Échanges</h2>
    <ul class="fr-raw-list fr-mb-3w">
      <li v-for="message in messages" :key="message.identifiant" class="fr-mb-2w">
        <p class="fr-text--bold fr-mb-1v">{{ libellesAuteur[message.auteur] }}</p>
        <p class="fr-mb-0">{{ message.texte }}</p>
      </li>
    </ul>
    <p role="status" class="fr-mb-3w">
      <template v-if="reponseEnAttente">L’assistant rédige sa réponse…</template>
      <template v-else-if="messages.length > 0 && messages[messages.length - 1]?.auteur === 'assistant'">
        L’assistant a répondu.
      </template>
    </p>
  </section>

  <div role="alert">
    <div v-if="erreurEnvoi" class="fr-mb-3w">
      <DsfrAlert
        type="error"
        title="Le serveur ne répond pas"
        title-tag="h2"
        description="Votre message n’a pas reçu de réponse. Vous pouvez réessayer."
      />
      <DsfrButton
        class="fr-mt-2w"
        label="Réessayer l’envoi du message"
        secondary
        :disabled="reponseEnAttente"
        @click="conversationStore.reessayer()"
      />
    </div>
  </div>

  <form @submit.prevent="envoyerSaisie">
    <DsfrInput
      id="message-conversation"
      v-model="texteSaisi"
      label="Votre message"
      hint="Appuyez sur Entrée pour envoyer"
      required
      :label-visible="true"
    />
    <DsfrButton class="fr-mt-2w" type="submit" label="Envoyer le message" :disabled="reponseEnAttente" />
  </form>
</template>
