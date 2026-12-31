import type { CurriculumLevelOverlay } from '../types';

const curriculumL7: CurriculumLevelOverlay = {
  // ─── Units ──────────────────────────────────────────────────────────────────
  units: {
    u21: {
      title: 'Harmonia jazz',
      description:
        'Cifras de jazz, extensões, voicings de shell, progressões ii-V-I, substituição tritónica, formas de blues, rhythm changes e turnarounds',
      milestone: {
        skillsSummary: [
          'Ler e construir qualquer cifra de jazz, incluindo extensões, alterações e voicings de shell',
          'Construir progressões ii-V-I em maior e em menor, aplicar a substituição tritónica e dominantes da porta de trás',
          'Navegar formas de blues (12 compassos, jazz blues, blues menor) e rhythm changes com turnarounds',
        ],
        bridgeText:
          'Dominas todo o vocabulário harmónico do jazz — cifras, progressões, formas de blues e turnarounds. Agora aprofunda com a teoria acorde-escala, a rearmonização e o pensamento modal.',
        tryThisLabel: 'Constrói Dm9 — começa um ii-V-I',
        tryThisPrompt:
          'Consegues tocar um ii-V-I completo com extensões? Experimenta Dm9 — G13 — Cmaj9.',
      },
    },
    u22: {
      title: 'Jazz avançado, modal e pop',
      description:
        'Teoria acorde-escala, estruturas superiores, rearmonização, mudanças de Coltrane, progressões modais, voicings quartais e pedais',
      milestone: {
        skillsSummary: [
          'Associar qualquer acorde às suas escalas compatíveis usando a teoria acorde-escala',
          'Dispor acordes complexos usando tríades de estrutura superior e aplicar técnicas de rearmonização',
          'Construir progressões modais que preservem a cor característica de cada modo usando pedais e voicings quartais',
        ],
        bridgeText:
          'Já consegues pensar em termos jazzísticos, modais e tonais e compreender as técnicas avançadas que os ligam. O passo final: dominar o catálogo completo de escalas, acordes e harmonia pop que o motor oferece.',
        tryThisLabel: 'Explora o modo E frígio',
        tryThisPrompt:
          'Constrói um vamp frígio: alterna entre Em e F maior. Ouve a 2.ª rebaixada a definir o modo.',
      },
    },
    u23: {
      title: 'Harmonia pop e taxonomia completa',
      description:
        'Progressões pop, números de Nashville, mistura modal, mediantes cromáticas, as famílias de escalas do motor (modos de menor melódica, modos de menor harmónica, simétricas, do mundo) e o seu conjunto completo de tipos de acordes',
      milestone: {
        skillsSummary: [
          'Analisar loops de acordes pop, aplicar mistura modal e mediantes cromáticas em contextos contemporâneos',
          'Navegar todas as famílias de escalas do motor: modos de menor melódica, modos de menor harmónica, simétricas, pentatónicas, bebop e do mundo',
          'Construir qualquer tipo de acorde do motor a partir de qualquer fundamental e associar qualquer acorde às suas escalas compatíveis',
        ],
        bridgeText:
          'Exploraste todo o alcance do motor — cada escala, cada acorde, cada relação harmónica em contextos de jazz, modais e pop. Este é o conjunto completo de ferramentas para análise, composição e improvisação em qualquer género.',
        tryThisLabel: 'Revisita a escala alterada',
        tryThisPrompt:
          'Toca C7alt ao lado da escala alterada de C. Todas as notas do acorde estão dentro da escala — alinhamento acorde-escala total.',
      },
    },
  },

  // ─── Modules ────────────────────────────────────────────────────────────────
  modules: {
    // ══════════════════════════════════════════════════════════════════════════
    // Unidade 21: Harmonia Jazz
    // ══════════════════════════════════════════════════════════════════════════

    // ── U21 M1: Jazz Chord Symbols and Extensions ─────────────────────────
    l7u21m1: {
      title: 'Cifras de jazz e extensões',
      subtitle:
        'A linguagem de acordes baseada em letras do jazz — qualidades, extensões e alterações',
      objectives: [
        'Ler e escrever cifras de jazz fluentemente, incluindo indicadores de qualidade (maj7, m7, 7, ø7, o7)',
        'Construir acordes com extensões (nona, décima primeira, décima terceira) e compreender o princípio de empilhamento',
        'Distinguir entre extensões (implicam a sétima) e notas adicionadas (sem sétima)',
        'Compreender como as alterações (b9, #9, #11, b13) modificam cromaticamente as extensões',
      ],
      concepts: [
        {
          title: 'O sistema de cifras de jazz',
          explanation:
            'O jazz usa um sistema baseado em letras em vez de numerais romanos. Uma letra de fundamental (C, D, E...) é seguida por um indicador de qualidade: maj7 (ou triângulo) para brilhante e estável, m7 (ou traço) para quente e escuro, 7 para tensão dominante, ø7 para semidiminuto instável, e o7 para simetria diminuta. Este sistema é universal em lead sheets e fake books de jazz. Todo o músico de jazz tem de ler cifras à primeira vista — a cifra É o acorde.',
          tryThisLabel: 'Constrói Cmaj7 — o acorde de sétima maior brilhante e estável',
        },
        {
          title: 'Extensões: nona, décima primeira, décima terceira',
          explanation:
            'As extensões são notas do acorde além da sétima, construídas continuando a empilhar terças acima da oitava. A nona é uma oitava mais uma segunda, a décima primeira é uma oitava mais uma quarta, e a décima terceira é uma oitava mais uma sexta. Uma cifra com 13 implica que a sétima, a nona e a décima terceira estão presentes — a décima primeira é geralmente omitida em acordes maiores e dominantes porque a décima primeira natural choca com a terça maior. Extensões vs. notas adicionadas: Cmaj9 implica sétima; Cadd9 não. Cada extensão acrescenta riqueza harmónica e especificidade ao voicing.',
          tryThisLabel: 'Ouve G7 → G9 → G13: mais uma camada de cada vez',
        },
        {
          title: 'Alterações: b9, #9, #11, b13',
          explanation:
            'As alterações modificam cromaticamente as extensões em acordes dominantes. A b9 escurece o som, comum em V7 a resolver para menor. A #9 é o "acorde de Hendrix" com o seu timbre blues — na realidade uma terça menor acima da fundamental, notada como nona aumentada. A #11 substitui a décima primeira natural por uma cor mais brilhante, evitando o choque terça/décima primeira. A b13 cria um som dominante alterado e tenso, enarmónico com #5. Estas alterações dão aos músicos de jazz um controlo preciso sobre cor e tensão em qualquer acorde dominante.',
          tryThisLabel: 'Ouve C7b9 → Fm: o D♭ desce para C',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "Cmaj9", "Dm11" e "G13" um após o outro. Para cada acorde, identifica a fundamental, a qualidade e que extensões estão presentes. Repara como maj9 implica maj7, m11 implica m7+9+11 e 13 implica 7+9+13.',
        },
        {
          instruction:
            'Compara "Cmaj9" com "Cadd9". O primeiro implica sétima (C-E-G-B-D); o segundo não (C-E-G-D). Esta distinção — extensão vs. nota adicionada — é crítica para ler cifras de jazz corretamente.',
        },
        {
          instruction:
            'Constrói uma escada de alterações dominantes: carrega em "C7", depois "C7b9", depois "C7#9", depois "C7#11". Cada alteração modifica cromaticamente uma extensão mantendo o shell dominante (C-E-Bb) intacto.',
        },
      ],
    },

    // ── U21 M2: Shell Voicings and Altered Chords ─────────────────────────
    l7u21m2: {
      title: 'Voicings de shell e acordes alterados',
      subtitle:
        'Shells de fundamental-terça-sétima, o acorde alt e dominantes suspensas',
      objectives: [
        'Construir voicings de shell (fundamental, terça, sétima) para cada qualidade de acorde',
        'Compreender por que o shell define o acorde — as extensões são cor, o shell é identidade',
        'Construir o acorde "alt" (7alt) e compreender o seu papel de tensão máxima',
        'Usar acordes sus4 e 7sus4 como voicings dominantes pré-resolução',
      ],
      concepts: [
        {
          title: 'Voicings de shell: fundamental, terça, sétima',
          explanation:
            'Os voicings de shell reduzem o acorde ao essencial: fundamental, terça e sétima. Estas três notas definem a qualidade — terça maior + sétima maior = maj7, terça menor + sétima menor = m7, terça maior + sétima menor = sétima da dominante. Nos acordes maj7, m7 e de sétima da dominante a quinta é perfeita, por isso não acrescenta informação de qualidade e é omitida. Nos acordes m7b5 e dim7 a quinta diminuta é a nota que os define e fica no voicing: Cm7 e Cm7b5 partilham a mesma fundamental, terça e sétima (C, Eb, Bb). As extensões são sobrepostas ao shell. Os voicings de shell são o ponto de partida para o acompanhamento de piano jazz e a chord-melody na guitarra: aprende os shells, depois veste-os com extensões.',
          tryThisLabel: 'Ouve o shell de Dm7, D, F e C, e depois o Dm7 completo, com a 5.ª (A)',
        },
        {
          title: 'O acorde alt: tensão cromática máxima',
          explanation:
            'C7alt é um acorde de sétima da dominante (C, E, Bb) com a quinta alterada, a nona alterada, ou ambas. Há quatro alterações disponíveis: b9, #9, #11 (enarmónico de b5) e b13 (enarmónico de #5). Um voicing precisa de uma ou mais delas sobre o shell: C, E e Bb com D# (#9) e Ab (b13) já é um C7alt. O C7alt da aplicação toca as quatro de uma vez, a tensão cromática máxima possível antes da resolução — cada nota fora do shell está cromaticamente deslocada. O acorde alt emparelha-se com a escala alterada, que contém as quatro: é o modo 7 da menor melódica um meio-tom acima da fundamental (C alterada = Db menor melódica). Este é o som dominante de referência para resolver para acordes menores no jazz.',
          tryThisLabel: 'Ouve C7alt → Fm: toda essa tensão se solta',
        },
        {
          title: 'Dominantes suspensas: 7sus4',
          explanation:
            'O acorde 7sus4 substitui a terça por uma quarta num acorde de sétima da dominante, criando um som aberto e não resolvido. C7sus4 contém C-F-G-Bb — sem E, portanto sem identidade maior/menor. No jazz, o 7sus4 funciona como voicing pré-resolução: a quarta suspensa resolve para a terça, e depois o acorde inteiro resolve para I. O 7sus4 também serve como acorde aberto, de sonoridade modal: um acorde 9sus construído uma quarta perfeita acima (uma quinta abaixo) da fundamental do acorde ii — ou seja, sobre o V — funde ii e V num só som: G9sus4 (G-C-D-F-A) é Dm7 sobre um baixo de G (Dm7/G), muitas vezes escrito F/G, e pode substituir Dm7-G7. O sus2 funciona de forma semelhante, substituindo a terça por uma segunda para uma qualidade brilhante e aberta.',
          tryThisLabel: 'Ouve G7sus4 → G7 → C: a 4.ª desce para a 3.ª e depois para casa',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói shells em várias qualidades: carrega em "Cmaj7", "Cm7", "C7", "Cm7b5". Em cada um, identifica a fundamental, terça e sétima. A terça e a sétima distinguem Cmaj7, Cm7 e C7, mas Cm7 e Cm7b5 partilham a mesma terça e sétima (Eb e Bb) — só a quinta diminuta (Gb) os separa, por isso mantém-na no shell do m7b5.',
        },
        {
          instruction:
            'Carrega em "C7alt" — a aplicação toca um acorde de sétima da dominante com as quatro alterações disponíveis (b9, #9, #11/b5, b13/#5); um voicing de C7alt só precisa de uma ou mais delas. Conta as notas cromáticas em comparação com um C7 simples. Com as quatro, este acorde é tensão máxima antes da resolução.',
        },
        {
          instruction:
            'Compara "G7" com "G7sus4" — o sus4 substitui o B (terça maior) por C (quarta perfeita). A função dominante mantém-se (a b7 continua a puxar para baixo), mas o som é aberto e não resolvido.',
        },
      ],
    },

    // ── U21 M3: The ii-V-I Progression ────────────────────────────────────
    l7u21m3: {
      title: 'A progressão ii-V-I',
      subtitle:
        'A unidade fundamental da harmonia jazz — em tonalidades maiores e menores',
      objectives: [
        'Dominar a progressão ii-V-I em tonalidades maiores (Dm7-G7-Cmaj7)',
        'Dominar a progressão ii-V-i em tonalidades menores (Dm7b5-G7b9-Cm7)',
        'Compreender pares ii-V relacionados — todo V7 pode ser precedido pelo seu ii',
        'Analisar standards de jazz como cadeias de unidades ii-V-I, algumas completas, outras parciais',
      ],
      concepts: [
        {
          title: 'ii-V-I maior',
          explanation:
            'A ii-V-I é a unidade fundamental da harmonia jazz. Em C maior: Dm7-G7-Cmaj7. O ii (Dm7) funciona como pré-dominante, preparando o V7 (G7) cujo trítono (B-F) cria tensão máxima, resolvendo para Cmaj7. A condução de vozes é notavelmente suave: a terça do ii (F) torna-se a sétima do V, a sétima do ii (C) desce para a terça do V (B), e o trítono do V resolve para dentro, para a fundamental e a terça do I. Esta unidade de três acordes impulsiona virtualmente todos os standards de jazz.',
          tryThisLabel: 'Ouve Dm7 → G7 → Cmaj7: ii-V-I em C maior',
        },
        {
          title: 'ii-V-i menor',
          explanation:
            'A ii-V-i menor usa o ii semidiminuto e um V dominante alterado. Em C menor: Dm7b5-G7b9-Cm7. O Dm7b5 (semidiminuto) tem uma cor pré-dominante mais escura do que o m7 usado no modo maior. O G7b9 adiciona a b9 (Ab) — a alteração escura e tensa que puxa para uma resolução menor. A b9 é a b6 da tonalidade menor de destino, razão pela qual soa "certa" ao resolver para menor. Muitos músicos de jazz usam G7alt em vez de G7b9 para uma tensão cromática ainda maior.',
          tryThisLabel: 'Ouve Dm7b5 → G7b9 → Cm7: ii-V-i em C menor',
        },
        {
          title: 'Pares ii-V relacionados',
          explanation:
            'Todo acorde de sétima da dominante pode ser precedido pelo seu ii relacionado — o m7 construído uma quarta perfeita abaixo da fundamental do dominante (ou uma quinta acima). Isto "prepara" o dominante e cria uma condução de vozes mais suave. Se uma música tem E7 a resolver para algum lado, podes inserir Bm7 antes: Bm7-E7 é um par ii-V. Os músicos de jazz encadeiam estes pares em centros tonais diferentes: Bm7-E7-Am7-D7-Gmaj7 é uma cadeia de pares ii-V em cascata pelo ciclo de quintas, cada par a apontar para a tonalidade seguinte.',
          tryThisLabel: 'Ouve Bm7 → E7 → Am7 → D7 → Gmaj7: cada par leva ao seguinte',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói uma ii-V-I maior em C: carrega em "Dm7", depois "G7", depois "Cmaj7". Ouve a tensão a construir-se do ii ao V e a resolver no I. O trítono no G7 (B e F) resolve para dentro, para C e E.',
        },
        {
          instruction:
            'Agora constrói uma ii-V-i menor em C menor: carrega em "Dm7b5", depois "G7b9", depois "Cm7". Compara a atmosfera — o ii semidiminuto e a alteração b9 escurecem tudo em comparação com a versão maior.',
        },
        {
          instruction:
            'Encadeia pares ii-V: carrega em "Em7", "A7", "Dm7", "G7", "Cmaj7". Esta é uma ii-V-I em cascata onde cada par aponta para o seguinte — Em7-A7 aponta para Dm7, depois Dm7-G7 aponta para Cmaj7. O ciclo de quintas em ação.',
        },
      ],
    },

    // ── U21 M4: Tritone Substitution ──────────────────────────────────────
    l7u21m4: {
      title: 'Substituição tritónica',
      subtitle:
        'Substituir dominantes a um trítono de distância para movimento cromático do baixo',
      objectives: [
        'Aplicar substituição tritónica a qualquer acorde de sétima da dominante',
        'Compreender por que as substituições tritónicas funcionam — trítono partilhado entre os dois dominantes',
        'Adicionar o ii relacionado do dominante substituto para uma linha cromática ainda mais rica',
        'Reconhecer o dominante da "porta de trás" (bVII7-I) como uma técnica de rearmonização relacionada',
      ],
      concepts: [
        {
          title: 'A substituição tritónica',
          explanation:
            'Substitui qualquer acorde de sétima da dominante pelo acorde de sétima da dominante a um trítono de distância. G7 a resolver para C torna-se Db7 a resolver para C. Funciona porque G7 e Db7 partilham o mesmo intervalo de trítono (B-F enarmónico de Cb-F) — a terça de G7 (B) torna-se a sétima de Db7, e vice-versa. Esta troca de notas-guia mantém intacto o par de notas que impulsiona a resolução. A fundamental e a quinta mudam, mas o motor do trítono mantém-se intacto. O movimento cromático do baixo resultante (Db a descer para C) é mais suave do que o movimento pelo ciclo de quintas (G para C), criando uma descida sofisticada por meio-tom.',
          tryThisLabel: 'Ouve Dm7 → Db7 → Cmaj7: o baixo desliza por meios-tons',
        },
        {
          title: 'Substituição tritónica com ii relacionado',
          explanation:
            'Adicionar o ii relacionado do dominante substituto cria uma linha cromática ainda mais rica. O ii de Db7 é Abm7, portanto a ii-V-I completa com substituição tritónica é: Abm7-Db7-Cmaj7. O baixo move-se Ab-Db-C: de Abm7 para Db7 mantém o movimento de fundamental do ii-V (sobe uma quarta), e só o último passo, de Db para C, é um meio-tom cromático. Compara com a original: Dm7-G7-Cmaj7 (baixo: D-G-C). Para um baixo inteiramente cromático, mantém o ii original e substitui só o V: Dm7-Db7-Cmaj7 (baixo: D-Db-C). Os arranjadores de jazz misturam frequentemente ambas as abordagens na mesma peça.',
          tryThisLabel: 'Ouve Abm7 → Db7 → Cmaj7: um ii–V de outra tonalidade aterra em C',
        },
        {
          title: 'O dominante da porta de trás',
          explanation:
            'O dominante da porta de trás (bVII7-I) aborda a tónica a partir de um tom abaixo em vez de uma quinta acima. Em C: Bb7-Cmaj7. A terça de Bb7 (D) resolve para cima para a terça de Cmaj7 (E), e a sétima de Bb7 (Ab) resolve para baixo para a quinta de Cmaj7 (G). Isto cria uma resolução surpreendente e quente que evita a cadência V7-I esperada. Comum em standards de jazz e bossa nova, o dominante da porta de trás entende-se melhor como um empréstimo do menor homónimo — é o dominante de bIII (Eb) que chega, em vez disso, a I. As suas notas-guia (D e Ab) também existem no dominante alterado da tonalidade (G7b9), e é por isso que Bb7 puxa tão convincentemente para C: D sobe um tom para E, e Ab desce meio-tom para G, como sensível superior.',
          tryThisLabel: 'Ouve Fm7 → Bb7 → Cmaj7: entrar pela porta das traseiras',
        },
      ],
      tasks: [
        {
          instruction:
            'Aplica substituição tritónica: toca "Dm7", depois "Db7", depois "Cmaj7". O Db7 substitui G7 — mesmo trítono (F e B/Cb), mas com descida cromática do baixo (D-Db-C) em vez do ciclo de quintas (D-G-C).',
        },
        {
          instruction:
            'Constrói a ii-V completa com substituição tritónica: toca "Abm7", depois "Db7", depois "Cmaj7". O baixo move-se Ab-Db-C — movimento de fundamental de ii-V, depois um meio-tom cromático para C. Compara com a original Dm7-G7-Cmaj7, e com Dm7-Db7-Cmaj7, cujo baixo (D-Db-C) é inteiramente cromático.',
        },
        {
          instruction:
            'Experimenta o dominante da porta de trás: toca "Bb7" depois "Cmaj7". O Bb7 resolve PARA CIMA um tom para C em vez de PARA BAIXO uma quinta. Soa quente e inesperado — um final surpresa favorito em baladas de jazz.',
        },
      ],
    },

    // ── U21 M5: Blues Forms ────────────────────────────────────────────────
    l7u21m5: {
      title: 'Formas de blues',
      subtitle: 'O blues de 12 compassos, jazz blues e blues menor',
      objectives: [
        'Tocar a forma básica do blues de 12 compassos usando acordes de sétima da dominante',
        'Compreender o enriquecimento do jazz blues: inserções ii-V, substituições tritónicas, acordes diminutos de passagem',
        'Construir uma forma de blues menor com acordes m7 e bVI7',
        'Reconhecer por que todos os acordes do blues básico são dominantes — a tensão omnipresente É o som do blues',
      ],
      concepts: [
        {
          title: 'O blues de 12 compassos',
          explanation:
            'O blues de 12 compassos é a forma mais tocada no jazz e na música popular. É construído sobre três acordes de sétima da dominante: I7 durante quatro compassos, IV7 durante dois, I7 durante dois, depois V7-IV7-I7-V7 nos últimos quatro. Em C: C7-C7-C7-C7 / F7-F7-C7-C7 / G7-F7-C7-G7. Na teoria clássica, apenas o V deveria ser dominante, mas no blues TODOS os acordes são dominantes. Essa tensão dominante omnipresente — trítonos em todo o lado, nada totalmente resolvido — É o som do blues. Sobre estes acordes improvisa-se com a escala pentatónica menor (1 ♭3 4 5 ♭7: C Eb F G Bb em C) e com a escala blues, que acrescenta a blue note ♭5 entre a 4.ª e a 5.ª (C Eb F Gb G Bb). Todo o músico de jazz tem de navegar esta forma nas 12 tonalidades.',
          tryThisLabel: 'Ouve os doze compassos em C, um acorde por compasso',
        },
        {
          title: 'Jazz blues',
          explanation:
            'O jazz blues enriquece a forma básica de 12 compassos com inserções ii-V, substituições tritónicas e acordes diminutos de passagem. Um jazz blues comum em C: C7 / F7 / C7 / C7 / F7 / F#dim7 / C7 / A7 / Dm7 / G7 / C7-A7 / Dm7-G7. O #IVdim7 (F#dim7) funciona como acorde de passagem cromática entre IV7 e I7. O A7 (V7/ii) puxa para Dm7, dando a lógica ii-V dos compassos 8–9 e do turnaround. Os últimos quatro compassos tornam-se um turnaround com um ii-V (Dm7-G7) que recicla para o início. O bird blues (Charlie Parker) acrescenta ainda mais substituições e cadeias ii-V.',
          tryThisLabel: 'Ouve F7 → F#dim7 → C7/G: o baixo sobe F–F#–G',
        },
        {
          title: 'Blues menor',
          explanation:
            'O blues menor substitui os acordes dominantes do I e IV por acordes m7, criando uma atmosfera mais escura e melancólica. Um blues menor padrão em C: Cm7-Cm7-Cm7-Cm7 / Fm7-Fm7-Cm7-Cm7 / Ab7-G7-Cm7-G7. O bVI7 (Ab7) substitui o V7 no compasso 9, criando uma abordagem cromática ao V7 (G7) no compasso 10. O blues menor é a fundação do hard bop e do soul jazz. A atmosfera geral é mais pesada e introspetiva do que o blues maior.',
          tryThisLabel: 'Ouve os doze compassos de um blues menor em C, um acorde por compasso',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói as mudanças básicas do blues: toca "C7", "F7", "G7". Todos são acordes de sétima da dominante — na teoria clássica só o V deveria ser dominante, mas no blues todos o são. Essa tensão omnipresente É o som do blues.',
        },
        {
          instruction:
            'Acrescenta o acorde de passagem do jazz blues: carrega em "F7", "F#dim7" e "C7/G" (C7 com a sua quinta, G, no baixo) para veres cada acorde; depois, em Jazz blues (acima), carrega em Ouvir para ouvires os três seguidos: o acorde diminuto liga o IV7 ao I7 com uma subida cromática do baixo (F-F#-G). Este é o movimento emblemático do jazz blues.',
        },
        {
          instruction:
            'Constrói a cadência do blues menor: toca "Ab7" depois "G7" depois "Cm7". O bVI7 (Ab7) desce cromaticamente para V7 (G7), que resolve para a tónica menor (Cm7). Esta cadência bVI7-V7-i define o som do blues menor.',
        },
      ],
    },

    // ── U21 M6: Rhythm Changes and Turnarounds ───────────────────────────
    l7u21m6: {
      title: 'Rhythm changes e turnarounds',
      subtitle:
        'A forma AABA, padrões de turnaround e o ciclo de dominantes',
      objectives: [
        'Compreender rhythm changes como uma forma AABA de 32 compassos',
        'Construir padrões de turnaround: I-vi-ii-V, cromático, abordagem diminuta',
        'Analisar a ponte dos rhythm changes como um ciclo de dominantes (III7-VI7-II7-V7)',
        'Aplicar turnarounds no final de qualquer secção para criar ciclos harmónicos suaves',
      ],
      concepts: [
        {
          title: 'Rhythm Changes',
          explanation:
            'Os rhythm changes, derivados de Gershwin, são uma das duas formas mais comuns no jazz (a outra sendo o blues). É uma estrutura AABA de 32 compassos. As secções A usam uma progressão baseada em turnaround: I-vi-ii-V em Bb maior torna-se Bbmaj7-Gm7-Cm7-F7. A ponte (secção B) percorre dominantes em ciclo de quartas: D7-G7-C7-F7 (III7-VI7-II7-V7). Esta ponte é um dos grandes desafios de improvisação — quatro centros tonais diferentes em oito compassos. Centenas de composições de jazz usam rhythm changes como a sua base harmónica.',
          tryThisLabel: 'Ouve os acordes que abrem os rhythm changes: Bbmaj7 → Gm7 → Cm7 → F7',
        },
        {
          title: 'Padrões de turnaround',
          explanation:
            'Um turnaround é uma progressão curta (geralmente dois compassos) no final de uma secção que recicla para o início. O turnaround básico é I-vi-ii-V: em C, Cmaj7-Am7-Dm7-G7. Variantes incluem o turnaround cromático (I-bIII7-bVI7-bII7: Cmaj7-Eb7-Ab7-Db7) onde cada acorde é uma substituição tritónica, e a abordagem diminuta (I-#I°7-ii-V: Cmaj7-C#dim7-Dm7-G7) onde o acorde diminuto fornece uma ligação cromática no baixo. Cada turnaround cria uma sensação satisfatória de circularidade harmónica.',
          tryThisLabel: 'Ouve Cmaj7 → Am7 → Dm7 → G7 e de volta ao início',
        },
        {
          title: 'O ciclo de dominantes',
          explanation:
            'A ponte dos rhythm changes usa um ciclo de acordes de sétima da dominante que se movem em quartas: D7-G7-C7-F7 em Bb. Cada dominante resolve para o seguinte como se fosse um V-I, mas o "I" é ele próprio um acorde dominante, portanto a resolução é perpetuamente adiada. Isto cria impulso para a frente sem nunca pousar numa tónica estável. O ciclo de dominantes aparece por todo o jazz — em pontes, introduções e passagens de transição. Cada acorde dominante implica brevemente o seu próprio centro tonal, tornando-o um terreno rico para improvisação.',
          tryThisLabel: 'Ouve a ponte: D7 → G7 → C7 → F7, que aterra em Bb',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói um turnaround em C: toca "Cmaj7", "Am7", "Dm7", "G7". Este loop I-vi-ii-V é a secção A dos rhythm changes (transposta de Bb). Repara como o G7 no final te puxa de volta para Cmaj7.',
        },
        {
          instruction:
            'Constrói o ciclo da ponte dos rhythm changes: toca "D7", "G7", "C7", "F7". Cada dominante resolve para o seguinte por uma quarta — movimento perpétuo. Segue os guide tones pelo caminho: a terça e a sétima de cada acorde descem meio-tom para o seguinte (o F# e o C de D7 tornam-se o F e o B de G7).',
        },
        {
          instruction:
            'Aplica o turnaround cromático: toca "Cmaj7", "Eb7", "Ab7", "Db7". Cada acorde após o I é uma substituição tritónica — Eb7 substitui A7, Ab7 substitui D7, Db7 substitui G7. As fundamentais C-Eb-Ab-Db sobem uma terça menor e depois duas quartas perfeitas — e o Db7 final resolve meio-tom abaixo para C, a recompensa cromática das substituições.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // Unidade 22: Jazz Avançado, Modal e Pop
    // ══════════════════════════════════════════════════════════════════════════

    // ── U22 M1: Chord-Scale Theory ────────────────────────────────────────
    l7u22m1: {
      title: 'Teoria acorde-escala',
      subtitle:
        'Emparelhar escalas com cifras — uma abordagem fundamental à improvisação jazz',
      objectives: [
        'Mapear cada qualidade padrão de acorde para as suas escalas primárias e alternativas',
        'Compreender por que certas escalas "funcionam" sobre certos acordes — notas comuns do acorde como base',
        'Aplicar a teoria acorde-escala para analisar e improvisar sobre progressões ii-V-I',
        'Usar a escala alterada para acordes 7alt e a lídia dominante para acordes 7#11',
      ],
      concepts: [
        {
          title: 'Os sete modos da escala maior',
          explanation:
            'Cada um destes sete modos tem as notas de uma escala maior, com outra delas como tónica. Mantém as notas de uma escala maior, a escala-mãe, e começa em cada um dos seus sete graus: C jónio, D dórico, E frígio, F lídio, G mixolídio, A eólio, B lócrio — sete modos, todos com C maior como escala-mãe. As notas são as mesmas, mas cada modo tem a sua própria tónica, por isso o padrão de tons e meios-tons muda. Compara cada um com a escala a que mais se parece: o jónio é a própria escala maior; o lídio é a escala maior com ♯4; o mixolídio é a escala maior com ♭7; o eólio é a menor natural; o dórico é a menor natural com ♮6; o frígio é a menor natural com ♭2; o lócrio é a menor natural com ♭2 e ♭5. Essa nota alterada é a nota característica que dá a cor de cada modo. Para encontrar a escala-mãe de um modo, conta para trás até ao grau 1: D dórico começa no 2.º grau da sua escala-mãe, que é por isso C maior.',
          tryThisLabel: 'Vê D dórico — as notas de C maior, a começar em D',
        },
        {
          title: 'O mapa acorde-escala',
          explanation:
            'Cada acorde implica uma ou mais escalas compatíveis que fornecem a paleta de notas para melodia e improvisação. Maj7 mapeia para jónio ou lídio, m7 para dórico (mais comum), eólio ou frígio. Sétima da dominante mapeia para mixolídio, lídio dominante, alterada, tons inteiros ou diminuta meio-tom/tom dependendo do contexto harmónico. Semidiminuto (m7b5) mapeia para lócrio ou lócrio natural 2. Diminuto completo usa a escala diminuta tom/meio-tom. O m(maj7) mapeia para menor melódica ou menor harmónica. Este sistema é o núcleo da pedagogia de improvisação jazz.',
          tryThisLabel: 'Vê a escala alterada — a escala para C7alt',
        },
        {
          title: 'Escolhas acorde-escala para dominantes',
          explanation:
            'O acorde de sétima da dominante tem o conjunto mais rico de escolhas de escala, determinado pelo contexto harmónico. Dominante não alterado (a resolver normalmente) usa mixolídio. Dominante com #11 usa lídio dominante (modo 4 da menor melódica). Dominante a resolver para menor usa alterada ou frígio dominante. Dominante com b9 num contexto diminuto usa diminuta meio-tom/tom. Dominante com sonoridade de tons inteiros usa a escala de tons inteiros. A escolha não é arbitrária — depende de para onde o acorde resolve e que extensões estão especificadas na cifra.',
          tryThisLabel: 'Ouve lídio dominante — o som dominante com #11',
        },
        {
          title: 'Alinhamento acorde-escala em ii-V-I',
          explanation:
            'Numa ii-V-I maior em C, o alinhamento acorde-escala é: Dm7 = D dórico, G7 = G mixolídio, Cmaj7 = C jónio. As três escalas partilham as mesmas notas — são modos de C maior. (O C lídio é uma cor muito usada sobre Cmaj7, mas o seu F# sai desse conjunto comum.) Isto significa que o improvisador pode pensar numa só tonalidade ao longo de toda a progressão. No modo menor, o alinhamento muda: Dm7b5 = D lócrio nat.2, G7alt = G alterada (Ab menor melódica), Cm(maj7) = C menor melódica. Agora três conjuntos de notas diferentes estão em jogo, exigindo pensamento mais rápido.',
          tryThisLabel: 'Vê D dórico — a escala de acorde para Dm7 em C maior',
        },
      ],
      tasks: [
        {
          instruction:
            'Emparelha acorde com escala: carrega em "Dm7" (dórico), depois "D dorian" para ver a escala. Agora experimenta "G7" (mixolídio) e "G mixolydian". As notas do acorde estão dentro da escala — isto é o alinhamento acorde-escala.',
        },
        {
          instruction:
            'Explora a dominante alterada: carrega em "C altered scale", depois "C7alt". Cada nota do acorde está contida na escala. Para encontrar rapidamente qualquer escala alterada: toca menor melódica um meio-tom acima da fundamental (C alterada = Db menor melódica).',
        },
        {
          instruction:
            'Compara duas escalas dominantes: carrega em "G mixolydian" (dominante não alterada) e depois "G altered scale" (alteração máxima). Mixolídio é brilhante e estável; alterada é escura e cromática. O contexto determina qual usar.',
        },
      ],
    },

    // ── U22 M2: Upper Structures and Reharmonization ──────────────────────
    l7u22m2: {
      title: 'Estruturas superiores e rearmonização',
      subtitle:
        'Voicings de acordes complexos com tríades simples, e enriquecimento de progressões',
      objectives: [
        'Construir tríades de estrutura superior sobre notas de baixo dominantes para voicings de extensões',
        'Compreender como a tríade superior cria extensões específicas sem soletrar cada nota',
        'Aplicar rearmonização básica: substituir acordes dentro da mesma função',
        'Usar substituições tritónicas, dominantes secundários e acordes de passagem para enriquecer progressões simples',
      ],
      concepts: [
        {
          title: 'Tríades de estrutura superior',
          explanation:
            'O voicing de estrutura superior coloca uma tríade simples no registo agudo sobre uma nota de baixo e guide tones no registo grave. A tríade cria extensões específicas sem soletrar cada nota individualmente. Uma tríade de D maior sobre um baixo de C7 resulta em C13#11 — as notas D, F# e A tornam-se a nona, a #11 e a décima terceira. Uma tríade de Eb maior sobre C7 produz C7(#9). Uma tríade de Ab maior sobre C7 produz C7(#9,b13). Uma tríade de Gb (F#) maior sobre C7 produz C7(b9,#11) — o som da substituição tritónica, já que Gb7 é o substituto tritónico de C7. A tríade superior é escolhida pelas extensões que gera, não pela sua própria identidade. Esta técnica permite a pianistas e arranjadores de jazz voicings de acordes complexos com formas simples. (Ver Mark Levine, The Jazz Piano Book, 1989, cap. 14, "Upper Structures".)',
          tryThisLabel: 'Ouve C, E e B♭ e depois um acorde de D maior por cima',
        },
        {
          title: 'Princípios de rearmonização',
          explanation:
            'A rearmonização substitui os acordes originais de uma melodia por acordes diferentes que continuam a suportar as notas melódicas. As notas da melodia tornam-se extensões diferentes dos novos acordes. Técnicas básicas: substituir acordes dentro da mesma função (iii por I, vi por IV), adicionar dominantes secundários antes de acordes-alvo, inserir substituições tritónicas, usar acordes diminutos de passagem entre acordes diatónicos e aplicar movimento cromático no baixo. Toda a rearmonização deve preservar a melodia — a nota melódica deve ser uma nota do acorde ou uma extensão aceitável do novo acorde.',
          tryThisLabel: 'Ouve C → F → G → C e depois Em7 e Am7 no lugar de C e F',
        },
        {
          title: 'Linhas cromáticas de baixo e acordes de passagem',
          explanation:
            'Uma das ferramentas de rearmonização mais poderosas é criar uma linha cromática de baixo inserindo acordes de passagem. Entre C e Dm, insere C#dim7 — o baixo caminha C-C#-D. Entre F e C/G, insere F#dim7 — o baixo caminha F-F#-G. Os acordes de sétima diminuta são os acordes de passagem mais versáteis porque cada acorde diminuto é enarmonicamente equivalente a outros três (devido à construção simétrica), ligando-se a múltiplos destinos. Combinado com substituições tritónicas e dominantes secundários, o movimento cromático do baixo transforma progressões diatónicas simples em harmonia jazz rica.',
          tryThisLabel: 'Ouve C → C#dim7 → Dm7 → G7: o baixo sobe C–C♯–D',
        },
      ],
      tasks: [
        {
          instruction:
            'Explora estruturas superiores: carrega em "C13#11" — este é o som de uma tríade de D maior (D-F#-A = 9-#11-13) sobre um shell de C7 (C-E-Bb). A cifra complexa é realizada com uma tríade simples por cima.',
        },
        {
          instruction:
            'Experimenta uma substituição de função: toca "Cmaj7" depois "Em7". Ambos são acordes com função de tónica em C maior — Em7 partilha três notas com Cmaj7 (E-G-B) mas acrescenta uma cor diferente. Esta é a rearmonização mais simples.',
        },
        {
          instruction:
            'Constrói uma linha de acordes de passagem cromática: toca "Cmaj7", depois "C#dim7", depois "Dm7". O acorde diminuto cria uma subida cromática do baixo (C-C#-D). De Cmaj7 para C#dim7 cada voz move-se por meio-tom ou mantém-se igual; para Dm7, C# e E sobem meio-tom (para D e F) enquanto G e Bb sobem um tom (para A e C).',
        },
      ],
    },

    // ── U22 M3: Coltrane Changes and Advanced Jazz Harmony ────────────────
    l7u22m3: {
      title: 'Mudanças de Coltrane e harmonia jazz avançada',
      subtitle:
        'A matriz de Giant Steps, estrutura constante e arquitetura de três centros tonais',
      objectives: [
        'Analisar a matriz de Coltrane (Giant Steps) — três centros tonais maiores a uma terça maior de distância',
        'Compreender por que cada centro tonal é abordado pelo seu acorde dominante V7',
        'Reconhecer a estrutura constante como técnica relacionada — movimento paralelo de acordes independentemente da tonalidade',
        'Apreciar o desafio improvisatório de navegar três centros tonais em andamento rápido',
      ],
      concepts: [
        {
          title: 'A matriz de Giant Steps',
          explanation:
            'John Coltrane concebeu progressões que percorrem três centros tonais maiores separados por terças maiores, dividindo a oitava em três partes iguais. A progressão de Giant Steps: Bmaj7-D7-Gmaj7-Bb7-Ebmaj7-F#7-Bmaj7, tocando nas tonalidades de B, G e Eb (versão abreviada — a música completa intercala acordes ii7 como Am7-D7). Cada centro tonal é abordado pelo seu acorde V7. O resultado é um ritmo harmónico extremamente rápido que exige pensar em três tonalidades simultaneamente — um dos grandes desafios da improvisação jazz e o cume do domínio acorde-escala.',
          tryThisLabel: 'Ouve Bmaj7 → D7 → Gmaj7 → Bb7 → Ebmaj7: três casas, à distância de uma 3.ª maior',
        },
        {
          title: 'Estrutura constante',
          explanation:
            'A estrutura constante move a mesma qualidade de acorde cromaticamente ou por algum padrão de intervalos independentemente da tonalidade. Cmaj7-Dbmaj7-Dmaj7-Ebmaj7 (sétimas maiores ascendentes) cria condução de vozes paralela (paralelismo) com uma cor jazz moderna. Esta técnica abandona a harmonia funcional inteiramente — não há tonalidade, apenas movimento. Wayne Shorter e Herbie Hancock usaram estrutura constante extensivamente. Está relacionada com as mudanças de Coltrane no sentido em que ambas tratam o movimento de acordes como padrões geométricos em vez de progressões funcionais.',
          tryThisLabel: 'Ouve uma só forma de acorde subir por meios-tons: Cmaj7 → Dbmaj7 → Dmaj7 → Ebmaj7',
        },
        {
          title: 'Improvisação em três centros tonais',
          explanation:
            'Improvisar sobre mudanças de Coltrane requer pensar em três tonalidades simultaneamente em andamento rápido. A abordagem padrão: tocar a escala maior (ou pentatónica) de cada centro tonal durante a duração desse acorde, mudando instantaneamente quando a harmonia se move. Abordagens mais avançadas usam envolvimentos, padrões digitais (1235, 1357) e pentatónicas sobrepostas. A dificuldade reside na velocidade do ritmo harmónico — cada centro tonal pode durar apenas dois tempos. Este é o Evereste da improvisação jazz, exigindo domínio total das 12 tonalidades.',
          tryThisLabel: 'Ouve só os três acordes de casa, e de volta: Bmaj7 → Gmaj7 → Ebmaj7 → Bmaj7',
        },
      ],
      tasks: [
        {
          instruction:
            'Segue o ciclo de Coltrane: toca "Bmaj7", "D7", "Gmaj7", "Bb7", "Ebmaj7", "F#7". Os três centros tonais (B, G, Eb) distam uma terça maior — dividem a oitava em três partes iguais.',
        },
        {
          instruction:
            'Verifica a geometria dos três centros: toca "B major chord", "G major chord", "Eb major chord". Estas três fundamentais (B, G, Eb) formam uma tríade aumentada — a divisão mais simétrica da oitava em três partes.',
        },
        {
          instruction:
            'Explora estrutura constante: toca "Cmaj7", "Dbmaj7", "Dmaj7", "Ebmaj7". A mesma qualidade de acorde move-se cromaticamente — movimento paralelo que abandona a harmonia funcional inteiramente. Ouve a mudança de cor à medida que a fundamental sobe.',
        },
      ],
    },

    // ── U22 M4: Modal Harmony Fundamentals ────────────────────────────────
    l7u22m4: {
      title: 'Fundamentos de harmonia modal',
      subtitle:
        'Compor fora da gravidade tonal — modos como sistemas harmónicos',
      objectives: [
        'Distinguir harmonia modal de harmonia tonal e compreender por que se evita geralmente o V-I',
        'Identificar a nota característica de cada modo e usá-la para selecionar acordes',
        'Construir progressões de acordes modais que preservem a cor modal',
        'Usar pedais, notas sustidas e padrões de ostinato para ancorar a tónica modal',
      ],
      concepts: [
        {
          title: 'Pensamento modal vs. tonal',
          explanation:
            'Na música tonal, a relação V-I define a tonalidade e cria a atração gravitacional que organiza toda a harmonia. Na música modal, o V-I é geralmente evitado porque tende a colapsar a cor modal de volta para a tonalidade maior ou menor. A harmonia modal estabelece a tónica através de repetição, pedais, notas sustidas e relações de acordes não dominantes. Miles Davis, McCoy Tyner e Herbie Hancock construíram composições inteiras sobre este princípio — "So What" passa 16 compassos em D dórico, 8 em Eb dórico e mais 8 em D dórico: dois centros modais para uma música inteira. O modo em si É a harmonia.',
          tryThisLabel: 'Vê D dórico — o pilar modal do jazz',
        },
        {
          title: 'Notas características',
          explanation:
            'Cada modo tem uma nota que o distingue do maior simples ou do menor natural — a nota característica. O dórico tem uma sexta elevada em comparação com o menor natural (a nota que o torna mais brilhante). O frígio tem uma segunda rebaixada (escuro, sabor espanhol). O lídio tem uma quarta elevada (brilhante, flutuante, onírico). O mixolídio tem uma sétima rebaixada (blues, rock). Ouvidas contra o maior ou o menor simples soam como alterações, mas na escrita modal são as notas essenciais que devem ser enfatizadas tanto na melodia como nas escolhas de acordes para estabelecer o modo.',
          tryThisLabel: 'Ouve F lídio — a quarta elevada define-o',
        },
        {
          title: 'Progressões de acordes modais',
          explanation:
            'Cada modo suporta movimentos de acordes específicos que reforçam a sua cor. O acorde de cor característico do dórico é o IV maior sobre a tónica i — a sexta elevada vive nele (Dm-G-Dm); ii e bVII funcionam como cores secundárias. O frígio centra-se em i e bII — o bII está um meio-tom acima da tónica, a assinatura sonora do frígio (Em-F-Em). O acorde de cor característico do lídio é o II maior sobre a tónica I — a quarta elevada vive nele (C-D-C); vii partilha essa quarta elevada como cor secundária. O mixolídio apoia-se em I e bVII — a sétima rebaixada está no acorde bVII (G-F-Dm-G). Evita qualquer acorde que implique resolução dominante-tónica.',
          tryThisLabel: 'Ouve o Dórico, Dm → G → Dm, e depois o Frígio, Em → F → Em',
        },
      ],
      tasks: [
        {
          instruction:
            'Carrega em "D dorian" e identifica a nota característica (B natural — a sexta elevada). Agora carrega em "D natural minor scale" e compara — apenas uma nota difere. Essa única nota define o som dórico.',
        },
        {
          instruction:
            'Carrega em "E phrygian" — a nota característica é F (a segunda rebaixada). Constrói um vamp frígio: toca "Em" depois "F major chord" e volta a "Em". O movimento da fundamental por meio-tom é a assinatura do frígio.',
        },
        {
          instruction:
            'Compara "F lydian" com "F major scale" — a única diferença é a quarta elevada (B natural em vez de Bb). Esta única nota transforma todo o carácter harmónico de maior estável para lídio flutuante.',
        },
      ],
    },

    // ── U22 M5: Quartal/Quintal Voicings and Drones ──────────────────────
    l7u22m5: {
      title: 'Voicings quartais/quintais e pedais',
      subtitle:
        'Empilhar quartas e quintas para sons modais ambíguos e abertos',
      objectives: [
        'Construir voicings quartais (quartas perfeitas empilhadas) e compreender a sua ambiguidade harmónica',
        'Compreender voicings quintais como quartas invertidas — quintas perfeitas empilhadas para um som aberto e espaçoso',
        'Usar pedais e notas sustidas para ancorar composições modais sem função dominante',
        'Reconhecer os voicings quartais como a técnica de assinatura de McCoy Tyner no jazz modal',
      ],
      concepts: [
        {
          title: 'Voicings quartais',
          explanation:
            'Os acordes quartais constroem-se empilhando quartas perfeitas em vez de terças. Um voicing quartal sobre D: D-G-C-F. Pode implicar Dm7, Dm11 ou simplesmente uma sonoridade quartal flutuante sem identidade maior/menor clara. A ambiguidade é intencional e perfeita para música modal — os voicings quartais não puxam para a resolução como as tríades. McCoy Tyner construiu toda a sua sonoridade de assinatura sobre empilhamentos quartais, movendo-os frequentemente em paralelo sobre um pedal de baixo. Mover a mesma forma de acorde em paralelo, para cima ou para baixo, chama-se planing: o planing cromático mantém os intervalos exatos, o diatónico ajusta cada nota à tonalidade. Na mão esquerda: quartas, sobre a tónica modal tocada no grave como pedal. Na mão direita: a melodia.',
          tryThisLabel: 'Ouve D–G–C–F — quartas perfeitas empilhadas sobre D, uma de cada vez e depois juntas',
        },
        {
          title: 'Voicings quintais e espaçamento aberto',
          explanation:
            'Os voicings quintais empilham quintas perfeitas: D-A-E-B. Invertida, uma quarta torna-se uma quinta, por isso os voicings quintais são voicings quartais virados ao contrário: as quartas de D-G-C-F tornam-se as quintas de F-C-G-D. O som é espaçoso, aberto e orquestral. Voicings quintais aparecem na música clássica do século XX (Bartok, Hindemith) e no jazz modal. Os intervalos amplos criam transparência — cada nota tem espaço para ressoar. Combinados com um pedal de baixo, os voicings quintais sugerem modalidade sem se comprometerem com nenhuma qualidade de acorde específica.',
          tryThisLabel: 'Ouve D, A, E e B ao mesmo tempo: três 5.ªs empilhadas',
        },
        {
          title: 'Pedais e notas sustidas',
          explanation:
            'Um pedal é uma nota de baixo sustida ou repetida sobre a qual as harmonias superiores mudam livremente. Uma nota sustida (drone) é um som contínuo que ancora o centro tonal. Na música modal, pedais e drones substituem a função dominante — a tónica é estabelecida por pura persistência em vez de gravidade harmónica. A música clássica indiana é inteiramente construída sobre um drone (a tanpura). Miles Davis usou pedais no jazz modal para libertar a harmonia de mudanças de acordes funcionais, permitindo ao solista explorar o modo livremente.',
          tryThisLabel: 'Ouve D menor natural sobre um pedal de D — um D grave soa debaixo de cada nota da escala',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói um som quartal: carrega em "Dm11" — contém as notas D-G-C-F quando disposto em quartas. Compara com "Dm7" — a extensão de décima primeira acrescenta o empilhamento quartal que cria a qualidade aberta e ambígua.',
        },
        {
          instruction:
            'Explora o power chord como empilhamento mínimo de quintas: carrega em "C5", depois "D5", depois "E5". Power chords não são maiores nem menores — quintas puras sem terça. Este é o pensamento quintal na sua forma mais básica.',
        },
        {
          instruction:
            'Compara "D dorian" com "D natural minor scale". Sobre um pedal em D, a sexta elevada do dórico (B natural) cria uma cor modal mais brilhante. O pedal ancora D como tónica enquanto a escala define o modo.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // Unidade 23: Harmonia Pop e Taxonomia Completa
    // ══════════════════════════════════════════════════════════════════════════

    // ── U23 M1: Pop Progressions and Nashville Numbers ────────────────────
    l7u23m1: {
      title: 'Progressões pop e números de Nashville',
      subtitle:
        'Loops de acordes pop, o sistema de números de Nashville e harmonia baseada em loops',
      objectives: [
        'Analisar as progressões pop mais comuns e as suas assinaturas emocionais',
        'Compreender o sistema de números de Nashville e usá-lo para transposição instantânea',
        'Reconhecer a harmonia baseada em loops como abordagem distinta — o loop É a harmonia',
        'Identificar o Axis (I-V-vi-IV), Sensitive (vi-IV-I-V) e outros loops pop padrão',
      ],
      concepts: [
        {
          title: 'Progressões pop comuns',
          explanation:
            'A música pop assenta num pequeno conjunto de loops de acordes com assinaturas emocionais distintas. A progressão I-V-vi-IV "Axis" soa inspiradora, como um hino. A sua rotação vi-IV-I-V ("Sensitive") soa emocional e moderna. I-bVII-IV produz uma sensação mixolídia, blues rock. A cadência "Andaluza" i-bVII-bVI-V — um baixo descendente por graus conjuntos da tónica até à dominante, vinda diretamente do flamenco — soa escura e cinemática. I-vi-IV-V é a progressão clássica dos anos 50, nostálgica e quente. Estes loops repetem-se ao longo de secções inteiras — a variação harmónica provém da melodia, produção e arranjo em vez de mudanças de acordes.',
          tryThisLabel: 'Ouve C → G → Am → F: I–V–vi–IV',
        },
        {
          title: 'Números de Nashville e harmonia de loop',
          explanation:
            'O sistema de números de Nashville simplifica os numerais romanos para músicos de sessão: números simples para acordes maiores (1, 4, 5), um traço para menor (2-, 6-), 7 sobrescrito para acordes de sétima. A tonalidade é indicada uma vez no topo da cifra e tudo o resto é relativo — "1 5 6- 4" na tonalidade de G significa G-D-Em-C. Isto permite transposição instantânea: muda a declaração de tonalidade e toca os mesmos números. O pop moderno baseia-se em loops de 2-4 acordes que se repetem ao longo de uma secção inteira. O loop fornece estabilidade harmónica; toda a variação acontece nas camadas acima.',
          tryThisLabel: 'Ouve 1 5 6- 4 na tonalidade de G: G → D → Em → C',
        },
        {
          title: 'Rotações de loop e mudanças emocionais',
          explanation:
            'Os mesmos quatro acordes produzem efeitos emocionais diferentes dependendo de qual acorde inicia o loop. I-V-vi-IV a começar no I soa triunfante e resolvido. vi-IV-I-V a começar no vi soa vulnerável e anelante. IV-I-V-vi (a começar no IV) cria uma sensação de aspiração. O acorde inicial define onde se situa o "lar" emocional dentro do loop. Na produção pop, o acorde inicial alinha-se frequentemente com o gancho da melodia vocal, reforçando a forma emocional da letra.',
          tryThisLabel: 'Ouve os mesmos quatro acordes começarem em C e depois em Am',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói a progressão Axis em C: toca "C major chord", "G major chord", "Am", "F major chord". Este loop de quatro acordes sustenta centenas de êxitos pop — a estrutura I-V-vi-IV.',
        },
        {
          instruction:
            'Agora roda para a versão Sensitive: toca "Am", "F major chord", "C major chord", "G major chord". Os mesmos quatro acordes (vi-IV-I-V), mas a começar no acorde menor cria uma paisagem emocional completamente diferente.',
        },
        {
          instruction:
            'Experimenta o loop rock mixolídio: toca "C major chord", "Bb major chord", "F major chord". Este padrão I-bVII-IV usa um bVII emprestado do homónimo menor, dando-lhe uma sensação blues de rock clássico.',
        },
      ],
    },

    // ── U23 M2: Modal Mixture and Chromatic Mediants in Pop ───────────────
    l7u23m2: {
      title: 'Mistura modal e mediantes cromáticas no pop',
      subtitle:
        'Acordes emprestados no pop e rock, mediantes cromáticas em bandas sonoras',
      objectives: [
        'Aplicar mistura modal (acordes emprestados do homónimo menor) em contextos pop e rock',
        'Reconhecer o iv menor, bVI e bVII como os acordes emprestados mais comuns no pop',
        'Compreender mediantes cromáticas (acordes relacionados por terça maior) e as suas mudanças dramáticas de cor',
        'Identificar a "cadência Mario" (bVI-bVII-I) e modulações diretas na composição contemporânea',
      ],
      concepts: [
        {
          title: 'Mistura modal no pop',
          explanation:
            'Os acordes emprestados do homónimo menor aparecem constantemente no pop e no rock. O iv menor a substituir o IV maior cria o som de "coração partido" — Fm numa música em C maior muda instantaneamente a atmosfera para agridoce. A b6 da escala (Ab em C) faz o trabalho emocional, puxando o som maior brilhante para a escuridão menor sem se comprometer totalmente. bVI e bVII são pilares do rock e do cinema: a progressão bVI-bVII-I (Ab-Bb-C em C) é a "cadência Mario", uma marca do rock dos anos 80 com o seu baixo ascendente triunfante.',
          tryThisLabel: 'Ouve Ab → Bb → C: bVI–bVII–I, um final de rock',
        },
        {
          title: 'Mediantes cromáticas no cinema e no pop',
          explanation:
            'As mediantes cromáticas são acordes cujas fundamentais distam uma terça maior ou menor e que partilham zero ou uma nota comum. C maior para Ab maior (descida de terça maior) cria um escurecimento súbito — usado em bandas sonoras para mistério ou pressentimento. C maior para E maior (subida de terça maior) ilumina dramaticamente — o som de "maravilha" em bandas sonoras de fantasia. Estas mudanças funcionam porque o ouvido espera relações diatónicas; a mediante cromática é suficientemente próxima para ser relacionada mas suficientemente distante para surpreender. O pop usa-as como mudanças de acorde surpresa entre secções.',
          tryThisLabel: 'Ouve C → Ab e C → Eb: a uma 3.ª de distância de cada vez',
        },
        {
          title: 'Modulação direta e mudanças de tonalidade abruptas',
          explanation:
            'A modulação direta muda a tonalidade abruptamente — sem acorde pivot, sem preparação. A forma mais comum é a "modulação do camionista": o último refrão salta um meio-tom (ou um tom) para um impulso de energia. Funciona pela pura novidade — o brilho súbito de uma tonalidade mais aguda regista-se como escalada emocional. Modulações diretas mais sofisticadas usam mediantes cromáticas: um verso em C maior a saltar para a ponte em Ab maior cria uma mudança dramática de atmosfera sem quaisquer acordes de transição.',
          tryThisLabel: 'Ouve o ciclo em C e depois todo ele meio-tom acima',
        },
      ],
      tasks: [
        {
          instruction:
            'Aplica mistura modal: substitui F maior (IV) por "Fm" (iv, emprestado de C menor). Ouve como a atmosfera muda de brilhante para agridoce — o Ab no Fm é a b6 emprestada a fazer o trabalho emocional.',
        },
        {
          instruction:
            'Constrói a cadência Mario em C: toca "Ab major chord" (bVI), "Bb major chord" (bVII), "C major chord" (I). Tanto Ab como Bb são emprestados de C menor. O baixo ascendente (Ab-Bb-C) cria uma chegada triunfante.',
        },
        {
          instruction:
            'Experimenta uma mudança de mediante cromática: toca "C major chord" depois "E major chord". A fundamental sobe uma terça maior, partilhando apenas uma nota comum (E). Esta é a mudança de "maravilha" — usada em bandas sonoras para momentos mágicos ou inspiradores.',
        },
      ],
    },

    // ── U23 M3: Scales: Melodic Minor Modes ──────────────────────────────
    l7u23m3: {
      title: 'Escalas: modos da menor melódica',
      subtitle:
        'Sete modos da menor melódica e as suas aplicações no jazz',
      objectives: [
        'Navegar os sete modos da escala menor melódica ascendente',
        'Emparelhar cada modo com a sua aplicação primária acorde-escala no jazz',
        'Usar a lídia dominante (modo 4) para acordes dominantes 7#11',
        'Usar a escala alterada (modo 7) para acordes 7alt — o som dominante mais cromático',
      ],
      concepts: [
        {
          title: 'A escala-mãe menor melódica',
          explanation:
            'Sobe a 6.ª e a 7.ª da menor natural e tens a menor melódica; o jazz mantém-nas elevadas também a descer. Em Explorar, a prática a subir e a descer está identificada como menor melódica clássica, cuja descida usa a menor natural. A escala menor melódica ascendente eleva tanto a sexta como a sétima do menor natural, criando uma escala com terça menor mas sexta e sétima maiores. O seu padrão de intervalos (T-mT-T-T-T-T-mT) gera sete modos, cada um com um carácter distinto e aplicação no jazz. O modo 1 (a própria menor jazz) emparelha-se com acordes menor-maior 7 — o som m(maj7). Tal como os modos da escala maior, os sete modos de uma escala menor melódica partilham todas as suas notas; cada um tem ainda assim o seu próprio sabor cromático, o que os torna essenciais para navegar a harmonia jazz alterada.',
          tryThisLabel: 'Vê C menor melódica — a escala-mãe de 7 modos',
        },
        {
          title: 'Lídia dominante e mixolídio b6',
          explanation:
            'O modo 4 da menor melódica é a lídia dominante (#4 e b7) — a escala de referência para acordes dominantes 7#11. Combina a quarta elevada do lídio com a sétima rebaixada do mixolídio, criando um som dominante brilhante sem choque terça/décima primeira. O modo 5 é o mixolídio b6 (também chamado hindu ou eólio dominante) — funciona sobre dominantes a resolver para menor, fornecendo uma b6 que antecipa a tonalidade menor de destino. Ambos os modos estão no coração da improvisação jazz sobre dominantes com extensões específicas.',
          tryThisLabel: 'Ouve lídia dominante — modo 4 da menor melódica',
        },
        {
          title: 'A escala alterada (superlócria)',
          explanation:
            'O modo 7 da menor melódica é a escala alterada, também chamada superlócria. A sua fórmula a partir da fundamental: mT-T-mT-T-T-T-T. Contém todas as alterações possíveis de um acorde dominante: b9, #9, b5 (#11) e #5 (b13). A escala alterada emparelha-se com acordes 7alt — contém as quatro alterações que estes podem levar — e É o som essencial para dominantes a resolver para menor com tensão máxima. O atalho: a escala alterada em qualquer fundamental equivale à escala menor melódica a começar um meio-tom acima (C alterada = Db menor melódica). O lócrio natural 2 (modo 6) é a escala padrão para acordes semidiminutos.',
          tryThisLabel: 'Vê a escala alterada — modo 7 da menor melódica',
        },
      ],
      tasks: [
        {
          instruction:
            'Explora a família da menor melódica: carrega em "C melodic minor", depois em "F lydian dominant", depois em "B altered scale". São os modos 1, 4 e 7 de uma só escala-mãe, C menor melódica: as mesmas sete notas (C D Eb F G A B), a começar em C, em F e em B. Cada um tem um carácter completamente diferente.',
        },
        {
          instruction:
            'Verifica o atalho da escala alterada: carrega em "C altered scale", depois em "Db melodic minor". Contêm as mesmas notas — a escala alterada em qualquer fundamental é a menor melódica um meio-tom acima. Esta é a forma mais rápida de encontrar qualquer escala alterada.',
        },
        {
          instruction:
            'Emparelha modo com acorde: carrega em "C lydian dominant" e, ao lado, em "C7#11". Todas as notas do acorde estão dentro da escala. Agora experimenta "C altered scale" ao lado de "C7alt". A escala contém todas as extensões alteradas — alinhamento perfeito.',
        },
      ],
    },

    // ── U23 M4: Scales: Harmonic Minor Modes, Symmetric, and World ───────
    l7u23m4: {
      title: 'Escalas: modos da menor harmónica, simétricas e do mundo',
      subtitle:
        'Modos da menor harmónica, tons inteiros, diminuta e escalas do mundo',
      objectives: [
        'Reconhecer os sete modos da menor harmónica pela sua assinatura de segunda aumentada, e tocar os dois que a aplicação inclui: a própria menor harmónica e o frígio dominante (modo 5)',
        'Compreender escalas simétricas (tons inteiros, diminuta) e as suas transposições limitadas',
        'Explorar escalas do mundo e étnicas: dupla harmónica maior, húngara menor, persa e mais',
        'Usar o frígio dominante (modo 5 da menor harmónica) para sons de flamenco, klezmer e Médio Oriente',
      ],
      concepts: [
        {
          title: 'Modos da menor harmónica',
          explanation:
            'A escala menor harmónica gera sete modos, cada um marcado por um intervalo distinto de segunda aumentada que lhes dá uma cor exótica. O 5.º modo, frígio dominante, é usado extensivamente no flamenco, klezmer e música do Médio Oriente — tem uma terça maior sobre uma base frígia, criando um som simultaneamente brilhante e escuro. O 4.º modo, dórico #4 (dórico ucraniano), aparece nas tradições folclóricas da Europa de Leste. O 6.º modo, lídio #2, começa com uma segunda aumentada que soa imediatamente distintiva. Cada modo tem um emparelhamento acorde-escala definido e um contexto cultural característico. (A aplicação mostra e toca a menor harmónica e o frígio dominante; os outros cinco modos ficam aqui descritos para referência.)',
          tryThisLabel: 'Ouve frígio dominante — flamenco e klezmer',
        },
        {
          title: 'Escalas simétricas: tons inteiros e diminuta',
          explanation:
            'As escalas simétricas têm padrões de intervalos repetitivos que limitam as suas transposições. A escala de tons inteiros (T-T-T-T-T-T) tem apenas 2 formas únicas e produz um som onírico, não resolvido, tipo Debussy — 6 notas, sem meios-tons, sem atração forte em qualquer direção. A escala diminuta vem em dois sabores: meio-tom/tom (mT-T-mT-T-mT-T-mT-T) e tom/meio-tom (T-mT-T-mT-T-mT-T-mT), com apenas 3 formas únicas cada. A versão meio-tom/tom emparelha-se com acordes dominantes b9; a versão tom/meio-tom com acordes de sétima diminuta. Ambas têm 8 notas e dividem a oitava em quatro partes iguais.',
          tryThisLabel: 'Ouve a escala de tons inteiros — 6 notas, 2 formas únicas',
        },
        {
          title: 'Escalas do mundo e étnicas',
          explanation:
            'Para além das escalas funcionais ocidentais, o motor inclui escalas de diversas tradições musicais. A dupla harmónica maior (1-b2-3-4-5-b6-7) é usada na música do Médio Oriente, romani e indiana — duas segundas aumentadas criam um sabor intensamente exótico. A húngara menor (1-2-b3-#4-5-b6-7) apresenta a quarta elevada combinada com qualidade menor. A persa (1-b2-3-4-b5-b6-7) tem uma cor escura distintiva. A napolitana menor e maior fornecem a segunda rebaixada da harmonia napolitana. Cada escala transporta a sua origem cultural nos seus intervalos.',
          tryThisLabel: 'Ouve húngara menor — quarta elevada numa escala menor',
        },
      ],
      tasks: [
        {
          instruction:
            'Explora o frígio dominante: carrega em "C phrygian dominant". Tem uma b2 (Db) e uma terça maior (E) — a segunda aumentada entre elas é o intervalo-assinatura. Este é o som de flamenco/klezmer. Compara com "C phrygian" para ouvir a diferença que a terça maior faz.',
        },
        {
          instruction:
            'Carrega em "C whole tone scale" — repara que tem apenas 6 notas e nenhum meio-tom. Agora carrega em "Db whole tone scale". Estas são as únicas duas escalas de tons inteiros únicas; qualquer outra fundamental duplica uma delas. Simetria total significa ambiguidade total.',
        },
        {
          instruction:
            'Compara escalas do mundo: carrega em "C double harmonic major", depois "C hungarian minor". Ambas apresentam segundas aumentadas mas em posições diferentes, criando caracteres melódicos muito distintos. O motor tem muitas mais escalas — explora livremente.',
        },
      ],
    },

    // ── U23 M5: Complete Chord Taxonomy ───────────────────────────────────
    l7u23m5: {
      title: 'Taxonomia completa de acordes',
      subtitle:
        'Todos os tipos de acordes do motor — extensões, suspensões, notas adicionadas e estruturas especiais',
      objectives: [
        'Construir qualquer acorde com extensões (nona, décima primeira, décima terceira) em qualquer qualidade a partir de uma fundamental',
        'Compreender acordes suspensos e de nota adicionada e como diferem das extensões',
        'Explorar estruturas especiais: acordes quartais, power chords e poliacordes',
        'Usar o motor de acordes para identificar e construir qualquer acorde a partir da sua cifra',
      ],
      concepts: [
        {
          title: 'Acordes com extensões: nonas até décimas terceiras',
          explanation:
            'Os acordes com extensões continuam o processo de empilhamento de terças além da sétima. As qualidades maior, menor e dominante produzem famílias de extensões distintas. Cmaj9 acrescenta uma nona maior a Cmaj7. Cm11 acrescenta uma décima primeira perfeita a Cm9. G13 acrescenta uma décima terceira maior a G9 (com a décima primeira geralmente omitida, tanto nos acordes dominantes como nos de 13.ª maior, porque choca com a terça maior). Extensões alteradas (b9, #9, #11, b13) criam a tensão cromática essencial à condução de vozes jazz. O motor suporta todas as extensões padrão em todas as qualidades.',
          tryThisLabel: 'Ouve o empilhamento completo de terças, C, E, G, B, D, F e A, e depois Cmaj13 como costuma ser tocado: sem a 11.ª (F), que choca com a 3.ª (E)',
        },
        {
          title: 'Acordes suspensos e de nota adicionada',
          explanation:
            'Os acordes suspensos substituem a terça por uma segunda (sus2) ou quarta (sus4), removendo a identidade maior/menor e criando um som aberto e não resolvido. O 7sus4 é um acorde de sétima da dominante com quarta suspensa — comum no jazz como voicing pré-resolução. Os acordes de nota adicionada mantêm a terça e acrescentam uma nota sem implicar sétima: Cadd9 tem fundamental, terça, quinta e nona mas sem sétima. O acorde 6/9 (C6/9) acrescenta tanto a sexta como a nona a uma tríade — um voicing jazz rico e estável que funciona como alternativa de tónica ao maj7.',
          tryThisLabel: 'Ouve Csus2 → C e depois Csus4 → C: a 3.ª volta',
        },
        {
          title: 'Estruturas especiais: quartais, power chords e mais',
          explanation:
            'Nem todos os acordes são construídos a partir de terças empilhadas. Os acordes quartais empilham quartas perfeitas (D-G-C-F), produzindo uma qualidade ambígua e aberta central ao jazz modal — McCoy Tyner construiu a sua sonoridade de assinatura sobre estes voicings. Os power chords (apenas fundamental e quinta, sem terça) são a espinha dorsal da guitarra rock, nem maiores nem menores. Os poliacordes empilham duas tríades independentes para criar sonoridades complexas usadas na escrita orquestral e jazz. Uma tríade menor com uma 7.ª maior por cima é o acorde menor com sétima maior: C-Eb-G-B, escuro e inquieto, o acorde da tónica na menor harmónica e na menor melódica. O motor cobre dezenas de tipos de acordes abrangendo tríades, sétimas, extensões, alterações, suspensões, notas adicionadas e power chords.',
          tryThisLabel: 'Ouve C6/9 — um voicing jazz clássico sem sétima',
        },
      ],
      tasks: [
        {
          instruction:
            'Constrói a escada de extensões em C: carrega em "Cmaj7", "Cmaj9", "Cmaj13" em sequência. Ouve como cada extensão acrescenta riqueza enquanto o shell (C, E, B) se mantém o mesmo.',
        },
        {
          instruction:
            'Compara acordes suspensos e de nota adicionada: carrega em "Csus4", depois "Cadd9", depois "C6/9". Repara que sus4 não tem terça, add9 não tem sétima, e 6/9 não tem nem sétima nem a tensão de resolução de um acorde suspenso.',
        },
        {
          instruction:
            'Explora variações dominantes: carrega em "C7", "C9", "C7sus4", "C7b9", "C7#9", "C13". Todos são acordes da família dominante, mas cada um tem uma cor distinta — de quente (C9) a escuro (C7b9) a áspero (C7#9) a amplo (C13).',
        },
      ],
    },
  },
};

export default curriculumL7;
