// Fills the local Firebase emulators with sample data for development and
// design review. Run `npm run emulators` first, then `npm run seed:emulator`.
// Never points at a real project: it only talks to 127.0.0.1.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Timestamp, doc, setDoc } from 'firebase/firestore';

const PROJECT_ID = 'demo-etmos';
const AUTH_URL = 'http://127.0.0.1:9099';
const PASSWORD = 'etmos123';

const people = [
  { key: 'admin', email: 'admin@etmos.test', displayName: 'Admin', photo: 'boto' },
  { key: 'mestre', email: 'mestre@etmos.test', displayName: 'Rafa (Mestre)', photo: 'cuca' },
  { key: 'ana', email: 'ana@etmos.test', displayName: 'Ana', photo: 'iara' },
  { key: 'bruno', email: 'bruno@etmos.test', displayName: 'Bruno', photo: 'saci' },
  { key: 'carla', email: 'carla@etmos.test', displayName: 'Carla', photo: 'caipora' },
];

async function authRequest(path, body) {
  const res = await fetch(
    `${AUTH_URL}/identitytoolkit.googleapis.com/v1/${path}?key=demo-key`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );
  return res.json();
}

async function ensureAuthUser({ email, displayName }) {
  const created = await authRequest('accounts:signUp', {
    email,
    password: PASSWORD,
    displayName,
    returnSecureToken: true,
  });
  if (created.localId) return created.localId;
  const signedIn = await authRequest('accounts:signInWithPassword', {
    email,
    password: PASSWORD,
    returnSecureToken: true,
  });
  if (!signedIn.localId) {
    throw new Error(`Auth emulator refused ${email}: ${JSON.stringify(created.error ?? signedIn)}`);
  }
  return signedIn.localId;
}

const daysAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 86_400_000));
const minutesAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 60_000));
const growth = (n) => Array.from({ length: 5 }, (_, i) => i < n);
const LEVEL_1_COMPLEMENTS = ['maior', 'menor', 'circulo', 'parede', 'objeto_geral'];

function character(id, userId, fields) {
  return [
    `characters/${id}`,
    {
      userId,
      anoEscolar: 2,
      idade: 16,
      nivel: 1,
      dadosEmpenho: 1,
      atributos: { alma: 2, corpo: 2, mente: 2 },
      fadiga: { current: 0, max: 6, modifier: 0 },
      ferimentos: { current: 0, max: 5, modifier: 0 },
      marcosCrescimento: { fisico: growth(0), mental: growth(0), emocional: growth(0) },
      conceito: { basicos: '', aparencia: '', valores: '', futuro: '' },
      habilidades: { origens: '', praticas: '', teoricas: '', inventario: '' },
      selectedCards: LEVEL_1_COMPLEMENTS,
      activeCards: [],
      createdAt: daysAgo(20),
      updatedAt: daysAgo(1),
      ...fields,
    },
  ];
}

function creature(id, createdBy, fields) {
  return [
    `creatures/${id}`,
    {
      description: '',
      comportamento: '',
      complexidade: 'Regular',
      nivel: 1,
      tags: [],
      isPrivate: false,
      atributos: { alma: 2, corpo: 2, mente: 2 },
      limite_ferimento: 5,
      limite_estresse: 6,
      movimentacao: '',
      comunicacao: '',
      aptidoes: '',
      ataques: '',
      particulas: [],
      favoritedBy: [],
      upvotes: 0,
      downvotes: 0,
      upvotedBy: [],
      downvotedBy: [],
      createdBy,
      createdAt: daysAgo(10),
      ...fields,
    },
  ];
}

const uid = {};
for (const person of people) uid[person.key] = await ensureAuthUser(person);

