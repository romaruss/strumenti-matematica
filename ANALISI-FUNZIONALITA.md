# Analisi Funzionalità — Sito Scuola "Strumenti Matematici"

Documento di riferimento per il restauro completo del sito.
Data analisi: 26/11/2026

---

## 1. Panoramica

Applicazione web didattica per bambini della scuola primaria, con giochi ed esercizi
di matematica (operazioni, tabelline, numeri). Realizzata in **Vue 3 + Vite + TypeScript**.

Il sito completo prevede **4 giochi**, ma la versione Vue attuale ne implementa solo **2**:

| Gioco | Stato in Vue | Fonte originale |
|-------|--------------|-----------------|
| Estrazione Operazioni | ✅ Implementato | `P-OperazioniEntroIl100.htm` (versione più ricca) |
| Numeri Armadio 100 | ✅ Implementato | `P-EstrazioniArmadio100.htm` |
| Tabelline | ❌ Da restaurare | `P-tabelline.htm` |
| Somme a memoria | ❌ Da restaurare | `P-SommeAMemoria.htm` |

Le versioni HTML originali dei 4 giochi sono conservate in `public/base/`.

---

## 2. Architettura tecnica

- **Framework**: Vue 3 (Options API nelle view + Composition API per lo stato)
- **Build**: Vite 5
- **Routing**: Vue Router 4 (history mode)
- **Stato**: Pinia (store `counter.ts` presente ma inutilizzato) + `reactive`/`ref` locali + `localStorage`
- **Stile**: TailwindCSS 3 + CSS custom (file in `src/assets/`)
- **Audio**: file `public/campanella.mp3`
- **Persistenza**: `localStorage` per configurazioni dei giochi

### Struttura attuale del progetto

```
src/
├── main.ts                     # Entry point (Vue + Pinia + Router)
├── App.vue                     # Layout: Navbar + Sidebar + <RouterView>
├── assets/
│   ├── base.css                # Variabili CSS + reset
│   ├── main.css                # importa base.css
│   ├── tailwind.css            # direttive Tailwind
│   ├── comune.css              # stili condivisi (bottoni, barre, pallini)
│   ├── estrazioneOperazioni.css
│   ├── estrazioneOperazioni-pannello.css
│   └── numeriArmadio100.css
├── components/
│   ├── AppNavbar.vue           # barra superiore (si riduce allo scroll)
│   └── AppSidebar.vue          # navigazione laterale
├── router/index.ts             # 3 route
├── stores/counter.ts           # store demo (non usato)
├── utils/generateOperation.js  # generazione operazioni matematiche
└── views/
    ├── AppHome.vue             # homepage (quasi vuota)
    ├── estrazioneOperazioni.vue
    └── numeriArmadio100.vue
```

### Rotte

| Path | Nome | Componente |
|------|------|-----------|
| `/` | home | `AppHome.vue` |
| `/estrazioneOperazioni` | estrazioneOperazioni | `estrazioneOperazioni.vue` |
| `/numeriArmadio100` | numeriArmadio100 | `numeriArmadio100.vue` |

---

## 3. Layout comune

### AppNavbar (`components/AppNavbar.vue`)
- Titolo "Strumenti Matematici"
- Sfondo blu `#3e8ed0`, testo bianco centrato
- **Effetto scroll**: quando `window.scrollY > 50` riceve la prop `isScrolled` e la classe
  `small` riduce padding e font-size (transizione 0.3s)

### AppSidebar (`components/AppSidebar.vue`)
- Titolo "Funzionalità"
- Lista link:
  - Operazioni → `/estrazioneOperazioni`
  - Armadio del 100 → `/numeriArmadio100`
  - Tabelline → `/` ⚠️ **da collegare alla nuova pagina**
  - Home → `/`
- Larghezza 250px, sticky, bordo sinistro blu

### App.vue
- Contenitore flex: `<main>` (RouterView) + `<AppSidebar>`
- Listener `scroll` montato/smontato correttamente
- `.main-content.scrolled` applica `scale(0.95)`

---

## 4. Gioco 1 — Estrazione Operazioni (`views/estrazioneOperazioni.vue`)

Genera e propone operazioni matematiche casuali con timer.

### 4.1 Pannello di Configurazione (overlay modale)

Quattro colonne con checkbox di categoria e sotto-opzioni:

