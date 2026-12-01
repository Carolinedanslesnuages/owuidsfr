import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { creerApp } from '../src/app.ts';
import { ouvrirBase } from '../src/base.ts';
import type { FonctionFetch } from '../src/openwebui.ts';

const creerAppAvec = (fonctionFetch: FonctionFetch) =>
  creerApp(ouvrirBase(':memory:'), { adresse: 'http://open-webui.test', cle: 'cle-secrete', modele: 'modele-test', fonctionFetch });

describe('POST /api/conversation/messages', () => {
  it('renvoie la réponse du serveur Open WebUI', async () => {
    const fonctionFetch = vi.fn(async () =>
      Response.json({ choices: [{ message: { role: 'assistant', content: 'Bonjour !' } }] }),
    );
    const reponse = await request(creerAppAvec(fonctionFetch as unknown as FonctionFetch))
      .post('/api/conversation/messages')
      .send({ message: 'Bonjour' })
      .expect(200);
    expect(reponse.body).toEqual({ reponse: 'Bonjour !' });
    const [adresse, options] = fonctionFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(adresse).toBe('http://open-webui.test/api/chat/completions');
    expect((options.headers as Record<string, string>).Authorization).toBe('Bearer cle-secrete');
    expect(JSON.parse(options.body as string).messages).toEqual([{ role: 'user', content: 'Bonjour' }]);
  });

  it('répond 502 sans révéler la clé quand le serveur ne répond pas', async () => {
    const fonctionFetch = vi.fn(async () => {
      throw new Error('connexion refusée');
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const reponse = await request(creerAppAvec(fonctionFetch as unknown as FonctionFetch))
      .post('/api/conversation/messages')
      .send({ message: 'Bonjour' })
      .expect(502);
    expect(reponse.body).toEqual({ erreur: "Le serveur de l'assistant ne répond pas" });
    expect(JSON.stringify(reponse.body)).not.toContain('cle-secrete');
  });

  it('répond 502 quand Open WebUI renvoie une erreur', async () => {
    const fonctionFetch = vi.fn(async () => new Response('erreur', { status: 500 }));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await request(creerAppAvec(fonctionFetch as unknown as FonctionFetch))
      .post('/api/conversation/messages')
      .send({ message: 'Bonjour' })
      .expect(502);
  });

  it.each([{}, { message: '   ' }, { message: 42 }])('répond 400 pour un message invalide %j', async (corps) => {
    const fonctionFetch = vi.fn();
    const reponse = await request(creerAppAvec(fonctionFetch as unknown as FonctionFetch))
      .post('/api/conversation/messages')
      .send(corps)
      .expect(400);
    expect(reponse.body.erreur).toBeTruthy();
    expect(fonctionFetch).not.toHaveBeenCalled();
  });
});
