# Prompt: recriar o PodPocket em React Native

Use este documento como especificação completa. Recrie o app **PodPocket** nativamente em React Native (Expo + TypeScript recomendado), com paridade de produto em relação ao app web atual. Não invente features. Não omita as descritas aqui. Idioma da UI: **pt-BR**.

Referência live: https://podpocket.vercel.app  
App original: Next.js 14 PWA, React 18, TypeScript, Tailwind, Firebase Analytics, catálogo RSS local.

---

## 1. Visão do produto

PodPocket é um **player de podcasts** com catálogo curado (não é um agregador aberto). O usuário:

1. Explora podcasts em destaque e por categoria.
2. Abre um podcast e vê a lista de episódios do feed RSS.
3. Toca um episódio (modal de detalhes → play).
4. Controla reprodução em mini player, player maximizado, lock screen e Control Center.
5. Salva podcasts na biblioteca, episódios para ouvir depois, e vê histórico com progresso.

Não há login. Dados do usuário ficam no dispositivo.

---

## 2. Stack alvo (React Native)

- Expo (dev client se necessário para background audio).
- TypeScript strict.
- React Navigation (native stack + bottom tabs).
- Estado global: React Context (espelhar o Player/Theme atuais).
- Persistência: AsyncStorage (espelhar as chaves do web).
- Áudio: `expo-av` ou `react-native-track-player` (preferir Track Player para lock screen / background / iOS Now Playing).
- Imagens: Fast Image ou Expo Image, com fallback se URL falhar.
- RSS: parser XML no app **ou** backend mínimo que faça o fetch do feed (o web hoje busca o RSS no servidor Next). Em RN, um BFF/API é aceitável se CORS/rede exigir; o contrato dos episódios deve ser o mesmo.
- Analytics: Firebase Analytics com os mesmos eventos.
- Tema: light/dark persistido, troca **instantânea** (sem animação de cores).
- Fonte: Figtree (ou equivalente geométrico sans). Fallback: sistema.

Ícone, splash e logo: copiar `public/logo.png` e `public/icons/icon-512x512.png` (ícone quadrado arredondado, fundo teal, símbolo de podcast branco em vidro fosco).

---

## 3. Identidade visual

### 3.1 Cores (HSL como no web)

**Light**

- background: `#f7f7f3` → `hsl(60 20% 96.1%)`
- sidebar / superfícies de nav: `#f0efea` → `hsl(50 17% 92.9%)`
- card / popover: `#ffffff`
- foreground: `hsl(240 10% 3.9%)`
- primary (teal): `hsl(162 82% 28%)` — botões, links, progresso, top loader
- primary-foreground: branco
- muted / secondary / accent: `hsl(50 12% 90%)`
- muted-foreground: `hsl(240 6% 34%)`
- border / input: `hsl(50 9% 85%)`
- destructive: `hsl(0 84.2% 60.2%)`
- html/body light hardcoded: `#f7f7f3`

**Dark (padrão)**

- background / sidebar: `#0b0b18` ≈ `hsl(240 37% 7%)`
- card / popover: `hsl(240 10% 3.9%)`
- foreground: `hsl(0 0% 98%)`
- primary: `hsl(162 75% 52%)` — também `theme_color` `#29E0A9`
- muted / secondary / accent / border: `hsl(240 3.7% 15.9%)`
- muted-foreground: `hsl(240 5% 64.9%)`
- splash / PWA background: `#0b0b18`

Tema inicial: **dark**, salvo em storage chave `theme` (`"light"` | `"dark"`). Se ausente, dark.

Toggle no header (sol no dark, lua no light). Ao trocar, persistir e disparar analytics `theme_change`. Sem fade entre temas.

### 3.2 Forma e densidade