**Addizioni**
- `Add10` — Addizioni entro il 10
- `Add20` — Addizioni entro il 20
- `Add100` — Addizioni entro il 100
- `FirstAddendTens` — Primo addendo solo decine tonde
- `SecondAddendTens` — Secondo addendo solo decine tonde
- `ThreeAddends` — Tre addendi
- `ThirdAddendTens` — Terzo addendo solo decine tonde
- ⚠️ Le 4 sotto-opzioni richiedono `Add100` selezionato (logica `isChildDisabled`/`toggleChildOptions`)

**Sottrazioni**
- `Sub10` — entro il 10
- `Sub20` — entro il 20
- `Sub100` — entro il 100

**Moltiplicazioni**
- `MultTab` — entro le tabelline
- `MultNoCarry` — senza riporto
- `MultCarry` — con riporto

**Divisioni**
- `DivTabelline` — delle tabelline
- `DivNoResto` — in riga senza resto
- `DivResto` — in riga con resto
- `DivRestoInt` — in riga con resto interno

**Opzioni generali (riga a tutta larghezza)**
- `Attiva suono` (checkbox)
- `Quante operazioni estrarre`: select 5 / 10 / 15 / 20
- `Risposta digitale` (checkbox) — abilita input risposta
- Pulsante `Chiudi`

Ogni categoria ha una checkbox master (`sectionEnabled`) che abilita/disabilita le sotto-opzioni.

### 4.2 Area centrale

- Pulsante `Configurazione` (in alto a destra, disabilitato durante il gioco)
- Titolo "Operazioni"
- Riepilogo delle opzioni selezionate
- Slider `Timer di gioco` (1–30 secondi, disabilitato durante il gioco)
- Pulsante `Inizia` / `Stop`
- Display operazione corrente (font 48px)
- Se "Risposta digitale": input testo + pulsante `Invio` (con tasto Enter)

### 4.3 Barra del tempo e progresso

- `.time-bar`: barra verde che si svuota, con transizione fluida (`no-transition` → `smooth-transition`)
- `.progress-indicator`: un pallino per operazione, colorato per stato:
  - `pending` = blu, `correct` = verde, `incorrect` = rosso, `active` = azzurro, `incomplete` = arancione

### 4.4 Risultati

- Tabella con `expression` e `correctAnswer` di ogni operazione
- Pulsante `Ricomincia`

### 4.5 Logica e persistenza

- Config salvata in `localStorage` (chiave `config`)
- `startGame`: avvia, resetta lista, genera prima operazione
- Timer `setInterval` ogni 500ms: riduce la barra; allo scadere marca `incomplete` e passa avanti
- `submitAnswer`: normalizza spazi e confronta stringa; marca `correct`/`incorrect`
- Suono campanella a ogni nuova operazione se attivo
- Fine gioco quando estratte tutte → `showResults`

### 4.6 ⚠️ Bug / lacune note

- `playSound` è definita ma **commentata** nel wrapper → il suono non parte
- `resetOperations()` non viene chiamato in `startGame` → i duplicati non si resettano tra sessioni
- Le opzioni `FirstAddendTens`, `SecondAddendTens`, `ThirdAddendTens` **non sono implementate** in `generateAdd100` (gestisce solo `ThreeAddends`)
- Il timer usa intervallo 500ms ma decrementa la barra di `100/gameTimer` → la barra si svuota al doppio della velocità
- `clearInterval(timerIntervalEO.value)` errato in `submitAnswer` (usa `.value` su un numero)

---

## 5. Gioco 2 — Numeri Armadio 100 (`views/numeriArmadio100.vue`)

