<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useConversationStore } from '@/stores/conversation'
import ZoneSaisieMessage from '@/components/ZoneSaisieMessage.vue'

const conversationStore = useConversationStore()
const { messages, reponseEnAttente, erreurEnvoi } = storeToRefs(conversationStore)

const libellesAuteur = { utilisateur: 'Vous', assistant: 'Assistant' } as const
</script>

<template>
  <h1>Conversation avec l’assistant</h1>

  <section aria-labelledby="titre-echanges">
    <h2 id="titre-echanges" class="fr-sr-only">Échanges</h2>
    <ul class="fr-raw-list fr-mb-3w">
      <li
        v-for="message in messages"
        :key="message.identifiant"
        class="fr-grid-row fr-mb-2w"
        :class="{ 'fr-grid-row--right': message.auteur === 'utilisateur' }"
      >
        <div
          class="fr-col-12 fr-col-md-9 fr-p-2w conversation__bulle"
          :class="{ 'fr-background-alt--grey': message.auteur === 'utilisateur' }"
        >
          <p class="fr-text--bold fr-mb-1v">{{ libellesAuteur[message.auteur] }}</p>
          <p class="fr-mb-0 conversation__texte">{{ message.texte }}</p>
        </div>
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

  <ZoneSaisieMessage :envoi-bloque="reponseEnAttente" @envoyer="conversationStore.envoyer" />
</template>

<style scoped>
.conversation__bulle {
  border-radius: 1.25rem;
}
.conversation__texte {
  white-space: pre-wrap;
}
</style>