- Cards de mídia: `border-radius` ~ 24px (`rounded-3xl`), borda sutil, hover/press com borda primary.
- Capas: aspect-ratio 1:1, `object-cover`, cantos iguais ao card.
- Botões de ícone: ~36–56px, rounded-xl ou full conforme contexto.
- Player mini: barra fixa acima da tab bar, blur/translucidez.
- Player maximizado: tela cheia, slide from bottom 300ms.
- Spacing de catálogo: gap 12–24px; grid 2 colunas no mobile.
- Tipografia: títulos semibold tracking-tight line-clamp-2; meta texto 11–12px muted; headings de página com descrição muted.

### 3.3 Layout mobile vs tablet/desktop

No web:

- `< md`: bottom tabs (Início, Buscar, Biblioteca) + header + player.
- `>= md`: sidebar esquerda (largura 17.5rem, colapsável para 4.5rem), sem bottom nav.

No RN nativo, priorizar **mobile**:

- Tab bar inferior: Início | Buscar | Biblioteca.
- Demais telas (Ouvir mais tarde, Lista de reprodução, Configurações) acessíveis via **menu/drawer** ou stack a partir da Biblioteca/header — no web estão na sidebar. Recriar a **mesma informação**:

Sidebar web items:

1. Podcasts (`/`)
2. Buscar (`/search`)
3. Biblioteca (`/library`)
4. Ouvir mais tarde (`/watch-later`)
5. Lista de reprodução (`/history`) — copy da página: “Lista de reprodução”
6. Configurações (`/settings`)

Drawer + tabs é a tradução correta: tabs para os 3 principais; drawer ou lista na Biblioteca para o resto, **desde que todas as 6 destinações existam**.

Safe areas: notch, home indicator. Conteúdo não pode ficar atrás do player nem da tab bar. O web usa `--player-offset` medido pela altura do mini player.

---

## 4. Navegação e telas

### 4.1 Splash

Tela cheia `#0b0b18`, logo central (~28% da menor dimensão). Some após o app hidratar tema + catálogo inicial (web some após first paint no mobile). Sem spinner.

### 4.2 Header (todas as telas de conteúdo)

Esquerda: hamburger/back se houver parent.  
Centro/esquerda: título da rota.  
Direita: ThemeToggle.  
Opcional: campo de busca.

Rotas e meta:

| Rota | Título | Parent | Busca |
|---|---|---|---|
| Home | Podcasts | — | Campo “Buscar podcasts...” que **navega** para Buscar com query |
| Buscar | Buscar | Podcasts → Home | Campo “Buscar podcasts...”, autofocus se não houver categoria |
| Podcast | nome do podcast | Podcasts → Home | Filtra episódios localmente, debounce 300ms, placeholder “Buscar episódios...” |
| Biblioteca | Biblioteca | — | sem busca |
| Ouvir mais tarde | Ouvir mais tarde | — | sem busca |
| Lista de reprodução | Lista de reprodução | — | sem busca |
| Configurações | Configurações | — | sem busca |

Títulos de página abaixo do header: heading + descrição (ver copies nas seções de tela).

### 4.3 Home (`/`)

Dados: lista completa do catálogo.

**Hero em destaque** (`FeaturedHero`):

- Podcasts fixos, nesta ordem, match case-insensitive pelo `name`:
  1. NerdCast
  2. RapaduraCast
  3. Scicast
  4. Matando Robôs Gigantes
  5. Hipsters Ponto Tech
- Carrossel/autoplay 5000ms, transição 500ms.
- Countdown circular com segundos restantes (respeitar `prefers-reduced-motion` / Reduce Motion do iOS: não autoplay).
- Capa grande, nome, categoria traduzida, toque abre o podcast.
- Pausar timer quando o app está em background.

**Carrosséis por categoria**:

- Agrupar todos os podcasts por `category` (vazio → `"Outros"`).
- Máximo **10** podcasts por seção.
- Ordenar seções pelo label em pt-BR (`localeCompare`, sensitivity base).
- Título da seção = label traduzido da categoria.
- Cards horizontais: capa quadrada, nome, autor ou categoria.
- “Ver mais” da categoria navega para Buscar com `category` filtrada.

### 4.4 Buscar (`/search`)

