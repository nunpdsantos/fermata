import type { CurriculumLevelOverlay } from '../types';

const curriculumL3: CurriculumLevelOverlay = {
  // ─── Units ──────────────────────────────────────────────────────────────────
  units: {
    u9: {
      title: 'Acordes de sétima e harmonia diatónica',
      description:
        'As cinco qualidades de acordes de sétima, inversões, acordes de sétima diatónicos em maior e menor, e a sétima da dominante como motor harmónico',
      milestone: {
        skillsSummary: [
          'Construir e identificar as cinco qualidades de acordes de sétima pelo som e pela estrutura',
          'Dispor acordes de sétima no estado fundamental e nas três inversões usando a notação de baixo cifrado',
          'Mapear os acordes de sétima diatónicos em qualquer tonalidade maior ou menor harmónica usando numeração romana',
          'Ouvir o trítono dentro do V7 e compreender a sua resolução como o motor da música tonal',
        ],
        bridgeText:
          'Já consegues construir, inverter e analisar todos os acordes de sétima padrão e localizá-los em tonalidades maiores e menores. A seguir, vais aprender a ligar estes acordes de forma fluida através da condução de vozes — a arte de fazer cada voz cantar a sua própria linha melódica.',
        tryThisLabel: 'Constrói o viiø7 meio-diminuto em C maior',
        tryThisPrompt:
          'Este é o acorde viiø7 em C maior. Consegues nomear as suas quatro notas e explicar porque funciona como substituto da dominante?',
      },
    },
    u10: {
      title: 'Condução de vozes e escrita a quatro partes',
      description:
        'Disposição SATB, regras de espaçamento, quintas e oitavas paralelas proibidas, ligação de acordes com movimento suave de vozes, e o papel das inversões',
      milestone: {
        skillsSummary: [
          'Aplicar corretamente as regras SATB de espaçamento, dobragem e cruzamento de vozes',
          'Identificar os quatro tipos de movimento de vozes e evitar as paralelas proibidas',
          'Ligar tríades em estado fundamental usando estratégias de nota comum e de movimento contrário',
          'Usar tríades na primeira e na segunda inversão para criar linhas de baixo suaves e padrões cadenciais',
        ],
        bridgeText:
          'Já consegues escrever e ligar acordes seguindo as regras da condução de vozes. A unidade final aplica estas competências às cadências, à estrutura da frase, à ornamentação e à transposição — completando os teus fundamentos de harmonia.',
        tryThisLabel: 'Ouve C maior na primeira inversão',
        tryThisPrompt:
          'A primeira inversão coloca E no baixo. Como é que isto cria uma linha de baixo mais suave ao passar de um acorde de D para um acorde de C?',
      },
    },
    u11: {
      title: 'Cadências, frases e ornamentação',
      description:
        'Os seis tipos de cadência, estrutura de frase e período, ritmo harmónico, notas estranhas ao acorde e transposição para qualquer tonalidade',
      milestone: {
        skillsSummary: [
          'Identificar os seis tipos de cadência e a sua força relativa como pontuação harmónica',
          'Analisar estruturas de frase como períodos (antecedente-consequente) ou frases (Satz)',
          'Ouvir como o ritmo harmónico e as notas estranhas ao acorde moldam a superfície da música tonal',
          'Transpor qualquer passagem para uma nova tonalidade usando os métodos de intervalo ou de armação de clave',
        ],
        bridgeText: '',
        tryThisLabel: 'Transpõe C maior uma sexta menor acima, para Ab',
        tryThisPrompt:
          'Cada nota de C maior deslocada uma sexta menor acima produz Ab maior. Consegues nomear todas as notas antes de olhar?',
      },
    },
  },

  // ─── Modules ────────────────────────────────────────────────────────────────
  modules: {
    // ── U9 M1: Seventh Chords — Five Qualities ─────────────────────────────
    l3u9m1: {
      title: 'Acordes de sétima: as cinco qualidades',
      subtitle:
        'Constrói e identifica os cinco tipos padrão de acordes de sétima e ouve os seus caracteres distintos',
      objectives: [
        'Construir e identificar as cinco qualidades padrão de acordes de sétima pela estrutura e pelo som',
        'Compreender os acordes de sétima como tríades com uma sétima acrescentada acima da fundamental',
        'Ouvir o carácter distinto de cada qualidade — do caloroso ao desesperadamente tenso',
      ],
      concepts: [
        {
          title: 'O que é um acorde de sétima?',
          explanation:
            'Um acorde de sétima acrescenta uma quarta nota — uma sétima acima da fundamental — a uma tríade. Quatro notas em vez de três. Esta nota extra introduz uma cor mais rica e uma tensão harmónica maior do que qualquer tríade consegue produzir. Os acordes de sétima são a espinha dorsal harmónica do jazz, do pop e da música clássica do Romantismo, e compreendê-los abre uma dimensão inteiramente nova do vocabulário de acordes.',
          tryThisLabel: 'Ouve Cmaj7 — caloroso, luxuriante, jazzy',
        },
        {
          title: 'As cinco qualidades padrão',
          explanation:
            'Cinco tipos de acorde de sétima fazem quase todo o trabalho, e cada um tem a sua cor. Sétima maior (Cmaj7): 3M+3m+3M — caloroso e luxuriante. Sétima da dominante (C7): 3M+3m+3m — tenso e exigindo resolução. Sétima menor (Cm7): 3m+3M+3m — suave e macio. Meio-diminuto (Cm7b5): 3m+3m+3M — sombrio e anelante. Totalmente diminuto (Cdim7): 3m+3m+3m — extremamente tenso, com estrutura simétrica em que cada nota está a uma 3.ª menor de distância. Uma sexta qualidade, a sétima menor-maior (CmMaj7: 3m+3M+3M), combina uma tríade menor com uma sétima maior — rara mas inquietantemente perturbadora, usada no cinema e no jazz.',
          tryThisLabel: 'Ouve os cinco tipos em C: Cmaj7 → C7 → Cm7 → Cm7b5 → Cdim7',
        },
        {
          title: 'Comparar as cores dos acordes de sétima',
          explanation:
            'A diferença entre Cmaj7 e C7 é um único meio-tom: B natural contra Bb. Essa única nota transforma uma sonoridade luxuriante e estável num acorde a rebentar de tensão. Da mesma forma, Cm7 e Cm7b5 diferem apenas na quinta (G contra Gb), mas a qualidade meio-diminuta é muito mais sombria e inquieta. Treinar o ouvido para estas distinções subtis é o alicerce da escuta harmónica avançada.',
          tryThisLabel: 'Ouve Cmaj7 → C7 → Cm7: de cada vez, uma nota desce meio-tom',
        },
      ],
      tasks: [
        {
          instruction:
            "Constrói os cinco acordes de sétima sobre C em sequência: 'Cmaj7', 'C7', 'Cm7', 'Cm7b5', 'Cdim7'. Ouve atentamente como cada qualidade altera o carácter emocional do acorde",
        },
        {
          instruction:
            "Compara 'Cmaj7' e 'C7' lado a lado — a única diferença é B contra Bb. Ouve como um meio-tom transforma calor em tensão",
        },
        {
          instruction:
            "Toca 'Cdim7' — as quatro notas estão exatamente a 3 meios-tons de distância entre si. Esta simetria significa que existem apenas três acordes de sétima diminuta distintos em toda a escala cromática. Consegues descobrir quais são?",
        },
      ],
    },

    // ── U9 M2: Seventh Chord Inversions ─────────────────────────────────────
    l3u9m2: {
      title: 'Inversões de acordes de sétima',
      subtitle:
        'Quatro posições para cada acorde de sétima — do estado fundamental à terceira inversão',
      objectives: [
        'Identificar e construir o estado fundamental e as três inversões de qualquer acorde de sétima',
        'Usar as cifras de baixo cifrado (7, 6/5, 4/3, 4/2) para nomear as inversões',
        'Ouvir como cada inversão altera a nota do baixo e o peso do acorde',
      ],
      concepts: [
        {
          title: 'Quatro posições',
          explanation:
            'Como um acorde de sétima tem quatro notas, tem quatro notas possíveis no baixo: o estado fundamental e três inversões. O estado fundamental (baixo cifrado: 7) coloca a fundamental no baixo — a disposição mais estável e mais comum. A primeira inversão (6/5) coloca a terceira no baixo, criando uma sonoridade mais leve. A segunda inversão (4/3) coloca a quinta no baixo. A terceira inversão (4/2 ou simplesmente 2) coloca a sétima no baixo — a posição mais instável, que exige fortemente a resolução descendente da nota do baixo.',
          tryThisLabel: 'Ouve as quatro posições: C e depois E, G e B no baixo',
        },
        {
          title: 'Baixo cifrado para acordes de sétima',
          explanation:
            'As cifras de baixo cifrado descrevem os intervalos acima da nota do baixo. Estado fundamental 7: intervalos de 7.ª, 5.ª e 3.ª acima do baixo. Primeira inversão 6/5: intervalos de 6.ª, 5.ª e 3.ª acima do baixo. Segunda inversão 4/3: intervalos de 6.ª, 4.ª e 3.ª acima do baixo. Terceira inversão 4/2: intervalos de 6.ª, 4.ª e 2.ª acima do baixo. Estas cifras abreviadas indicam ao intérprete, de imediato, que nota do acorde está no baixo (a inversão); o espaçamento das vozes superiores fica ao critério de quem toca.',
          tryThisLabel: 'Ouve Cmaj7 na primeira inversão (6/5) — com E no baixo',
        },
        {
          title: 'Terceira inversão e resolução do baixo',
          explanation:
            'A terceira inversão (4/2) é a posição mais instável do acorde de sétima porque a sétima do acorde está no baixo. A sétima é uma dissonância que deve resolver por grau descendente. Na prática, um V4/2 resolve para I6 — o baixo desce meio-tom (F para E em C maior) enquanto o resto do acorde resolve normalmente. Este baixo com resolução descendente dá à terceira inversão a sua urgência e impulso característicos.',
          tryThisLabel:
            'Ouve G7/F → C/E: a 7.ª no baixo desce meio-tom para E',
        },
      ],
      tasks: [
        {
          instruction:
            "Toca 'Cmaj7' em estado fundamental, depois 'Cmaj7/E' (primeira inversão), 'Cmaj7/G' (segunda inversão) e 'Cmaj7/B' (terceira inversão). As mesmas quatro notas — ouve como a nota do baixo altera completamente o carácter do acorde",
        },
        {
          instruction:
            "Compara 'G7' (estado fundamental, V7 em C) com 'G7/F' (terceira inversão, V4/2). Na terceira inversão, a sétima (F) está no baixo e exige resolver descendo para E — fazendo com que V4/2 resolva naturalmente para I6",
        },
        {
          instruction:
            "Constrói 'Dm7/C' — Dm7 na terceira inversão. A sétima do acorde (C) está no baixo. Na tonalidade de C maior, este é o ii4/2; resolve com o baixo a descer C → B. Nos corais de Bach, a resolução mais frequente é ii4/2 → V6; ii4/2 → V6/5 também ocorre",
        },
      ],
    },

    // ── U9 M3: Diatonic Seventh Chords in Major ────────────────────────────
    l3u9m3: {
      title: 'Acordes de sétima diatónicos em maior',
      subtitle:
        'Acordes de sétima em cada grau da escala maior e a sétima da dominante como motor harmónico',
      objectives: [
        'Construir acordes de sétima em cada grau da escala maior e identificar cada qualidade',
        'Compreender a sétima da dominante (V7) e o seu trítono como motor da resolução tonal',
        'Reconhecer a progressão ii-V-I como um movimento harmónico fundamental em toda a música ocidental',
      ],
      concepts: [
        {
          title: 'Acordes de sétima diatónicos em maior',
          explanation:
            'Empilha uma sétima em cada grau da escala maior usando apenas notas dessa tonalidade. O padrão de qualidades é sempre o mesmo: Imaj7, ii7, iii7, IVmaj7, V7, vi7, vii\u00f87. Em C maior: Cmaj7, Dm7, Em7, Fmaj7, G7, Am7, Bm7b5. A sétima da dominante (V7) é o único acorde de sétima com qualidade de dominante que ocorre naturalmente, e o meio-diminuto vii\u00f87 funciona como substituto da dominante.',
          tryThisLabel: 'Ouve os sete acordes de sétima de C maior, de I a vii',
        },
        {
          title: 'A sétima da dominante e o seu trítono',
          explanation:
            'O V7 é o acorde de sétima estruturalmente mais importante na música tonal. Em C maior, G7 contém as notas G-B-D-F. O trítono entre B e F é a fonte da sua tensão: B (a sensível) puxa para cima, para C, enquanto F (a sétima do acorde) puxa para baixo, para E. Esta dupla resolução em movimento contrário — a 5.ª diminuta de B até F (a subir) a contrair-se para dentro, até à 3.ª maior C–E (com F abaixo de B — a 4.ª aumentada de F até B — expande-se para fora, até à 6.ª menor E–C) — é o motor fundamental que impulsiona a harmonia tonal em direção à tónica.',
          tryThisLabel:
            'Ouve G7 → C: B e F encontram repouso em C e E',
        },
        {
          title: 'A progressão ii-V-I',
          explanation:
            'A progressão de acordes mais importante do jazz — e um movimento harmónico fundamental em toda a música ocidental — encadeia o ii7 pré-dominante com o V7 dominante e o Imaj7 tónica. Em C maior: Dm7-G7-Cmaj7. Cada acorde partilha notas comuns com o seguinte, produzindo uma condução de vozes suave. O ii7 estabelece tensão subdominante, o V7 intensifica-a com o trítono, e o Imaj7 resolve tudo. Este esqueleto de três acordes sustenta tudo, desde corais de Bach até standards de jazz.',
          tryThisLabel: 'Ouve Dm7 → G7 → Cmaj7: ii–V–I em C maior',
        },
      ],
      tasks: [
        {
          instruction:
            "Abre 'key of C' e identifica a qualidade do acorde de sétima em cada grau: I é sétima maior, ii é sétima menor, V é sétima da dominante. Verifica que o padrão completo corresponde a Imaj7-ii7-iii7-IVmaj7-V7-vi7-vii\u00f87",
        },
        {
          instruction:
            "Toca 'G7' e depois 'Cmaj7' — ouve como a sétima da dominante resolve para a tónica. O trítono B-F (uma 5.ª diminuta) fecha-se para dentro, até à 3.ª maior C-E. Esta é a resolução V-I que define a harmonia ocidental",
        },
        {
          instruction:
            "Toca 'Dm7' e depois 'G7' — a progressão ii-V é o movimento de dois acordes mais comum em toda a música ocidental. Combina função pré-dominante (ii) com função dominante (V) para criar o máximo impulso em direção à tónica",
        },
      ],
    },

    // ── U9 M4: Diatonic Seventh Chords in Minor ────────────────────────────
    l3u9m4: {
      title: 'Acordes de sétima diatónicos em menor',
      subtitle:
        'O panorama de acordes de sétima da menor harmónica — do inquietante i(m\u03947) ao explosivo vii°7',
      objectives: [
        'Construir acordes de sétima em cada grau da escala menor harmónica',
        'Identificar as qualidades distintas criadas pelo sétimo grau elevado',
        'Compreender o papel de V7, vii°7 e ii\u00f87 como acordes de função dominante em menor',
      ],
      concepts: [
        {
          title: 'A escala menor harmónica muda tudo',
          explanation:
            'A escala menor harmónica eleva o sétimo grau, criando qualidades de acordes de sétima dramaticamente diferentes em comparação com o modo maior. No 1.º grau, a tríade menor ganha uma sétima maior, produzindo o raro acorde menor com sétima maior: i(m\u03947). No 3.º grau, o sétimo grau elevado transforma a tríade maior numa tríade aumentada com sétima maior: III+maj7. Estas qualidades exóticas dão às tonalidades menores a sua tensão e escuridão características. (O meio-diminuto escreve-se m7b5 ou com o símbolo ⌀ — por isso iiø7 e Bm7b5 designam o mesmo acorde.)',
          tryThisLabel:
            'Vê A menor harmónica — a escala-fonte dos acordes de sétima em menor',
        },
        {
          title: 'O padrão completo de acordes de sétima diatónicos em menor',
          explanation:
            'A escala menor harmónica dá um acorde de sétima em cada grau, e o seu V7 é tão forte como em maior. Em A menor harmónica, os acordes de sétima em cada grau são: i(mΔ7) em A (A-C-E-G#), iiø7 em B (B-D-F-A), III+maj7 em C (C-E-G#-B), iv7 em D (D-F-A-C), V7 em E (E-G#-B-D), VImaj7 em F (F-A-C-E), vii°7 em G# (G#-B-D-F). Os acordes críticos são V7 (função dominante, igual ao maior), vii°7 (totalmente diminuto, dominante intensificada) e iiø7 (a sonoridade pré-dominante característica em menor).',
          tryThisLabel: 'Ouve os sete acordes de sétima de A menor, de i a vii°7',
        },
        {
          title: 'A progressão iiø7-V7-i em menor',
          explanation:
            'A contraparte em menor do ii-V-I maior: ii\u00f87-V7-i. Em A menor: Bm7b5-E7-Am. O ii\u00f87 meio-diminuto tem uma qualidade mais sombria e inquieta do que o ii7 de sétima menor das tonalidades maiores. Combinado com V7 (que contém a sensível elevada G#), esta progressão impulsiona-se em direção à tónica menor com uma intensidade que a versão em maior não consegue igualar. O vii°7 pode substituir o V7, acrescentando ainda mais tensão.',
          tryThisLabel:
            'Ouve Bm7b5 → E7 → Am: ii–V–i em A menor',
        },
      ],
      tasks: [
        {
          instruction:
            "Abre 'A harmonic minor scale' e constrói um acorde de sétima em cada grau. Compara o padrão com A menor natural — repara como o G# elevado altera a qualidade dos acordes nos graus i, III, V e vii",
        },
        {
          instruction:
            "Toca 'Bm7b5' e depois 'E7' e depois 'Am' — esta é a progressão ii\u00f87-V7-i em A menor. A qualidade meio-diminuta do ii\u00f87 dá a esta progressão um carácter mais sombrio e urgente do que o ii-V-I em maior",
        },
        {
          instruction:
            "Toca 'G#dim7' — o vii°7 em A menor harmónica. Tal como Cdim7, é totalmente diminuto com intervalos de 3.ª menor entre todas as notas. Funciona como uma dominante intensificada que pode substituir o V7 em tonalidades menores",
        },
      ],
    },

    // ── U10 M1: Voice Leading — SATB Basics ────────────────────────────────
    l3u10m1: {
      title: 'Condução de vozes — noções básicas de SATB',
      subtitle: 'Disposição SATB, tessituras, regras de espaçamento e convenções de dobragem',
      objectives: [
        'Compreender a disposição SATB com tessituras, espaçamentos e dobragens corretos',
        'Aplicar regras de dobragem com base na posição e função do acorde',
        'Reconhecer erros de cruzamento e sobreposição de vozes',
      ],
      concepts: [
        {
          title: 'SATB — as quatro vozes',
          explanation:
            'A harmonia tradicional distribui as notas por quatro vozes com tessituras definidas: Soprano (C4-G5), Contralto (F3-C5), Tenor (C3-G4), Baixo (E2-C4). O soprano conduz a melodia e o baixo define o alicerce harmónico. As vozes superiores adjacentes devem manter-se a menos de uma oitava entre si, embora o intervalo entre tenor e baixo possa exceder uma oitava. As vozes nunca devem cruzar-se — o soprano fica acima do contralto, o contralto acima do tenor.',
          tryThisLabel: 'Ouve C maior a quatro vozes: C e G em baixo, E e C em cima',
        },
        {
          title: 'Regras de dobragem e espaçamento',
          explanation:
            'Quando quatro vozes tocam uma tríade de três notas, uma nota tem de ser dobrada. Em estado fundamental, dobra a fundamental — é a escolha mais forte e estável. Na primeira inversão, dobra a nota do soprano — a menos que o soprano seja uma nota de tendência (a sensível ou uma nota alterada cromaticamente). Nunca dobres a sensível: esta tem uma resolução obrigatória para a tónica, e dobrá-la cria oitavas paralelas inevitáveis. Em tríades diminutas, dobra a terceira (a nota mais estável num acorde instável).',
          tryThisLabel: 'Ouve Bdim a quatro vozes, com a 3.ª, D, dobrada',
        },
        {
          title: 'Sobreposição de vozes',
          explanation:
            'A sobreposição de vozes é um erro mais subtil do que o cruzamento: ocorre quando uma voz ultrapassa a posição onde a voz adjacente estava no tempo anterior. Por exemplo, se o contralto estava em D4 no tempo 1, o soprano não pode descer abaixo de D4 no tempo 2, mesmo que o contralto também tenha descido. A sobreposição obscurece a identidade das vozes tal como o cruzamento, tornando as linhas mais difíceis de seguir como melodias independentes.',
          tryThisLabel: 'Ouve a voz de baixo saltar para F, acima do E que a voz de cima acabou de cantar',
        },
      ],
      tasks: [
        {
          instruction:
            'No papel, escreve uma tríade de C maior em SATB: Baixo C3, Tenor G3, Contralto E4, Soprano C5. Confirma que cada nota cabe na sua tessitura (as quatro cabem) e depois verifica as regras de espaçamento: intervalo soprano-contralto (6.ª menor — inferior a uma oitava), contralto-tenor (6.ª maior — inferior a uma oitava), tenor-baixo (5.ª perfeita — o único par que pode exceder a oitava). Tudo válido.',
        },
        {
          instruction:
            'Explica por que motivo dobrar a sensível (B em C maior) é proibido: ambas as notas B devem resolver para C, produzindo oitavas paralelas — um dos erros mais graves de condução de vozes',
        },
        {
          instruction:
            'Escreve uma tríade de F maior em SATB com dobragem correta: dobra a fundamental F. Depois escreve uma tríade de vii° (Bdim) — aqui dobra a terceira (D), não a fundamental, porque B é a sensível e a fundamental de um acorde diminuto é instável',
        },
      ],
    },

    // ── U10 M2: Forbidden Parallels and Voice Motion ────────────────────────
    l3u10m2: {
      title: 'Quintas e oitavas paralelas proibidas e movimento de vozes (no estilo da prática comum)',
      subtitle:
        'Os quatro tipos de movimento e as regras de quintas/oitavas paralelas que governam a escrita a partes',
      objectives: [
        'Identificar os quatro tipos de movimento de vozes: contrário, oblíquo, direto, paralelo',
        'Reconhecer e evitar quintas e oitavas paralelas proibidas',
        'Compreender quintas e oitavas diretas (ocultas) e quando são aceitáveis',
      ],
      concepts: [
        {
          title: 'Quatro tipos de movimento de vozes',
          explanation:
            'Entre quaisquer duas vozes que se movem de um acorde para o seguinte: o movimento contrário (direções opostas) produz a maior independência e é sempre a escolha mais segura. O movimento oblíquo (uma mantém-se, a outra move-se) é suave e discreto. O movimento direto (mesma direção, intervalos diferentes) é aceitável mas requer vigilância. O movimento paralelo (mesma direção, mesmo intervalo) é o mais restringido — certos intervalos paralelos são proibidos porque destroem a independência das vozes.',
          tryThisLabel: 'Ouve quatro pares: movimento contrário, oblíquo, semelhante e paralelo',
        },
        {
          title: 'Quintas e oitavas paralelas',
          explanation:
            'Quintas paralelas ocorrem quando duas vozes a uma quinta perfeita de distância se movem ambas pelo mesmo intervalo para outra quinta perfeita. Oitavas paralelas são o mesmo à oitava. Ambas são proibidas na harmonia de prática comum porque as vozes fundem-se acusticamente — deixam de soar como linhas melódicas independentes e colapsam numa única linha reforçada. Terceiras e sextas paralelas, pelo contrário, são encorajadas porque as consonâncias imperfeitas mantêm a independência das vozes.',
          tryThisLabel: 'Ouve 5.ªs seguidas, C–G, D–A e E–B: duas vozes soam como uma',
        },
        {
          title: 'Quintas e oitavas diretas (ocultas)',
          explanation:
            'Quintas e oitavas diretas ocorrem quando duas vozes se movem em direção semelhante (mesma direção mas intervalos diferentes) para uma quinta perfeita ou oitava. São menos graves do que as paralelas mas ainda restringidas, especialmente entre as vozes extremas (soprano e baixo). A exceção padrão: quintas ou oitavas diretas são aceitáveis se o soprano se move por grau conjunto, porque o movimento por grau do soprano mascara o efeito. Nas vozes interiores, intervalos diretos são geralmente tolerados.',
          tryThisLabel: 'Ouve duas vozes subirem juntas de C–E para uma 5.ª, D–A',
        },
      ],
      tasks: [
        {
          instruction:
            'Dados dois acordes, C maior (C-E-G) movendo para F maior (F-A-C), identifica o tipo de movimento entre cada par de vozes. Se o baixo desce de C para F enquanto o soprano sobe de G para A, isso é movimento contrário — o tipo mais forte e desejável',
        },
        {
          instruction:
            'Identifica as quintas paralelas nesta progressão: soprano G-A, baixo C-D. No primeiro acorde, o intervalo é uma quinta perfeita (C a G). No segundo acorde, o intervalo continua a ser uma quinta perfeita (D a A). Ambas as vozes subiram por grau — quintas paralelas. Proibido.',
        },
        {
          instruction:
            'Escreve C maior para G maior em SATB onde o baixo sobe de C para G (uma quinta) e o soprano desce de E para D (um grau). Classifica o tipo de movimento de cada par de vozes. Verifica que não existem quintas nem oitavas paralelas',
        },
      ],
    },

    // ── U10 M3: Root Position Part Writing ──────────────────────────────────
    l3u10m3: {
      title: 'Escrita a partes em estado fundamental',
      subtitle:
        'Ligar tríades em estado fundamental com condução de vozes suave conforme o tipo de movimento da fundamental',
      objectives: [
        'Ligar tríades em estado fundamental seguindo as regras de condução de vozes',
        'Aplicar estratégias diferentes conforme as fundamentais se movem por quinta, terceira ou segunda',
        'Escrever vozes interiores suaves mantendo dobragem correta e evitando paralelas',
      ],
      concepts: [
        {
          title: 'O objetivo da escrita a partes',
          explanation:
            'A escrita a partes produz quatro linhas melódicas independentes que, em conjunto, criam harmonia correta. Cada voz deve ser individualmente cantável. O baixo define o acorde. O soprano conduz a melodia. Contralto e tenor preenchem a harmonia. O desafio é mover todas as quatro vozes suavemente de acorde para acorde, obedecendo simultaneamente às regras de espaçamento, dobragem e movimento de vozes.',
          tryThisLabel: 'Ouve C → F → G → C a quatro vozes: cada uma move-se o menos possível',
        },
        {
          title: 'Movimento da fundamental por quinta — mantém a nota comum',
          explanation:
            'Quando as fundamentais dos acordes distam uma quinta (I-V, I-IV, ii-V), existe uma nota comum entre os dois acordes. Mantém essa nota comum na mesma voz e move as outras duas vozes superiores para as notas do acorde mais próximas. Este é o movimento de fundamental mais comum na música tonal e produz consistentemente a condução de vozes mais suave e económica.',
          tryThisLabel: 'Ouve C → G: o G fica, duas vozes descem um grau, o baixo salta',
        },
        {
          title: 'Movimento da fundamental por terceira e por segunda',
          explanation:
            'Fundamentais a uma terceira de distância (I-vi, I-iii, IV-ii) partilham duas notas comuns — mantém ambas nas mesmas vozes e move apenas a voz restante. Fundamentais a uma segunda de distância (IV-V, V-vi, I-ii) não partilham nenhuma nota comum — as três vozes superiores têm de se mover. Para movimento do baixo por grau, move todas as vozes superiores em movimento contrário ao baixo para prevenir as quintas e oitavas paralelas que facilmente surgem.',
          tryThisLabel: 'Ouve C → Am: E e C ficam, G sobe para A',
        },
      ],
      tasks: [
        {
          instruction:
            'Escreve I-V-I em C maior em SATB no papel. Entre I e V, a nota comum é G — mantém-na na mesma voz. Entre V e I, mantém G novamente. Move as vozes restantes para as notas do acorde mais próximas',
        },
        {
          instruction:
            'Escreve IV-V em C maior. As fundamentais F e G estão a uma segunda de distância — zero notas comuns. Move todas as vozes superiores em movimento contrário ao baixo (o baixo sobe de F para G, as vozes superiores descem). Verifica cada par de vozes para quintas e oitavas paralelas',
        },
        {
          instruction:
            'Escreve I-vi em C maior. As fundamentais C e A estão a uma terceira de distância — duas notas comuns (C e E). Mantém ambas nas mesmas vozes e move apenas a voz restante de G para A. Isto produz a condução de vozes mais suave possível com movimento mínimo',
        },
      ],
    },

    // ── U10 M4: Triads in Inversion ─────────────────────────────────────────
    l3u10m4: {
      title: 'Tríades em inversão',
      subtitle:
        'Quando e porquê usar tríades invertidas — incluindo a restrita segunda inversão',
      objectives: [
        'Compreender quando e porquê usar tríades na primeira inversão (6/3) para linhas de baixo mais suaves',
        'Conhecer os quatro usos sancionados de tríades na segunda inversão (6/4)',
        'Aplicar regras de dobragem adequadas para tríades invertidas',
      ],
      concepts: [
        {
          title: 'Primeira inversão — versátil e suave',
          explanation:
            'A primeira inversão coloca a terceira no baixo, criando uma versão mais leve e menos enfática do acorde. O seu propósito principal é criar uma linha de baixo suave, por grau — a razão mais comum pela qual os compositores invertem tríades. Qualquer tríade em estado fundamental pode ser colocada na primeira inversão para variedade. Dobra a nota do soprano; evita dobrar o baixo se este for a sensível ou uma nota com tendência de resolução.',
          tryThisLabel: 'Ouve C → C/E → F: o baixo sobe C–E–F',
        },
        {
          title: 'Segunda inversão — uso restrito',
          explanation:
            'A segunda inversão coloca a quinta no baixo, criando um intervalo de quarta perfeita acima do baixo — historicamente tratada como dissonância. Na harmonia de prática comum, as tríades na segunda inversão não são usadas livremente. Existem quatro padrões sancionados: o 6/4 cadencial (I6/4 a decorar o V numa cadência), o 6/4 de passagem (baixo por grau entre inversões), o 6/4 de pedal (vozes superiores movem-se sobre um baixo sustentado), e o 6/4 arpejado em figuras de acompanhamento.',
          tryThisLabel: 'Ouve C/G → C: o primeiro é instável, o segundo repousa',
        },
        {
          title: 'O 6/4 cadencial',
          explanation:
            'O padrão mais importante de segunda inversão: I6/4 a resolver para V numa cadência. A 6.ª e a 4.ª acima do baixo funcionam como duplas apogiaturas que resolvem por grau descendente para a 5.ª e a 3.ª do V. Muitos teóricos analisam este acorde não como um acorde de tónica mas como uma dominante decorada — V com retardos. Esta distinção importa: o 6/4 cadencial funciona como dominante, não como tónica, apesar da sua escrita.',
          tryThisLabel:
            'Ouve Dm/F → C/G → G7 → C: o baixo fica em G durante dois acordes e depois desce para casa',
        },
      ],
      tasks: [
        {
          instruction:
            "Toca 'C/E' e depois 'C/G' — as mesmas três notas, nota de baixo diferente. A primeira inversão soa mais leve e suave; a segunda inversão soa instável e quer resolver para baixo",
        },
        {
          instruction:
            "Toca 'C/G' e depois 'G7' — isto demonstra o padrão do 6/4 cadencial. O C/G funciona como uma decoração da dominante, não como um verdadeiro acorde de tónica. Ouve como flui naturalmente para G7",
        },
        {
          instruction:
            "Toca 'F/A' — F maior na primeira inversão. A nota de baixo A cria uma ligação suave por grau de G (um acorde dominante) passando por A até Bb, possibilitando uma linha de baixo por grau que acordes em estado fundamental não conseguem alcançar",
        },
      ],
    },

    // ── U11 M1: Cadences ────────────────────────────────────────────────────
    l3u11m1: {
      title: 'Cadências: o conjunto completo',
      subtitle:
        'Os seis tipos de cadência padrão — a pontuação harmónica que dá forma às frases musicais',
      objectives: [
        'Identificar e ouvir os seis tipos de cadência padrão',
        'Compreender as cadências como pontuação harmónica que define os limites das frases',
        'Distinguir cadências fortes (perfeita) de fracas (meia cadência, imperfeita) e resoluções interrompidas',
      ],
      concepts: [
        {
          title: 'Cadências autênticas — perfeita e imperfeita',
          explanation:
            'A cadência perfeita (CAP) é V(7) para I, ambos em estado fundamental, com o soprano a terminar no 1.º grau da escala. É a chegada harmónica mais forte — um ponto final. A cadência imperfeita (CAI) também faz V para I mas enfraquece o fecho: um dos acordes pode estar invertido, ou o soprano termina na 3.ª ou 5.ª do I em vez da fundamental, ou o vii°6 substitui o V (CAI de sensível). Uma CAI funciona como uma vírgula em vez de um ponto final.',
          tryThisLabel:
            'Ouve G7 para C duas vezes: um final perfeito, com C no topo, e um imperfeito, com E no topo',
        },
        {
          title: 'Meia cadência, cadência plagal e cadência interrompida',
          explanation:
            'A meia cadência (também chamada cadência suspensiva) termina no V, seja qual for o acorde anterior. Soa como uma pergunta sem resposta, criando suspense nos limites das frases. A cadência plagal (IV para I) é a suave cadência do "Ámen", mais leve do que a autêntica. A cadência interrompida (V para vi) subverte a resolução esperada: vi partilha duas notas com I (em C maior, Am partilha C e E com o acorde de C), e por isso quase soa a final, o que surpreende o ouvinte e prolonga a frase. Nas tonalidades menores, a cadência interrompida é V para VI — um acorde maior (p. ex., E7 para F em A menor). O VI continua a partilhar duas notas com o i (F-A-C e A-C-E partilham A e C), mas agora o baixo sobe apenas meio-tom (de E para F, do 5.º grau para o ♭6.º) e o acorde de chegada é maior, o que dá à cadência interrompida em menor uma surpresa mais calorosa e dramática do que a sua congénere em maior.',
          tryThisLabel:
            'Ouve três finais em C maior: meia cadência (C para G), plagal (F para C) e interrompida (G7 para Am)',
        },
        {
          title: 'A meia cadência frígia',
          explanation:
            'Característica das tonalidades menores: iv6 a resolver para V, com o baixo a descer por meio-tom do ♭6.º grau para o 5.º. Esta descida de meio-tom no baixo dá à cadência o seu nome — assemelha-se ao meio-tom descendente característico do modo frígio. Comum na música barroca, a meia cadência frígia tem uma qualidade sombria e arcaica que nenhuma outra cadência replica.',
          tryThisLabel:
            'Ouve iv6–V em A menor: Dm/F para E, com o baixo a descer meio-tom de F para E',
        },
      ],
      tasks: [
        {
          instruction:
            "Toca 'G7' e depois 'C major chord', com G e depois C no baixo, e C como nota mais aguda no fim — esta é uma cadência perfeita (V7-I) em C maior. Com E ou G no topo seria imperfeita",
        },
        {
          instruction:
            "Toca 'G7' e depois 'Am' — esta é uma cadência interrompida (V7-vi). Esperavas C maior mas obtiveste A menor. Repara como prolonga a frase em vez de a concluir",
        },
        {
          instruction:
            "Toca 'F major chord' e depois 'C major chord' — esta é uma cadência plagal (IV-I). Mais suave e devocional do que a cadência autêntica. Frequentemente ouvida como um 'Ámen' final depois da verdadeira cadência",
        },
      ],
    },

    // ── U11 M2: Phrases and Periods ─────────────────────────────────────────
    l3u11m2: {
      title: 'Frases e períodos',
      subtitle:
        'Frases musicais, pares antecedente-consequente e a estrutura de frase (Satz)',
      objectives: [
        'Ouvir uma frase como uma unidade musical com início, meio e cadência',
        'Compreender o período como antecedente (pergunta) emparelhado com consequente (resposta)',
        'Distinguir períodos paralelos, períodos contrastantes e a estrutura de frase (Satz)',
      ],
      concepts: [
        {
          title: 'A frase musical',
          explanation:
            'A frase é a unidade fundamental da forma musical — tipicamente com 4 ou 8 compassos. Tem um início que estabelece a tonalidade, um meio que desenvolve o movimento harmónico e um fim marcado por uma cadência. Cada cadência assinala um limite de frase. Pensa numa frase como um pensamento musical completo, comparável a uma frase na linguagem falada — faz uma afirmação completa em si mesma.',
          tryThisLabel: 'Ouve uma frase em esboço: sai de C e volta',
        },
        {
          title: 'Períodos: antecedente e consequente',
          explanation:
            'Um período emparelha duas frases numa estrutura de pergunta-e-resposta. O antecedente (primeira frase) termina com uma cadência fraca — normalmente meia cadência ou imperfeita — colocando uma pergunta musical. O consequente (segunda frase) termina com uma cadência forte — normalmente perfeita — fornecendo a resposta. Num período paralelo, ambas as frases partilham material de abertura semelhante. Num período contrastante, as aberturas diferem. Um período duplo agrupa quatro frases em dois pares antecedente-consequente maiores.',
          tryThisLabel: 'Ouve uma pergunta que para em G e depois uma resposta que acaba em C',
        },
        {
          title: 'A frase (Satz)',
          explanation:
            'Esta frase diz uma ideia curta, repete-a e depois apressa-se até à cadência. Uma estrutura alternativa de 8 compassos comum na música clássica: uma ideia básica de 2 compassos é apresentada, depois repetida (frequentemente variada) nos compassos 3-4, seguida de uma continuação de 2 compassos que fragmenta a ideia e ganha impulso, concluindo com um gesto cadencial de 2 compassos. A frase cria impulso para a frente através de repetição, fragmentação e aceleração rítmica — uma arquitetura fundamentalmente diferente do período equilibrado.',
          tryThisLabel: 'Ouve oito compassos: dois compassos por acorde e depois os acordes apressam-se até ao fim',
        },
      ],
      tasks: [
        {
          instruction:
            'Ouve qualquer melodia conhecida e identifica onde cada frase termina — cada ponto de repouso ou momento de chegada marca uma cadência e um limite de frase. Conta os compassos entre cadências',
        },
        {
          instruction:
            'Pensa num período paralelo como uma pergunta e resposta que começam da mesma forma mas terminam de maneira diferente. O antecedente pergunta (terminando com meia cadência) e o consequente responde (terminando com uma CAP)',
        },
        {
          instruction:
            'Identifica a estrutura de frase numa melodia clássica: encontra a ideia básica de 2 compassos, a sua repetição, a fragmentação que se segue e a cadência final. Mozart e Beethoven usam esta forma constantemente',
        },
      ],
    },

    // ── U11 M3: Harmonic Rhythm ─────────────────────────────────────────────
    l3u11m3: {
      title: 'Ritmo harmónico',
      subtitle:
        'Como a velocidade de mudança de acordes molda o impulso musical e a estrutura de frase',
      objectives: [
        'Definir ritmo harmónico como a velocidade de mudança de acordes, independente do ritmo melódico',
        'Ouvir como o ritmo harmónico interage com o metro — tempos fortes contra tempos fracos',
        'Reconhecer o padrão universal de aceleração do ritmo harmónico em direção às cadências',
      ],
      concepts: [
        {
          title: 'O que é o ritmo harmónico?',
          explanation:
            'O ritmo harmónico é o padrão de mudanças de acordes ao longo do tempo. Um acorde por compasso (ou durante mais tempo) é ritmo harmónico lento. Dois acordes por compasso é moderado. Um acorde novo em cada tempo é rápido. Crucialmente, o ritmo harmónico é independente do ritmo melódico — a melodia pode correr sobre mudanças lentas de acordes ou sustentar notas longas sobre harmonia em rápida mutação. É uma das ferramentas primárias que os compositores usam para controlar tensão e ritmo.',
          tryThisLabel: 'Ouve C durar dois compassos e depois F, G e C um compasso cada',
        },
        {
          title: 'Ritmo harmónico, metro e aceleração cadencial',
          explanation:
            'As mudanças de acorde são mais fortes nos tempos fortes. Em 4/4, mudar de acorde nos tempos 1 e 3 soa estável e natural; mudar nos tempos 2 e 4 cria um ritmo harmónico sincopado que soa instável. Um padrão universal em todos os estilos: o ritmo harmónico acelera em direção às cadências. Uma frase pode manter um acorde durante dois compassos, depois mudar a cada compasso, depois a cada tempo na cadência — construindo impulso no momento de chegada.',
          tryThisLabel: 'Ouve um acorde por compasso e depois dois no compasso antes do fim',
        },
        {
          title: 'O ritmo harmónico como ferramenta expressiva',
          explanation:
            'Diferentes ritmos harmónicos criam caracteres fundamentalmente distintos. Um hino com um acorde por tempo soa medido e solene. Um standard de jazz com dois ou mais acordes por compasso soa harmonicamente denso e cinético. Uma banda sonora que mantém um único acorde durante oito compassos cria espaço vasto e aberto. Os compositores escolhem o ritmo harmónico tão deliberadamente como escolhem os acordes — este molda a experiência do ouvinte ao nível estrutural mais profundo.',
          tryThisLabel: 'Ouve C, Am, F e G um compasso cada e depois um tempo cada',
        },
      ],
      tasks: [
        {
          instruction:
            'Ouve qualquer peça e bate cada vez que o acorde muda. O ritmo harmónico é lento (um acorde por compasso), moderado (dois por compasso) ou rápido (a cada tempo)? A maioria das frases acelera em direção às cadências',
        },
        {
          instruction:
            'Compara um hino (muitas vezes um acorde novo em cada tempo — ritmo harmónico rápido, mesmo num andamento calmo) com um standard de jazz bebop (muitas vezes dois acordes por compasso, num andamento vivo). O ritmo harmónico mede-se em relação à pulsação, não ao relógio — e, juntamente com o andamento, molda o carácter e a energia da música',
        },
        {
          instruction:
            'Escolhe uma canção que conheças e mapeia o ritmo harmónico ao longo do verso e do refrão. O refrão muda de acorde mais depressa ou mais devagar do que o verso? Como é que isso afeta o impacto emocional?',
        },
      ],
    },

    // ── U11 M4: Non-Chord Tones Part 1 ──────────────────────────────────────
    l3u11m4: {
      title: 'Notas estranhas ao acorde (parte 1)',
      subtitle:
        'Notas de passagem, ornatos e antecipações — o tempero da melodia',
      objectives: [
        'Identificar notas de passagem, ornatos e antecipações numa linha melódica',
        'Distinguir notas estranhas acentuadas de não acentuadas',
        'Compreender as notas estranhas como ornamentos por grau que animam notas do acorde estáticas',
      ],
      concepts: [
        {
          title: 'O que são notas estranhas ao acorde?',
          explanation:
            'Notas estranhas ao acorde são notas da melodia que não pertencem ao acorde subjacente. Criam interesse melódico, tensão e movimento por grau entre notas do acorde. Sem elas, as melodias consistiriam apenas em notas do acorde arpejadas — mecânicas e sem vida. As notas estranhas classificam-se pela forma como são abordadas e resolvidas: por grau, por salto ou por nota comum. São o tempero melódico que dá vida à harmonia.',
          tryThisLabel: 'Ouve C, D, E, F e G sobre um acorde de C: D e F não lhe pertencem',
        },
        {
          title: 'Notas de passagem e ornatos',
          explanation:
            'Uma nota de passagem preenche a lacuna entre duas notas do acorde diferentes, abordada e resolvida por grau na mesma direção (C-D-E sobre um acorde de C, onde D é uma nota de passagem entre C e E). Um ornato decora uma única nota do acorde — afasta-se por grau e regressa à nota de partida (C-D-C, onde D é um ornato superior). Ambos os tipos existem em versões acentuadas (no tempo forte, mais dramáticas) e não acentuadas (no tempo fraco, mais comuns).',
          tryThisLabel: 'Ouve D passar entre C e E e depois F afastar-se de E e voltar, sobre um acorde de C',
        },
        {
          title: 'Antecipações e ornatos incompletos',
          explanation:
            'Uma antecipação chega cedo — uma nota pertencente ao acorde seguinte soa no final do acorde atual, mantendo-se depois enquanto a harmonia a alcança. Cria impulso para a frente ao saltar à frente da mudança harmónica. Um ornato incompleto é abordado por grau mas resolvido por salto (ou vice-versa), tendo apenas uma ligação por grau. Os ornatos incompletos são mais dramáticos e angulares do que as suas contrapartes completas e simétricas.',
          tryThisLabel: 'Ouve C chegar cedo, sobre G, antes de o seu acorde o apanhar',
        },
      ],
      tasks: [
        {
          instruction:
            'Canta ou toca C-D-E sobre um acorde de C maior. D não pertence a C-E-G — é uma nota de passagem que liga a fundamental à terceira por grau numa direção',
        },
        {
          instruction:
            'Canta ou toca E-F-E sobre um acorde de C maior. F é um ornato superior — afasta-se de E por grau e regressa a E, decorando a nota do acorde sem mudar a harmonia',
        },
        {
          instruction:
            'Identifica notas estranhas numa melodia simples que conheças: toca cada nota contra o acorde subjacente e pergunta se pertence. As notas que não pertencem são notas estranhas ao acorde. Classifica cada uma como nota de passagem, ornato ou antecipação com base na sua abordagem e resolução',
        },
      ],
    },

    // ── U11 M5: Transposition ───────────────────────────────────────────────
    l3u11m5: {
      title: 'Transposição',
      subtitle:
        'Mover música para qualquer tonalidade preservando todas as relações intervalares',
      objectives: [
        'Transpor uma melodia ou passagem para uma tonalidade diferente usando os métodos de intervalo ou de armação de clave',
        'Compreender a altura de concerto vs. a altura escrita para instrumentos transpositores',
        'Usar a aplicação para verificar transposições comparando escalas em tonalidades diferentes',
      ],
      concepts: [
        {
          title: 'O que é a transposição?',
          explanation:
            'A transposição move uma passagem inteira para uma tonalidade diferente preservando todas as relações intervalares. Cada nota desloca-se pelo mesmo intervalo. A melodia soa idêntica — apenas mais aguda ou mais grave. A transposição serve propósitos práticos (adaptar à extensão vocal de um cantor, corresponder às tonalidades dos instrumentos) e teóricos (compreender que a mesma lógica harmónica opera em todas as tonalidades).',
          tryThisLabel: 'Ouve quatro notas a partir de C e depois os mesmos passos a partir de G',
        },
        {
          title: 'Dois métodos de transposição',
          explanation:
            'O método do intervalo: determina o intervalo entre a tonalidade original e a tonalidade de destino, depois desloca cada nota por esse mesmo intervalo. De C maior para Eb maior é uma 3.ª menor ascendente, portanto cada nota sobe uma 3.ª menor. O método da armação de clave: escreve a armação de clave da tonalidade de destino e depois coloca cada nota no mesmo grau da escala na nova tonalidade (o 1.º grau no novo 1.º, o 2.º no novo 2.º, e assim por diante). C–D–E em C maior, graus 1–2–3, torna-se G–A–B em G maior. Uma nota com acidente desloca-se da mesma forma e mantém a sua alteração: F# em C maior, um 4.º grau elevado, torna-se C# em G maior. Ambos produzem o mesmo resultado; o método do intervalo é mais fiável para passagens curtas.',
          tryThisLabel: 'Vê Eb maior — C maior transposto uma 3.ª menor acima',
        },
        {
          title: 'Instrumentos transpositores e altura de concerto',
          explanation:
            'Alguns instrumentos soam uma altura diferente da que leem. O trompete em Bb e o clarinete em Bb soam uma 2.ª maior abaixo do que está escrito — para soar C de concerto, leem D. O saxofone tenor, também em Bb, soa uma oitava e uma 2.ª maior abaixo. Instrumentos em Eb, como o saxofone alto, soam uma 6.ª maior abaixo (o mesmo nome de nota que uma 3.ª menor acima, mas o som fica abaixo da nota escrita). Instrumentos em F (trompa) soam uma 5.ª perfeita abaixo. A altura de concerto é a altura real que soa; todos os instrumentos alinham-se com ela quando a orquestra afina pelo A440.',
          tryThisLabel:
            'Vê Bb maior — o que um trompete em Bb soa quando lê C maior',
        },
      ],
      tasks: [
        {
          instruction:
            "Compara 'C major scale' e 'G major scale' — cada nota subiu uma quinta perfeita. O padrão de intervalos T-T-mT-T-T-T-mT é preservado exatamente; apenas os nomes das notas mudam",
        },
        {
          instruction:
            "Abre 'C major scale' e depois 'Eb major scale' — transpuseste uma terceira menor acima. Verifica: C torna-se Eb, D torna-se F, E torna-se G, e assim por diante. Todos os intervalos são mantidos",
        },
        {
          instruction:
            "Um trompete em Bb lê 'C major scale' mas produz o som de 'Bb major scale'. Abre ambas e verifica: cada nota que soa é uma 2.ª maior abaixo da nota escrita. É por isto que as partes de trompete são escritas um tom acima da altura de concerto",
        },
      ],
    },
  },
};

export default curriculumL3;
