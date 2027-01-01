import type { CurriculumLevelOverlay } from '../types';

const curriculumL9: CurriculumLevelOverlay = {
  // ─── Units ──────────────────────────────────────────────────────────────────
  units: {
    u30: {
      title: 'Treino de altura e intervalos',
      description:
        'Correspondência de altura, direção melódica, reconhecimento maior/menor e identificação completa de intervalos de ouvido',
      milestone: {
        skillsSummary: [
          'Corresponder alturas de ouvido e identificar a direção melódica em diferentes registos',
          'Reconhecer instintivamente a tonalidade maior vs. menor em acordes e escalas',
          'Identificar de ouvido todos os intervalos simples (de 2m a 8P), ascendentes e descendentes, tanto melódicos como harmónicos',
          'Reconhecer intervalos compostos (9.ªs, 10.ªs, 11.ªs) como versões mais largas de intervalos simples',
        ],
        bridgeText:
          'Já consegues ouvir altura, direção, intervalos e consonância vs. dissonância. Agora vais treinar os teus ouvidos para reconhecer escalas inteiras, qualidades de acordes e passagens musicais completas.',
        tryThisLabel: 'Ouve uma tríade construída sobre C',
        tryThisPrompt: 'É maior ou menor? Decide e só depois vê as notas.',
      },
    },
    u31: {
      title: 'Competências de escalas, acordes e ditado',
      description:
        'Reconhecimento de escalas e modos, identificação de qualidades de tríades e acordes de sétima de ouvido',
      milestone: {
        skillsSummary: [
          'Distinguir de ouvido escalas maiores, menores, modais, pentatónicas, de blues e simétricas',
          'Identificar as quatro qualidades de tríade e todas as qualidades de acordes de sétima apenas pelo som',
          'Ouvir as notas características que definem cada modo e cada escala especial',
        ],
        bridgeText:
          'Os teus ouvidos já conseguem descodificar escalas e acordes apenas pelo som. As competências finais são o ditado, a leitura à primeira vista e a audição contextual — ligando os teus ouvidos à compreensão musical completa.',
        tryThisLabel: 'Ouve dois acordes sobre C: um de 7.ª menor e um meio-diminuto',
        tryThisPrompt: 'Qual soa primeiro? Decide e só depois vê as notas.',
      },
    },
    u32: {
      title: 'Ditado, leitura à primeira vista e audição contextual',
      description:
        'Ditado melódico e harmónico, solfejo móvel para leitura à primeira vista e audição crítica de textura, forma e estilo',
      milestone: {
        skillsSummary: [
          'Transcrever melodias diatónicas e cromáticas de ouvido usando processos sistemáticos de ditado',
          'Identificar cadências e transcrever progressões harmónicas usando numeração romana',
          'Cantar à primeira vista em tonalidades maiores e menores usando solfejo móvel com sílabas cromáticas',
          'Identificar de ouvido texturas musicais, estruturas formais e períodos estilísticos históricos',
        ],
        bridgeText: '',
        tryThisLabel: 'Canta junto em solfejo: do-re-me-fa-sol-le-ti-do',
        tryThisPrompt: 'Consegues cantar a 7.ª elevada (ti) antes de a ouvir?',
      },
    },
  },

  // ─── Modules ────────────────────────────────────────────────────────────────
  modules: {
    // ── U30 M1: Pitch Matching and Direction ──────────────────────────────────
    l9u30m1: {
      title: 'Correspondência de altura e direção',
      subtitle:
        'Corresponder alturas de ouvido, identificar direção melódica e perceber diferenças de registo',
      objectives: [
        'Corresponder alturas cantando ou identificando notas no piano',
        'Reconhecer movimento melódico ascendente vs. descendente em diferentes registos',
        'Distinguir registo agudo de registo grave e perceber a colocação relativa de registo',
      ],
      concepts: [
        {
          title: 'Correspondência de altura',
          explanation:
            'A competência auditiva mais fundamental é ouvir uma nota e reproduzi-la — cantando ou encontrando-a num instrumento. Começa com notas isoladas no registo médio (perto do C central), depois expande para fora. Treina tocando uma nota no piano e tentando encontrá-la de novo com os olhos fechados. Isto constrói a ligação interna ouvido-mão que sustenta todo o treino auditivo posterior. O objetivo não é ouvido absoluto (que é em grande parte inato) mas ouvido relativo fiável — ouvir uma nota em relação a uma referência.',
          tryThisLabel: 'Ouve G, canta-o no silêncio e depois ouve-o outra vez',
        },
        {
          title: 'Direção do movimento',
          explanation:
            'Consegues dizer se uma melodia sobe, desce ou se mantém? Isto é mais intuitivo do que parece — mas tornar o julgamento consciente e preciso é o objetivo. Toca duas notas em sequência e identifica a direção. Movimento ascendente vai para altura mais aguda; descendente vai para mais grave. Começa com saltos amplos (uma oitava de distância) e estreita progressivamente até conseguires detetar movimento de um único meio-tom. Isto treina a perceção de contorno que vais precisar para o ditado melódico mais tarde.',
          tryThisLabel: 'Ouve três grupos: um sobe, um desce, um fica',
        },
        {
          title: 'Perceção de registo',
          explanation:
            'Agudo vs. grave é sempre relativo: o "agudo" de um clarinete baixo é o "grave" de uma flauta. Perceção de registo significa identificar se uma nota se situa na zona superior, média ou inferior da extensão do instrumento. No piano, a oitava mais grave tem uma qualidade profunda e retumbante; as oitavas médias soam claras e equilibradas; a oitava mais aguda é brilhante e fina. Treina tocando notas ao longo de toda a extensão e identificando em que região de oitava se encontram sem olhar. Esta audição espacial é essencial para compreender voicings orquestrais e arranjos.',
          tryThisLabel:
            'Ouve três notas graves e depois as mesmas três agudas',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "C major scale" e toca-a no teu instrumento. Tenta cantar cada nota à medida que a ouves — corresponde a tua voz à altura. Começa num registo confortável',
        },
        {
          instruction:
            'Toca notas individuais no teu instrumento com os olhos fechados — consegues dizer se a segunda nota é mais aguda ou mais grave que a primeira? Começa com saltos amplos, depois estreita a distância até meio-tom',
        },
        {
          instruction:
            'Toca uma nota no registo grave, depois a mesma nota duas oitavas acima. Ouve como a qualidade muda mas a identidade da nota permanece. Isto é perceção de registo',
        },
      ],
    },

    // ── U30 M2: Major vs Minor Recognition ────────────────────────────────────
    l9u30m2: {
      title: 'Reconhecimento maior vs. menor',
      subtitle:
        'Distinguir tonalidade maior e menor de ouvido — acordes, escalas e cor geral',
      objectives: [
        'Distinguir tríades maiores de menores de ouvido — brilhante/aberto vs. sombrio/melancólico',
        'Reconhecer tonalidade maior vs. menor em escalas e melodias curtas',
        'Desenvolver reconhecimento instintivo imediato antes da explicação teórica',
      ],
      concepts: [
        {
          title: 'Acordes maiores vs. menores',
          explanation:
            'Entre um acorde maior e um menor só muda uma nota, e o ouvido nota-o logo. Acordes maiores soam brilhantes, abertos e resolvidos. Acordes menores soam sombrios, melancólicos e introspetivos. A explicação teórica — a diferença está no terceiro grau, elevado ou baixado meio-tom — é secundária nesta fase. Treina tocando acordes maiores e menores lado a lado a partir da mesma fundamental até a distinção se tornar instantânea e automática. Isto é um sentimento visceral primeiro, compreensão intelectual depois.',
          tryThisLabel: 'Ouve C → Cm: brilhante e depois escuro',
        },
        {
          title: 'Tonalidade maior vs. menor',
          explanation:
            'Para lá de acordes individuais, tonalidades e melodias inteiras têm carácter maior ou menor. Uma melodia em C maior soa brilhante e assente; o mesmo contorno em C menor soa mais sombrio e introspetivo. Ouve a cor emocional geral em vez de analisares notas individuais. Toca a escala de C maior seguida da escala de C menor natural — a mudança de atmosfera é inconfundível. Este reconhecimento de tonalidade é a base para todo o treino auditivo de qualidade posterior.',
          tryThisLabel:
            'Ouve o mesmo caminho duas vezes: em C maior e depois em C menor',
        },
        {
          title: 'Treinar o julgamento instantâneo',
          explanation:
            'O objetivo do reconhecimento maior/menor não é análise, mas reflexo. Deves ouvir a qualidade antes de a tua mente consciente a nomear. Isto requer repetição: toca acordes maiores e menores aleatórios a partir de diferentes fundamentais e identifica a qualidade o mais rápido possível. A velocidade importa porque a música real não faz pausa para analisares. Experimenta fundamentais menos familiares — Ab, Db, F# — onde a tua familiaridade com o instrumento não pode ajudar. Quando conseguires identificar maior vs. menor em menos de um segundo a partir de qualquer fundamental, a competência está internalizada.',
          tryThisLabel:
            'Ouve Ab → Abm e depois E → Em: o brilhante vem sempre primeiro',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "C major chord" e depois "C minor chord" um atrás do outro. Qual soa brilhante? Qual soa sombrio? Repete até a distinção ser instantânea',
        },
        {
          instruction:
            'Toca "G major chord" e depois "Gm" — mesmo exercício, fundamental diferente. A diferença de qualidade deve transferir-se independentemente da nota inicial',
        },
        {
          instruction:
            'Toca "C major scale" e depois "C natural minor scale". Ouve a mudança de cor geral. Consegues sentir a mudança de atmosfera antes da escala estar a meio?',
        },
      ],
    },

    // ── U30 M3: Interval Recognition P1-P5 ────────────────────────────────────
    l9u30m3: {
      title: 'Reconhecimento de intervalos: 1P–5P',
      subtitle:
        'Identificar intervalos perfeitos e pequenos de ouvido usando associações com canções e reconhecimento direto',
      objectives: [
        'Identificar 2.ª menor, 2.ª maior, 3.ª menor, 3.ª maior, 4.ª perfeita, trítono e 5.ª perfeita de ouvido',
        'Usar associações com canções como auxiliares mnemónicos para cada intervalo',
        'Reconhecer estes intervalos tanto ascendentes como descendentes',
      ],
      concepts: [
        {
          title: 'Associações com canções: intervalos pequenos',
          explanation:
            'Uma técnica mnemónica comprovada: associar cada intervalo com o início de uma melodia familiar. 2.ª menor ascendente = tema de Tubarão. 2.ª maior = Parabéns a Você (compara as 2.ª e 3.ª notas; as duas primeiras têm a mesma altura). 3.ª menor = Greensleeves. 3.ª maior = When the Saints (oh-when). 4.ª perfeita = Marcha Nupcial de Wagner (Here Comes the Bride). Trítono = The Simpsons (The-Simp). 5.ª perfeita = Brilha Brilha Estrelinha (compara as 2.ª e 3.ª notas; as duas primeiras têm a mesma altura). Estas são rodinhas de treino — o objetivo é internalizar o som de cada intervalo diretamente e depois abandonar a muleta. Começa apenas com intervalos ascendentes, depois acrescenta descendentes quando os ascendentes estiverem sólidos.',
          tryThisLabel:
            'Ouve cada intervalo a partir da fundamental, da 2.ª menor à 5.ª perfeita: C–Db, C–D, C–Eb, C–E, C–F, C–Gb e C–G',
        },
        {
          title: 'Consonância perfeita vs. imperfeita',
          explanation:
            'Alguns intervalos soam abertos, outros quentes, outros ásperos. Consonâncias perfeitas (1P, 4P, 5P) soam "abertas" e "ocas" — como um sino ou uma corda solta. Têm uma qualidade austera e despojada. Consonâncias imperfeitas (3m, 3M) soam "quentes" e "fundidas" — as notas combinam-se suavemente mas com mais cor. Segundas (2m, 2M) são dissonâncias — soam "ásperas" ou "crocantes" quando tocadas em simultâneo. O trítono é uma das dissonâncias mais ásperas (com a 2.ª menor e a 7.ª maior) — tenso, instável e exigindo resolução. Aprender a categorizar por consonância/dissonância é mais rápido do que memorizar cada intervalo individualmente. (No contraponto de espécies, estudado nos Níveis 4 e 6, a 4.ª perfeita acima do baixo é tratada como dissonância; a classificação acústica de "perfeita" usada aqui está orientada para o treino auditivo.)',
          tryThisLabel:
            'Ouve C–G e C–F, abertos; C–E, quente; C–D, áspero',
        },
        {
          title: 'Ascendente vs. descendente',
          explanation:
            'Cada intervalo tem um carácter diferente ascendente vs. descendente. A 2.ª menor ascendente soa tensa e rastejante. A 2.ª menor descendente soa suspirante e resolutiva. A 4.ª perfeita ascendente soa como uma fanfarra. A 4.ª perfeita descendente soa assente e cadencial. Tens de treinar ambas as direções independentemente — saber identificar uma 5.ª perfeita ascendente não significa automaticamente que a consegues identificar descendente. Usa também associações com canções descendentes: 2M descendente = Mary Had a Little Lamb (primeiras duas notas), 3m descendente = Hey Jude (hey-Jude). Constrói o conjunto descendente como uma competência separada.',
          tryThisLabel: 'Ouve C–G a subir e a descer e depois C–F a subir e a descer',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "C major chord" — o intervalo de C a E é uma 3.ª maior, e de C a G é uma 5.ª perfeita. Canta os dois intervalos separadamente. Memoriza cada som',
        },
        {
          instruction:
            'Toca pares de notas a partir de C: C-Db (2m), C-D (2M), C-Eb (3m), C-E (3M), C-F (4P), C-Gb (trítono), C-G (5P). Nomeia cada um antes de verificar',
        },
        {
          instruction:
            'Carrega em "C7" — encontra o trítono (E a Bb). Este é um dos intervalos mais instáveis. Contrasta-o com a 5.ª perfeita (C a G) em "C major chord". Estável vs. tenso — ouve a diferença',
        },
      ],
    },

    // ── U30 M4: Interval Recognition m6-P8 ────────────────────────────────────
    l9u30m4: {
      title: 'Reconhecimento de intervalos: 6m–8P',
      subtitle:
        'Identificar intervalos amplos de ouvido — sextas, sétimas e a oitava',
      objectives: [
        'Identificar 6.ª menor, 6.ª maior, 7.ª menor, 7.ª maior e oitava perfeita de ouvido',
        'Usar associações com canções para intervalos amplos, ascendentes e descendentes',
        'Combinar com o conhecimento de intervalos pequenos para reconhecimento completo de intervalos simples',
      ],
      concepts: [
        {
          title: 'Associações com canções: intervalos amplos',
          explanation:
            'Uma melodia que conheces pode fixar cada intervalo grande no teu ouvido. 6.ª menor = The Entertainer (ascendente: o salto de E para C que se segue às notas iniciais D-D#-E; o tema "Where Do I Begin" de Love Story é o exemplo descendente clássico). 6.ª maior = My Bonnie (my-bon). 7.ª menor = Somewhere (West Side Story). 7.ª maior = Take On Me (as duas primeiras notas do refrão, take-on). Oitava = Somewhere Over the Rainbow. Intervalos amplos são mais difíceis de identificar porque parecem "grandes saltos" e as diferenças de tamanho entre eles são proporcionalmente menores. As sextas e sétimas são particularmente árduas — são inversões de terças e segundas, portanto o seu carácter está relacionado mas é mais largo. Treina contrastando pares: 6m vs. 6M, 7m vs. 7M.',
          tryThisLabel: 'Ouve os intervalos grandes a partir de C: C–Ab, C–A, C–Bb, C–B e C–C',
        },
        {
          title: 'Intervalos amplos descendentes',
          explanation:
            'Os intervalos descendentes soam diferentes dos ascendentes mesmo que a distância seja igual. Uma 5.ª perfeita descendente (G descendo para C) soa como resolução ou aterragem. Uma 6.ª maior descendente soa quente e nostálgica. Sétimas descendentes soam dramáticas e amplas. Treina intervalos descendentes separadamente — muitos estudantes que dominam intervalos ascendentes debatem-se com os descendentes. Usa associações com canções descendentes: 5P descendente = as duas primeiras notas do tema dos Flintstones (Flint-stones), 3m descendente = Hey Jude (hey-Jude). Constrói o conjunto descendente como competência própria.',
          tryThisLabel:
            'Ouve os intervalos amplos a descer a partir do C agudo: C–E (6.ª menor), C–Eb (6.ª maior), C–D (7.ª menor), C–Db (7.ª maior) e C–C (oitava)',
        },
        {
          title: 'Relações de inversão de intervalos',
          explanation:
            'Intervalos amplos são inversões de intervalos pequenos: uma 6.ª maior é uma 3.ª menor invertida, uma 7.ª menor é uma 2.ª maior invertida, uma 7.ª maior é uma 2.ª menor invertida. Isto significa que o seu "sabor" está relacionado — uma 3.ª menor e uma 6.ª maior partilham calor, uma 2.ª maior e uma 7.ª menor partilham uma qualidade bluesy. Se ouves um intervalo amplo e não o consegues identificar diretamente, tenta invertê-lo mentalmente: soa como uma 3.ª menor invertida? Então é uma 6.ª maior. Esta técnica de referência cruzada acelera a aprendizagem de intervalos amplos.',
          tryThisLabel:
            'Ouve a 3.ª C–E tornar-se a 6.ª E–C e depois a 2.ª C–D a 7.ª D–C',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "Cmaj7" — o intervalo exterior de C a B é uma 7.ª maior. Agora toca C a Bb (7.ª menor). A diferença é meio-tom, mas o carácter muda de tensão brilhante para atração bluesy',
        },
        {
          instruction:
            'Toca C a Ab (6m) e depois C a A (6M). A 6.ª menor soa mais sombria e pungente. A 6.ª maior soa mais quente e aberta. Repete a partir de diferentes fundamentais até as conseguires distinguir com fiabilidade',
        },
        {
          instruction:
            'Toca C até ao C agudo (oitava). A oitava soa como "a mesma nota, altura diferente." Agora contrasta com C a B (7M) — quase uma oitava, mas com tensão. Essa qualidade de quase-lá é a assinatura da 7.ª maior',
        },
      ],
    },

    // ── U30 M5: Harmonic Intervals and Compounds ──────────────────────────────
    l9u30m5: {
      title: 'Intervalos harmónicos e compostos',
      subtitle:
        'Reconhecimento de intervalos simultâneos e intervalos compostos além da oitava',
      objectives: [
        'Ouvir intervalos quando ambas as notas tocam simultaneamente (intervalos harmónicos)',
        'Distinguir intervalos harmónicos consonantes de dissonantes pela qualidade sonora',
        'Reconhecer intervalos compostos (9.ªs, 10.ªs, 11.ªs) como versões mais largas de intervalos simples',
      ],
      concepts: [
        {
          title: 'Intervalos harmónicos',
          explanation:
            'Ouvir intervalos quando ambas as notas tocam simultaneamente é mais difícil do que intervalos melódicos (sequenciais) porque os sons fundem-se. Consonâncias perfeitas (5P, 8P) soam "abertas" e "ocas." Consonâncias imperfeitas (3.ªs, 6.ªs) soam "quentes" e "fundidas." Dissonâncias (2.ªs, 7.ªs, trítono) soam "ásperas" ou "tensas." Aprende primeiro intervalos melódicos, depois transita para harmónicos. A distinção de qualidade — consonante vs. dissonante — é a tua pista principal quando as notas soam simultaneamente.',
          tryThisLabel: 'Ouve C e G um após o outro e depois juntos; a seguir, C e E',
        },
        {
          title: 'Intervalos compostos',
          explanation:
            'Após dominar intervalos simples (dentro de uma oitava), expande para intervalos compostos que ultrapassam a oitava. Uma 9.ª = oitava + 2.ª. Uma 10.ª = oitava + 3.ª. Uma 11.ª = oitava + 4.ª. Uma 13.ª = oitava + 6.ª. Os intervalos compostos soam como os seus equivalentes simples mas "mais largos" e mais espaçosos. As regras de qualidade transferem-se: uma 9.ª maior tem a mesma qualidade que uma 2.ª maior. Ouves estes constantemente em acordes de jazz estendidos — a 9.ª num Cmaj9 é D, uma oitava mais uma 2.ª maior acima da fundamental (C).',
          tryThisLabel: 'Ouve C–E, uma 3.ª, e depois de C ao E seguinte: uma 10.ª',
        },
        {
          title: 'Exercícios de velocidade e fluência',
          explanation:
            'O reconhecimento de intervalos só é útil se for rápido. Na música real, as notas passam depressa — não tens tempo para deliberar. O objetivo é passar de "analisar, depois nomear" para "ouvir e saber instantaneamente." Treina com exercícios cronometrados: toca duas notas aleatórias e identifica o intervalo em três segundos. Acompanha a precisão ao longo das sessões. Começa com um conjunto restrito (apenas intervalos perfeitos, ou apenas consonâncias) e expande quando a precisão ultrapassar 80 porcento. Misturar apresentações melódicas, harmónicas, ascendentes e descendentes no mesmo exercício constrói reconhecimento robusto e independente do contexto.',
          tryThisLabel:
            'Diz o nome de cada um ao ouvi-lo: 5.ª, 3.ª, 6.ª, 2.ª, oitava',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca duas notas simultaneamente: C e E (3M), C e G (5P), C e B (7M). Ouve como se fundem de forma diferente. Consonâncias misturam-se; dissonâncias criam batimentos e aspereza',
        },
        {
          instruction:
            'Carrega em "Cmaj7" e ouve todos os intervalos harmónicos dentro dele: C-E (3M), C-G (5P), C-B (7M), E-G (3m), E-B (5P), G-B (3M). Um único acorde contém muitos intervalos simultâneos',
        },
        {
          instruction:
            'Toca C3 e D4 (uma 9.ª). Compara com C4 e D4 (uma 2.ª). A 9.ª soa como uma versão mais larga e espaçosa da 2.ª. Este é o princípio dos intervalos compostos em ação',
        },
      ],
    },

    // ── U31 M1: Scale Recognition Major/Minor ─────────────────────────────────
    l9u31m1: {
      title: 'Reconhecimento de escalas: formas maiores e menores',
      subtitle:
        'Distinguir maior, menor natural, menor harmónica e menor melódica de ouvido',
      objectives: [
        'Distinguir maior de menor natural pela cor geral e atmosfera',
        'Identificar menor harmónica pela 2.ª aumentada exótica entre os graus 6 e 7',
        'Identificar menor melódica pelo 6.º e 7.º graus elevados ascendentes, criando uma qualidade suave e jazzística',
      ],
      concepts: [
        {
          title: 'Formas maiores vs. menores',
          explanation:
            'As três formas da escala menor só diferem na 6.ª e na 7.ª notas. A escala menor natural soa sombria e folclórica — sem atração forte no final porque o 7.º grau está um tom abaixo da tónica (subtónica, não sensível). A escala menor harmónica eleva o 7.º grau, criando uma sensível e uma 2.ª aumentada exótica entre os graus 6 e 7 — um som inconfundível. A escala menor melódica eleva tanto o 6.º como o 7.º graus ascendentes, suavizando a 2.ª aumentada — soa jazzística e sofisticada. Treina tocando as três a partir da mesma fundamental (p. ex. A) e isolando as diferenças.',
          tryThisLabel:
            'Ouve o topo da menor natural, da harmónica e da melódica de C',
        },
        {
          title: 'Método de treino: isolamento',
          explanation:
            'A chave para o reconhecimento de escalas é isolar o que muda entre escalas semelhantes. Toca A maior, depois A menor natural — três notas mudam (C#/C, F#/F, G#/G). Agora toca A menor natural, depois A menor harmónica — apenas uma nota muda (G para G#). Finalmente, A menor harmónica para A menor melódica ascendente — novamente uma nota (F para F#). Ao estreitares o foco para os graus específicos que diferem, treinas mais rápido do que tentando ouvir a escala inteira como uma unidade.',
          tryThisLabel: 'Ouve mudar uma só nota: E–F–G–A e depois E–F–G♯–A',
        },
        {
          title: 'Ancoragem ao centro tonal',
          explanation:
            'O reconhecimento de escalas torna-se mais difícil quando a fundamental muda. Podes identificar A menor natural facilmente mas debater-te com Eb menor natural porque a tonalidade desconhecida te distrai. A solução: ancora sempre a tónica primeiro. Toca a nota fundamental, estabelece-a como "casa," depois ouve a escala. Uma vez ancorado o centro tonal, os intervalos relativos entre graus são os mesmos em qualquer tonalidade. Treina praticando reconhecimento de escalas nas doze fundamentais — a qualidade deve ser identificável independentemente da nota inicial.',
          tryThisLabel:
            'Ouve menor natural a partir de uma fundamental menos familiar',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "A natural minor scale", depois "A harmonic minor scale", depois "A melodic minor scale" seguidas. Ouve o que muda entre cada uma — o 7.º elevado, depois o 6.º elevado',
        },
        {
          instruction:
            'Toca "C major scale" e depois "C natural minor scale". Três graus mudam. Consegues ouvir as três mudanças, ou a mudança de cor geral domina a tua perceção?',
        },
        {
          instruction:
            'Toca "E harmonic minor scale" — ouve a 2.ª aumentada entre o 6.º e o 7.º graus (C a D#). Esse salto exótico é a impressão digital da menor harmónica',
        },
      ],
    },

    // ── U31 M2: Scale Recognition Modes ───────────────────────────────────────
    l9u31m2: {
      title: 'Reconhecimento de escalas: modos',
      subtitle:
        'Identificar os sete modos eclesiásticos pelas suas notas características',
      objectives: [
        'Identificar cada um dos sete modos eclesiásticos pela sua cor característica',
        'Distinguir modos semelhantes a maior (Jónico, Lídio, Mixolídio) de modos semelhantes a menor (Dórico, Frígio, Eólio, Lócrio)',
        'Ouvir a nota característica única que diferencia cada modo do maior ou menor natural',
      ],
      concepts: [
        {
          title: 'Carácter modal',
          explanation:
            'Cada modo tem uma cor característica definida por uma ou duas notas que diferem do maior ou menor natural. Dórico é menor com 6.ª elevada — quente e jazzístico. Frígio tem 2.ª bemolizada — sombrio e com sonoridade espanhola. Lídio tem 4.ª sustenida — sonhador e flutuante. Mixolídio tem 7.ª bemolizada — bluesy e rock. Lócrio tem 2.ª e 5.ª bemolizadas — instável e raramente usado como tónica. Foca-te nestas "notas características" ao identificar modos de ouvido.',
          tryThisLabel:
            'Ouve Dórico — menor mas quente (6.º elevado)',
        },
        {
          title: 'Método de treino: semelhante a maior vs. semelhante a menor',
          explanation:
            'Pergunta primeiro se o modo soa maior ou menor; depois procura a nota diferente. Modos semelhantes a maior têm 3.ª maior: Jónico (maior puro), Lídio (#4 — sonhador), Mixolídio (b7 — bluesy). Modos semelhantes a menor têm 3.ª menor: Eólio (menor puro), Dórico (6.ª natural — quente), Frígio (b2 — sombrio), Lócrio (b2 e b5 — instável). Primeiro aprende a identificar o grupo, depois afunila para o modo específico. Esta primeira passagem binária reduz as tuas opções a metade imediatamente e é muito mais fiável do que adivinhar entre sete opções.',
          tryThisLabel:
            'Ouve Lídio — o #4 sonhador eleva o som',
        },
        {
          title: 'Âncoras auditivas de nota característica',
          explanation:
            'Para cada modo, treina o ouvido na nota, ou nas duas notas, que o tornam único. Dórico: toca menor natural, depois eleva a 6.ª — ouve o calor entrar. Frígio: toca menor natural, depois baixa a 2.ª — ouve escurecer dramaticamente. Lídio: toca maior, depois eleva a 4.ª — ouve flutuar. Mixolídio: toca maior, depois baixa a 7.ª — ouve relaxar para blues. Cada nota característica cria uma mudança emocional específica. Memoriza essa mudança, e consegues identificar qualquer modo ao encontrar o seu momento característico.',
          tryThisLabel:
            'Ouve Frígio — a 2.ª bemolizada escurece tudo',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "C phrygian" e depois "C dorian" — Frígio é sombrio e espanhol (2.ª bemolizada). Dórico é mais quente (6.ª natural). Ambos são modos menores mas a diferença de carácter é dramática',
        },
        {
          instruction:
            'Toca "C lydian" e depois "C major scale" (Jónico). A única diferença é F vs F#. Lídio flutua; Jónico assenta. Uma nota muda a atmosfera inteira',
        },
        {
          instruction:
            'Toca "C mixolydian" e depois "C major scale". Mixolídio tem Bb em vez de B — soa bluesy e menos conclusivo. Este é o som dominante no rock e no blues',
        },
      ],
    },

    // ── U31 M3: Scale Recognition Pentatonic/Blues/Symmetric ──────────────────
    l9u31m3: {
      title: 'Reconhecimento de escalas: pentatónica, blues, simétrica',
      subtitle:
        'Reconhecer escalas especiais de ouvido — pentatónica, blues, tons inteiros e diminuta',
      objectives: [
        'Identificar escalas pentatónicas maior e menor pelo seu carácter aberto e com lacunas',
        'Reconhecer a escala de blues pela sua blue note adicionada (5.ª bemolizada)',
        'Identificar escalas de tons inteiros e diminutas pela sua qualidade simétrica e sem direção',
      ],
      concepts: [
        {
          title: 'Escalas pentatónicas',
          explanation:
            'A pentatónica maior soa aberta e folclórica — cinco notas, sem meios-tons, sem tensão. É o som de canções à volta da fogueira e melodias celtas. A pentatónica menor soa bluesy e crua — a espinha dorsal do rock e da guitarra blues. Ambas as escalas pentatónicas são instantaneamente reconhecíveis porque lhes faltam as tensões de meio-tom das escalas diatónicas. As lacunas na escala (4.º e 7.º graus ausentes na pentatónica maior, por exemplo) criam uma qualidade aberta distintiva que nenhuma escala de sete notas tem. Outras escalas de cinco notas soam ainda de outra maneira. A egípcia, C-D-F-G-Bb, também não tem meios-tons, nem 3.ª. Três do Japão juntam meios-tons a saltos largos e soam mais escuras: hirajoshi, C-D-Eb-G-Ab; in sen, C-Db-F-G-Bb; e iwato, C-Db-F-Gb-Bb.',
          tryThisLabel:
            'Ouve a pentatónica — aberta, folclórica, sem tensão',
        },
        {
          title: 'A escala de blues',
          explanation:
            'A escala de blues acrescenta a 5.ª bemolizada ("blue note") à pentatónica menor, criando aspereza e expressividade. Essa única nota adicionada transforma uma pentatónica limpa em algo com alma e fluidez. A blue note situa-se entre a 4.ª perfeita e a 5.ª perfeita — uma intrusão cromática que cria tensão máxima com ambas as vizinhas. A escala de blues é a espinha dorsal do blues, rock e improvisação jazz, e o seu som é instantaneamente identificável após exposição mesmo breve.',
          tryThisLabel: 'Ouve a escala de blues — áspera e expressiva',
        },
        {
          title: 'Escalas simétricas',
          explanation:
            'As escalas de tons inteiros e diminutas são construídas a partir de padrões intervalares repetitivos, dando-lhes uma qualidade sem direção única. A escala de tons inteiros usa apenas tons — nenhum meio-tom — produzindo uma qualidade sonhadora, flutuante e não resolvida associada ao impressionismo e bandas sonoras de cinema. A escala diminuta (meio-tom-tom) alterna meios-tons e tons, criando um som tenso e simétrico, um elemento essencial do jazz e do film noir. Ambas as escalas carecem de uma atração tonal clara porque a sua simetria significa que nenhuma nota se sente mais como "casa" do que qualquer outra.',
          tryThisLabel:
            'Ouve tons inteiros — sonhadora e sem direção',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "C minor pentatonic" e depois "C blues scale" — a escala de blues acrescenta uma nota (Gb, a blue note, um b5). Consegues ouvir a aspereza e tensão adicionadas?',
        },
        {
          instruction:
            'Toca "C whole tone scale" — repara como cada passo tem o mesmo tamanho. Não há atração para nenhuma nota particular. A escala flutua sem direção',
        },
        {
          instruction:
            'Compara "C minor pentatonic" com "C natural minor scale". A pentatónica remove duas notas (a 2.ª e a 6.ª), criando lacunas. Essas lacunas dão à pentatónica o seu som aberto característico',
        },
      ],
    },

    // ── U31 M4: Triad Quality Recognition ─────────────────────────────────────
    l9u31m4: {
      title: 'Reconhecimento de qualidade de tríades',
      subtitle:
        'Identificar tríades maiores, menores, diminutas e aumentadas de ouvido',
      objectives: [
        'Identificar tríades maiores, menores, diminutas e aumentadas de ouvido',
        'Compreender a distinção de estabilidade: 5.ª perfeita (estável) vs. 5.ª alterada (instável)',
        'Ouvir cada qualidade de tríade em posição fundamental, com a fundamental no baixo',
      ],
      concepts: [
        {
          title: 'Qualidades de tríades de ouvido',
          explanation:
            'Maior soa brilhante e assente — o acorde predefinido, estável. Menor soa sombrio mas ainda apoiado — mesma estabilidade, cor diferente. Diminuto soa tenso, pequeno e ansioso — quer mover-se para algum lado. Aumentado soa estranho, suspenso e sem direção — sem resolução clara. A distinção chave: maior e menor têm ambos uma 5.ª perfeita (estabilidade). Diminuto e aumentado têm 5.ªs alteradas (instabilidade). Treina tocando as quatro qualidades a partir da mesma fundamental e fechando os olhos antes de cada uma.',
          tryThisLabel: 'Ouve as quatro em C: C → Cm → Cdim → Caug',
        },
        {
          title: 'Tríades estáveis vs. instáveis',
          explanation:
            'A 5.ª perfeita é o intervalo que proporciona estabilidade a um acorde. Tríades maiores (3.ª maior + 5.ª perfeita) e tríades menores (3.ª menor + 5.ª perfeita) contêm-na — é por isso que soam apoiadas mesmo com cores diferentes. Tríades diminutas substituem a 5.ª perfeita por uma 5.ª diminuta (meio-tom mais pequena), criando uma qualidade comprimida e ansiosa. Tríades aumentadas substituem-na por uma 5.ª aumentada (meio-tom mais larga), criando uma qualidade expandida e não resolvida. Ouvir estável vs. instável é o primeiro filtro — depois afunila para a qualidade específica.',
          tryThisLabel:
            'Ouve C → Caug e depois Cm → Cdim: a 5.ª move-se meio-tom e falta o chão',
        },
        {
          title: 'Reconhecer inversões',
          explanation:
            'Quando uma tríade está invertida, a nota do baixo muda o peso e a estabilidade percebidos. A posição fundamental soa apoiada e definitiva — a fundamental ancora tudo. A primeira inversão soa mais leve e mais melódica — a 3.ª no baixo cria uma sensação menos estável mas fluida. A segunda inversão soa instável — a 4.ª acima do baixo cria tensão que historicamente requer resolução. Treina ouvindo o mesmo acorde em todas as posições e observando como o carácter muda enquanto a qualidade (maior/menor) permanece a mesma.',
          tryThisLabel:
            'Ouve C → C/E → C/G: firme, mais leve, instável',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca as quatro qualidades de tríade a partir de C: "C major chord", "Cm", "Cdim", "Caug". Fecha os olhos e toca de novo — consegues identificar cada uma apenas pelo som?',
        },
        {
          instruction:
            'Compara "C major chord" com "Cm". A única diferença é uma nota — E vs. Eb. Esse único meio-tom muda de brilhante para sombrio. Treina esta distinção em várias fundamentais',
        },
        {
          instruction:
            'Toca "Cdim" e depois "Caug" — ambos têm 5.ªs alteradas e soam instáveis, mas de maneiras diferentes. Diminuto contrai para dentro (pequeno, ansioso). Aumentado expande para fora (estranho, flutuante)',
        },
      ],
    },

    // ── U31 M5: Seventh Chord Quality Recognition ─────────────────────────────
    l9u31m5: {
      title: 'Reconhecimento de qualidade de acordes de sétima',
      subtitle:
        'Identificar todas as qualidades de acordes de sétima de ouvido — do caloroso maior com 7.ª ao tenso diminuto com 7.ª',
      objectives: [
        'Identificar acordes de 7.ª maior, 7.ª da dominante, 7.ª menor, meio-diminuto e diminuto de ouvido',
        'Ouvir o acorde menor-maior com 7.ª como uma qualidade distinta e inquietante',
        'Distinguir as qualidades de acordes de sétima pela 3.ª, pela 5.ª e pela 7.ª, e dizer como cada uma te soa',
      ],
      concepts: [
        {
          title: 'Qualidades de acordes de sétima de ouvido',
          explanation:
            'Seis qualidades de acordes de sétima, que se distinguem pelos intervalos. 7.ª maior (Cmaj7): uma tríade maior com a 7.ª meio-tom abaixo da oitava. 7.ª da dominante (C7): a mesma tríade, com a 7.ª um tom abaixo. 7.ª menor (Cm7): uma tríade menor com essa mesma 7.ª. Meio-diminuto (Cm7b5): o acorde menor com 7.ª, com a 5.ª baixada. Diminuto (Cdim7): esse acorde com a 7.ª também baixada. Menor-maior com 7.ª (CmMaj7): uma tríade menor sob uma 7.ª maior. Palavras como quente, tenso ou sombrio ajudam a recordar um som, mas mudam com o registo, a disposição das notas e os acordes à volta: deixa que os intervalos decidam. Treina tocando os seis a partir da mesma fundamental em sequência.',
          tryThisLabel: 'Ouve os seis em C, da 7.ª maior à menor com 7.ª maior',
        },
        {
          title: 'A distinção 7.ª da dominante vs. 7.ª maior',
          explanation:
            'Separa-os um meio-tom: um repousa, o outro quer andar. 7.ª maior (Cmaj7) e 7.ª da dominante (C7) partilham uma tríade maior mas diferem numa nota: Si (B), a 7.ª maior, e Si♭ (B♭), a 7.ª menor. Essa diferença de meio-tom transforma o acorde de repouso quente para tensão bluesy. A 7.ª da dominante exige resolução — puxa para um acorde uma 5.ª abaixo (C7 quer ir para F). A 7.ª maior fica contente onde está. Esta distinção é a porta de entrada para ouvir harmonia funcional, porque a 7.ª da dominante é o motor do movimento harmónico.',
          tryThisLabel:
            'Ouve Cmaj7 → C7: B desce para B♭',
        },
        {
          title: 'O lado sombrio: meio-diminuto e diminuto',
          explanation:
            'Meio-diminuto (Cm7b5) e diminuto (Cdim7) são as qualidades de acordes de sétima mais sombrias. O meio-diminuto combina uma tríade diminuta com uma 7.ª menor — ouve a tensão da 5.ª diminuta e a 7.ª menor acima da fundamental. O diminuto empilha 3.ªs menores simetricamente — é maximamente tenso, com cada nota equidistante e cada nota querendo resolver. A distinção: o meio-diminuto tem um intervalo "normal" (a 7.ª menor a partir da fundamental) que lhe dá um som menos tenso. O diminuto é uniformemente comprimido e tenso ao longo de toda a estrutura. No jazz, o meio-diminuto é o acorde ii em tonalidades menores; o diminuto é um acorde de passagem ou substituto do dominante.',
          tryThisLabel:
            'Ouve Cm7b5 → Cdim7: a 7.ª desce meio-tom',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca estes acordes de sétima em sequência: "Cmaj7", "C7", "Cm7", "Cm7b5", "Cdim7". Diz o que mudou de um para o outro: a 3.ª, a 5.ª ou a 7.ª. Depois descreve como cada um te soa',
        },
        {
          instruction:
            'Compara "Cmaj7" (quente, resolvido) com "C7" (tenso, precisa de mover-se). A única diferença é uma nota: Si (B) e Si♭ (B♭). Esse único meio-tom muda o carácter inteiro',
        },
        {
          instruction:
            'Toca "Cm7" e depois "Cm7b5". A 7.ª menor é suave e macia. No meio-diminuto, ouve como a 5.ª baixada acrescenta tensão. Esta distinção importa no jazz e na condução de vozes clássica',
        },
      ],
    },

    // ── U32 M1: Melodic Dictation Diatonic ────────────────────────────────────
    l9u32m1: {
      title: 'Ditado melódico: diatónico',
      subtitle:
        'Transcrever melodias diatónicas curtas de ouvido — movimento por graus e triádico',
      objectives: [
        'Transcrever melodias diatónicas curtas de ouvido usando um processo sistemático',
        'Aplicar a estratégia "enquadramento primeiro": identificar tonalidade, compasso e cadência antes de escrever notas',
        'Lidar com movimento por graus e saltos triádicos (contornos de acorde como C-E-G) em tonalidades maiores',
      ],
      concepts: [
        {
          title: 'O processo de ditado',
          explanation:
            'O ditado melódico segue um processo sistemático — apressar-se a escrever notas imediatamente é o erro mais comum. Primeira audição: capta a forma geral, a tonalidade e o compasso. Identifica a tónica encontrando a nota que soa como "casa" — normalmente a nota final. Segunda audição: foca nas primeiras notas e nas últimas notas. Terceira audição: preenche o meio, construindo frase a frase. Começa sempre pelo ritmo e contorno (a forma de sobe-e-desce), depois afina para alturas exatas. Verifica o teu trabalho: a transcrição faz sentido musical?',
          tryThisLabel:
            'Toca uma escala de referência para ancorar a tonalidade',
        },
        {
          title: 'Estratégia do enquadramento primeiro',
          explanation:
            'Antes de escrever uma única nota, estabelece o enquadramento que restringe as tuas escolhas. Identifica a tonalidade ouvindo a tónica — a nota de repouso e resolução. Bate o tempo para encontrar o compasso (está em 2, 3 ou 4?). Ouve a cadência no final — resolve conclusivamente (cadência autêntica) ou deixa-te em suspenso (meia cadência)? Depois preenche notas, começando pelo ritmo e direção geral. O enquadramento elimina respostas erradas antes de começares, tornando o trabalho de detalhe muito mais fácil.',
          tryThisLabel:
            'Ouve C → F → G → C: agora o teu ouvido conhece a tonalidade',
        },
        {
          title: 'Contorno antes da altura',
          explanation:
            'Contorno é a forma de uma melodia — o seu padrão de subidas e descidas — sem especificar intervalos exatos. Antes de tentares nomear alturas específicas, desenha o contorno: a melodia sobe, desce, faz arco ou mantém-se? Uma melodia em arco (sobe depois desce) é a forma mais comum. Uma melodia que desce ao longo de toda a duração é menos comum e soa como se estivesse a assentar. O contorno é o esqueleto do ditado. Se o teu contorno estiver errado, as tuas alturas estarão erradas por mais cuidadosamente que ouças. Acerta sempre a forma primeiro, depois preenche as notas exatas.',
          tryThisLabel:
            'Ouve uma linha subir, virar e descer',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca cinco notas da escala de C maior, cada uma ao lado da anterior, e grava-as com o telemóvel. Faz isto algumas vezes e espera um pouco. Depois ouve uma das gravações, canta-a e encontra-a no teu instrumento. Mais tarde, deixa-a dar saltos',
        },
        {
          instruction:
            'Ouve uma melodia curta e identifica primeiro apenas o contorno — sobe, desce, mantém-se ou faz arco? O contorno é o esqueleto do ditado e deve vir sempre antes das alturas exatas',
        },
        {
          instruction:
            'Pratica identificar a última nota de uma melodia — é a tónica? Se sim, a melodia termina com resolução. Se não, soa inacabada. Esta única observação estabelece a tonalidade',
        },
      ],
    },

    // ── U32 M2: Melodic Dictation Chromatic ───────────────────────────────────
    l9u32m2: {
      title: 'Ditado melódico: cromático',
      subtitle:
        'Transcrever melodias com notas cromáticas de passagem, notas de vizinhança e dominantes secundárias',
      objectives: [
        'Reconhecer notas cromáticas de passagem e de vizinhança dentro de melodias diatónicas',
        'Ouvir o efeito de dominantes secundárias em linhas melódicas — sensíveis emprestadas',
        'Progredir em níveis de dificuldade desde ornamentação cromática até ditado a duas vozes',
      ],
      concepts: [
        {
          title: 'Ornamentação cromática',
          explanation:
            'Notas cromáticas de passagem e de vizinhança são notas fora da tonalidade que ligam ou decoram notas diatónicas. Uma nota cromática de passagem preenche o intervalo entre duas notas diatónicas a um tom de distância — por exemplo, C a C# a D em C maior. Uma nota cromática de vizinhança sai da tonalidade e regressa imediatamente — D a D# a D. Estas notas criam cor e tensão sem mudar a tonalidade. O desafio de treino auditivo é distinguir ornamentações cromáticas (desvios temporários) de modulações reais (mudanças permanentes de tonalidade). Se a nota resolve por grau de volta à tonalidade, é provavelmente uma ornamentação.',
          tryThisLabel:
            'Ouve F♯ meter-se entre F e G',
        },
        {
          title: 'Dominantes secundárias em melodias',
          explanation:
            'Quando uma melodia introduz brevemente uma nota fora da tonalidade que funciona como sensível de um acorde diatónico, estás a ouvir a influência de uma dominante secundária. Em C maior, um F# pode aparecer como sensível de G (a dominante) — puxa fortemente para G da mesma forma que B puxa para C. No ditado, estas sensíveis emprestadas são identificáveis porque resolvem por meio-tom ascendente para uma nota diatónica. Ouvir F# resolver para G numa melodia em C maior é uma pista de dominante secundária: V/V (quinto do quinto). Esta é a ponte entre ditado diatónico e cromático.',
          tryThisLabel:
            'Ouve C♯ levar a D, sobre A7 e depois Dm',
        },
        {
          title: 'Progressão de dificuldade',
          explanation:
            'Avança nas notas cromáticas um passo de cada vez, de uma nota de passagem a sequências inteiras. Nível 1: notas cromáticas de passagem entre notas diatónicas (C-C#-D). Nível 2: notas cromáticas de vizinhança (D-D#-D). Nível 3: sensíveis secundárias resolvendo por meio-tom ascendente (F#-G em C maior). Nível 4: sequências cromáticas onde um padrão diatónico é transposto cromaticamente. Nível 5: ditado a duas vozes com elementos cromáticos em ambas. Nunca saltes níveis — cada um constrói sobre o anterior. Em cada etapa, mantém pelo menos 80 porcento de precisão antes de avançar.',
          tryThisLabel:
            'Ouve menor — o ditado torna-se mais difícil com 6.º e 7.º graus variáveis',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca a escala de C maior lentamente, depois insere uma nota cromática de passagem entre D e E (toca D-D#-E). Agora experimenta C-C#-D. Ouve como a nota cromática cria cor momentânea sem perturbar a tonalidade',
        },
        {
          instruction:
            'Num contexto de C maior, toca a sequência E-F#-G. O F# é uma sensível secundária de G. Soa como uma tonicização temporária — G torna-se brevemente o centro de gravidade antes de C se reafirmar',
        },
        {
          instruction:
            'Ouve qualquer melodia com atenção plena e marca momentos em que uma nota soa "fora" da tonalidade. Resolve por grau? Se sim, é provavelmente uma ornamentação cromática. Se não, considera se a tonalidade mudou',
        },
      ],
    },

    // ── U32 M3: Harmonic Dictation ────────────────────────────────────────────
    l9u32m3: {
      title: 'Ditado harmónico: cadências e progressões',
      subtitle:
        'Identificar cadências e transcrever progressões seguindo o baixo',
      objectives: [
        'Identificar tipos de cadência (autêntica, plagal, meia cadência, interrompida) de ouvido',
        'Transcrever progressões diatónicas de quatro acordes usando numeração romana',
        'Acompanhar a linha do baixo (a fundamental de cada acorde) para nomear a numeração romana de uma progressão',
      ],
      concepts: [
        {
          title: 'Ouvir a linha de baixo',
          explanation:
            'A linha de baixo é a porta de entrada para o ditado harmónico. A nota do baixo define o acorde mais do que qualquer outra voz — diz-te a fundamental (ou a inversão). Treina ouvindo progressões de acordes e cantando apenas as notas do baixo. Se conseguires acompanhar o baixo com precisão, estás a maior parte do caminho para identificar a harmonia. Acordes em posição fundamental têm a relação baixo-acorde mais clara. Inversões requerem que ouças a nota do baixo como não-fundamental e depois infiras o acorde real acima dela.',
          tryThisLabel:
            'Segue o baixo a descer: C, B, A, G, F',
        },
        {
          title: 'Reconhecimento de cadências',
          explanation:
            'Cadências são a pontuação da música — aprende a ouvi-las antes de abordar progressões completas. A cadência autêntica (V-I) soa final e conclusiva — um ponto final. A cadência plagal (IV-I) soa mais suave e quente — como "Amen." A meia cadência (terminando em V) soa incompleta — um ponto de interrogação. A cadência interrompida (V-vi) surpreende: esperas resolução para I mas aterras em vi. Identificar a cadência no final de uma frase dá-te dois acordes imediatamente e ancora a tonalidade.',
          tryThisLabel: 'Ouve três finais: G → C, F → C e G → Am',
        },
        {
          title: 'Processo de ditado de progressões',
          explanation:
            'O ditado harmónico completo segue um processo sistemático. Passo 1: ouve a tonalidade — identifica o acorde de tónica e a cadência. Passo 2: acompanha a linha de baixo — as notas do baixo delineiam o movimento harmónico. Passo 3: identifica a qualidade do acorde em cada mudança de nota do baixo — é maior, menor ou diminuto? Passo 4: atribui numeração romana com base no grau da escala de cada nota do baixo. Passo 5: verifica a coerência — o ritmo harmónico (taxa de mudança de acorde) faz sentido? Começa com cadências de dois acordes e avança para progressões de quatro acordes.',
          tryThisLabel:
            'Ouve C → Am → Dm → G → C e escreve primeiro o baixo',
        },
      ],
      tasks: [
        {
          instruction:
            'Ouve música que conheces bem e tenta identificar as cadências. Cada frase termina com um forte V-I (autêntica)? Um suave IV-I (plagal)? Ou uma meia cadência não resolvida terminando em V?',
        },
        {
          instruction:
            'Pratica ditado de linha de baixo separadamente da análise harmónica completa — canta ou trauteia a nota mais grave que ouves em cada acorde de uma progressão. O baixo é sempre o teu ponto de partida',
        },
        {
          instruction:
            'Começa com cadências de dois acordes: toca pares aleatórios de V-I e IV-I em diferentes tonalidades. Consegues dizer que tipo de cadência é antes de verificar? Depois acrescenta cadências interrompidas (V-vi)',
        },
      ],
    },

    // ── U32 M4: Sight Singing Fundamentals ────────────────────────────────────
    l9u32m4: {
      title: 'Fundamentos de leitura à primeira vista',
      subtitle:
        'Solfejo móvel para leitura à primeira vista em tonalidades maiores e menores',
      objectives: [
        'Usar solfejo móvel (do-re-mi-fa-sol-la-ti) para leitura à primeira vista em tonalidades maiores',
        'Aplicar sílabas de solfejo cromático para tonalidades menores: me, le, te para graus baixados',
        'Seguir um processo sistemático de leitura à primeira vista: tonalidade, extensão, padrões, depois cantar',
      ],
      concepts: [
        {
          title: 'Solfejo móvel',
          explanation:
            'No solfejo móvel, "do" representa sempre a tónica da tonalidade atual — independentemente de que nota seja. C maior: do=C. G maior: do=G. Bb maior: do=Bb. Isto mapeia sílabas à função, não à altura absoluta. "Sol" soa sempre como dominante, "ti" soa sempre como a sensível puxando para "do." Esta é a abordagem Kodály/Berklee, e os seus defensores argumentam que treina a audição funcional de forma mais direta — aprendes a ouvir relações, não apenas nomes de notas. O solfejo fixo (onde do é sempre C), o padrão nos conservatórios de muitos países incluindo França e Itália, constrói em vez disso a associação de altura absoluta — ambos os sistemas são amplamente usados.',
          tryThisLabel: 'Canta junto: do-re-mi-fa-sol-la-ti-do',
        },
        {
          title: 'Solfejo cromático para tonalidades menores',
          explanation:
            'Tonalidades menores requerem sílabas modificadas para os graus baixados. No menor baseado em do: 3.ª b = "me," 6.ª b = "le," 7.ª b = "te." Menor natural torna-se: do-re-me-fa-sol-le-te-do. Menor harmónica eleva o 7.º de volta a "ti": do-re-me-fa-sol-le-ti-do. Menor melódica ascendente eleva ambos: do-re-me-fa-sol-la-ti-do. Para alterações cromáticas: sustenidos ascendentes usam -i (di, ri, fi, si, li); bemóis descendentes usam vogais modificadas (ra, me, se, le, te). Estas sílabas tornam os graus alterados explícitos quando cantas.',
          tryThisLabel:
            'Canta: do-re-me-fa-sol-le-te-do (menor baseado em la, um sistema alternativo comum na prática Kodály: la-ti-do-re-mi-fa-sol-la)',
        },
        {
          title: 'Processo de leitura à primeira vista',
          explanation:
            'Antes de cantar uma única nota, segue um checklist. (1) Identifica a armação de clave e a indicação de compasso. (2) Procura as notas mais aguda e mais grave para saber os requisitos de extensão vocal. (3) Procura padrões — escalas, arpejos, motivos repetidos, sequências. (4) Define um andamento suficientemente lento para manter precisão (a velocidade desenvolve-se naturalmente com a prática). (5) Canta mantendo um pulso regular acima de tudo. Uma nota errada a um tempo regular é melhor que uma nota certa com ritmo quebrado. O pulso é o esqueleto; as alturas são a carne.',
          tryThisLabel:
            'Lê à primeira vista G maior: do começa em G',
        },
      ],
      tasks: [
        {
          instruction:
            'Canta a escala maior usando sílabas de solfejo: do-re-mi-fa-sol-la-ti-do. Começa em qualquer altura confortável. Depois desce: do-ti-la-sol-fa-mi-re-do. Mantém um tempo regular ao longo',
        },
        {
          instruction:
            'Agora canta menor natural usando solfejo baseado em do: do-re-me-fa-sol-le-te-do. Repara nas três sílabas baixadas — "me," "le," e "te" — estes são os três graus que diferem do maior',
        },
        {
          instruction:
            'Pratica padrões de arpejo simples: do-mi-sol (arpejo maior), do-me-sol (arpejo menor), sol-ti-re (arpejo dominante). Canta estes em pelo menos três tonalidades diferentes para internalizares a função, não a altura absoluta',
        },
      ],
    },

    // ── U32 M5: Contextual Listening ──────────────────────────────────────────
    l9u32m5: {
      title: 'Audição contextual',
      subtitle:
        'Identificar textura, forma, instrumentos e períodos estilísticos de ouvido',
      objectives: [
        'Identificar textura musical: monofónica, homofónica, polifónica e homorítmica',
        'Reconhecer estruturas formais de ouvido: binária, ternária, rondó e estrofe-refrão',
        'Atribuir música a períodos estilísticos históricos por traços sonoros característicos',
      ],
      concepts: [
        {
          title: 'Identificação de textura',
          explanation:
            'A textura musical descreve quantas vozes estão presentes e como se relacionam entre si. Monofonia é uma linha única sem acompanhamento — limpa e exposta, como uma melodia de flauta a solo. Homofonia é uma melodia com harmonia de suporte por baixo — a textura mais comum na música ocidental (pensa num cantor com acordes de guitarra). Polifonia tem múltiplas melodias independentes a acontecer simultaneamente — densa e complexa, como uma fuga de Bach. Homoritmia é um caso especial onde todas as vozes se movem no mesmo ritmo, como um coral. Aprender a ouvir textura é aprender a ouvir como a música está organizada verticalmente.',
          tryThisLabel:
            'Ouve uma linha sozinha e depois a mesma linha sobre acordes',
        },
        {
          title: 'Forma de ouvido',
          explanation:
            'Ouvir forma significa acompanhar repetição e contraste ao longo do tempo. Quando o material regressa, rotula-o "A." Quando material novo aparece, rotula-o "B." Forma binária é AB (duas secções contrastantes). Ternária é ABA (partida e regresso). Rondó alterna um tema recorrente com episódios contrastantes: ABACA. Estrofe-refrão é o equivalente pop de secções alternadas. Ouve os limites seccionais — cadências, pausas, mudanças de tonalidade e mudanças de textura ou dinâmica sinalizam divisões formais. A competência é a capacidade de atenção: tens de manter a primeira secção em memória para reconhecer o seu regresso.',
          tryThisLabel:
            'Ouve A, B e A em acordes: G maior, E menor, G maior outra vez',
        },
        {
          title: 'Reconhecimento de período estilístico',
          explanation:
            'Cada era histórica tem sons característicos que podes aprender a identificar. Barroco (1600-1750): motor rítmico contínuo, baixo contínuo, melodias ornamentais, dinâmicas em terraços (mudanças súbitas forte/piano). Clássico (1750-1820): frases equilibradas de 4 e 8 compassos, padrões de baixo de Alberti, cadências claras, simplicidade elegante. Romântico (1820-1900): orquestras expandidas, harmonia cromática, melodias longas e amplas, extensão dinâmica extrema. Século XX (1900-2000): dissonância como recurso primário, timbres novos, complexidade rítmica, experimentação formal. Cada período constrói sobre e reage contra o anterior.',
          tryThisLabel:
            'Menor harmónica — um clássico do Barroco e do Clássico',
        },
      ],
      tasks: [
        {
          instruction:
            'Ouve uma peça musical e identifica a textura. Há uma melodia única sem acompanhamento (monofonia), uma melodia com acordes (homofonia), ou múltiplas melodias entrecruzadas (polifonia)?',
        },
        {
          instruction:
            'Escolhe uma canção que conheças bem e mapeia a sua forma. Rotula secções A, B, C. É estrofe-refrão (AB alternado)? ABA (partida e regresso)? Sem repetição a larga escala (through-composed)?',
        },
        {
          instruction:
            'Ouve música orquestral e identifica primeiro as famílias de instrumentos: cordas vs. metais vs. madeiras vs. percussão. Depois afunila para instrumentos específicos dentro de cada família — violino vs. violoncelo, trompete vs. trombone, flauta vs. clarinete',
        },
      ],
    },
  },
};

export default curriculumL9;
