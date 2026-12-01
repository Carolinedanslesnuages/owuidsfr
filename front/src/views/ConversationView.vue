<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useConversationStore } from '@/stores/conversation'
import ZoneSaisieMessage from '@/components/ZoneSaisieMessage.vue'

const conversationStore = useConversationStore()
const { messages, reponseEnAttente, erreurEnvoi } = storeToRefs(conversationStore)

const libellesAuteur = { utilisateur: 'Vous', assistant: 'Assistant' } as const
</script>

<template>
<div class="conversation fr-py-3w">
  <h1 :class="{ 'fr-sr-only': messages.length > 0 }" class="conversation__titre">Conversation avec l’assistant</h1>
  <p v-if="messages.length === 0" class="fr-h3 conversation__accueil">Comment puis-je vous aider ?</p>

  <section aria-labelledby="titre-echanges">
    <h2 id="titre-echanges" class="fr-sr-only">Échanges</h2>
    <ul class="fr-raw-list fr-mb-3w">
      <li
        v-for="message in messages"
        :key="message.identifiant"
        class="conversation__message fr-mb-3w"
        :class="
          message.auteur === 'utilisateur' ? 'conversation__message--utilisateur' : 'conversation__message--assistant'
        "
      >
        <span
          v-if="message.auteur === 'assistant'"
          class="fr-icon-chat-3-line conversation__avatar"
          aria-hidden="true"
        />
        <div :class="{ 'fr-background-alt--grey fr-px-3w fr-py-2w conversation__bulle': message.auteur === 'utilisateur' }">
          <p class="fr-sr-only">{{ libellesAuteur[message.auteur] }}</p>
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

  <div class="conversation__saisie">
    <ZoneSaisieMessage :envoi-bloque="reponseEnAttente" @envoyer="conversationStore.envoyer" />
  </div>
</div>
</template>

<style scoped>
.conversation {
  max-width: 48rem;
  margin: 0 auto;
}
.conversation__titre,
.conversation__accueil {
  text-align: center;
}
.conversation__accueil {
  margin: 4rem 0 2rem;
}
.conversation__message {
  display: flex;
  gap: 0.75rem;
}
.conversation__message--utilisateur {
  justify-content: flex-end;
}
.conversation__message--utilisateur > div {
  max-width: 80%;
}
.conversation__avatar {
  flex: none;
}
.conversation__saisie {
  position: sticky;
  bottom: 0;
  padding-top: 1rem;
  background: var(--background-default-grey);
}
.conversation__bulle {
  border-radius: 1.25rem;
}
.conversation__texte {
  white-space: pre-wrap;
}
</style>
