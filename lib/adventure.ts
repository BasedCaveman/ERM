export const places = {
  garden: {
    name: 'Horta',
    x: 77,
    y: 36,
    speaker: 'Dona Cida',
    sprite: 2,
    tip: 'Eu planto para a feira. De manhã, olho a terra antes de pegar o regador.',
  },
  school: {
    name: 'Escola',
    x: 26,
    y: 39,
    speaker: 'Lia',
    sprite: 1,
    tip: 'Minha turma vai fazer um passeio. Como será que a gente acha o caminho?',
  },
  shop: {
    name: 'Oficina',
    x: 49,
    y: 32,
    speaker: 'Seu Zeca',
    sprite: 3,
    tip: 'Guardo pedaços de madeira. Até uma sobra pode virar uma placa!',
  },
  fair: {
    name: 'Feira',
    x: 28,
    y: 62,
    speaker: 'Na feira',
    sprite: 0,
    tip: 'Tem fruta nas bancas. O barulho da feira chega até a praça.',
  },
  river: {
    name: 'Ponte',
    x: 75,
    y: 61,
    speaker: 'Na ponte',
    sprite: 0,
    tip: 'Da ponte dá para ver a horta. Mas daqui de baixo as folhas escondem o portão.',
  },
};
export type Place = keyof typeof places;
export const destinations = Object.keys(places) as Place[];
export const mysteries = {
  'horta-clima': [
    'garden',
    'O mistério da horta',
    'As folhas murcharam. O que deixou a terra seca?',
    'Faltou água',
    'Fez muito sol',
    'O cano está pingando longe das plantas.',
    'A terra está seca até na sombra.',
    'O cano soltou! Zeca encaixou a ponta e a água voltou.',
    '💧',
  ],
  'feira-sabores': [
    'fair',
    'A banca esquecida',
    'Ninguém levou as bananas hoje. O que aconteceu?',
    'Estão verdes',
    'A placa sumiu',
    'As bananas estão amarelinhas.',
    'O vento virou a placa de preço.',
    'Cida virou a placa. Já tem gente perguntando o preço!',
    '🍌',
  ],
  'cuidado-animal': [
    'river',
    'Pegadas na ponte',
    'Tem pegadas na lama! Quem passou por aqui?',
    'Um cachorro',
    'Uma galinha',
    'Há pelos presos na cerca.',
    'Cada marca tem quatro dedinhos e uma almofadinha.',
    'É o Tico! Ele seguiu o cheiro da feira até a ponte.',
    '🐾',
  ],
  'clima-tecnologia': [
    'shop',
    'O catavento parado',
    'O catavento parou. O que pode ter acontecido?',
    'O vento parou',
    'A roda prendeu',
    'As bandeirinhas ainda balançam.',
    'Uma linha enrolou no eixo.',
    'Zeca tirou a linha. O catavento voltou a girar!',
    '🌀',
  ],
  'caminhos-comunidade': [
    'school',
    'Cadê a turma?',
    'A turma atrasou para o passeio. O que houve?',
    'Perdeu a hora',
    'Errou o caminho',
    'O relógio da escola marcou a saída na hora certa.',
    'As pegadas dão a volta na escola.',
    'Lia achou a turma na outra rua. Faltou uma seta na curva!',
    '👣',
  ],
  'historias-sons': [
    'fair',
    'O som da feira',
    'A música da feira sumiu. Por quê?',
    'O rádio parou',
    'O barulho cresceu',
    'Perto do rádio dá para ouvir a música.',
    'De longe só se ouve a conversa da feira.',
    'Na mesa ao lado do rádio, a turma voltou a ouvir a música.',
    '🎵',
  ],
} as const;
export type Theme = keyof typeof mysteries;
export const strategies = ['Olhei os detalhes', 'Ouvi outra ideia', 'Testei de novo', 'Ainda tenho dúvida'];
export type Turn = {
  first: number;
  peer?: number;
  choice?: number;
  trials: number[];
  strategy?: number;
  revision?: number;
};
export type Adventure = {
  theme: Theme;
  book: Turn[];
  turn?: Turn;
  duo: boolean;
};
export type Chapter = {
  at: Place;
  title: string;
  ask: string;
  guesses: string[];
  tests: [string, string];
  results: [string, string];
  signs: [string, string];
  word: string;
  meaning: string;
  transfer: string;
};
export function chapter(game: Adventure, index = game.book.length): Chapter {
  const [home, title, ask, a, b, clueA, clueB, result, symbol] = mysteries[game.theme];
  const target = places[home].name;
  const pick = (i: number) => game.book[i]?.choice ?? 0;
  const rain = pick(2) === 1;
  const arrows = pick(6) === 0;
  const model = arrows ? 'a seta' : 'o mapa';
  const spots = ['na curva', 'na chegada'];
  const spot = spots[pick(7)];
  const partner = pick(8) ? 'Lia' : 'Zeca';
  const problem =
    pick(7) === 1
      ? 'Os visitantes erraram a curva antes de chegar à placa.'
      : rain
        ? 'A chuva apagou uma parte do desenho.'
        : 'Uma criança pequena passou sem ver a placa lá no alto.';
  const fix = pick(7) === 1 ? 'Mover até a curva' : rain ? 'Cobrir com telha' : 'Baixar a placa';
  const solution = pick(10) === 0 ? 'a placa melhorada' : 'a dupla de guias';
  const guide = pick(3) ? 'Lia vai perguntar. Você cuida do desenho.' : 'Você pergunta. Lia vai desenhar.';
  const story: Chapter[] = [
    {
      at: home,
      title,
      ask,
      guesses: [a, b],
      tests: ['Olhar de perto', 'Olhar em volta'],
      results: [clueA, clueB],
      signs: [symbol, '🔎'],
      word: 'Observação',
      meaning: result + ' Observar é procurar detalhes para conferir um palpite.',
      transfer: 'Em casa, procure duas pistas de que alguém passou pela cozinha.',
    },
    {
      at: pick(0) ? 'school' : 'shop',
      title: 'Quem ajuda por aqui?',
      ask: result + ' A turma quer visitar este lugar. Quem ajuda a achar o caminho?',
      guesses: ['Quem desenha', 'Quem conhece a estrada'],
      tests: ['Pedir um desenho', 'Pedir uma dica'],
      signs: ['🖍️', '🗣️'],
      results: [
        'Lia desenhou a entrada. Quem vem de longe ainda não sabe onde virar.',
        'Zeca lembrou da curva. Quem vem pela primeira vez ainda não conhece a entrada.',
      ],
      word: 'Criação de valor',
      meaning:
        'A dica ajuda a virar. O desenho ajuda a reconhecer a entrada. Criar valor é tornar algo útil para alguém.',
      transfer: 'Aponte uma ajuda que quase ninguém percebe na sua rua.',
    },
    {
      at: 'river',
      title: 'Nuvens na ponte',
      ask:
        (pick(1) ? 'Com a dica de Zeca' : 'Com o desenho de Lia') +
        ', chegamos à ponte. Vai chover! Qual caminho você acha melhor?',
      guesses: ['O mais curto', 'O mais coberto'],
      tests: ['Ir pelo atalho', 'Esperar sob o telhado'],
      signs: ['🌦️', '☔'],
      results: [
        'Chegamos cedo. A ponta do papel molhou.',
        'O papel ficou seco. A chuva engrossou e perdemos tempo.',
      ],
      word: 'Escolha e consequência',
      meaning:
        'O atalho poupa tempo. O abrigo protege o papel. Uma decisão pode trazer um ganho e uma perda.',
      transfer: 'Se o papel fosse de plástico, você escolheria o mesmo caminho?',
    },
    {
      at: 'school',
      title: 'Dois trabalhos, uma equipe',
      ask:
        (rain ? 'Sob o telhado, sobrou pouco tempo.' : 'O papel molhou na ponta.') +
        ' Quem faz o quê para ouvir os visitantes?',
      guesses: ['Eu pergunto', 'Eu desenho'],
      tests: ['Perguntar primeiro', 'Desenhar primeiro'],
      signs: ['💬', '🎨'],
      results: [
        'Lia desenhou enquanto você perguntava. Ficou faltando marcar a curva.',
        'Você marcou a curva. Lia descobriu que os pequenos não leem.',
      ],
      word: 'Cooperação',
      meaning: 'Dividir o trabalho e juntar as pistas ajuda a perceber o que ficou faltando.',
      transfer: 'Troquem de papel. Que detalhe a outra pessoa percebeu?',
    },
    {
      at: 'fair',
      title: 'Vozes da feira',
      ask: guide + ' O que fez a turma parar no caminho?',
      guesses: ['A placa', 'A estrada'],
      tests: ['“Foi fácil?”', '“Onde você parou?”'],
      signs: ['❔', '💬'],
      results: [
        '“Foi mais ou menos.” Ainda não sabemos onde está a dúvida.',
        '“Parei na curva. A placa era só de letras e eu ainda não sei ler.”',
      ],
      word: 'Pergunta aberta',
      meaning: 'Perguntar onde a pessoa parou deixou espaço para ela contar o que aconteceu.',
      transfer: 'Peça a alguém que conte como aprendeu uma brincadeira.',
    },
    {
      at: 'school',
      title: 'Pista ou palpite?',
      ask:
        (pick(4) ? 'Uma criança parou na curva.' : '“Mais ou menos” deixou Lia na dúvida.') +
        ' Lia acha que todo mundo se perdeu. Como conferir?',
      guesses: ['Basta uma fala', 'Ouvir mais gente'],
      tests: ['Ouvir uma criança', 'Ouvir mais duas'],
      signs: ['👤', '👥'],
      results: [
        'Uma criança contou que se perdeu. Ela pode falar pela turma toda?',
        'Das outras duas, uma se perdeu e outra já conhecia a curva.',
      ],
      word: 'Evidência',
      meaning:
        'Duas de três se perderam. A pista apoia “algumas”, mas não “todas”. Uma evidência ajuda a conferir uma ideia.',
      transfer: 'Como descobrir se toda a turma gosta da mesma fruta?',
    },
    {
      at: 'shop',
      title: 'Um sinal sem letras',
      ask:
        (pick(5) ? 'Duas crianças pediram ajuda.' : 'Lia trouxe a criança que se perdeu.') +
        ' O destino é: ' +
        target +
        '. O que dá para entender sem ler?',
      guesses: ['Uma seta', 'Um mapa'],
      tests: ['Pintar uma seta', 'Desenhar um mapa'],
      signs: ['➡️', '🗺️'],
      results: [
        'A seta mostra para onde virar. Falta mostrar o que há lá.',
        'O mapa mostra a chegada. Quem olha de cabeça para baixo troca os lados.',
      ],
      word: 'Comparação',
      meaning:
        'Você comparou duas ideias pelo que importa para quem vai usar. Essa regra de escolha se chama critério.',
      transfer: 'Como dar uma dica a quem não consegue ver a placa?',
    },
    {
      at: 'shop',
      title: 'Uma placa de teste',
      ask: 'Vamos montar ' + model + ' com o desenho do destino. Onde testar primeiro?',
      guesses: ['Na curva', 'Na chegada'],
      tests: ['Montar na curva', 'Montar na chegada'],
      signs: [arrows ? '↗️' : '🗺️', symbol],
      results: [
        'Da curva já dá para escolher o caminho. A placa está bem alta.',
        'Na entrada dá para reconhecer o lugar. A curva ainda está sem sinal.',
      ],
      word: 'Protótipo',
      meaning:
        'O modelo de papelão serviu para testar a ideia antes de gastar madeira. Esse primeiro modelo é um protótipo.',
      transfer: 'Monte um sinal de papel para outro lugar. Em que altura ele fica?',
    },
    {
      at: pick(7) ? home : 'river',
      title: 'O que falta levar?',
      ask: 'Já temos ' + model + ' ' + spot + '. Quem leva o que falta para o teste?',
      guesses: ['Zeca, com madeira', 'Lia, com tinta'],
      tests: ['Pedir uma estaca', 'Pedir tinta forte'],
      signs: ['🪵', '🖌️'],
      results: [
        'Zeca trouxe a estaca. A placa ficou firme, mas de longe o risco é fraco.',
        'Lia reforçou a cor. Dá para ver de longe, mas a placa balança.',
      ],
      word: 'Rede de ajuda',
      meaning:
        'Para a placa ficar firme e fácil de ver, precisamos juntar materiais e pessoas que sabem usá-los.',
      transfer: 'Quem pode ajudar a montar uma brincadeira no recreio? Como?',
    },
    {
      at: 'river',
      title: 'Sem dar a resposta',
      ask: partner + ' veio ajudar. Será que os pequenos encontram o caminho sem ouvir dicas?',
      guesses: ['Vão conseguir', 'Vão precisar de ajuda'],
      tests: ['Contar onde virar', 'Deixar tentar'],
      signs: ['🗣️', '👣'],
      results: ['Seguiram sua voz. Será que perceberam a placa?', problem],
      word: 'Teste de uso',
      meaning:
        'Ao esperar, você viu o que a placa sozinha conseguiu mostrar. Uma dica pode esconder a dificuldade.',
      transfer: 'Mostre uma regra de jogo sem explicar. Onde alguém hesita?',
    },
    {
      at: 'shop',
      title: 'Mutirão na curva',
      ask: (pick(9) ? '' : 'Quando a voz parou, veio a surpresa. ') + problem + ' O que pode resolver?',
      guesses: [fix, 'Formar uma dupla de guias'],
      tests: [fix, 'Juntar dois guias'],
      signs: ['🛠️', '🙋'],
      results: [
        'A turma passou pela curva sem ajuda. A placa precisa de cuidado.',
        'Os guias ajudaram a turma a passar. E quando eles forem embora?',
      ],
      word: 'Revisão',
      meaning: 'Você usou o que deu trabalho no teste para mudar a solução. Vale testar a mudança outra vez.',
      transfer: 'Em dupla, melhorem uma regra que confundiu alguém.',
    },
    {
      at: 'school',
      title: 'Rádio da turma',
      ask: 'Como contar o que mudou com ' + solution + ' sem exagerar?',
      guesses: ['Dar uma opinião', 'Contar o teste'],
      tests: ['“Ficou perfeito!”', '“A turma passou na curva.”'],
      signs: ['📣', '📻'],
      results: [
        'Lia perguntou como você sabe. A frase não conta o que a turma fez.',
        'A turma ouviu o que aconteceu. Falta dizer se funciona em outro dia.',
      ],
      word: 'Relato',
      meaning:
        'Um relato mostra o que foi feito e o que aconteceu. Assim, outras pessoas podem comparar com o que viram.',
      transfer: 'Conte um teste em duas frases. Peça a alguém que repita o que entendeu.',
    },
    {
      at: 'fair',
      title: 'Dia de mostrar',
      ask:
        (pick(11) ? 'A rádio contou o teste.' : 'A rádio anunciou sua ideia.') +
        ' O que os visitantes podem acrescentar?',
      guesses: ['Uma pergunta', 'Uma mudança'],
      tests: ['Pedir perguntas', 'Deixar experimentar'],
      signs: ['❓', '🎪'],
      results: [
        '“E quem vem do outro lado da ponte?” Ninguém testou esse caminho.',
        'Um visitante veio do outro lado e pediu outro sinal.',
      ],
      word: 'Devolutiva',
      meaning:
        'Ao mostrar sua ideia, você recebeu uma pista de quem vai usar. Essa devolutiva pode virar o próximo teste.',
      transfer: 'Mostre sua ideia a alguém de outra turma e escute uma sugestão.',
    },
    {
      at: pick(12) ? 'river' : home,
      title: 'Outro lado da ponte',
      ask: 'Queremos levar ' + solution + ' para o outro lado. O que vai funcionar lá?',
      guesses: ['Repetir igual', 'Mudar de lado'],
      tests: ['Manter a direção', 'Virar o sinal'],
      signs: ['🔁', '🌱'],
      results: [
        'Quem vem do outro lado seguiu em frente e passou da curva.',
        'O sinal virou para quem chega. Agora a turma enxerga o caminho.',
      ],
      word: 'Transferência',
      meaning:
        'Levar o que você aprendeu para outra situação se chama transferência. O que precisou mudar no novo caminho?',
      transfer:
        'Escolha com a turma outro lugar de verdade. O que vão testar e quando vão voltar para conferir?',
    },
  ];
  return story[index];
}