const docs = [
  ['systemConfig/limits', { defaultCharacterLimit: 5, defaultCampaignLimit: 3 }],
  [`admins/${uid.admin}`, { id: uid.admin, email: 'admin@etmos.test', role: 'admin', createdAt: daysAgo(60), updatedAt: daysAgo(60) }],
  ...people.flatMap((p, i) => [
    [
      `users/${uid[p.key]}`,
      {
        id: uid[p.key],
        email: p.email,
        displayName: p.displayName,
        photoURL: `/img/avatar/${p.photo}.png`,
        isActive: p.key !== 'carla',
        createdAt: daysAgo(40 - i * 5),
        updatedAt: daysAgo(i),
        lastLoginAt: daysAgo(i),
      },
    ],
    [`userLimits/${uid[p.key]}`, { characterLimit: 5, campaignLimit: 3, createdAt: daysAgo(40) }],
    [`whitelist/${p.key}`, { email: p.email, addedBy: uid.admin, addedAt: daysAgo(45), isActive: true }],
  ]),
  ['whitelist/convite', { email: 'convidado@etmos.test', addedBy: uid.admin, addedAt: daysAgo(2), isActive: true }],

  [
    'campaigns/torre',
    {
      name: 'A Torre de Vidro',
      description:
        'Um colégio de magia isolado nas serras, onde alunos do segundo ano começam a sumir um a um durante a lua nova.',
      gmId: uid.mestre,
      playerIds: [uid.ana, uid.bruno],
      npcIds: ['npc-diretora'],
      creatureIds: ['corpo-seco', 'lobisomem'],
      status: 'active',
      isPublic: false,
      maxPlayers: 4,
      currentPlayersCount: 2,
      requirements: '',
      gmCards: [],
      magicCardBoards: {},
      createdAt: daysAgo(30),
      updatedAt: minutesAgo(5),
    },
  ],
  [
    'campaigns/rio',
    {
      name: 'Águas do Rio Negro',
      description: 'Mesa aberta para iniciantes: uma expedição ribeirinha atrás de uma iara que esqueceu o próprio nome.',
      gmId: uid.mestre,
      playerIds: [],
      status: 'planning',
      isPublic: true,
      maxPlayers: 5,
      currentPlayersCount: 0,
      requirements: 'Nível 1. Sessões às sextas, 20h, online.',
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
  ],

  character('lia', uid.ana, {
    nome: 'Lia Moraes',
    campaignId: 'torre',
    nivel: 2,
    atributos: { alma: 3, corpo: 1, mente: 2 },
    fadiga: { current: 3, max: 7, modifier: 0 },
    ferimentos: { current: 1, max: 4, modifier: 0 },
    marcosCrescimento: { fisico: growth(1), mental: growth(3), emocional: growth(2) },
    conceito: {
      basicos: 'Bolsista do interior, a primeira da família a estudar magia.',
      aparencia: 'Tranças longas, óculos remendados, sempre com um caderno de capa verde.',
      valores: 'Ninguém fica para trás.',
      futuro: 'Quer voltar para casa e abrir uma escola.',
    },
    habilidades: {
      origens: 'Cresceu ouvindo histórias da avó benzedeira.',
      praticas: 'Costura, primeiros socorros, ler o tempo pelas nuvens.',
      teoricas: 'Herbologia, história do colégio.',
      inventario: 'Caderno verde, lanterna, ervas secas, 12 moedas.',
    },
    selectedCards: [...LEVEL_1_COMPLEMENTS, 'adicao', 'alterar', 'abstrato'],
  }),
  character('tiago', uid.bruno, {
    nome: 'Tiago Brandão',
    campaignId: 'torre',
    atributos: { alma: 1, corpo: 3, mente: 2 },
    ferimentos: { current: 2, max: 5, modifier: 0 },
    conceito: { basicos: 'Atleta do time de arco, confiante demais.', aparencia: '', valores: 'Lealdade', futuro: '' },
  }),
  character('npc-diretora', uid.mestre, {
    nome: 'Diretora Helena Vasconcelos',
    campaignId: 'torre',
    isNPC: true,
    nivel: 4,
    atributos: { alma: 4, corpo: 1, mente: 4 },
  }),
  character('rascunho', uid.ana, { nome: 'Personagem sem mesa', campaignId: '' }),

  creature('corpo-seco', uid.mestre, {
    nome: 'Corpo-Seco',
    description: 'Um homem tão ruim que nem a terra o aceitou. Vaga pelas estradas à noite, seco como raiz.',
    comportamento: 'Persegue quem anda sozinho; foge da luz de vela.',
    complexidade: 'Elite',
    nivel: 3,
    tags: ['Folclore', 'Terror', 'Hostil'],
    atributos: { alma: 1, corpo: 4, mente: 2 },
    limite_ferimento: 8,
    limite_estresse: 5,
    movimentacao: 'Lento, mas não se cansa.',
    ataques: 'Agarrão (Corpo), sussurro (Alma).',
    particulas: ['atacar', 'aprisionar'],
    upvotes: 12,
    upvotedBy: [uid.ana],
    favoritedBy: [uid.ana],
  }),
  creature('lobisomem', uid.bruno, {
    nome: 'Lobisomem',
    description: 'O sétimo filho homem, amaldiçoado nas noites de sexta-feira.',
    complexidade: 'Regular',
    nivel: 2,
    tags: ['Folclore', 'Animal'],
    atributos: { alma: 1, corpo: 3, mente: 1 },
    upvotes: 7,
  }),
  creature('curupira', uid.ana, {
    nome: 'Curupira',
    description: 'Protetor da mata, de pés virados para trás.',
    complexidade: 'Simples',
    tags: ['Folclore', 'Amigável'],
    upvotes: 3,
    downvotes: 1,
  }),
  creature('segredo', uid.mestre, {
    nome: 'O Bibliotecário',
    description: 'Vilão secreto da campanha. Só o mestre vê.',
    isPrivate: true,
    nivel: 5,
    tags: ['Boss'],
  }),

  ['chat_messages/m1', { campaignId: 'torre', isPrivate: false, userId: uid.mestre, userName: 'Rafa (Mestre)', message: 'A porta da biblioteca range sozinha. Lá dentro, só escuridão.', type: 'message', timestamp: minutesAgo(30) }],
  ['chat_messages/m2', { campaignId: 'torre', isPrivate: false, userId: uid.ana, userName: 'Lia Moraes (Ana)', message: 'Lia acende a lanterna e entra devagar.', type: 'message', timestamp: minutesAgo(28) }],
  ['chat_messages/m3', { campaignId: 'torre', userId: uid.ana, userName: 'Lia Moraes (Ana)', message: 'Rolagem de Mente', type: 'dice', isPrivate: false, diceResult: { dice1: 4, dice2: 5, bonus: 2, total: 11, attribute: 'Mente', source: 'Lia Moraes' }, timestamp: minutesAgo(27) }],
  ['chat_messages/m4', { campaignId: 'torre', isPrivate: false, userId: uid.bruno, userName: 'Tiago Brandão (Bruno)', message: 'Fico na porta vigiando o corredor.', type: 'message', timestamp: minutesAgo(25) }],
  ['chat_messages/m5', { campaignId: 'torre', userId: uid.mestre, userName: 'Rafa (Mestre)', message: 'Rolagem de Corpo (Corpo-Seco)', type: 'private-dice', isPrivate: true, diceResult: { dice1: 6, dice2: 3, bonus: 4, total: 13, attribute: 'Corpo', source: 'Corpo-Seco' }, timestamp: minutesAgo(20) }],
  ['chat_messages/m6', { campaignId: 'torre', userId: uid.bruno, userName: 'Tiago Brandão (Bruno)', message: 'Rolagem de Alma', type: 'private-dice', isPrivate: true, targetUserId: uid.mestre, diceResult: { dice1: 2, dice2: 3, bonus: 1, total: 6, attribute: 'Alma', source: 'Tiago Brandão' }, timestamp: minutesAgo(15) }],
];

const env = await initializeTestEnvironment({
  projectId: PROJECT_ID,
  firestore: { host: '127.0.0.1', port: 8080 },
});
await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await Promise.all(docs.map(([path, data]) => setDoc(doc(db, path), data)));
});
await env.cleanup();

console.log(`Seeded ${docs.length} documents. Sign in with password "${PASSWORD}":`);
for (const p of people) console.log(`  ${p.email.padEnd(20)} ${p.key === 'carla' ? '(desativada)' : ''}`);
