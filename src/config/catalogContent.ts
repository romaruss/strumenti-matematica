export type CatalogVisual =
  { type: 'clock'; hour: number; minute: number } | { type: 'grid'; cells: string[] }

export interface CatalogQuestion {
  prompt: string
  choices: string[]
  answer: string
  visual?: CatalogVisual
}

export interface CatalogQuizContent {
  kind: 'quiz'
  questions: CatalogQuestion[]
}

export interface CatalogMelodyContent {
  kind: 'melody'
}

export interface CatalogWord {
  word: string
  display: string
  icon: string
}

export interface CatalogWordsearchContent {
  kind: 'wordsearch'
  size: number
  words: CatalogWord[]
}

export type CatalogContent = CatalogQuizContent | CatalogMelodyContent | CatalogWordsearchContent

export const CATALOG_CONTENT: Record<string, CatalogContent> = {
  'che-ora-e': {
    kind: 'quiz',
    questions: [
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's three o'clock.", "It's half past three.", "It's a quarter to three."],
        answer: "It's three o'clock.",
        visual: {
          type: 'clock',
          hour: 3,
          minute: 0,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's half past seven.", "It's seven o'clock.", "It's a quarter past seven."],
        answer: "It's half past seven.",
        visual: {
          type: 'clock',
          hour: 7,
          minute: 30,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's a quarter past four.", "It's a quarter to four.", "It's half past four."],
        answer: "It's a quarter past four.",
        visual: {
          type: 'clock',
          hour: 4,
          minute: 15,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's a quarter to nine.", "It's a quarter past eight.", "It's nine o'clock."],
        answer: "It's a quarter to nine.",
        visual: {
          type: 'clock',
          hour: 8,
          minute: 45,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's ten past ten.", "It's ten to ten.", "It's half past ten."],
        answer: "It's ten past ten.",
        visual: {
          type: 'clock',
          hour: 10,
          minute: 10,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's ten to two.", "It's ten past one.", "It's two o'clock."],
        answer: "It's ten to two.",
        visual: {
          type: 'clock',
          hour: 1,
          minute: 50,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's twenty past six.", "It's twenty to six.", "It's half past six."],
        answer: "It's twenty past six.",
        visual: {
          type: 'clock',
          hour: 6,
          minute: 20,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's twenty to twelve.", "It's twenty past eleven.", "It's twelve o'clock."],
        answer: "It's twenty to twelve.",
        visual: {
          type: 'clock',
          hour: 11,
          minute: 40,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: ["It's five past nine.", "It's five to nine.", "It's half past nine."],
        answer: "It's five past nine.",
        visual: {
          type: 'clock',
          hour: 9,
          minute: 5,
        },
      },
      {
        prompt: "Che ora mostra l'orologio?",
        choices: [
          "It's twenty-five to three.",
          "It's twenty-five past two.",
          "It's half past two.",
        ],
        answer: "It's twenty-five to three.",
        visual: {
          type: 'clock',
          hour: 2,
          minute: 35,
        },
      },
    ],
  },
  'modo-indicativo': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Che tempo del modo indicativo è «Noi leggiamo»?',
        choices: ['Presente', 'Passato prossimo', 'Imperfetto', 'Trapassato prossimo'],
        answer: 'Presente',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Tu scrivevi»?',
        choices: ['Imperfetto', 'Presente', 'Passato prossimo', 'Trapassato prossimo'],
        answer: 'Imperfetto',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Voi avete giocato»?',
        choices: ['Passato prossimo', 'Presente', 'Imperfetto', 'Trapassato prossimo'],
        answer: 'Passato prossimo',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Egli partirà»?',
        choices: ['Futuro semplice', 'Presente', 'Passato prossimo', 'Imperfetto'],
        answer: 'Futuro semplice',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Io ero arrivato»?',
        choices: ['Trapassato prossimo', 'Presente', 'Passato prossimo', 'Imperfetto'],
        answer: 'Trapassato prossimo',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Essi avevano vinto»?',
        choices: ['Trapassato prossimo', 'Presente', 'Passato prossimo', 'Imperfetto'],
        answer: 'Trapassato prossimo',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Tu disegnasti»?',
        choices: ['Passato remoto', 'Presente', 'Passato prossimo', 'Imperfetto'],
        answer: 'Passato remoto',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Noi saremo tornati»?',
        choices: ['Futuro anteriore', 'Presente', 'Passato prossimo', 'Imperfetto'],
        answer: 'Futuro anteriore',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Io ascoltavo»?',
        choices: ['Imperfetto', 'Presente', 'Passato prossimo', 'Trapassato prossimo'],
        answer: 'Imperfetto',
      },
      {
        prompt: 'Che tempo del modo indicativo è «Egli ebbe finito»?',
        choices: ['Trapassato remoto', 'Presente', 'Passato prossimo', 'Imperfetto'],
        answer: 'Trapassato remoto',
      },
    ],
  },
  'tabelline-sprint': {
    kind: 'quiz',
    questions: [
      {
        prompt: '7 × 8 =',
        choices: ['56', '54', '63'],
        answer: '56',
      },
      {
        prompt: '6 × 9 =',
        choices: ['54', '48', '56'],
        answer: '54',
      },
      {
        prompt: '8 × 8 =',
        choices: ['64', '56', '72'],
        answer: '64',
      },
      {
        prompt: '9 × 7 =',
        choices: ['63', '72', '56'],
        answer: '63',
      },
      {
        prompt: '4 × 8 =',
        choices: ['32', '28', '36'],
        answer: '32',
      },
      {
        prompt: '7 × 6 =',
        choices: ['42', '48', '36'],
        answer: '42',
      },
      {
        prompt: '9 × 9 =',
        choices: ['81', '72', '90'],
        answer: '81',
      },
      {
        prompt: '6 × 6 =',
        choices: ['36', '42', '30'],
        answer: '36',
      },
      {
        prompt: '8 × 9 =',
        choices: ['72', '64', '81'],
        answer: '72',
      },
      {
        prompt: '7 × 7 =',
        choices: ['49', '42', '56'],
        answer: '49',
      },
      {
        prompt: '5 × 9 =',
        choices: ['45', '40', '54'],
        answer: '45',
      },
      {
        prompt: '8 × 6 =',
        choices: ['48', '54', '42'],
        answer: '48',
      },
      {
        prompt: '9 × 4 =',
        choices: ['36', '32', '45'],
        answer: '36',
      },
      {
        prompt: '7 × 5 =',
        choices: ['35', '30', '42'],
        answer: '35',
      },
      {
        prompt: '3 × 9 =',
        choices: ['27', '24', '21'],
        answer: '27',
      },
      {
        prompt: '8 × 5 =',
        choices: ['40', '45', '35'],
        answer: '40',
      },
      {
        prompt: '6 × 4 =',
        choices: ['24', '28', '20'],
        answer: '24',
      },
      {
        prompt: '9 × 8 =',
        choices: ['72', '63', '81'],
        answer: '72',
      },
      {
        prompt: '7 × 4 =',
        choices: ['28', '24', '32'],
        answer: '28',
      },
      {
        prompt: '8 × 3 =',
        choices: ['24', '21', '27'],
        answer: '24',
      },
    ],
  },
  'clima-carte-coordinate': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Qual è la differenza tra tempo atmosferico e clima?',
        choices: [
          'Il tempo cambia ogni giorno; il clima si osserva in almeno 30 anni',
          'Sono esattamente la stessa cosa',
          'Il clima dura solo un pomeriggio',
        ],
        answer: 'Il tempo cambia ogni giorno; il clima si osserva in almeno 30 anni',
      },
      {
        prompt: 'Quale tra questi è un ELEMENTO del clima?',
        choices: ['La temperatura dell’aria', 'La vicinanza al mare', 'L’altitudine'],
        answer: 'La temperatura dell’aria',
      },
      {
        prompt: 'Quale strumento misura la temperatura dell’aria?',
        choices: ['Il termometro', 'Il pluviometro', 'L’anemometro'],
        answer: 'Il termometro',
      },
      {
        prompt: 'Quale elemento del clima indica la quantità di vapore acqueo presente nell’aria?',
        choices: ['L’umidità', 'La pressione atmosferica', 'La latitudine'],
        answer: 'L’umidità',
      },
      {
        prompt: 'Che cosa misura il pluviometro?',
        choices: [
          'La quantità di precipitazioni (pioggia, neve, grandine)',
          'La velocità del vento',
          'La direzione dei punti cardinali',
        ],
        answer: 'La quantità di precipitazioni (pioggia, neve, grandine)',
      },
      {
        prompt: 'Perché l’ALTITUDINE è un fattore del clima?',
        choices: [
          'Perché salendo in alto la temperatura diminuisce',
          'Perché in montagna fa sempre più caldo che al mare',
          'Perché l’altitudine misura le piogge',
        ],
        answer: 'Perché salendo in alto la temperatura diminuisce',
      },
      {
        prompt: 'In che modo la VICINANZA AL MARE influisce sul clima?',
        choices: [
          'Il mare mitiga il clima: d’estate rinfresca e d’inverno riscalda',
          'Il mare rende gli inverni gelidi',
          'Il mare non influisce mai sul clima',
        ],
        answer: 'Il mare mitiga il clima: d’estate rinfresca e d’inverno riscalda',
      },
      {
        prompt: 'Che cos’è la LATITUDINE?',
        choices: [
          'La distanza di un luogo dall’Equatore',
          'L’altezza rispetto al livello del mare',
          'La direzione da cui soffia il vento',
        ],
        answer: 'La distanza di un luogo dall’Equatore',
      },
      {
        prompt: 'Come si comporta una catena montuosa rispetto ai venti?',
        choices: [
          'Fa da barriera e blocca i venti freddi o le nuvole cariche di pioggia',
          'Sposta i continenti verso sud',
          'Trasforma l’acqua salata in acqua dolce',
        ],
        answer: 'Fa da barriera e blocca i venti freddi o le nuvole cariche di pioggia',
      },
      {
        prompt: 'Quale carta geografica mostra fiumi, monti, pianure e laghi?',
        choices: ['La carta fisica', 'La carta politica', 'La pianta stradale'],
        answer: 'La carta fisica',
      },
      {
        prompt:
          'Come si chiamano le linee orizzontali del reticolato geografico parallele all’Equatore?',
        choices: ['Paralleli', 'Meridiani', 'Fusi orari'],
        answer: 'Paralleli',
      },
      {
        prompt: 'Come si chiama il meridiano fondamentale che passa per Londra?',
        choices: ['Meridiano di Greenwich', 'Equatore', 'Tropico del Cancro'],
        answer: 'Meridiano di Greenwich',
      },
      {
        prompt: 'Come si chiamano le linee del reticolato geografico che vanno da Polo a Polo?',
        choices: ['Meridiani', 'Paralleli', 'Isobare'],
        answer: 'Meridiani',
      },
      {
        prompt: 'Quale tra questi è un FATTORE del clima?',
        choices: ['L’altitudine', 'Le precipitazioni', 'L’umidità dell’aria'],
        answer: 'L’altitudine',
      },
    ],
  },
  'puzzle-3x3': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Completa la sequenza di frutta.',
        choices: ['🍇', '🍎', '🍌'],
        answer: '🍇',
        visual: {
          type: 'grid',
          cells: ['🍎', '🍌', '🍇', '🍎', '🍌', '🍇', '🍎', '🍌', '?'],
        },
      },
      {
        prompt: 'Completa la sequenza di colori.',
        choices: ['🟢', '🔴', '🔵'],
        answer: '🟢',
        visual: {
          type: 'grid',
          cells: ['🔴', '🔵', '🟢', '🔴', '🔵', '🟢', '🔴', '🔵', '?'],
        },
      },
      {
        prompt: 'Completa la sequenza di simboli.',
        choices: ['☀️', '⭐', '🌙'],
        answer: '☀️',
        visual: {
          type: 'grid',
          cells: ['⭐', '🌙', '☀️', '⭐', '🌙', '☀️', '⭐', '🌙', '?'],
        },
      },
      {
        prompt: 'Completa la sequenza di oggetti scolastici.',
        choices: ['🎒', '✏️', '📚'],
        answer: '🎒',
        visual: {
          type: 'grid',
          cells: ['✏️', '📚', '🎒', '✏️', '📚', '🎒', '✏️', '📚', '?'],
        },
      },
      {
        prompt: 'Completa la sequenza dello spazio.',
        choices: ['⭐', '🚀', '🌍'],
        answer: '⭐',
        visual: {
          type: 'grid',
          cells: ['🚀', '🌍', '⭐', '🚀', '🌍', '⭐', '🚀', '🌍', '?'],
        },
      },
    ],
  },
  indovinelli: {
    kind: 'quiz',
    questions: [
      {
        prompt:
          'Parlo senza bocca e ascolto senza orecchie. Non ho corpo, ma prendo vita quando qualcuno urla tra i monti o nelle valli. Cosa sono?',
        choices: ['L’eco', 'Il vento', 'La nuvola'],
        answer: 'L’eco',
      },
      {
        prompt: 'Ti seguo ovunque quando c’è il sole, ma scompaio appena entri al buio. Chi sono?',
        choices: ['La tua ombra', 'Il tuo zaino', 'Il tuo riflesso'],
        answer: 'La tua ombra',
      },
      {
        prompt: 'Ho città senza case, fiumi senza acqua e foreste senza alberi. Che cosa sono?',
        choices: ['La carta geografica', 'Un quadro', 'Un sogno'],
        answer: 'La carta geografica',
      },
      {
        prompt: 'Nasco alta e sottile, più lavoro per farti luce e più divento bassa. Chi sono?',
        choices: ['La candela', 'La matita', 'La lampadina'],
        answer: 'La candela',
      },
      {
        prompt:
          'Quando hai bisogno di me mi butti in mare; quando non ti servo più mi tiri su a bordo. Che cosa sono?',
        choices: ['L’ancora', 'La rete', 'Il salvagente'],
        answer: 'L’ancora',
      },
      {
        prompt:
          'Ho tanti denti ma non mordo mai; ogni mattina e ogni sera ti aiuto a tenere il sorriso splendente. Chi sono?',
        choices: ['Lo spazzolino da denti', 'Il pettine', 'La forchetta'],
        answer: 'Lo spazzolino da denti',
      },
      {
        prompt:
          'Corro giorno e notte senza avere gambe, ho un letto ma non dormo mai e ho una bocca che non parla. Chi sono?',
        choices: ['Il fiume', 'Il treno', 'L’orologio'],
        answer: 'Il fiume',
      },
      {
        prompt:
          'Ho tante foglie ma non sono un albero; ti faccio viaggiare in mille mondi senza muoverti dalla sedia. Chi sono?',
        choices: ['Il libro', 'Il quaderno', 'Il giornale'],
        answer: 'Il libro',
      },
      {
        prompt:
          'Se mi guardi ti guardo, se sorridi ti sorrido, ma se mi chiami non ti rispondo mai. Chi sono?',
        choices: ['Lo specchio', 'La fotografia', 'La finestra'],
        answer: 'Lo specchio',
      },
      {
        prompt: 'Quale mese dell’anno ha 28 giorni?',
        choices: ['Tutti i mesi (ognuno ha almeno 28 giorni!)', 'Solo febbraio', 'Solo dicembre'],
        answer: 'Tutti i mesi (ognuno ha almeno 28 giorni!)',
      },
    ],
  },
  'trova-l-intruso': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Quale emoji è diversa dalle altre?',
        choices: ['🐶', '🐱', '🐭'],
        answer: '🐱',
        visual: {
          type: 'grid',
          cells: ['🐶', '🐶', '🐶', '🐶', '🐱', '🐶', '🐶', '🐶', '🐶'],
        },
      },
      {
        prompt: 'Quale emoji è diversa dalle altre?',
        choices: ['🍎', '🍌', '🍇'],
        answer: '🍌',
        visual: {
          type: 'grid',
          cells: ['🍎', '🍎', '🍎', '🍎', '🍌', '🍎', '🍎', '🍎', '🍎'],
        },
      },
      {
        prompt: 'Quale emoji è diversa dalle altre?',
        choices: ['⭐', '🌙', '☀️'],
        answer: '🌙',
        visual: {
          type: 'grid',
          cells: ['⭐', '⭐', '⭐', '⭐', '🌙', '⭐', '⭐', '⭐', '⭐'],
        },
      },
      {
        prompt: 'Quale emoji è diversa dalle altre?',
        choices: ['🔴', '🔵', '🟢'],
        answer: '🟢',
        visual: {
          type: 'grid',
          cells: ['🔴', '🔴', '🔴', '🔴', '🟢', '🔴', '🔴', '🔴', '🔴'],
        },
      },
      {
        prompt: 'Quale emoji è diversa dalle altre?',
        choices: ['📚', '✏️', '🎒'],
        answer: '✏️',
        visual: {
          type: 'grid',
          cells: ['📚', '📚', '📚', '📚', '✏️', '📚', '📚', '📚', '📚'],
        },
      },
      {
        prompt: 'Quale emoji è diversa dalle altre?',
        choices: ['🚀', '🌍', '⭐'],
        answer: '⭐',
        visual: {
          type: 'grid',
          cells: ['🚀', '🚀', '🚀', '🚀', '⭐', '🚀', '🚀', '🚀', '🚀'],
        },
      },
    ],
  },
  'frasi-da-correggere': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          "Nel giardino c'è tanta erba verde e morbida.",
          'I bambini disegnano una bella casa sul foglo.',
          'La mia famigla prepara i biscoti alla vanilia.',
        ],
        answer: "Nel giardino c'è tanta erba verde e morbida.",
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'I bambini disegnano una bella casa sul foglio.',
          'Nel giardino ce tanta erba verde e morbida.',
          'La mia famigla prepara i biscoti alla vanilia.',
        ],
        answer: 'I bambini disegnano una bella casa sul foglio.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'La mia famiglia prepara i biscotti alla vaniglia.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'La mia famiglia prepara i biscotti alla vaniglia.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'Nel bosco gli scoiattoli raccolgono le ghiande.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'Nel bosco gli scoiattoli raccolgono le ghiande.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'Il falegname taglia il legno con molta attenzione.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'Il falegname taglia il legno con molta attenzione.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'Nel camino scoppietta il fuoco caldissimo.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'Nel camino scoppietta il fuoco caldissimo.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'Vorrei un maglione di lana e un libro di avventure.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'Vorrei un maglione di lana e un libro di avventure.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'A settembre siamo tutti più buoni e gentili.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'A settembre siamo tutti più buoni e gentili.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'La maestra corregge i quaderni sulla cattedra.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'La maestra corregge i quaderni sulla cattedra.',
      },
      {
        prompt: 'Qual è la frase scritta correttamente?',
        choices: [
          'Un grande aquilone vola alto nel cielo azzurro.',
          'Nel giardino ce tanta erba verde e morbida.',
          'I bambini disegnano una bella casa sul foglo.',
        ],
        answer: 'Un grande aquilone vola alto nel cielo azzurro.',
      },
    ],
  },
  'aggettivi-qualificativi': {
    kind: 'quiz',
    questions: [
      {
        prompt: "Il maglione di lana è CALDO. Che grado ha l'aggettivo?",
        choices: [
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
          'Superlativo Assoluto',
        ],
        answer: 'Grado Positivo',
      },
      {
        prompt: "Questa montagna è PIÙ ALTA della collina. Che grado ha l'aggettivo?",
        choices: [
          'Comparativo di Maggioranza',
          'Grado Positivo',
          'Comparativo di Uguaglianza',
          'Superlativo Assoluto',
        ],
        answer: 'Comparativo di Maggioranza',
      },
      {
        prompt: "Luca è VELOCE COME il vento. Che grado ha l'aggettivo?",
        choices: [
          'Comparativo di Uguaglianza',
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Superlativo Assoluto',
        ],
        answer: 'Comparativo di Uguaglianza',
      },
      {
        prompt: "La torta al limone è DOLCISSIMA. Che grado ha l'aggettivo?",
        choices: [
          'Superlativo Assoluto',
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
        ],
        answer: 'Superlativo Assoluto',
      },
      {
        prompt: "Questo sentiero è MENO RIPIDO dell’altro. Che grado ha l'aggettivo?",
        choices: [
          'Comparativo di Minoranza',
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
        ],
        answer: 'Comparativo di Minoranza',
      },
      {
        prompt: "Sara è LA PIÙ SIMPATICA della classe. Che grado ha l'aggettivo?",
        choices: [
          'Superlativo Relativo',
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
        ],
        answer: 'Superlativo Relativo',
      },
      {
        prompt: "Il cielo stellato è LIMPIDO. Che grado ha l'aggettivo?",
        choices: [
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
          'Superlativo Assoluto',
        ],
        answer: 'Grado Positivo',
      },
      {
        prompt: "Il gatto è ARCIContento sul divano. Che grado ha l'aggettivo?",
        choices: [
          'Superlativo Assoluto',
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
        ],
        answer: 'Superlativo Assoluto',
      },
      {
        prompt: "Il treno è PIÙ VELOCE della bicicletta. Che grado ha l'aggettivo?",
        choices: [
          'Comparativo di Maggioranza',
          'Grado Positivo',
          'Comparativo di Uguaglianza',
          'Superlativo Assoluto',
        ],
        answer: 'Comparativo di Maggioranza',
      },
      {
        prompt: "Questo libro è IL MENO NOIOSO della biblioteca. Che grado ha l'aggettivo?",
        choices: [
          'Superlativo Relativo',
          'Grado Positivo',
          'Comparativo di Maggioranza',
          'Comparativo di Uguaglianza',
        ],
        answer: 'Superlativo Relativo',
      },
    ],
  },
  'divisioni-due-cifre': {
    kind: 'quiz',
    questions: [
      {
        prompt: '384 ÷ 12 = ?',
        choices: ['32', '35', '24', '44'],
        answer: '32',
      },
      {
        prompt: '525 ÷ 15 = ?',
        choices: ['35', '32', '24', '44'],
        answer: '35',
      },
      {
        prompt: '432 ÷ 18 = ?',
        choices: ['24', '32', '35', '44'],
        answer: '24',
      },
      {
        prompt: '616 ÷ 14 = ?',
        choices: ['44', '32', '35', '24'],
        answer: '44',
      },
      {
        prompt: '750 ÷ 25 = ?',
        choices: ['30', '32', '35', '24'],
        answer: '30',
      },
      {
        prompt: '512 ÷ 16 = ?',
        choices: ['32', '35', '24', '44'],
        answer: '32',
      },
      {
        prompt: '682 ÷ 22 = ?',
        choices: ['31', '32', '35', '24'],
        answer: '31',
      },
      {
        prompt: '864 ÷ 24 = ?',
        choices: ['36', '32', '35', '24'],
        answer: '36',
      },
      {
        prompt: '945 ÷ 21 = ?',
        choices: ['45', '32', '35', '24'],
        answer: '45',
      },
    ],
  },
  'the-house': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'In which room is the sofa?',
        choices: ['Living room', 'Kitchen', 'Bathroom'],
        answer: 'Living room',
      },
      {
        prompt: 'In which room is the fridge?',
        choices: ['Kitchen', 'Bedroom', 'Bathroom'],
        answer: 'Kitchen',
      },
      {
        prompt: 'In which room is the bath?',
        choices: ['Bathroom', 'Living room', 'Kitchen'],
        answer: 'Bathroom',
      },
      {
        prompt: 'In which room is the bed?',
        choices: ['Bedroom', 'Kitchen', 'Bathroom'],
        answer: 'Bedroom',
      },
      {
        prompt: 'The sofa is red. What colour is the sofa?',
        choices: ['Red', 'Blue', 'Green'],
        answer: 'Red',
      },
      {
        prompt: 'The fridge is light blue. What colour is the fridge?',
        choices: ['Light blue', 'Yellow', 'Pink'],
        answer: 'Light blue',
      },
      {
        prompt: 'The bed is purple. What colour is the bed?',
        choices: ['Purple', 'Orange', 'Brown'],
        answer: 'Purple',
      },
      {
        prompt: 'The towels are purple. Where are the towels?',
        choices: ['Bathroom', 'Kitchen', 'Bedroom'],
        answer: 'Bathroom',
      },
      {
        prompt: 'The cooker is yellow. Where is the cooker?',
        choices: ['Kitchen', 'Living room', 'Bathroom'],
        answer: 'Kitchen',
      },
      {
        prompt: 'The alarm clock is orange. Where is the alarm clock?',
        choices: ['Bedroom', 'Kitchen', 'Bathroom'],
        answer: 'Bedroom',
      },
    ],
  },
  'escape-5-step': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Prendi il doppio di 18, dividilo per 4 e poi togli 2: quale cifra ottieni?',
        choices: ['7', '6', '8'],
        answer: '7',
      },
      {
        prompt:
          'Conta le consonanti della parola «SCUOLA» e somma il numero di sillabe della parola «QUADERNO». Quale cifra trovi?',
        choices: ['6', '5', '7'],
        answer: '6',
      },
      {
        prompt:
          'Somma i punti cardinali principali ai punti cardinali intermedi, poi dividi il risultato per 2.',
        choices: ['4', '3', '5'],
        answer: '4',
      },
      {
        prompt: 'Calcola in inglese: «TWENTY minus ELEVEN». Scrivi il risultato in cifra!',
        choices: ['9', '8', '10'],
        answer: '9',
      },
      {
        prompt: 'Prendi il numero dei Regni dei viventi, moltiplicalo per 3 e sottrai 10.',
        choices: ['5', '4', '6'],
        answer: '5',
      },
    ],
  },
  'sequenze-numeriche': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Completa la sequenza: 5, 10, 15, __, 25.',
        choices: ['20', '18', '30'],
        answer: '20',
      },
      {
        prompt: 'Completa la sequenza: 100, 90, 80, __, 60.',
        choices: ['70', '75', '85'],
        answer: '70',
      },
      {
        prompt: 'Quale numero è il più grande?',
        choices: ['3,55', '3,5', '3,05'],
        answer: '3,55',
      },
      {
        prompt: 'Quale numero è il più piccolo?',
        choices: ['2,04', '2,4', '2,44'],
        answer: '2,04',
      },
      {
        prompt: 'Completa la sequenza: 2, 4, 8, 16, __.',
        choices: ['32', '24', '20'],
        answer: '32',
      },
      {
        prompt: 'Completa la sequenza: 1, 4, 9, 16, __.',
        choices: ['25', '20', '36'],
        answer: '25',
      },
      {
        prompt: "Qual è l'ordine crescente corretto?",
        choices: ['1,2 · 1,5 · 1,8', '1,5 · 1,2 · 1,8', '1,8 · 1,5 · 1,2'],
        answer: '1,2 · 1,5 · 1,8',
      },
      {
        prompt: "Qual è l'ordine decrescente corretto?",
        choices: ['9 · 7 · 5 · 3', '3 · 5 · 7 · 9', '5 · 9 · 3 · 7'],
        answer: '9 · 7 · 5 · 3',
      },
    ],
  },
  sumeri: {
    kind: 'quiz',
    questions: [
      {
        prompt: 'DOVE si sviluppò la civiltà dei Sumeri?',
        choices: [
          'In Mesopotamia, tra i fiumi Tigri ed Eufrate',
          'Lungo il fiume Nilo in Egitto',
          'Sulle montagne delle Alpi',
        ],
        answer: 'In Mesopotamia, tra i fiumi Tigri ed Eufrate',
      },
      {
        prompt: 'QUANDO nacquero le prime città-stato dei Sumeri?',
        choices: ['Intorno al 4000 a.C.', 'Nel 100 d.C.', 'Nel 1900 d.C.'],
        answer: 'Intorno al 4000 a.C.',
      },
      {
        prompt: 'COME erano organizzate politicamente le città sumere (come Ur e Uruk)?',
        choices: [
          'Erano città-stato indipendenti, ciascuna con un proprio re',
          'Erano tutte unite sotto un unico imperatore romano',
          'Non avevano né leggi né capi',
        ],
        answer: 'Erano città-stato indipendenti, ciascuna con un proprio re',
      },
      {
        prompt: 'QUALI erano le attività economiche principali dei Sumeri?',
        choices: [
          'Agricoltura (grazie ai canali), allevamento, artigianato e commercio',
          'Solo pesca nei ghiacciai',
          'Estrazione del petrolio',
        ],
        answer: 'Agricoltura (grazie ai canali), allevamento, artigianato e commercio',
      },
      {
        prompt: 'COME regolavano i Sumeri le piene dei fiumi Tigri ed Eufrate?',
        choices: [
          'Costruendo dighe, argini e canali di irrigazione',
          'Aspettando che i fiumi si prosciugassero',
          'Spostando le città ogni mese',
        ],
        answer: 'Costruendo dighe, argini e canali di irrigazione',
      },
      {
        prompt: 'CHI si trovava al vertice della società sumera?',
        choices: [
          'Il re-sacerdote, seguito dai nobili e dai sacerdoti',
          'I contadini e gli schiavi',
          'I mercanti stranieri',
        ],
        answer: 'Il re-sacerdote, seguito dai nobili e dai sacerdoti',
      },
      {
        prompt: 'CHE COS’ERA la ziqqurat?',
        choices: [
          'Un grande tempio a gradoni dedicato agli dèi, centro della città',
          'Una nave da guerra',
          'Una moneta d’oro',
        ],
        answer: 'Un grande tempio a gradoni dedicato agli dèi, centro della città',
      },
      {
        prompt: 'QUALE religione praticavano i Sumeri?',
        choices: [
          'Erano politeisti: adoravano molti dèi legati alle forze della natura',
          'Credevano in un solo dio',
          'Non avevano templi né divinità',
        ],
        answer: 'Erano politeisti: adoravano molti dèi legati alle forze della natura',
      },
      {
        prompt: 'QUALE fondamentale sistema di comunicazione inventarono intorno al 3500 a.C.?',
        choices: [
          'La scrittura cuneiforme incisa su tavolette d’argilla',
          'La stampa a computer',
          'I geroglifici su fogli di plastica',
        ],
        answer: 'La scrittura cuneiforme incisa su tavolette d’argilla',
      },
      {
        prompt: 'QUALE importantissima invenzione facilitò i trasporti e il lavoro dei vasai?',
        choices: ['La ruota', 'Il motore a scoppio', 'La bussola magnetica'],
        answer: 'La ruota',
      },
      {
        prompt: 'QUALI altri strumenti inventarono i Sumeri per lavorare i campi?',
        choices: [
          'L’aratro trainato dai buoi e il carro a ruote',
          'Il trattore a benzina',
          'La mietitrebbia elettrica',
        ],
        answer: 'L’aratro trainato dai buoi e il carro a ruote',
      },
      {
        prompt: 'QUALI conoscenze scientifiche svilupparono i sacerdoti sumeri?',
        choices: [
          'L’astronomia, il calendario lunare e il sistema di calcolo sessagesimale (base 60)',
          'La navigazione nello spazio',
          'La televisione',
        ],
        answer:
          'L’astronomia, il calendario lunare e il sistema di calcolo sessagesimale (base 60)',
      },
    ],
  },
  'cellula-5-regni': {
    kind: 'quiz',
    questions: [
      {
        prompt:
          'Quali sono le tre parti principali presenti SIA nella cellula animale SIA in quella vegetale?',
        choices: [
          'Membrana cellulare, citoplasma e nucleo',
          'Cloroplasti, parete cellulare e radici',
          'Foglie, tronco e fiori',
        ],
        answer: 'Membrana cellulare, citoplasma e nucleo',
      },
      {
        prompt: 'Qual è la funzione del NUCLEO nella cellula?',
        choices: [
          'Dirige tutte le attività della cellula e contiene il DNA',
          'Produce la clorofilla verde',
          'Sostiene la pianta come uno scheletro',
        ],
        answer: 'Dirige tutte le attività della cellula e contiene il DNA',
      },
      {
        prompt: 'Che cosa fa la MEMBRANA CELLULARE?',
        choices: [
          'Avvolge la cellula, la protegge e regola ciò che entra ed esce',
          'Produce energia dalla luce del sole',
          'Contiene solo aria',
        ],
        answer: 'Avvolge la cellula, la protegge e regola ciò che entra ed esce',
      },
      {
        prompt: 'Che cos’è il CITOPLASMA?',
        choices: [
          'Una sostanza gelatinosa in cui sono immersi gli organuli cellulari',
          'Il guscio duro esterno della cellula',
          'Un tipo di fungo',
        ],
        answer: 'Una sostanza gelatinosa in cui sono immersi gli organuli cellulari',
      },
      {
        prompt: 'Che cosa sono gli ORGANULI nella cellula (come i mitocondri)?',
        choices: [
          'Piccole strutture che svolgono funzioni vitali, come produrre energia',
          'Le zampe della cellula',
          'I semi della pianta',
        ],
        answer: 'Piccole strutture che svolgono funzioni vitali, come produrre energia',
      },
      {
        prompt: 'Quale struttura della cellula vegetale svolge la fotosintesi clorofilliana?',
        choices: ['I cloroplasti', 'Il nucleo', 'La membrana cellulare'],
        answer: 'I cloroplasti',
      },
      {
        prompt:
          'Quale rivestimento rigido protegge e dà forma regolare SOLO alla cellula vegetale?',
        choices: ['La parete cellulare', 'Il citoplasma', 'Il nucleo'],
        answer: 'La parete cellulare',
      },
      {
        prompt: 'Che cosa sono i VACUOLI grandi della cellula vegetale?',
        choices: [
          'Serbatoi che contengono acqua e sostanze di riserva',
          'Organi per muoversi',
          'Piccoli animali invisibili',
        ],
        answer: 'Serbatoi che contengono acqua e sostanze di riserva',
      },
      {
        prompt: 'Quali sono i 5 REGNI in cui vengono classificati tutti gli esseri viventi?',
        choices: [
          'Monere, Protisti, Funghi, Piante, Animali',
          'Mammiferi, Uccelli, Pesci, Rettili, Anfibi',
          'Rocce, Acqua, Aria, Piante, Animali',
        ],
        answer: 'Monere, Protisti, Funghi, Piante, Animali',
      },
      {
        prompt:
          'A quale regno appartengono i batteri, organismi unicellulari senza nucleo ben definito?',
        choices: ['Regno delle Monere', 'Regno delle Piante', 'Regno dei Funghi'],
        answer: 'Regno delle Monere',
      },
      {
        prompt: 'Perché i FUNGHI formano un regno a parte e non sono piante?',
        choices: [
          'Perché non hanno clorofilla e non fanno la fotosintesi: sono eterotrofi',
          'Perché sanno volare',
          'Perché vivono solo nel fuoco',
        ],
        answer: 'Perché non hanno clorofilla e non fanno la fotosintesi: sono eterotrofi',
      },
      {
        prompt: 'Quali tra questi esseri viventi appartengono al Regno dei Funghi?',
        choices: ['Porcini, muffe e lieviti', 'Felci e muschi', 'Alghe e batteri'],
        answer: 'Porcini, muffe e lieviti',
      },
    ],
  },
  'memory-melodico': {
    kind: 'melody',
  },
  'school-subjects': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'I calculate numbers, fractions and solve problems. Which school subject is it?',
        choices: ['Maths', 'Italian', 'English', 'Music'],
        answer: 'Maths',
      },
      {
        prompt:
          'I read stories, write texts and study grammar in my language. Which school subject is it?',
        choices: ['Italian', 'Maths', 'English', 'Music'],
        answer: 'Italian',
      },
      {
        prompt: 'I learn new words like "hello", "clock" and "school". Which school subject is it?',
        choices: ['English', 'Maths', 'Italian', 'Music'],
        answer: 'English',
      },
      {
        prompt: 'I sing songs and play the flute or the piano. Which school subject is it?',
        choices: ['Music', 'Maths', 'Italian', 'English'],
        answer: 'Music',
      },
      {
        prompt: 'I study plants, animals, water and the human body. Which school subject is it?',
        choices: ['Science', 'Maths', 'Italian', 'English'],
        answer: 'Science',
      },
      {
        prompt: 'I look at maps, mountains, rivers and countries. Which school subject is it?',
        choices: ['Geography', 'Maths', 'Italian', 'English'],
        answer: 'Geography',
      },
      {
        prompt: 'I learn about ancient Egypt, Sumerians and the past. Which school subject is it?',
        choices: ['History', 'Maths', 'Italian', 'English'],
        answer: 'History',
      },
      {
        prompt:
          'I draw, paint with colours and create beautiful pictures. Which school subject is it?',
        choices: ['Art', 'Maths', 'Italian', 'English'],
        answer: 'Art',
      },
      {
        prompt: 'I run, jump and play basketball in the gym. Which school subject is it?',
        choices: ['P.E. (Physical Education)', 'Maths', 'Italian', 'English'],
        answer: 'P.E. (Physical Education)',
      },
      {
        prompt: 'I use the computer, keyboard and tablet. Which school subject is it?',
        choices: [
          'I.C.T. (Information and Communication Technology)',
          'Maths',
          'Italian',
          'English',
        ],
        answer: 'I.C.T. (Information and Communication Technology)',
      },
    ],
  },
  'nomi-derivati': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Pane → Qual è il nome derivato?',
        choices: ['Panificio', 'Cartoleria', 'Fioraio', 'Gelataio'],
        answer: 'Panificio',
      },
      {
        prompt: 'Carta → Qual è il nome derivato?',
        choices: ['Cartoleria', 'Panificio', 'Fioraio', 'Gelataio'],
        answer: 'Cartoleria',
      },
      {
        prompt: 'Fiore → Qual è il nome derivato?',
        choices: ['Fioraio', 'Panificio', 'Cartoleria', 'Gelataio'],
        answer: 'Fioraio',
      },
      {
        prompt: 'Gelato → Qual è il nome derivato?',
        choices: ['Gelataio', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Gelataio',
      },
      {
        prompt: 'Pesce → Qual è il nome derivato?',
        choices: ['Pescheria', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Pescheria',
      },
      {
        prompt: 'Libro → Qual è il nome derivato?',
        choices: ['Libreria', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Libreria',
      },
      {
        prompt: 'Orologio → Qual è il nome derivato?',
        choices: ['Orologiaio', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Orologiaio',
      },
      {
        prompt: 'Frutta → Qual è il nome derivato?',
        choices: ['Frutteto', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Frutteto',
      },
      {
        prompt: 'Monte → Qual è il nome derivato?',
        choices: ['Montanaro', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Montanaro',
      },
      {
        prompt: 'Giardino → Qual è il nome derivato?',
        choices: ['Giardiniere', 'Panificio', 'Cartoleria', 'Fioraio'],
        answer: 'Giardiniere',
      },
    ],
  },
  'fattori-misteriosi': {
    kind: 'quiz',
    questions: [
      {
        prompt: '6 × ? = 42 Trova il fattore mancante.',
        choices: ['7', '8', '6'],
        answer: '7',
      },
      {
        prompt: '? × 9 = 72 Trova il fattore mancante.',
        choices: ['8', '9', '7'],
        answer: '8',
      },
      {
        prompt: '7 × ? = 63 Trova il fattore mancante.',
        choices: ['9', '10', '8'],
        answer: '9',
      },
      {
        prompt: '? × 8 = 48 Trova il fattore mancante.',
        choices: ['6', '7', '5'],
        answer: '6',
      },
      {
        prompt: '9 × ? = 45 Trova il fattore mancante.',
        choices: ['5', '6', '4'],
        answer: '5',
      },
      {
        prompt: '? × 7 = 28 Trova il fattore mancante.',
        choices: ['4', '5', '3'],
        answer: '4',
      },
      {
        prompt: '8 × ? = 24 Trova il fattore mancante.',
        choices: ['3', '4', '2'],
        answer: '3',
      },
      {
        prompt: '? × 8 = 64 Trova il fattore mancante.',
        choices: ['8', '9', '7'],
        answer: '8',
      },
      {
        prompt: '9 × ? = 81 Trova il fattore mancante.',
        choices: ['9', '10', '8'],
        answer: '9',
      },
      {
        prompt: '? × 7 = 49 Trova il fattore mancante.',
        choices: ['7', '8', '6'],
        answer: '7',
      },
    ],
  },
  'aggettivi-possessivi': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Luca ha indossato il ___ cappello nuovo per la gita.',
        choices: ['suo', 'tua', 'suoi', 'nostra'],
        answer: 'suo',
      },
      {
        prompt: "Hai portato la ___ cartina dell'Italia?",
        choices: ['tua', 'suo', 'suoi', 'nostra'],
        answer: 'tua',
      },
      {
        prompt: 'Marco ha prestato i ___ colori a Giulia.',
        choices: ['suoi', 'suo', 'tua', 'nostra'],
        answer: 'suoi',
      },
      {
        prompt: 'Noi prepariamo la ___ ricerca di storia.',
        choices: ['nostra', 'suo', 'tua', 'suoi'],
        answer: 'nostra',
      },
      {
        prompt: 'Voi avete finito i ___ compiti di storia?',
        choices: ['vostri', 'suo', 'tua', 'suoi'],
        answer: 'vostri',
      },
      {
        prompt: 'I nonni raccontano le ___ storie antiche.',
        choices: ['loro', 'suo', 'tua', 'suoi'],
        answer: 'loro',
      },
      {
        prompt: 'Le ___ scarpe nuove sono comodissime.',
        choices: ['mie', 'suo', 'tua', 'suoi'],
        answer: 'mie',
      },
      {
        prompt: 'Hai trovato il ___ astuccio nello zaino?',
        choices: ['tuo', 'suo', 'tua', 'suoi'],
        answer: 'tuo',
      },
      {
        prompt: 'I ___ compagni di squadra sono molto uniti.',
        choices: ['nostri', 'suo', 'tua', 'suoi'],
        answer: 'nostri',
      },
      {
        prompt: 'Elena legge la ___ storia davanti a tutti.',
        choices: ['sua', 'suo', 'tua', 'suoi'],
        answer: 'sua',
      },
    ],
  },
  babilonesi: {
    kind: 'quiz',
    questions: [
      {
        prompt: 'DOVE sorse la città di Babilonia?',
        choices: [
          'In Mesopotamia, lungo il fiume Eufrate',
          'Sulle rive del fiume Tevere',
          'In Grecia vicino al mare',
        ],
        answer: 'In Mesopotamia, lungo il fiume Eufrate',
      },
      {
        prompt: 'QUANDO si affermò il primo grande Impero Babilonese con il re Hammurabi?',
        choices: ['Intorno al 1750 a.C.', 'Nel 500 d.C.', 'Nel 1800 d.C.'],
        answer: 'Intorno al 1750 a.C.',
      },
      {
        prompt: 'CHI riunì le città della Mesopotamia in un unico grande impero?',
        choices: ['Il re Hammurabi', 'Il faraone Tutankhamon', 'Giulio Cesare'],
        answer: 'Il re Hammurabi',
      },
      {
        prompt: 'QUALI erano le attività principali dei Babilonesi?',
        choices: [
          'Commercio, artigianato, agricoltura e allevamento',
          'Solo caccia ai mammut',
          'Costruzione di piramidi di ghiaccio',
        ],
        answer: 'Commercio, artigianato, agricoltura e allevamento',
      },
      {
        prompt: 'COME era divisa la società babilonese secondo le leggi del tempo?',
        choices: [
          'In tre classi: uomini liberi, semiliberi e schiavi',
          'Non esistevano differenze sociali',
          'Solo in marinai e pescatori',
        ],
        answer: 'In tre classi: uomini liberi, semiliberi e schiavi',
      },
      {
        prompt: 'CHE COS’È il Codice di Hammurabi?',
        choices: [
          'Una delle prime raccolte di leggi scritte, incise su una stele di pietra',
          'Un libro di ricette dolci',
          'Una carta geografica dell’Europa',
        ],
        answer: 'Una delle prime raccolte di leggi scritte, incise su una stele di pietra',
      },
      {
        prompt: 'SU QUALE principio si basavano molte pene del Codice di Hammurabi?',
        choices: [
          'Sulla «legge del taglione» (occhio per occhio, dente per dente)',
          'Sul sorteggio a dadi',
          'Sul perdono automatico per tutti',
        ],
        answer: 'Sulla «legge del taglione» (occhio per occhio, dente per dente)',
      },
      {
        prompt: 'QUALE dio principale adoravano i Babilonesi nella grande ziqqurat di Babilonia?',
        choices: ['Il dio Marduk', 'Il dio Giove', 'Il dio Poseidone'],
        answer: 'Il dio Marduk',
      },
      {
        prompt: 'QUALE celebre porta decorata con mattoni smaltati blu dava accesso a Babilonia?',
        choices: ['La Porta di Ishtar', 'La Porta di Brandeburgo', 'Il Colosseo'],
        answer: 'La Porta di Ishtar',
      },
      {
        prompt: 'QUALI meraviglie architettoniche resero famosa Babilonia nell’antichità?',
        choices: [
          'I Giardini Pensili di Babilonia e le imponenti mura',
          'La Torre Eiffel',
          'Le piramidi di Giza',
        ],
        answer: 'I Giardini Pensili di Babilonia e le imponenti mura',
      },
      {
        prompt: 'QUALI conoscenze scientifiche approfondirono gli studiosi babilonesi?',
        choices: [
          'L’astronomia (osservazione di stelle e pianeti) e la matematica',
          'L’informatica',
          'La medicina moderna con raggi X',
        ],
        answer: 'L’astronomia (osservazione di stelle e pianeti) e la matematica',
      },
      {
        prompt: 'QUALE scrittura usavano i Babilonesi per scrivere leggi e contratti?',
        choices: [
          'La scrittura cuneiforme ereditata dai Sumeri',
          'L’alfabeto cirillico',
          'Il codice Morse',
        ],
        answer: 'La scrittura cuneiforme ereditata dai Sumeri',
      },
    ],
  },
  'english-words': {
    kind: 'wordsearch',
    size: 13,
    words: [
      {
        word: 'SCHOOL',
        display: 'SCHOOL',
        icon: '🏫',
      },
      {
        word: 'PENCIL',
        display: 'PENCIL',
        icon: '✏️',
      },
      {
        word: 'BOOK',
        display: 'BOOK',
        icon: '📚',
      },
      {
        word: 'TEACHER',
        display: 'TEACHER',
        icon: '🧑‍🏫',
      },
      {
        word: 'FRIEND',
        display: 'FRIEND',
        icon: '🤝',
      },
      {
        word: 'MATHS',
        display: 'MATHS',
        icon: '🔢',
      },
      {
        word: 'MUSIC',
        display: 'MUSIC',
        icon: '🎵',
      },
      {
        word: 'COLOUR',
        display: 'COLOUR',
        icon: '🎨',
      },
      {
        word: 'WINDOW',
        display: 'WINDOW',
        icon: '🪟',
      },
      {
        word: 'GARDEN',
        display: 'GARDEN',
        icon: '🌳',
      },
    ],
  },
  equivalenze: {
    kind: 'quiz',
    questions: [
      {
        prompt: 'Lunghezza: 3 m = ______ cm',
        choices: ['300 cm', '30 cm', '3.000 cm'],
        answer: '300 cm',
      },
      {
        prompt: 'Lunghezza: 2,5 km = ______ m',
        choices: ['2.500 m', '250 m', '25 m'],
        answer: '2.500 m',
      },
      {
        prompt: 'Lunghezza: 450 mm = ______ cm',
        choices: ['45 cm', '4,5 cm', '4.500 cm'],
        answer: '45 cm',
      },
      {
        prompt: 'Massa: 4 kg = ______ g',
        choices: ['4.000 g', '400 g', '40 g'],
        answer: '4.000 g',
      },
      {
        prompt: 'Massa: 600 g = ______ hg',
        choices: ['6 hg', '60 hg', '0,6 hg'],
        answer: '6 hg',
      },
      {
        prompt: 'Massa: 3,2 hg = ______ g',
        choices: ['320 g', '32 g', '3.200 g'],
        answer: '320 g',
      },
      {
        prompt: 'Massa: 85 dag = ______ g',
        choices: ['850 g', '8,5 g', '8.500 g'],
        answer: '850 g',
      },
      {
        prompt: 'Capacità: 5 l = ______ ml',
        choices: ['5.000 ml', '500 ml', '50 ml'],
        answer: '5.000 ml',
      },
      {
        prompt: 'Capacità: 250 cl = ______ l',
        choices: ['2,5 l', '25 l', '0,25 l'],
        answer: '2,5 l',
      },
      {
        prompt: 'Capacità: 9 l = ______ dl',
        choices: ['90 dl', '900 dl', '0,9 dl'],
        answer: '90 dl',
      },
    ],
  },
  'ripasso-finale': {
    kind: 'quiz',
    questions: [
      {
        prompt: 'English • Come si dice 8:45 in inglese?',
        choices: ["It's a quarter to nine", "It's a quarter past eight", "It's half past eight"],
        answer: "It's a quarter to nine",
      },
      {
        prompt: 'Italiano • Che tempo del Modo Indicativo è «essi avevano vinto»?',
        choices: ['Trapassato prossimo', 'Passato prossimo', 'Passato remoto'],
        answer: 'Trapassato prossimo',
      },
      {
        prompt: 'Matematica • Quanto fa 7 × 8?',
        choices: ['56', '54', '63'],
        answer: '56',
      },
      {
        prompt:
          'Geografia • Come si chiamano le linee del reticolato geografico che vanno da Polo a Polo?',
        choices: ['Meridiani', 'Paralleli', 'Equatori'],
        answer: 'Meridiani',
      },
      {
        prompt:
          'Italiano • Che grado ha l’aggettivo qualificativo nella frase «La torta è DOLCISSIMA»?',
        choices: ['Superlativo Assoluto', 'Superlativo Relativo', 'Comparativo di Maggioranza'],
        answer: 'Superlativo Assoluto',
      },
      {
        prompt:
          'Storia • Come si chiamava il grande tempio a gradoni al centro delle città dei Sumeri?',
        choices: ['Ziqqurat', 'Piramide di Giza', 'Colosseo'],
        answer: 'Ziqqurat',
      },
      {
        prompt:
          'Scienze • Quale struttura della cellula vegetale svolge la fotosintesi clorofilliana?',
        choices: ['I cloroplasti', 'Il nucleo', 'La membrana cellulare'],
        answer: 'I cloroplasti',
      },
      {
        prompt:
          'Storia • Quale re babilonese fece incidere una celebre raccolta di leggi su una stele di pietra?',
        choices: ['Hammurabi', 'Tutankhamon', 'Giulio Cesare'],
        answer: 'Hammurabi',
      },
      {
        prompt: 'Matematica • A quanti metri corrispondono 2,5 km?',
        choices: ['2.500 m', '250 m', '25 m'],
        answer: '2.500 m',
      },
      {
        prompt: 'English • In quale stanza della casa si trova «the fridge»?',
        choices: ['In the Kitchen', 'In the Bathroom', 'In the Bedroom'],
        answer: 'In the Kitchen',
      },
    ],
  },
}