Query string equivalente: `q`, `category`, `sort`.

- Debounce 300ms ao atualizar a query na URL/estado.
- Filtro: se category, só essa categoria; se query, match em nome, autor, descrição **ou** label da categoria (texto normalizado: lowercase, sem acento).
- Sort: `name-asc` (padrão, “Nome A–Z”) | `name-desc` (“Nome Z–A”). `localeCompare` pt-BR.
- Paginação infinita: 24 itens por página.
- Contador: `"{n} resultado"` / `"{n} resultados"`.
- Heading: se categoria, título = label da categoria e descrição “Podcasts desta categoria no catálogo”; senão título “Buscar podcasts” e “Encontre feeds por nome, autor, descrição ou categoria”.
- Empty: “Nenhum podcast encontrado” / “Tente outro termo de busca ou categoria.”
- Grid de `PodcastCard`. Primeiros 2 com prioridade de imagem.

### 4.5 Página do podcast (`/podcast/:feedId`)

- Carregar metadados do catálogo pelo id. 404 se não existir.
- Buscar episódios do RSS (cache ~1h no web; em RN cache em disco + pull-to-refresh com `fresh=1`).
- Enriquecer cada episódio: `podcastName`, `podcastId`, `imageUrl` = capa do episódio **ou** capa do podcast.
- Heading: `"{n} episódio"` / `"{n} episódios"` em primary; descrição “Ouça os episódios mais recentes de {name}”; botão Biblioteca (toggle).
- Grid virtualizado no mobile (2 colunas) para feeds longos — overscan baixo.
- Empty busca: “Nenhum episódio encontrado” / “Tente uma busca diferente.”
- Tap no card abre **modal de episódio**, não toca imediatamente.

`EpisodeCard`: capa 1:1; data `dd/mm/yyyy` pt-BR; duração se > 0; título 2 linhas; botão relógio (watch later) no canto superior direito da capa.

### 4.6 Modal de episódio

Overlay `bg-black/80`, card `rounded-3xl`, max ~90% da tela.

- Capa grande (~176–224px).
- Título, data, duração.
- Botão play/pause: se já é o episódio atual e tocando → pause; senão `play(episode)` e **fecha o modal**.
- Botão “Ouvir mais tarde”.
- Descrição HTML sanitizada/convertida para texto rico (feeds vêm com HTML). Expandir/recolher descrição; ao expandir, travar a altura do painel para não pular layout.
- Fechar: X, tap fora, back hardware.

### 4.7 Biblioteca (`/library`)

Lista de podcasts salvos, mais recente primeiro (`savedAt`).

Empty: “Nenhum podcast na biblioteca” / “Toque no ícone de biblioteca em um podcast para salvá-lo aqui.”

Heading: “Biblioteca” / “Podcasts que você salvou na sua biblioteca”.

Item: card de podcast + ação de remover.

### 4.8 Ouvir mais tarde (`/watch-later`)

Episódios salvos, `savedAt` desc.

Empty: “Nada salvo ainda” / “Toque no ícone de relógio em um episódio para salvá-lo aqui.”

Heading: “Ouvir mais tarde” / “Episódios que você salvou para ouvir depois”.

Layout: coluna no mobile; grid 2–4 colunas em telas largas.

Item: capa, título, progresso se houver no histórico, play (retoma `currentTime` se existir no histórico), remover.

### 4.9 Lista de reprodução / histórico (`/history`)

Não é um queue clássico: é **histórico de episódios começados**, com `currentTime` / `duration`.

Heading: “Lista de reprodução” / “Episódios que você começou a ouvir e o progresso de cada um”.

Empty: “Lista vazia” / “Comece a ouvir um episódio para adicioná-lo à lista.”

Item: capa, título, barra de progresso, tempos `mm:ss / mm:ss` e %, play/pause (se atual e tocando, pausa; senão play no `currentTime`), remover (se for o episódio atual, também `close()` o player).

### 4.10 Configurações (`/settings`)

Heading: “Configurações” / “Personalize a experiência do PodPocket”.

