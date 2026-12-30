import type { CurriculumLevelOverlay } from '../types';

const curriculumL6: CurriculumLevelOverlay = {
  // ─── Units ──────────────────────────────────────────────────────────────────
  units: {
    u18: {
      title: 'Acordes cromáticos',
      description:
        'Acorde napolitano, acordes de sexta aumentada e modulação enarmónica pela sexta alemã',
      milestone: {
        skillsSummary: [
          'Construir e resolver o acorde napolitano (bII6) como pré-dominante cromático',
          'Construir os acordes de sexta aumentada italiana, francesa e alemã e compreender o carácter distinto de cada um',
          'Reconhecer a equivalência enarmónica Gr+6/V7 e usá-la para modular entre tonalidades distantes',
        ],
        bridgeText:
          'Já consegues usar os acordes cromáticos mais dramáticos da música tonal e modular entre tonalidades distantes através do pivot da sexta alemã. A seguir vais explorar a reinterpretação da sétima diminuta, o embelezamento por nota comum e a paisagem cromática mais ampla que levou a tonalidade aos seus limites.',
        tryThisLabel: 'Toca o napolitano de C',
        tryThisPrompt:
          'Consegues soletrar o acorde napolitano noutras três tonalidades menores antes de verificar?',
      },
    },
    u19: {
      title: 'Técnicas cromáticas avançadas',
      description:
        'Modulação pela sétima diminuta, embelezamento por nota comum, mediante cromáticas e dissolução tardo-romântica',
      milestone: {
        skillsSummary: [
          'Usar a reinterpretação enarmónica da sétima diminuta para modular para quatro tonalidades possíveis',
          'Aplicar acordes de sétima diminuta com nota comum (CTo7) como embelezamentos cromáticos',
          'Identificar relações de mediante cromática, dominantes alteradas e técnicas tardo-românticas não funcionais',
        ],
        bridgeText:
          'Acompanhaste o cromatismo desde os acordes individuais, passando pela modulação enarmónica, até à própria dissolução da tonalidade funcional. Agora vais desenvolver as competências contrapontísticas que sustentam toda a escrita a partes — do contraponto de espécies estrito à leitura de partituras orquestrais completas.',
        tryThisLabel: 'Explora a escala de tons inteiros',
        tryThisPrompt:
          'Toca-a e repara: sem meios-tons, sem sensíveis, sem sentido de tonalidade. Que sensação te dá em comparação com uma escala maior?',
      },
    },
    u20: {
      title: 'Contraponto e escrita a partes',
      description:
        'Contraponto de espécies completo, contraponto invertível, harmonização SATB e leitura de partitura',
      milestone: {
        skillsSummary: [
          'Aplicar as cinco espécies de contraponto, do cantus firmus à escrita florida',
          'Compreender as técnicas de contraponto invertível e triplo usadas nas fugas de Bach',
          'Harmonizar melodias em SATB, realizar baixo cifrado e ler partituras orquestrais',
        ],
        bridgeText:
          'Percorreste todo o arco da harmonia cromática e da técnica contrapontística. Estas competências — acordes cromáticos, modulação enarmónica, contraponto de espécies e escrita a partes — formam o conjunto de ferramentas da composição e da análise tonais avançadas.',
        tryThisLabel: 'Vê C maior — compõe um cantus firmus',
        tryThisPrompt:
          'Experimenta escrever um cantus firmus de 8 notas em C maior: começa em C, termina em C, maioritariamente por grau conjunto, um único ponto culminante. Consegues seguir todas as regras?',
      },
    },
  },

  // ─── Modules ────────────────────────────────────────────────────────────────
  modules: {
    // ── U18 M1: The Neapolitan Chord (bII) ────────────────────────────────
    l6u18m1: {
      title: 'O acorde napolitano (bII)',
      subtitle: 'Um dramático pré-dominante cromático construído sobre o segundo grau rebaixado',
      objectives: [
        'Construir o acorde napolitano (tríade maior sobre o 2.º grau rebaixado) e usar bII6 como pré-dominante cromático',
        'Aplicar a condução de vozes correta, onde o b2 resolve descendentemente e o baixo se move de 4 para 5',
        'Reconhecer o efeito emocional sombrio e majestoso do napolitano e a sua cor frígia',
      ],
      concepts: [
        {
          title: 'O que é o napolitano?',
          explanation:
            'O napolitano é uma tríade maior construída sobre o segundo grau rebaixado. Em C maior ou C menor, esse acorde é Db maior (Db-F-Ab). Batizado com o nome da escola napolitana de ópera, funciona como uma substituição cromática dramática do pré-dominante típico (ii ou IV). É quase sempre usado na primeira inversão (bII6), colocando o 4.º grau no baixo para uma ligação suave com a dominante.',
          tryThisLabel: 'Toca Db maior — o napolitano em C menor',
        },
        {
          title: 'Porque a primeira inversão (bII6)?',
          explanation:
            'Na primeira inversão, a nota do baixo é o 4.º grau (F em C menor), que se liga suavemente à dominante pelo movimento do baixo 4 → 5 — o mesmo movimento de IV → V. O drama cromático vive nas vozes superiores, onde o 2.º grau rebaixado (Db) resolve descendentemente para a sensível ou a tónica. O napolitano em posição fundamental é mais raro, mas aparece na música romântica para um efeito mais enfático e surpreendente.',
          tryThisLabel: 'Ouve Fm → Db/F → G: muda uma nota, depois o baixo sobe um grau',
        },
        {
          title: 'Condução de vozes e efeito emocional',
          explanation:
            'O 2.º grau rebaixado é uma nota de tendência forte que deve resolver descendentemente — para a sensível ao mover-se para V, ou diretamente para a tónica. Nunca o dupliques. O b6 (quinta do bII) também resolve descendentemente para o 5.º grau. O napolitano soa sombrio, majestoso e pesado, importando uma cor de modo frígio para a harmonia. É um som característico de Beethoven, Schubert e de bandas sonoras modernas.',
          tryThisLabel: 'Ouve Cm → Db/F → G7 → Cm: o napolitano em ação',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "Db major chord" para ouvires o acorde napolitano de C menor. Repara como Db-F-Ab soa sombrio e dramático em comparação com um acorde de Dm ou F neste contexto',
        },
        {
          instruction:
            'Carrega em "Db/F" para ouvires o napolitano na primeira inversão. A nota do baixo F liga-se suavemente a G (dominante). Esta é a disposição padrão bII6 usada na música clássica',
        },
        {
          instruction:
            'Pensa no napolitano noutras tonalidades menores: em A menor, bII é Bb maior. Em E menor, bII é F maior. Em D menor, bII é Eb maior. Em cada caso, é uma tríade maior meio-tom acima da tónica',
        },
      ],
    },

    // ── U18 M2: Italian and French Augmented Sixth Chords ─────────────────
    l6u18m2: {
      title: 'Sexta italiana e sexta francesa',
      subtitle: 'O intervalo de sexta aumentada e as suas duas variedades nacionais mais simples',
      objectives: [
        'Compreender o intervalo de sexta aumentada (b6 a #4) e a sua resolução divergente para uma oitava sobre o 5.º grau',
        'Construir a sexta italiana (It+6): b6, 1, #4 e resolvê-la para V',
        'Construir a sexta francesa (Fr+6): b6, 1, 2, #4 e reconhecer a sua cor de tons inteiros',
      ],
      concepts: [
        {
          title: 'O intervalo de sexta aumentada',
          explanation:
            'Todos os acordes de sexta aumentada contêm um intervalo de sexta aumentada entre o 6.º grau rebaixado no baixo e o 4.º grau elevado numa voz superior. Em C: Ab (b6) até F# (#4). Este intervalo resolve divergentemente por movimento contrário — Ab desce para G, F# sobe para G — produzindo uma oitava sobre o 5.º grau, a fundamental da dominante. Esta resolução divergente é o gesto definidor de toda a família de sextas aumentadas.',
          tryThisLabel: 'Ouve A♭ e F♯ abrirem-se para G, em cima e em baixo',
        },
        {
          title: 'A sexta italiana (It+6)',
          explanation:
            'A sexta italiana tem três notas: b6, 1, #4. Em C: Ab-C-F#. É o acorde de sexta aumentada mais simples — apenas o intervalo de sexta aumentada mais o 1.º grau para preencher a sonoridade. Em quatro vozes, o 1.º grau é a nota duplicada, e o acorde resolve diretamente para V. Por conter apenas três notas, é o membro mais leve e transparente da família.',
          tryThisLabel: 'Ouve A♭, C e F♯ resolverem para G',
        },
        {
          title: 'A sexta francesa (Fr+6)',
          explanation:
            'A sexta francesa tem quatro notas: b6, 1, 2, #4. Em C: Ab-C-D-F#. Acrescenta o 2.º grau à sexta italiana. O resultado contém dois trítonos (Ab-D e C-F#), conferindo-lhe uma qualidade característica de tons inteiros — as quatro notas pertencem à mesma coleção de tons inteiros (uma escala de seis notas feita só de tons inteiros, explorada mais adiante neste nível). Esta cor exótica e suspensa torna a sexta francesa favorita dos compositores que procuram a máxima tensão pré-dominante.',
          tryThisLabel: 'Ouve A♭, C, D e F♯ resolverem para G',
        },
      ],
      tasks: [
        {
          instruction:
            'Cifra a sexta italiana em C: Ab-C-F#. Agora cifra-a em G: Eb-G-C#. O padrão é sempre b6, 1, #4 da tonalidade-alvo. Pratica a construção da It+6 em D, A e Eb',
        },
        {
          instruction:
            'Cifra a sexta francesa em C: Ab-C-D-F#. Repara nos dois trítonos: Ab até D e C até F#. As quatro notas pertencem à escala de tons inteiros sobre C. Cifra a Fr+6 em G e em D',
        },
        {
          instruction:
            'Carrega em "Ab major chord" e escuta. Agora imagina acrescentar F# numa voz superior. O intervalo Ab até F# é a sexta aumentada que define toda esta família de acordes',
        },
      ],
    },

    // ── U18 M3: German Augmented Sixth and Its Dual Identity ──────────────
    l6u18m3: {
      title: 'Sexta alemã e a sua dupla identidade',
      subtitle: 'O acorde Gr+6 e a sua equivalência enarmónica com o acorde de sétima da dominante',
      objectives: [
        'Construir a sexta alemã (Gr+6): b6, 1, b3, #4 e reconhecer a sua sonoridade rica e cheia',
        'Reconhecer que a Gr+6 é enarmonicamente idêntica a um acorde de sétima da dominante',
        'Resolver a Gr+6 através de um 6/4 cadencial para evitar quintas paralelas',
      ],
      concepts: [
        {
          title: 'A sexta alemã (Gr+6)',
          explanation:
            'A sexta alemã tem quatro notas: b6, 1, b3, #4. Em C: Ab-C-Eb-F#. Acrescenta o 3.º grau rebaixado (do modo menor) à sexta italiana. Ao contrário da cor de tons inteiros da sexta francesa, a sexta alemã soa rica e cheia — uma sonoridade completa de quatro notas cujas três notas inferiores (Ab-C-Eb) formam uma tríade maior, e é por isso que soa exatamente como um acorde de sétima da dominante.',
          tryThisLabel: 'Ouve A♭, C, E♭ e F♯ resolverem para C sobre G',
        },
        {
          title: 'Equivalência enarmónica: Gr+6 = V7',
          explanation:
            'Reescreve a sexta alemã em C: Ab-C-Eb-F# torna-se Ab-C-Eb-Gb quando F# é reescrito como Gb. Ab-C-Eb-Gb é Ab sétima da dominante (Ab7). O mesmo som serve duas funções completamente diferentes — Gr+6 resolvendo para V em C, ou V7 resolvendo para I em Db. Esta dupla identidade é o fundamento da modulação enarmónica entre tonalidades distantes.',
          tryThisLabel: 'Ouve o mesmo som escrito como Ab7 → Db: agora é um V7',
        },
        {
          title: 'O problema das quintas paralelas',
          explanation:
            'Quando a Gr+6 resolve diretamente para V, o movimento das vozes b3 → 2 (Eb → D em C) e b6 → 5 (Ab → G) cria quintas paralelas — proibidas na escrita rigorosa a partes. A solução padrão é inserir um acorde de 6/4 cadencial: Gr+6 → I6/4 → V. O acorde 6/4 quebra o movimento paralelo. As sextas italiana e francesa não têm este problema porque lhes falta o b3.',
          tryThisLabel: 'Ouve Cm sobre G entrar no meio, para que nenhumas 5.ªs andem em paralelo',
        },
      ],
      tasks: [
        {
          instruction:
            'Cifra a sexta alemã em C: Ab-C-Eb-F#. Agora reescreve F# como Gb: Ab-C-Eb-Gb = Ab7. Mesmo som, função completamente diferente. Esta equivalência enarmónica é explorada na modulação enarmónica',
        },
        {
          instruction:
            'Cifra a sexta alemã em D: Bb-D-F-G#. Reescreve G# como Ab: Bb-D-F-Ab = Bb7 = V7 de Eb. Cifra a Gr+6 em A e encontra o seu gémeo de sétima da dominante',
        },
        {
          instruction:
            'Carrega em "Ab7" para ouvires o acorde. Este é simultaneamente V7 de Db e Gr+6 em C. A resolução que escolhes determina a tonalidade que o ouvinte percebe',
        },
      ],
    },

    // ── U18 M4: Enharmonic Modulation: Gr+6 ↔ V7 ───────────────────────
    l6u18m4: {
      title: 'Modulação enarmónica: Gr+6 ↔ V7',
      subtitle: 'Pivotar entre tonalidades distantes reinterpretando a sexta alemã como uma sétima da dominante',
      objectives: [
        'Modular entre tonalidades distantes usando a equivalência enarmónica Gr+6/V7',
        'Mapear as relações de tonalidades acessíveis através deste pivot (tonalidades a meio-tom de distância)',
        'Aplicar a técnica nas duas direções: Gr+6 → V7 e V7 → Gr+6',
      ],
      concepts: [
        {
          title: 'O pivot Gr+6/V7 em ação',
          explanation:
            'Para modular de C para Db usando esta técnica: estabelece C como tonalidade, aborda o acorde Ab-C-Eb-F# como Gr+6 em C, depois resolve-o como Ab7 (V7 de Db) para Db maior. O ouvido do ouvinte aceita ambas as interpretações porque o acorde é acusticamente idêntico. A resolução determina a tonalidade percebida. A mesma nota (F♯/G♭) move-se em direções opostas consoante a interpretação: como ♯4 na sexta aumentada, resolve para cima; como ♭7 do acorde de sétima da dominante, resolve para baixo. Um único acorde pivota entre tonalidades que distam meio-tom — uma das relações mais distantes no círculo de quintas.',
          tryThisLabel: 'Ouve C → Ab7 → Db: a porta para uma tonalidade distante',
        },
        {
          title: 'Funciona nas duas direções',
          explanation:
            'O pivot funciona ao contrário também. Para modular de Db para C: estabelece Db, aborda Ab7 como V7 de Db, depois resolve-o como Gr+6 em C tratando-o como Ab-C-Eb-F# resolvendo para G (V de C). O mesmo acorde que te leva de C a Db pode também trazer-te de volta. Qualquer par de tonalidades a meio-tom de distância é acessível através desta técnica.',
          tryThisLabel: 'Ouve Db → Ab7 → C/G → G → C: o mesmo acorde traz-te de volta',
        },
        {
          title: 'Mapear todos os pivots Gr+6/V7 possíveis',
          explanation:
            'Uma vez que qualquer acorde de sétima da dominante pode ser reinterpretado como sexta alemã, cada tonalidade tem acesso a um alvo de modulação meio-tom acima ou abaixo. De C, a Gr+6 alcança Db. De D, a Gr+6 alcança Eb. De F#, a Gr+6 alcança G. A técnica abre caminhos modulatórios diretos entre tonalidades que de outra forma exigiriam muitos passos intermediários pelo círculo de quintas.',
          tryThisLabel: 'Ouve a mesma porta a partir de G: G → Eb7 → Ab',
        },
      ],
      tasks: [
        {
          instruction:
            'Cifra a sexta alemã em D: Bb-D-F-G#. Reescreve G# como Ab: Bb-D-F-Ab = Bb7 = V7 de Eb. Podes pivotar de D maior para Eb maior através de um único acorde',
        },
        {
          instruction:
            'Planeia uma modulação de A maior para Bb maior usando Gr+6/V7. Primeiro: qual é a Gr+6 em A? (F-A-C-D#.) Reescreve D# como Eb: F-A-C-Eb = F7 = V7 de Bb. Resolve para Bb',
        },
        {
          instruction:
            'Carrega em "Db major chord" e ouve a tonalidade de chegada. Uma única reinterpretação enarmónica moveu-nos de C para Db — cinco posições ao redor do círculo de quintas num só passo',
        },
      ],
    },

    // ── U19 M1: Enharmonic Modulation: Diminished Seventh ─────────────────
    l6u19m1: {
      title: 'Modulação enarmónica: sétima diminuta',
      subtitle: 'A flexibilidade enarmónica quádrupla do acorde de sétima diminuta',
      objectives: [
        'Compreender que um acorde de sétima diminuta divide a oitava em quatro terças menores iguais',
        'Reinterpretar qualquer nota de um acorde dim7 como sensível para resolver em quatro tónicas diferentes (cada uma acessível em maior ou menor)',
        'Aplicar a modulação enarmónica por dim7 para alcançar tonalidades a uma terça menor, um trítono ou uma sexta maior de distância',
      ],
      concepts: [
        {
          title: 'A simetria da sétima diminuta',
          explanation:
            'Um acorde de sétima diminuta divide a oitava em quatro terças menores iguais. B-D-F-Ab: cada par adjacente dista uma terça menor. Devido a esta simetria perfeita, o acorde soa igual independentemente de qual nota seja considerada a fundamental. Existem apenas três acordes de sétima diminuta distintos no sistema de doze notas — cada acorde dim7 é uma reescrita enarmónica de um destes três.',
          tryThisLabel: 'Ouve Bdim7 — quatro terças menores iguais',
        },
        {
          title: 'Quatro resoluções possíveis',
          explanation:
            'Como qualquer uma das quatro notas pode servir de sensível, um único acorde de sétima diminuta pode funcionar como vii°7 em quatro tonalidades diferentes. B-D-F-Ab resolve para C menor (B é sensível). Reescrito como D-F-Ab-Cb: resolve para Eb menor (D é sensível). Reescrito como F-Ab-Cb-Ebb: resolve para Gb menor. Reescrito como G#-B-D-F (G# como sensível): resolve para A menor. As quatro tonalidades-alvo — C, Eb, Gb, A — distam uma terça menor entre si.',
          tryThisLabel: 'Ouve um só som levar a quatro tonalidades: Cm, Am, F#m e Ebm',
        },
        {
          title: 'Aplicar a modulação enarmónica por Dim7',
          explanation:
            'Para modular de C menor para A menor via dim7: usa vii°7 de C menor (B-D-F-Ab), depois reescreve Ab como G# para obter vii°7 de A menor (G#-B-D-F), e resolve para A menor. O acorde não muda sonoramente — apenas a grafia e a resolução mudam. Esta técnica alcança tonalidades a uma terça menor, um trítono ou uma sexta maior de distância num único passo, tornando-a o pivot enarmónico mais versátil da música tonal.',
          tryThisLabel: 'Ouve Cm → Bdim7 → G#dim7 → Am: o acorde do meio só muda de nome',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "Bdim7" — este acorde pode resolver para C menor, Eb menor, Gb menor ou A menor. As quatro resoluções são igualmente válidas. A grafia enarmónica determina a tonalidade de destino',
        },
        {
          instruction:
            'Localiza as quatro resoluções de Bdim7 no círculo de quintas: C, Eb, Gb, A. Distam uma terça menor entre si — dividindo a oitava em quatro partes iguais, tal como o próprio acorde',
        },
        {
          instruction:
            'Parte de F#dim7 (F#-A-C-Eb). Encontra as quatro tonalidades-alvo: G menor (F# como sensível), Bb menor (A como sensível), Db menor (C como sensível), E menor (Eb reescrito como D# como sensível)',
        },
      ],
    },

    // ── U19 M2: Common-Tone Diminished Seventh ────────────────────────────
    l6u19m2: {
      title: 'Sétima diminuta com nota comum',
      subtitle: 'O acorde CTo7 como embelezamento cromático que partilha uma nota com o acorde-alvo',
      objectives: [
        'Construir um acorde CTo7 que partilha a fundamental do acorde-alvo',
        'Resolver o CTo7 corretamente mantendo a nota comum e movendo as outras três vozes por grau conjunto (duas por meio-tom, uma por tom)',
        'Distinguir o CTo7 de um vii°7 funcional — o CTo7 embeleza em vez de modular',
      ],
      concepts: [
        {
          title: 'O que é o CTo7?',
          explanation:
            'Um acorde de sétima diminuta com nota comum partilha uma nota (a nota comum) com o acorde que embeleza. A nota comum é geralmente a fundamental do acorde-alvo. As outras três notas do acorde dim7 resolvem cada uma por grau conjunto (duas por meio-tom, uma por tom) para as restantes notas do acorde. Ao contrário de um vii°7 funcional, o CTo7 não muda a tonalidade — cria uma abordagem cromática dramática a um acorde que o ouvinte já espera.',
          tryThisLabel: 'Ouve C → Cdim7 → C: C fica enquanto as outras notas se afastam e voltam',
        },
        {
          title: 'Construir o CTo7',
          explanation:
            'Para construir o CTo7 de C maior: mantém C como nota comum, depois preenche um acorde de sétima diminuta que inclua C. Uma opção: C-D#-F#-A (= C com D#dim7 a rodeá-lo). D# sobe meio-tom para E, F# sobe meio-tom para G, A desce um tom para G. Duas vozes movem-se por meio-tom e uma por tom, enquanto C se mantém firme. O resultado é uma abordagem cromática cintilante.',
          tryThisLabel: 'Ouve C, D♯, F♯ e A desfazerem-se em C maior',
        },
        {
          title: 'O CTo7 em contexto musical',
          explanation:
            'O CTo7 é comum na música romântica e em bandas sonoras. Embeleza frequentemente a tónica (CTo7 → I) ou a dominante (CTo7 → V). Como não muda a tonalidade, funciona mais como um acorde vizinho cromático do que como uma verdadeira modulação. A notação CTo7 distingue-o de uma análise vii°7, que implicaria uma tonicização. O CTo7 é pura cor e embelezamento.',
          tryThisLabel: 'Ouve-o dar cor à dominante: G → Gdim7 → G7 → C',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói o CTo7 de C maior: mantém C, acrescenta um acorde dim7 contendo C. Um resultado: C-D#-F#-A. Verifica que D# e F# resolvem cada um por meio-tom (para E e G), enquanto A desce um tom para G',
        },
        {
          instruction:
            'Constrói o CTo7 de G maior: mantém G, acrescenta um acorde dim7 contendo G. Resultado: G-A#-C#-E. A# resolve para B, C# resolve para D, E resolve para D (um tom abaixo). O alvo é G-B-D',
        },
        {
          instruction:
            'Carrega em "C major chord" e ouve o alvo da resolução. Agora imagina o acorde CTo7 (C-D#-F#-A) a aproximar-se — três vozes deslocam-se por grau conjunto (duas por meio-tom, uma por tom) enquanto C se sustenta. Isto é puro embelezamento cromático, não modulação',
        },
      ],
    },

    // ── U19 M3: Chromatic Mediants and Altered Dominants ──────────────────
    l6u19m3: {
      title: 'Mediantes cromáticas e dominantes alteradas',
      subtitle: 'Acordes cromáticos por relação de terça, dominantes alteradas e a progressão omnibus',
      objectives: [
        'Identificar relações de mediante cromática (fundamentais a uma terça de distância com pelo menos uma alteração cromática)',
        'Construir dominantes alteradas (V+, V7b5, V7#5) e compreender a sua resolução intensificada para I',
        'Reconhecer a progressão omnibus como um padrão cromático de troca de vozes através de sonoridades dominantes',
      ],
      concepts: [
        {
          title: 'Mediantes cromáticas',
          explanation:
            'Uma mediante cromática é um acorde cuja fundamental dista uma terça maior ou menor do acorde atual, com pelo menos uma alteração cromática entre eles. A partir de C maior, Ab maior e E maior são mediantes cromáticas — cada uma partilha uma nota comum com C, mas altera cromaticamente as restantes. Mediantes duplamente cromáticas não partilham qualquer nota comum. Estas mudanças dramáticas são uma marca das bandas sonoras e da música tardo-romântica. Algumas mediantes cromáticas (como ♭VI) também podem ser analisadas como mistura modal — a distinção depende do contexto e da função.',
          tryThisLabel: 'Ouve C → Ab e C → E: a uma 3.ª de distância e longe da tonalidade',
        },
        {
          title: 'Dominantes alteradas',
          explanation:
            'As dominantes alteradas acrescentam tensão cromática ao acorde de dominante. V+ (dominante aumentada) eleva a quinta, que resolve ascendentemente para a 3.ª de I. V7b5 rebaixa a quinta, comum no jazz. V7#5 combina a quinta aumentada com uma sétima. Dominantes duplamente aplicadas (V/V/V) estendem a cadeia um nível adiante: em C, A7 → D7 → G7 → C cria um impulso em cascata através de resoluções dominantes sequenciais.',
          tryThisLabel: 'Ouve G7 → C e depois G7#5 → C: a 5.ª elevada puxa mais',
        },
        {
          title: 'A progressão omnibus',
          explanation:
            'Num omnibus, uma voz sobe por meios-tons enquanto outra desce, e as restantes ficam paradas. O omnibus é um padrão cromático de troca de vozes (numa troca de vozes, duas vozes trocam as notas entre si): uma voz sobe cromaticamente enquanto outra desce, com as restantes vozes a sustentar-se. Isto cria uma paisagem harmónica lentamente evolutiva, movendo-se através de sonoridades de sétima da dominante e de sexta aumentada. Comum na música do século XIX, produz uma sensação de errância harmónica sem direção funcional clara. A sua função habitual é prolongar uma única harmonia de dominante: o padrão sai da sétima da dominante e regressa a ela.',
          tryThisLabel: 'Ouve a linha de cima subir de G a B enquanto o baixo desce de B a G',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "Ab major chord", depois "C major chord", depois "E major chord" — ouve como cada mediante cromática partilha uma nota com C maior mas altera cromaticamente as outras duas. O efeito é vívido e dramático',
        },
        {
          instruction:
            'Pensa na cadeia V/V/V em C: A7 resolve para D7, D7 resolve para G7, G7 resolve para C. Cada elo é uma resolução dominante-tónica criando um impulso em cascata',
        },
        {
          instruction:
            'Carrega em "C7#5" para ouvires uma dominante alterada. A quinta elevada cria tensão cromática adicional que intensifica a resolução para a tónica. Compara com um C7 simples',
        },
      ],
    },

    // ── U19 M4: Late Romantic Harmonic Techniques ─────────────────────────
    l6u19m4: {
      title: 'Técnicas harmónicas tardo-românticas',
      subtitle: 'Harmonia não funcional, paralelismo estrito (cromático) e a dissolução da tonalidade',
      objectives: [
        'Reconhecer a divisão igual da oitava (padrões de tons inteiros, diminutos, aumentados) como fontes de ambiguidade tonal',
        'Identificar sucessões de acordes não funcionais e paralelismo estrito (cromático) como alternativas à harmonia funcional',
        'Compreender a tonalidade alargada como o esticar e eventual dissolução dos centros tonais',
      ],
      concepts: [
        {
          title: 'Divisão igual da oitava',
          explanation:
            'Padrões simétricos que dividem os 12 meios-tons da oitava em partes iguais criam ambiguidade tonal porque nenhuma nota se sente como "casa". Passos de 2 meios-tons cortam a oitava em 6 partes iguais: a escala de tons inteiros (6 notas, apenas 2 transposições possíveis). Passos de 3 meios-tons (terças menores) cortam-na em 4 partes iguais: o acorde de sétima diminuta (4 notas). Passos de 4 meios-tons (terças maiores) cortam-na em 3 partes iguais: a tríade aumentada (3 notas). Estas estruturas foram exploradas por Debussy, Ravel, Liszt e Wagner para esbater ou dissolver centros tonais.',
          tryThisLabel: 'Ouve a escala de tons inteiros — a oitava em 6 tons iguais',
        },
        {
          title: 'Sucessões de acordes não funcionais',
          explanation:
            'Na música tardo-romântica, as progressões de acordes abandonam cada vez mais a lógica funcional (T-PD-D-T). Em vez disso, os acordes ligam-se por proximidade de condução de vozes (cada voz move-se minimamente), persistência de nota comum (uma altura sustenta-se ao longo das mudanças de acorde) ou lógica de pura sonoridade (acordes escolhidos pela cor, não pela função). Isto marca o início da dissolução da tonalidade e o caminho rumo à atonalidade.',
          tryThisLabel: 'Ouve C → Ab → E → C: passos iguais, e nenhuma tonalidade a mandar',
        },
        {
          title: 'Paralelismo estrito (cromático) e tonalidade alargada',
          explanation:
            'O paralelismo move uma forma de acorde em movimento paralelo, ignorando as restrições de tonalidade. O paralelismo estrito (cromático) mantém a qualidade exata de cada acorde enquanto se move, seja qual for o intervalo, produzindo um banho de pura cor sem direção funcional. O paralelismo diatónico ajusta a qualidade dos intervalos para permanecer na tonalidade. A tonalidade alargada estende os limites tonais: modulações remotas tornam-se frequentes, a saturação cromática torna a identificação da tonalidade difícil e as cadências tradicionais são evitadas. Este é o crepúsculo da tonalidade da prática comum.',
          tryThisLabel: 'Ouve uma só forma de acorde deslizar: C, D, E, D e C',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "whole tone scale" — cada intervalo adjacente é um tom. Sem meios-tons, sem sensíveis, sem atração dominante. Isto é pura ambiguidade tonal, o fundamento da linguagem harmónica de Debussy',
        },
        {
          instruction:
            'Carrega em "C diminished scale" — este padrão alternado tom-meio-tom cria uma escala simétrica de oito notas formada por dois acordes de sétima diminuta completos entrelaçados, por isso contém oito terças menores e quatro trítonos, e o seu padrão repete-se a cada terça menor, dividindo a oitava em quatro partes iguais',
        },
        {
          instruction:
            'Imagina mover uma tríade de C maior subindo por meio-tom repetidamente: C-Db-D-Eb... Cada acorde é uma transposição paralela. Nenhuma voz conduz funcionalmente — cada nota desloca-se na mesma quantidade. Isto é paralelismo estrito (cromático) na sua forma mais pura',
        },
      ],
    },

    // ── U20 M1: Species Counterpoint: First through Third Species ─────────
    l6u20m1: {
      title: 'Contraponto de espécies: primeira a terceira espécie',
      subtitle: 'Cantus firmus, nota contra nota, 2:1 e 4:1',
      objectives: [
        'Escrever um cantus firmus seguindo regras estabelecidas (8-12 notas, maioritariamente por grau conjunto, um único clímax)',
        'Dominar a primeira espécie (1:1) com consonâncias e a segunda espécie (2:1) com tratamento de dissonância em tempo fraco',
        'Dominar a terceira espécie (4:1) com notas de passagem, ornatos, cambiata e ornatos duplos',
      ],
      concepts: [
        {
          title: 'Cantus firmus e primeira espécie (1:1)',
          explanation:
            'O cantus firmus (CF) é uma melodia simples de 8 a 12 semibreves, começando e terminando na tónica, maioritariamente por grau conjunto com um ponto culminante. A primeira espécie coloca uma nota contra cada nota do CF usando apenas consonâncias — começa com uníssono, 5.ª perfeita ou oitava, termina com uníssono ou oitava abordada por grau conjunto, favorece consonâncias imperfeitas (terças e sextas) e proíbe intervalos perfeitos paralelos. Sem cruzamento de vozes, sem mais de três terças ou sextas consecutivas.',
          tryThisLabel: 'Ouve um cantus firmus em baixo e uma nota por cima de cada uma das suas',
        },
        {
          title: 'Segunda espécie (2:1)',
          explanation:
            'Duas notas contra cada nota do CF. Os tempos fortes devem ser consonantes com o CF. Os tempos fracos também podem ser consonantes — é permitido um salto para um intervalo consonante. Os tempos fracos só podem ser dissonantes como notas de passagem — abordadas e deixadas por grau conjunto na mesma direção (os ornatos ficam para a terceira espécie). Sem uníssonos em tempos fortes, exceto no início e no fim. A segunda espécie introduz o princípio fundamental do tratamento da dissonância: a dissonância é permitida apenas quando controlada por movimento por grau conjunto.',
          tryThisLabel: 'Ouve duas notas por cima de cada nota do cantus firmus',
        },
        {
          title: 'Terceira espécie (4:1)',
          explanation:
            'Quatro notas contra cada nota do CF. A primeira nota de cada grupo deve ser consonante; as restantes três podem ser dissonantes como notas de passagem, ornatos ou a figura de cambiata (grau conjunto para dissonância, salto de terça, grau conjunto de volta). Ornatos duplos (ornato superior e inferior em sequência) também são permitidos. A terceira espécie produz o contraponto mais melodicamente ativo e ornamentado antes da síncopa entrar na quarta espécie.',
          tryThisLabel: 'Ouve quatro notas por cima de cada nota do cantus firmus',
        },
      ],
      tasks: [
        {
          instruction:
            'Regras para um cantus firmus: começa e termina na tónica, maioritariamente por grau conjunto, um clímax abordado e deixado por grau conjunto, sem notas repetidas, âmbito dentro de uma oitava. Tenta compor mentalmente um em C maior usando apenas C-D-E-F-G-A-B-C',
        },
        {
          instruction:
            'Na primeira espécie, começa com um uníssono perfeito, quinta ou oitava. Usa sobretudo consonâncias imperfeitas (terças e sextas). Proíbe quintas e oitavas perfeitas paralelas. Termina com um uníssono ou oitava abordada por grau conjunto',
        },
        {
          instruction:
            'Na terceira espécie, a cambiata é uma figura ornamental específica: consonância, grau conjunto para dissonância, salto de terça na mesma direção, depois grau conjunto de volta. Permite que uma nota dissonante seja deixada por salto — uma das poucas exceções à regra de que a dissonância deve resolver por grau conjunto (o ornato duplo, também permitido na terceira espécie, é outra)',
        },
      ],
    },

    // ── U20 M2: Species Counterpoint: Fourth and Fifth Species ────────────
    l6u20m2: {
      title: 'Contraponto de espécies: quarta e quinta espécie',
      subtitle: 'Contraponto sincopado, retardos e contraponto florido',
      objectives: [
        'Dominar a quarta espécie (sincopada): notas ligadas criando retardos que resolvem descendentemente por grau conjunto',
        'Identificar retardos dissonantes padrão (7-6, 4-3, 9-8, 2-3) e encadeá-los em sequências',
        'Dominar a quinta espécie (florida): combinando todas as espécies anteriores livremente numa única linha',
      ],
      concepts: [
        {
          title: 'Quarta espécie: síncopa e retardos',
          explanation:
            'A quarta espécie introduz a síncopa — notas ligadas de um tempo fraco através da barra de compasso para o tempo forte seguinte. Quando a nota ligada é dissonante contra o CF no tempo forte, cria um retardo. O retardo tem três fases: preparação (consonância no tempo fraco), dissonância (a nota ligada no tempo forte) e resolução (grau conjunto descendente para consonância). Retardos dissonantes padrão são 7-6, 4-3 e 9-8 acima do CF, e 2-3 quando o contraponto está abaixo.',
          tryThisLabel: 'Ouve C prolongado sobre D e depois a descer para B: um retardo 7–6',
        },
        {
          title: 'Cadeias de retardos',
          explanation:
            'Os retardos podem ser encadeados: cada resolução torna-se a preparação do retardo seguinte. Uma cadeia de retardos 7-6 ou 4-3 cria uma linha descendente por grau conjunto de dissonâncias ligadas, produzindo uma das texturas mais expressivas da música tonal. As cadeias de retardos são uma marca da música barroca e renascentista e permanecem fundamentais em toda a escrita a partes.',
          tryThisLabel: 'Ouve duas notas prolongadas descerem em cadeia: D para C e depois C para B',
        },
        {
          title: 'Quinta espécie: contraponto florido',
          explanation:
            'A quinta espécie combina livremente todas as espécies anteriores: semibreves, mínimas, semínimas e síncopa coexistem numa única linha. Todas as regras das espécies anteriores aplicam-se aos respetivos valores de notas. O contraponto florido é o mais próximo que os exercícios de espécies chegam da composição musical real, demonstrando como regras estritas produzem resultados genuinamente musicais e formando a ponte do contraponto académico para a composição livre.',
          tryThisLabel: 'Ouve notas longas, curtas e prolongadas numa só linha',
        },
      ],
      tasks: [
        {
          instruction:
            'Retardos da quarta espécie: 7-6 e 4-3 são os retardos dissonantes padrão. A dissonância ocorre no tempo forte (a nota ligada) e resolve por grau conjunto descendente no tempo fraco. Este padrão é a origem de todo o uso de retardos na música tonal',
        },
        {
          instruction:
            'Uma cadeia de retardos 7-6: o 6 (resolução consonante) é imediatamente ligado para se tornar o 7 (retardo dissonante) contra a nota seguinte do CF. Cada resolução alimenta o retardo seguinte, criando tensão melódica e harmónica contínua',
        },
        {
          instruction:
            'A quinta espécie combina tudo: um compasso pode começar com um retardo ligado (4.ª espécie), resolver em semínimas (3.ª espécie) e assentar numa mínima (2.ª espécie). A arte está em equilibrar variedade com uma forma melódica coerente',
        },
      ],
    },

    // ── U20 M3: Three-Part Counterpoint and Invertible Counterpoint ───────
    l6u20m3: {
      title: 'Contraponto a três partes e contraponto invertível',
      subtitle: 'Contraponto multivozes e técnicas invertíveis à oitava, décima e duodécima',
      objectives: [
        'Estender o contraponto de espécies para três e quatro vozes com intervalos válidos contra todas as partes existentes',
        'Compreender o contraponto invertível à oitava, décima e duodécima e as restrições de intervalos que cada um impõe',
        'Aplicar técnicas de contraponto triplo onde três melodias funcionam em qualquer das seis disposições verticais',
      ],
      concepts: [
        {
          title: 'Adicionar vozes: escrita a três e quatro partes',
          explanation:
            'Quando uma terceira voz entra, deve formar intervalos válidos com ambas as vozes existentes simultaneamente, multiplicando as restrições. A escrita a três partes produz tríades completas, acrescentando riqueza harmónica. A escrita a quatro partes restringe ainda mais o movimento mas abre a textura completa SATB. Cada voz adicional aumenta rapidamente o número de pares de intervalos que devem ser verificados quanto a quintas e oitavas paralelas: 2 vozes formam 1 par, 3 vozes formam 3 e 4 vozes formam 6.',
          tryThisLabel: 'Ouve três vozes passarem por C, F, G e C',
        },
        {
          title: 'Contraponto invertível à oitava',
          explanation:
            'Contraponto invertível à oitava significa que duas melodias funcionam corretamente com qualquer uma das vozes por cima. Quando invertidas, as terças tornam-se sextas (aceitável), mas as quintas tornam-se quartas (dissonantes acima do baixo no estilo da prática comum). Portanto, o contraponto invertível à oitava evita quintas. A inversão à décima transforma terças em oitavas e sextas em quintas. A inversão à duodécima transforma quintas em oitavas — J.S. Bach usou-a extensamente nas suas fugas.',
          tryThisLabel: 'Ouve duas linhas e depois as mesmas com a de baixo em cima: as 3.ªs passam a 6.ªs',
        },
        {
          title: 'Contraponto triplo',
          explanation:
            'O contraponto triplo exige três melodias que funcionem em todas as seis permutações verticais (ABC, ACB, BAC, BCA, CAB, CBA) — extraordinariamente exigente de escrever. Todas as seis disposições devem produzir contraponto válido com tratamento correto de consonâncias. Este é o ponto culminante da arte contrapontística, demonstrado mais completamente nas fugas de Bach e na Arte da Fuga.',
          tryThisLabel: 'Ouve G com G, depois B e depois D no baixo: cada voz fica em baixo à sua vez',
        },
      ],
      tasks: [
        {
          instruction:
            'Na escrita a três partes, verifica cada par de vozes quanto a quintas e oitavas paralelas. Com as vozes A, B e C, deves verificar A-B, A-C e B-C — três pares em vez de um',
        },
        {
          instruction:
            'Para contraponto invertível à oitava: os intervalos transformam-se da seguinte forma — uníssono torna-se oitava, segunda torna-se sétima, terça torna-se sexta, quarta torna-se quinta, quinta torna-se quarta. Como as quartas são dissonantes acima do baixo, as quintas devem ser evitadas no original',
        },
        {
          instruction:
            'O contraponto triplo tem seis permutações. Se a melodia A está acima de B e B acima de C no original, todas as outras cinco ordenações devem também produzir contraponto válido. Bach conseguia isto rotineiramente nas suas fugas',
        },
      ],
    },

    // ── U20 M4: Advanced Part Writing and Score Reading ───────────────────
    l6u20m4: {
      title: 'Escrita a partes avançada e leitura de partitura',
      subtitle: 'Harmonização SATB, realização de baixo cifrado e leitura de partitura orquestral',
      objectives: [
        'Harmonizar melodias de soprano e baixo em textura a quatro partes SATB seguindo regras de condução de vozes',
        'Realizar baixo cifrado preenchendo as vozes superiores a partir das cifras e acidentes do baixo',
        'Ler partituras orquestrais completas transpondo instrumentos para altura de concerto e reduzindo ao conteúdo harmónico',
      ],
      concepts: [
        {
          title: 'Harmonização de soprano',
          explanation:
            'Dada uma melodia de soprano, a tarefa é escolher acordes e preencher contralto, tenor e baixo. O processo: determinar a tonalidade e localizar pontos de cadência, escolher uma linha de baixo e progressão de acordes que suporte funcionalmente a melodia, preencher as vozes interiores seguindo regras de condução de vozes, depois verificar erros (quintas/oitavas paralelas, violações de espaçamento, erros de duplicação, cruzamento de vozes).',
          tryThisLabel: 'Ouve uma linha de soprano sozinha e depois com três vozes por baixo',
        },
        {
          title: 'Realização de baixo cifrado',
          explanation:
            'A notação de baixo cifrado fornece uma linha de baixo com números indicando os intervalos acima de cada nota. Sem cifras significa posição fundamental (5/3), 6 significa primeira inversão, 6/4 significa segunda inversão, 7 significa acorde de sétima em posição fundamental. Acidentes modificam intervalos específicos. Realizar baixo cifrado — preencher as três vozes superiores em tempo real — era a competência quotidiana de qualquer teclista barroco.',
          tryThisLabel: 'Ouve uma linha de baixo com os acordes preenchidos: C → G/B → C → F/A → G → C',
        },
        {
          title: 'Leitura de partitura orquestral',
          explanation:
            'Uma partitura orquestral completa organiza os instrumentos de cima para baixo: madeiras, metais, percussão, cordas. Os instrumentos transpositores (clarinete em Bb, trompa em F) são escritos a uma altura diferente da que soam. Ler uma partitura exige transpor mentalmente estas partes para a altura de concerto, ler claves de Dó (clave de contralto para a viola, clave de tenor para o violoncelo) e reduzir múltiplas vozes ao seu conteúdo harmónico essencial.',
          tryThisLabel: 'Vê Bb maior — o que um clarinete em Bb faz soar quando lê C maior',
        },
      ],
      tasks: [
        {
          instruction:
            'Para harmonizar uma melodia de soprano: primeiro identifica pontos de cadência (determinam os objetivos harmónicos), depois trabalha para trás a partir de cada cadência para preencher a progressão de acordes. As vozes interiores seguem o caminho mais curto entre notas do acorde',
        },
        {
          instruction:
            'Abreviaturas de baixo cifrado: sem cifras = posição fundamental (5/3), 6 = primeira inversão, 6/4 = segunda inversão, 7 = sétima em posição fundamental, 6/5 = sétima na primeira inversão, 4/3 = sétima na segunda inversão, 4/2 = sétima na terceira inversão',
        },
        {
          instruction:
            'Instrumentos transpositores: um clarinete em Bb soa um tom abaixo do que está escrito (lê C, o público ouve Bb). Uma trompa em F soa uma quinta perfeita abaixo do que está escrito. Os leitores de partitura devem transpor mentalmente para ouvir as alturas reais',
        },
      ],
    },
  },
};

export default curriculumL6;