Estrazione casuale di pallini numerati su una griglia 10×10 (l'"armadio del 100").

### 5.1 Configurazione
- `Quanti pallini estrarre`: select 5 / 10 / 15
- `Attiva suono` (checkbox)
- Pulsante `Chiudi`

### 5.2 Area principale
- **Left panel**: slider `Tempo tra le estrazioni` (1–10 s, disabilitato durante il gioco); pulsanti `Inizia` / `Stop` / `Restart`
- **Center panel**: griglia 100 pallini (10×10 con spazio extra tra 5ª e 6ª riga/colonna, come un abaco)
- **Right panel**: pulsante `Configurazione` (disabilitato durante il gioco)

### 5.3 Dinamica
- Estrazione casuale di un indice 0–99, uno alla volta
- Pallino corrente rosso, il precedente torna verde
- Barra del tempo + indicatori di progresso
- Suono campanella a ogni estrazione se attivo

### 5.4 Risultati
- Pulsante `Visualizza Risultati`: mostra i numeri estratti, colora di rosso tutti i pallini estratti
  e mostra il numero (1–100) dentro ciascuno

### 5.5 Persistenza
- `localStorage`: `selectedDotCount`, `enableSound`, `gameTimer`

### 5.6 ⚠️ Bug / lacune note
- `extractDot` non evita i duplicati → lo stesso numero può uscire più volte
- La gestione della progress-bar ha una doppia assegnazione (`incomplete` poi `active`)
- `if (numeroEstratto.value)` tratta lo 0 come falsy (il pallino 1 non viene resettato correttamente)

---

## 6. Gioco 3 — Tabelline (`public/base/P-tabelline.htm`) — DA RESTAURARE

### Configurazione
- Checkbox tabelline: 2, 3, 4, 5, 6, 7, 8, 9 (tutte attive di default)
- Slider `Tempo` (5–30 secondi, default 10), salvato in `localStorage` (`operationTime`)
- Checkbox `Attiva suono campanella`

### Dinamica
- 10 operazioni fisse
- Ogni operazione = `tabella × moltiplicatore`, dove il moltiplicatore va da 1 a 10
  (tabella scelta casualmente tra quelle selezionate)
- Barra di progresso che si svuota; allo scadere passa all'operazione successiva
- Quadrati indicatori (blu → rosso quando attivo)

### Risultati
- Tabella Operazione / Risultato
- Pulsanti `Risultati`, `Ricomincia`, `Home`

### Da portare in Vue
- Nuova view `views/tabelline.vue` + rotta `/tabelline`
- Collegare il link "Tabelline" nella sidebar

---

## 7. Gioco 4 — Somme a Memoria (`public/base/P-SommeAMemoria.htm`) — DA RESTAURARE

### Configurazione
- Slider `Tempo` (5–30 secondi, default 10), salvato in `localStorage`
- Checkbox `Attiva suono campanella`
- Checkbox categorie (stato salvato in `localStorage`):
  - `Amici del 10` — coppie che sommano 10 (1+9, 2+8, …)
  - `A memoria entro il 10`
  - `Numeri uguali` — (1+1, 2+2, … 10+10)
  - `A memoria fino a 20`

### Dinamica
- 10 operazioni estratte da liste predefinite per categoria
- Coppie mescolate (shuffle) e **senza ripetizioni** (`usedSums`)
- Barra di progresso + quadrati indicatori (blu → rosso)
- Suono campanella a ogni operazione

### Risultati
- Tabella Operazione / Risultato
- Pulsanti `Risultati`, `Ricomincia`, `Home`

### Da portare in Vue
- Nuova view `views/sommeAMemoria.vue` + rotta `/sommeAMemoria`
- Aggiungere il link nella sidebar (non presente attualmente)

---

## 8. Utility — `utils/generateOperation.js`

Funzione principale: `generateOperation(selectedOptions)` → sceglie casualmente una categoria
tra quelle selezionate e genera l'operazione. Mantiene un array `extractedOperations` per
evitare duplicati nella stessa sessione. Espone anche `resetOperations()`.

### Generatori

**Addizioni**
- `generateAdd10` — due addendi, somma ≤ 10
- `generateAdd20` — due addendi, somma 11–20
- `generateAdd100` — due addendi (o tre se `ThreeAddends`), somma ≤ 100

**Sottrazioni** (risultato sempre > 0)
- `generateSub10` — entro il 10
- `generateSub20` — entro il 20
- `generateSub100` — entro il 100

**Moltiplicazioni**
- `generateMultTab` — fattori 2–10
- `generateMultNoCarry` — a due cifre senza riporto
- `generateMultCarry` — a due cifre con riporto

**Divisioni**
- `generateDivTabelline` — divisioni esatte entro le tabelline
- `generateDivNoResto` — in riga senza resto (dividendo due cifre, quoziente > 10)
- `generateDivResto` — con resto, risposta in forma `quoziente + resto`
- `generateDivRestoInt` — con resto "interno" (risposta intera)

---

## 9. Stato attuale del restauro (progetto `sito-scuola-vibe`)

### ✅ Già funzionante
- Struttura Vue 3 + Vite + Docker
- Layout (Navbar, Sidebar, RouterView)
- Routing base (3 rotte)
- Utility `generateOperation.js` (logica completa)
- View `estrazioneOperazioni.vue` (funzionante, con bug minori)
- View `numeriArmadio100.vue` (funzionante, con bug minori)
- Asset audio `public/campanella.mp3`

### ⚠️ Da completare / correggere
1. **CSS**: i file in `src/assets/` sono versioni minimali/placeholder → ripristinare i CSS completi originali
2. **Tabelline**: creare view + rotta + link sidebar
3. **Somme a memoria**: creare view + rotta + link sidebar
4. **Home**: `AppHome.vue` è quasi vuota → creare una vera pagina iniziale con le card dei giochi
5. **Sidebar**: collegare correttamente "Tabelline"; aggiungere "Somme a memoria"
6. **Bug estrazioneOperazioni**: suono, reset duplicati, opzioni decine tonde, timer 500ms
7. **Bug numeriArmadio100**: evitare duplicati, gestione pallino 0/1
8. **index.html**: titolo "Strumenti Matematici1" (typo) e link `styles.css` da rimuovere

---

## 10. Piano di restauro suggerito (fasi)

1. **Fase 1 — Fondamenta**: ripristinare i CSS completi originali; sistemare `index.html`
2. **Fase 2 — Home**: pagina iniziale con card/collegamenti ai 4 giochi
3. **Fase 3 — Giochi esistenti**: correggere i bug di `estrazioneOperazioni` e `numeriArmadio100`
4. **Fase 4 — Tabelline**: nuova view + rotta + link
5. **Fase 5 — Somme a memoria**: nuova view + rotta + link
6. **Fase 6 — Rifinitura**: refactoring in TypeScript, store Pinia per configurazioni, accessibilità

---

## 11. Note tecniche per il "vibe coding"

- Le view usano Options API con `setup()`; si può migrare gradualmente a `<script setup>`
- Le configurazioni sono su `localStorage`: si può centralizzare in uno store Pinia
- `generateOperation.js` è JS puro: si può tipizzare in `.ts` con interfacce `Operation` e `SelectedOptions`
- I CSS per-gioco sono importati via `<style>` con `@import "@/assets/..."` (funziona ma genera warning
  di scoping); meglio importarli in `main.ts` o in `<style scoped>` con classi dedicate

---

# PARTE 2 — Nuova architettura modulare (v2)

Questa parte descrive la **ristrutturazione** del sito: stesse funzionalità dei giochi,
ma con **timer, configurazione, layout e stile riutilizzabili** e una grafica adatta ai bambini.

## 12. Obiettivi del restauro

1. **Mantenere** tutte le funzionalità dei 4 minigiochi.
2. **Modularità**: ogni parte comune (timer, config, progresso, risultati, layout) diventa
   un componente/composable riutilizzabile.
3. **Estetica per bambini**: colori vivaci, forme arrotondate, font giocosi, animazioni,
   emoji come icone, target touch grandi.
4. **Facilità di creazione di nuovi minigiochi**: aggiungere un gioco deve significare
   scrivere solo la logica del gioco, riusando tutto il resto.

## 13. Design system

### Palette colori (Tailwind `extend`)
| Nome | Valore | Uso |
|------|--------|-----|
| `brand` (viola) | 50→900 (base `#7c3aed`) | colore principale |
| `fun.pink` | `#f472b6` | accenti |
| `fun.amber` | `#fbbf24` | accenti / avvisi |
| `fun.green` | `#34d399` | successo / start |
| `fun.blue` | `#60a5fa` | info |
| `fun.orange` | `#fb923c` | warning |
| `fun.red` | `#f87171` | errore / stop |

Sfondo pagina: gradiente morbido `indigo-50 → pink-50 → cyan-50`.

### Tipografia
- **Titoli / display**: `Fredoka` (arrotondato, giocoso)
- **Testo**: `Nunito` (leggibile, morbido)
- Caricati da Google Fonts in `index.html`.

### Forme e ombre
- Raggi generosi: `rounded-2xl` / `rounded-3xl` / `rounded-4xl` (2rem)
- Ombre colorate: `shadow-fun` / `shadow-fun-lg` (viola tenue)
- Bottoni grandi con effetto "premuto" e hover con sollevamento.

### Animazioni (Tailwind keyframes)
- `wiggle` (scuotimento giocoso), `pop` (comparsa), `float` (fluttuazione),
  `bounce-in` per i pallini attivi.

## 14. Libreria componenti riutilizzabili

### `components/ui/`
| Componente | Scopo | Props / Emits principali |
|------------|-------|--------------------------|
| `GameButton.vue` | Pulsante stilizzato | `variant` (primary/secondary/success/danger/warning/ghost), `size` (sm/md/lg), `disabled` |
| `GameCard.vue` | Card di selezione gioco in home | `emoji`, `title`, `description`, `color`, `to` |
| `ConfigPanel.vue` | Overlay modale di configurazione (slot body/footer) | `open`, `title`; emette `close` |
| `SoundToggle.vue` | Toggle suono campanella | `v-model` (boolean) |

### `components/game/`
| Componente | Scopo | Props / Emits principali |
|------------|-------|--------------------------|
| `GameLayout.vue` | Template pagina gioco (header+board+footer) | `title`, `emoji`; slot: `actions`, `config`, default (board), `timer`, `progress`, `controls`, `results` |
| `GameControls.vue` | Pulsanti Inizia/Stop/Ricomincia | `started`, `finished`; emette `start`, `stop`, `restart`; slot extra |
| `TimeBar.vue` | Barra del tempo animata | `progress` (0–100), `variant` |
| `ProgressDots.vue` | Indicatore di progresso (pallini/quadrati) | `statuses: string[]`, `shape` |
| `ResultsTable.vue` | Tabella risultati generica | `columns`, `rows`, `title` |

### `components/` (layout)
| Componente | Scopo |
|------------|-------|
| `AppNavbar.vue` | Barra superiore giocosa (gradiente, logo, titolo) |
| `AppSidebar.vue` | Menu laterale con card-emoji per ogni gioco |

## 15. Composables (logica riutilizzabile)

| Composable | Responsabilità |
|------------|----------------|
| `useGameTimer.ts` | Motore del timer: `start(duration)`, `stop()`, `reset()`; espone `remaining`, `progress`, `isRunning`; callback `onTimeout`, `onTick`. Basato su `Date.now()` per precisione. **Usato da tutti i giochi.** |
| `useSound.ts` | Riproduce `campanella.mp3` (con gestione errori se l'autoplay è bloccato). |
| `usePersistentState.ts` | `ref` sincronizzato con `localStorage` (config che sopravvive al reload). |

## 16. Struttura file (v2)

```
src/
├── main.ts
├── App.vue                      # Layout: Navbar + main + Sidebar
├── router/index.ts              # 5 route (home + 4 giochi)
├── assets/
│   └── main.css                 # @tailwind + base + font + utility custom
├── composables/
│   ├── useGameTimer.ts
│   ├── useSound.ts
│   └── usePersistentState.ts
├── components/
│   ├── AppNavbar.vue
│   ├── AppSidebar.vue
│   ├── ui/
│   │   ├── GameButton.vue
│   │   ├── GameCard.vue
│   │   ├── ConfigPanel.vue
│   │   └── SoundToggle.vue
│   └── game/
│       ├── GameLayout.vue
│       ├── GameControls.vue
│       ├── TimeBar.vue
│       ├── ProgressDots.vue
│       └── ResultsTable.vue
├── games/
│   ├── EstrazioneOperazioni.vue
│   ├── NumeriArmadio100.vue
│   ├── Tabelline.vue
│   └── SommeAMemoria.vue
├── utils/
│   └── generateOperation.ts     # tipizzato (era .js)
└── views/
    └── AppHome.vue              # home con card dei 4 giochi
```

### Rotte v2
| Path | Gioco |
|------|-------|
| `/` | Home |
| `/operazioni` | Estrazione Operazioni |
| `/armadio-100` | Numeri Armadio 100 |
| `/tabelline` | Tabelline |
| `/somme` | Somme a memoria |

## 17. Ricetta: creare un nuovo minigioco

Per aggiungere un gioco nuovo (es. "Sottrazioni veloci") basta:

1. Creare `src/games/SottrazioniVeloci.vue`.
2. Usare `<GameLayout>` con gli slot e i componenti `GameControls`, `TimeBar`,
   `ProgressDots`, `ResultsTable`, `ConfigPanel`.
3. Usare il composable `useGameTimer` per il conto alla rovescia:
   ```ts
   const timer = useGameTimer({ onTimeout: nextQuestion })
   timer.start(10) // 10 secondi
   ```
4. Usare `usePersistentState` per salvare la configurazione.
5. Scrivere solo la logica specifica (come generare le domande e valutare le risposte).
6. Aggiungere una `GameCard` in `AppHome.vue` e una rotta in `router/index.ts`.

Nessuna logica di timer/layout/stile va riscritta.

## 18. Stato di implementazione v2

- [x] Design system (Tailwind, font, CSS base)
- [x] Composables (`useGameTimer`, `useSound`, `usePersistentState`)
- [x] Componenti UI e di gioco
- [x] Layout (Navbar, Sidebar, App)
- [x] Gioco Estrazione Operazioni
- [x] Gioco Numeri Armadio 100
- [x] Gioco Tabelline
- [x] Gioco Somme a memoria
- [x] Home + router
- [x] Pulizia file legacy (vecchie view e CSS rimossi)
- [x] `tsconfig` ripristinato allo standard `@vue/tsconfig` + `env.d.ts`
- [x] Verifica finale su Docker (build/avvio e prove manuali dei 4 giochi)

> Verifica completata dall'utente su Docker: build, avvio e i 4 giochi funzionano.
> (L'ambiente di sviluppo usato dall'agente non dispone di `node`/`npm`/`docker`,
> quindi i test runtime vanno eseguiti sulla macchina che ospita i container.)

## 19. Schede didattiche (nuova funzionalità)

Strumento per insegnanti: catalogo di attività riutilizzabili e compositore di schede
su pagine A4 reali (2 colonne × 4 righe), stampabili o esportabili in PDF dal browser.

### Stack
- **Frontend:** Vue 3 (integrato nel sito esistente) + Tailwind.
- **Backend:** Fastify + `better-sqlite3` (database `data/schede.db`).
- **Validazione:** Zod condiviso tra client e server (`shared/schema.ts`).
- **Auth:** rimandata (autore locale, `authorId = "local"`).

### Geometria A4
- Pagina `210mm × 297mm`, margini `10mm`, area utile `190mm × 277mm`.
- Griglia 2 colonne × 4 righe, gap `4mm`.
- Slot `1×1` = `93mm × 66.25mm`; `colsSpan` 1–2, `rowsSpan` 1–4.
- CSS Grid con dimensioni in `mm`, `overflow: hidden` sugli slot (nessuna espansione).

### Backend (porta 3001, proxata da Vite su `/api`)
- `GET/POST /api/activities`, `GET/PUT/DELETE /api/activities/:id`
- `GET/POST /api/sheets`, `GET/PUT/DELETE /api/sheets/:id`
- `GET /api/health`
- Seed automatico: 3 attività aritmetiche al primo avvio + 1 campione per ciascun
  nuovo tipo (flag `seed_extra_v1` nella tabella `settings`, niente duplicati).

### Tipi di attività
- `arithmetic_grid` — operazioni generate (add/sub/mul/div/miste) con seed.
- `matching` — collega le opzioni: coppie A/B, colonna B mescolabile con seed, spazio per la lettera.
- `cloze` — testo bucato: buchi indicati con `___`, banco delle parole opzionale.
- `true_false` — vero o falso: affermazioni con risposta corretta opzionale.
- `open_questions` — domande aperte con numero di righe per la risposta.
- `canva_design` — pagina importata da Canva (PNG o PDF), inserita come `2×4` slot
  ma ridimensionabile nel compositore.
- Tutte le risposte sono a **testo libero** per ora (lo studente scrive); i campi
  "risposta corretta" restano nel modello per la futura correzione automatica via DB.
- Tipi già nello schema ma non ancora editabili: `word_problem`, `unplugged_coding`, `rich_text_box`.

### Frontend
- `/schede`: catalogo attività + elenco schede, con badge del tipo.
- `/schede/attivita/nuova` e `/schede/attivita/:id`: editor con selettore del tipo,
  form dinamico per tipo e **anteprima live** dello slot in scala.
- `/schede/:id`: compositore A4 (aggiunta nel primo spazio libero, spostamento e
  ridimensionamento delle attività con drag sulla griglia, rimozione, pagine,
  salvataggio, stampa/PDF via `window.print()`).
- Componenti: `A4Page`, `ActivityRenderer`, `ArithmeticGridActivity`, `MatchingActivity`,
  `ClozeActivity`, `TrueFalseActivity`, `OpenQuestionsActivity`, `CanvaDesignActivity`.

### Checklist schede didattiche
- [x] Schema Zod condiviso (attività + schede + validazione sovrapposizioni)
- [x] Backend Fastify + SQLite con CRUD e seed
- [x] Client API + generatore operazioni deterministico (seed)
- [x] Componenti A4/slot/renderer + CSS stampa
- [x] Catalogo, authoring attività e compositore scheda
- [x] Spostamento/ridimensionamento attività nel compositore
- [x] Rotta e voce sidebar "Schede didattiche"
- [x] Editor multi-tipo con anteprima live
- [x] Renderer per matching, testo bucato, vero/falso e domande aperte
- [x] Campioni seed per i nuovi tipi
- [ ] Verifica runtime su Docker dopo rebuild (tutti i tipi)

> Per attivare: `docker compose up -d --build` (nuove dipendenze native). Se il
> container riusa vecchi `node_modules`, usare `docker compose down -v` prima del rebuild.

## 20. Integrazione Canva (import design)

Collegamento OAuth all'account Canva per importare design come pagine A4.

### Flusso
1. `/schede/canva` mostra lo stato dell'integrazione.
2. "Collega Canva" → il backend genera l'URL OAuth 2.0 con PKCE.
3. Canva reindirizza a `/api/canva/callback`; il backend scambia il code e salva
   access/refresh token in SQLite (`settings`, chiave `canva_tokens`).
4. La UI elenca i design (`GET /api/canva/designs`).
5. Import: `POST /api/canva/import` → export job Canva, download, salvataggio in
   `data/canva/`, creazione attività `canva_design` (layout `2×4`).
6. PNG: una attività per pagina. PDF: file originale salvato; se `pdftoppm`
   (`poppler-utils`) è disponibile viene convertito in PNG per la stampa, altrimenti
   resta come allegato PDF.

### Configurazione
- Canva Developer Portal → creare un'app "Canva for your platform" **Public** (non
  Private, riservata a Canva Enterprise) con scope `design:meta:read design:content:read`.
- Redirect URL: `${APP_BASE_URL}/api/canva/callback`.
- Variabili nel `.env` del container:
  ```
  CANVA_CLIENT_ID=...
  CANVA_CLIENT_SECRET=...
  APP_BASE_URL=https://matematica.romaruss.freeddns.org
  # opzionali
  CANVA_REDIRECT_URI=...
  CANVA_SCOPES=design:meta:read design:content:read
  CANVA_ADMIN_TOKEN=...
  CANVA_PDF_DPI=200
  CANVA_DATA_DIR=/app/data/canva
  ```
- `CANVA_ADMIN_TOKEN` è opzionale ma consigliato se il sito è raggiungibile da Internet:
  protegge le rotte Canva (lista/import/scollega) con header `X-Canva-Admin-Token`;
  la UI lo chiede e lo tiene in `sessionStorage`.
- `data/**` (database SQLite e file Canva) non deve essere servito da Vite: è bloccato
  sia da `server.fs.deny` sia dal plugin `block-private-data` in `vite.config.ts`.
- Gli asset Canva sono serviti solo da `/api/canva/assets/:id` con UUID non indovinabile.
- Riavviare/ricostruire: `docker compose up -d --build` (serve `poppler-utils` per
  convertire i PDF).

### API
- `GET /api/canva/status`
- `GET /api/canva/connect`
- `GET /api/canva/callback`
- `POST /api/canva/disconnect`
- `GET /api/canva/designs?query=&continuation=`
- `POST /api/canva/import`
- `GET /api/canva/assets/:id`

### Dati
- `canva_oauth_states`: state PKCE temporaneo.
- `canva_assets`: metadati dei file scaricati (PNG/PDF) in `data/canva/`.
- Token in `settings` (`canva_tokens`), mai esposti al browser.

### Checklist Canva
- [x] Schema `canva_design` + renderer
- [x] OAuth PKCE + refresh token + storage SQLite
- [x] Lista design + export/import + download asset
- [x] Conversione PDF→PNG con poppler (fallback PDF)
- [x] `poppler-utils` nel Dockerfile
- [x] UI `/schede/canva` + pulsante nel catalogo
- [x] Protezione opzionale con `CANVA_ADMIN_TOKEN`
- [x] Blocco accesso diretto a `data/` da Vite
- [ ] Configurazione app Canva e verifica runtime su Docker (a cura dell'utente)