Card único:

- Título “Avançar / Retroceder”
- Texto “Defina quantos segundos o player deve pular.”
- Seletor: **5, 10, 15, 30, 60** segundos. Padrão **15**.
- Persistência imediata; player e Media Session usam o valor novo na hora.

---

## 5. Catálogo e RSS

### 5.1 Fonte

O web lê `data/podcasts.json` (centenas de feeds). Cada entrada:

```ts
{
  id: string;          // UUID
  title: string;
  rss: string | null;  // URL HTTPS do feed; ignorar se null
  page: string;
  imageUrl?: string | null;
  author?: string | null;
  description?: string | null;
  category?: string | null;
}
```

Catálogo público:

```ts
{
  id: string;
  name: string;        // title, com overrides
  author: string;
  description: string;
  imageUrl: string;
  category: string;
}
```

Overrides de nome:

- `NerdCast` → `NerdCast`
- `RapaduraCast - Podcast de Cinema e Streaming` → `RapaduraCast`
- `Scicast` → `Scicast`

Só incluir itens com `rss` truthy.

Embutir o JSON no app ou hospedá-lo; a lista deve ser a mesma.

### 5.2 Episódios (parse RSS)

Campos:

```ts
{
  id: string;              // hash/id estável a partir do título (web: generateId(title))
  title: string;
  description: string;     // description | content:encoded | itunes:summary
  audioUrl: string;        // enclosure.url, senão media:content audio
  imageUrl: string;        // itunes:image do item, senão capa do channel
  duration: number;        // segundos, parse itunes:duration (HH:MM:SS ou segundos)
  publishedAt: string;     // pubDate
  podcastName?: string;
  podcastId?: string;
}
```

Descartar item sem title ou sem audioUrl.

Fetch headers: `accept: application/rss+xml, application/xml, text/xml, */*`.

Cache 3600s; refresh força bypass.

### 5.3 Categorias (inglês no JSON → pt-BR na UI)

Arts → Artes  
Audio book → Audiolivro  
Business → Negócios  
Comedy → Comédia  
Education → Educação  
Fiction → Ficção  
Government → Governo  
Health & Fitness → Saúde e Fitness  
History → História  
Kids & Family → Infantil e Família  
Leisure → Lazer  
Music → Música  
News → Notícias  
Religion & Spirituality → Religião e Espiritualidade  
Science → Ciência  
Society & Culture → Sociedade e Cultura  
Sports → Esportes  
TV & Film → TV e Cinema  
Technology → Tecnologia  
True Crime → True Crime  

Filtros de busca usam a chave inglesa; a UI mostra o label.

---

## 6. Player (núcleo)

### 6.1 Estado

```ts
currentEpisode: Episode | null
isPlaying: boolean
duration: number
currentTime: number
isMuted: boolean
playbackRate: number   // default 1
skipSeconds: 5 | 10 | 15 | 30 | 60
```

API:

- `play(episode, startTime?)` — se mesmo id, resume (opcional seek); senão troca src, `load`, aplica rate/mute, play.
- `pause`, `toggle`, `seek(time)`
- `mute` / `unmute`
- `skipForward` / `skipBackward` — usa `skipSeconds`, clamp `[0, duration]`
- `setPlaybackRate(rate)` — opções UI: **0.5, 0.75, 1, 1.25, 1.5, 2**
- `close` — pause, limpa episódio, zera tempo, limpa Now Playing e persistência do player

Dois contextos no web (playback vs time) para não re-renderizar a app inteira a cada `timeupdate`. Replicar essa separação.

### 6.2 Persistência do player

Chave `playerState` (web: `playerState` / em trechos `playerState` — usar **uma** chave estável, preferir `playerState`):

```ts
{ episode?: Episode; episodeId?: string; currentTime: number; isPlaying: boolean }
```

Salvar a cada ~1s durante `timeupdate`. Ao montar: restaurar episódio e posição, **não** autoplay (iOS). `isPlaying` salvo não deve retomar sozinho.

