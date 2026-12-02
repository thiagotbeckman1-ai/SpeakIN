# SpeakIN

**Idiomas por conversa com IA.** Tutores especialistas, personagens históricos que falam com a personalidade e o contexto da própria época, e a Victoria, recrutadora sênior que simula entrevistas reais e entrega um relatório com nota. Uma solução GTS.

PWA sem etapa de build (HTML + JavaScript em módulos), servidor no Supabase (login, dados e Edge Function de IA) e IA da Anthropic.

## Links de produção

- Página inicial: https://speakin-gts.netlify.app/
- Cadastro: https://speakin-gts.netlify.app/app/#/cadastro
- App: https://speakin-gts.netlify.app/app/
- Netlify (site `speakin-gts`): https://app.netlify.com/projects/speakin-gts · publicar de novo: deploy da pasta do projeto (`netlify.toml` publica `public/`).

Enquanto o Supabase não estiver configurado em `public/app/js/config.js`, o app roda em modo local e as conversas em modo demonstração (o link de cadastro abre o "Começar agora").

## Estrutura

```
public/                 site publicado (vai para GTS/site/speakin/)
  index.html            página inicial: explica o app, leva ao login
  app/                  o app PWA
    index.html, app.css, manifest.webmanifest, sw.js, icons/
    js/config.js        URL e chave PÚBLICA do Supabase (vazio = modo local/demonstração)
    js/store.js         perfil, metas, XP, sequência, conquistas, revisão espaçada
    js/speech.js        microfone (ditado do navegador) e voz dos personagens
    js/micui.js         botão de microfone com medidor de volume (estilo SearchIN/DataPlay)
    js/backend.js       login, sincronização e chamadas à IA
    js/data/personas.js tutores, personagens históricos e cenas  ← fonte única
    js/data/lessons.js  lições em 8 idiomas (funcionam offline, sem IA)
    js/views/*.js       telas
supabase/
  migrations/0001_speakin.sql   tabelas sp_state e sp_usage, cota diária, exclusão de conta
  functions/speakin-ai/         IA: chat, entrevista, relatório, lição sob medida
scripts/sync-personas.mjs       copia personas.js para a função (rode após editar personagens)
```

## Como funciona sem servidor

Com `config.js` vazio o app roda em **modo local**: perfil, plano, lições, exercícios (inclusive de pronúncia), revisão e gamificação funcionam e ficam salvos no aparelho. As conversas mostram respostas de exemplo com o aviso "Modo demonstração".

## Ativar contas e IA (Supabase)

1. Crie um projeto **novo** no Supabase chamado SpeakIN (não use os projetos do SearchIN ou do DataPlay).
2. SQL Editor → rode `supabase/migrations/0001_speakin.sql`.
3. Edge Functions → crie `speakin-ai` com os arquivos de `supabase/functions/speakin-ai/` (`index.ts`, `prompts.ts`, `personas.js`).
4. Edge Functions → Secrets: `ANTHROPIC_API_KEY` (obrigatório). Opcionais: `AI_MODEL` (padrão `claude-opus-5-5`; o SearchIN e o DataPlay usam `claude-sonnet-5-5`, que é mais barato) e `SPEAKIN_DAILY_LIMIT` (padrão 60 interações de IA por aluno por dia).
5. Authentication → URL Configuration: coloque a URL do site (ex.: `https://SEU-DOMINIO/speakin/app/`) em Site URL e Redirect URLs. Para "Continuar com Google", ative o provedor Google.
6. Em `public/app/js/config.js`, preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` (chave **pública** anon/publishable; nunca a service role).
7. Publique de novo (abaixo).

Custos: toda chamada de IA passa pela cota diária (`sp_take_quota`) e é devolvida se a IA falhar. Voz e microfone usam o navegador: sem custo de servidor e sem gravar áudio.

## Publicar no site da GTS

O SpeakIN fica em `GTS/site/speakin/` (mesmo padrão do Radar 360) e o card está na seção de produtos do `GTS/site/index.html`, ao lado do SearchIN e do DataPlay. Para atualizar:

```sh
cp -r public/. ../../GTS/site/speakin/
```

Ao mudar arquivos do app, aumente `VERSION` em `public/app/sw.js` para os celulares baixarem a versão nova.

## Rodar localmente

```sh
npx http-server public -p 5180 -c-1
```

Abra http://localhost:5180 (o microfone exige `localhost` ou HTTPS).

## Microfone

- Chrome e Edge (computador e Android): ditado do navegador no idioma e sotaque escolhidos, com medidor de volume, reinício automático após silêncio e mensagens claras de erro.
- iPhone/iPad: o app orienta a usar o microfone do teclado (o ditado do Safari em app instalado é instável).