Se o objeto `episode` não tiver `audioUrl`, resolver pelo histórico (`episodeId`).

Ao `ended`: `isPlaying=false`, `currentTime=0`, remover playerState, analytics `episode_complete`.

### 6.3 Histórico durante o play

Upsert no play e a cada ~5s no timeupdate, e em pause/seek, com `currentTime` atual.

### 6.4 Mini player

Visível se `currentEpisode != null` e não maximizado.

- Capa pequena, título, (podcastName ou “PodPocket”)
- Play/pause, skip ±skipSeconds com label “{n}s”
- Seek bar + tempos
- Mute
- Fechar
- Tap na área de info abre maximizado
- Empurra o conteúdo (padding-bottom = altura real do player + tab bar)

### 6.5 Player maximizado

Tela cheia `bg-background`, anima de baixo.

- Minimize e close
- Capa grande rounded-3xl
- Título; se `podcastId`, link/navega para o podcast
- Data e duração
- Slider de progresso, tempos formatados (`h:mm:ss` se >= 1h senão `m:ss`)
- Skip, play grande, mute
- Dropdown de velocidade
- Scroll lock enquanto aberto

### 6.6 Lock screen / Control Center / Android notification

Obrigatório (o web usa Media Session; no nativo é Now Playing / MediaStyle).

Metadata:

- title = título do episódio
- artist = `podcastName` || `"PodPocket"`
- album = mesmo artist
- artwork = `episode.imageUrl` HTTPS (JPEG/PNG, 1:1, preferir 512)

Ações: play, pause, seek backward/forward (`skipSeconds`), seek to.

Atualizar position state ~1s: duration, position, playbackRate.

Background audio + interruption handling (fone, chamada).

Artwork **por episódio**, nunca o ícone do app como capa do Now Playing se houver `imageUrl`.

---

## 7. Persistência local (chaves)

Replicar nomes para possível migração futura de PWA → nativo via mesmo backend, mas no RN use AsyncStorage:

| Chave | Conteúdo |
|---|---|
| `theme` | `"light"` \| `"dark"` |
| `playerState` | estado do player |
| `playerSettings` | `{ skipSeconds }` |
| `playbackHistory` | array de entradas |
| `podcastLibrary` | array; migrar de `podcastFavorites` se existir |
| `watchLater` | array |

Eventos internos (equivalente a `window` events): notificar hooks quando library/history/watchLater/settings mudarem.

### 7.1 playbackHistory entry

```ts
{
  episodeId, title, description, imageUrl, audioUrl,
  duration, currentTime, publishedAt, lastPlayedAt,
  podcastName?, podcastId?
}
```

Sort `lastPlayedAt` desc. Upsert por `episodeId`.

### 7.2 podcastLibrary entry

```ts
{ id, name, author, description, imageUrl, category, savedAt }
```

Não duplicar. Toggle add/remove. Sort `savedAt` desc.

### 7.3 watchLater entry

```ts
{
  episodeId, title, description, imageUrl, audioUrl,
  duration, publishedAt, savedAt, podcastName?, podcastId?
}
```

Não duplicar. Toggle. Sort `savedAt` desc.

Normalização de texto para busca: NFD, remove diacríticos, lower case, trim.

---

## 8. Analytics (Firebase)

Eventos:

- `page_view` { page_path, page_title }
- `play` { episode_title }
- `pause` { episode_title }
- `seek` { episode_title, seek_time }
- `playback_speed` { episode_title, speed }
- `episode_complete` { episode_title }
- `theme_change` { theme }
- `navigation` { from, to }
- `error` { error_message }

Sem auth. Só analytics.

---

## 9. Componentes de UI a espelhar

- `PodcastCard` / `LibraryPodcastItem`: capa, hover scale sutil no press, nome 2 linhas, autor/categoria.
- `FeaturedHero`: carrossel + countdown.
- `PodcastCarousel`: lista horizontal.
- `CategorySeeMoreCard`: card “ver mais”.
- `EpisodeCard` + `WatchLaterButton`.
- `EpisodeModal`.
- `PlayedEpisodeItem` / `WatchLaterEpisodeItem`: mobile = row com capa 64px; desktop = card.
- `LibraryButton`: ícone biblioteca filled/outline.
- `Header` + `PageTitleBar` + `PageHeading`.
- `SearchFilters`: dropdown categoria + sort.
- `ThemeToggle`.
- `Player`, `PlayerMaximized`, `PlayerControls`, `PlayerProgress`, `PlayerInfo`, `PlayerActions`.
- Sidebar/Drawer brand: logo PNG 36×36 + texto “PodPocket” em primary quando expandido.
- Empty states padronizados (título + descrição muted, max-width curto).
- Skeletons na página do podcast enquanto o feed carrega (web tem `EpisodePageSkeleton` / loading.tsx).
- Imagem com fallback (ícone de podcast outline) se URL quebrar.

---

## 10. Formatação

- Datas: `pt-BR` `dd/mm/yyyy`. Inválida → `"Data inválida"`.
- Duração de episódio e tempo do player: `m:ss` ou `h:mm:ss` com zero-pad.
- Contagens sempre no plural correto em português.

---

## 11. Comportamentos finos (não pular)

1. Play a partir do histórico usa `startTime = entry.currentTime`.
2. Remover item do histórico se for o atual → fecha o player.
3. Modal fecha ao iniciar reprodução (não ao pausar).
4. Home search não filtra in-place: navega para Buscar.
5. Busca de episódios na página do podcast filtra só o **título**.
6. Skip seconds compartilhado entre mini, max, lock screen e settings.
7. Tema dark por default; light usa paleta quente off-white, não cinza frio iOS.
8. Sem overscroll bounce agressivo na página do podcast (web: overflow hidden + virtualizer).
9. Player global: sobrevive a mudança de tela.
10. Sem autoplay após restore.
11. Rate e mute persistem na sessão do Audio (ao trocar de episódio, reaplicar).
12. Grid de episódios virtualizado no telefone.
13. Prefetch/prioridade só nas primeiras capas visíveis.
14. App portrait-primary.
15. Status bar: dark content no light, light content no dark; translucent ok.
16. Offline: empty/error amigável ao falhar RSS; catálogo local ainda abre. (Web tem `offline.html` com logo.)

---

## 12. O que NÃO fazer

- Não transformar em agregador com busca Apple/Spotify.
- Não exigir conta.
- Não adicionar social, comentários, download obrigatório (download offline é extra, fora do escopo mínimo, a menos que o usuário peça depois).
- Não usar o ícone do app como artwork do episódio quando houver capa.
- Não animar a troca de tema.
- Não traduzir a UI para inglês.
- Não redesenhar o branding (teal + logo atual).

---

## 13. Critérios de aceite

- Todas as 6 áreas de navegação funcionam.
- Catálogo e categorias iguais ao web.
- Hero com os 5 podcasts na ordem certa (os que existirem no JSON).
- Feed RSS parseado; episódios reproduzem streaming HTTPS.
- Mini + max player + Now Playing iOS/Android com capa do episódio.
- Biblioteca, watch later, histórico e skip settings persistem após kill do app.
- Restore de posição sem autoplay.
- Light `#f7f7f3` / sidebar `#f0efea`; dark `#0b0b18` / primary `#29E0A9`.
- Copies de empty/headings idênticas (pt-BR).
- Firebase events equivalentes.

---

## 14. Ordem de implementação sugerida

1. Shell: tema, splash, tabs, drawer, header.
2. Catálogo estático + Home (hero + carrosséis) + Buscar.
3. Tela do podcast + parser RSS + modal.
4. Player global + persistência + Now Playing.
5. Biblioteca, watch later, histórico.
6. Settings skip.
7. Analytics, polish, virtualização, empty/skeletons.

Implemente como app de produção, não protótipo. Cada tela deve parecer o PodPocket web em mobile, não um template genérico de podcast.
