import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

// Runs against the Firestore emulator: `npm run test:rules`.
// Each test starts from the same seed, so tests do not depend on each other.

let env: RulesTestEnvironment;
type Db = ReturnType<ReturnType<RulesTestEnvironment['authenticatedContext']>['firestore']>;
const as = (uid: string | null): Db =>
  uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore();

let alice: Db, bob: Db, gm: Db, eve: Db, admin: Db, anon: Db;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-etmos',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
  [alice, bob, gm, eve, admin, anon] = ['alice', 'bob', 'gm', 'eve', 'admin', null].map(as);
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await Promise.all([
      setDoc(doc(db, 'admins/admin'), { role: 'admin' }),
      setDoc(doc(db, 'users/alice'), { id: 'alice', email: 'a@x', displayName: 'A' }),
      setDoc(doc(db, 'campaigns/c1'), {
        gmId: 'gm',
        playerIds: ['alice'],
        isPublic: false,
        status: 'active',
        nome: 'C1',
        gmCards: [],
      }),
      setDoc(doc(db, 'campaigns/c2'), {
        gmId: 'gm',
        playerIds: [],
        isPublic: true,
        status: 'active',
        nome: 'C2',
      }),
      setDoc(doc(db, 'characters/ch-alice'), {
        userId: 'alice',
        campaignId: 'c1',
        nome: 'Hero',
        activeCards: [],
        fadiga: { current: 1, max: 5, modifier: 0 },
        ferimentos: { current: 0, max: 4, modifier: 0 },
      }),
      setDoc(doc(db, 'characters/ch-solo'), { userId: 'bob', campaignId: '', nome: 'Solo' }),
      setDoc(doc(db, 'creatures/pub'), {
        createdBy: 'bob',
        isPrivate: false,
        nome: 'Wolf',
        upvotes: 0,
        downvotes: 0,
        upvotedBy: [],
        downvotedBy: [],
        favoritedBy: [],
      }),
      setDoc(doc(db, 'creatures/priv'), {
        createdBy: 'bob',
        isPrivate: true,
        nome: 'Secret',
        favoritedBy: [],
      }),
      setDoc(doc(db, 'chat_messages/m1'), {
        campaignId: 'c1',
        userId: 'gm',
        message: 'hi',
        isPrivate: false,
      }),
      setDoc(doc(db, 'chat_messages/gm-secret'), {
        campaignId: 'c1',
        userId: 'gm',
        message: 'secret roll',
        isPrivate: true,
      }),
      setDoc(doc(db, 'chat_messages/alice-to-gm'), {
        campaignId: 'c1',
        userId: 'alice',
        message: 'roll for the GM',
        isPrivate: true,
        targetUserId: 'gm',
      }),
      setDoc(doc(db, 'campaign_requests/r1'), {
        campaignId: 'c1',
        applicantId: 'eve',
        status: 'pending',
      }),
      setDoc(doc(db, 'whitelist/w1'), { email: 'x@x', isActive: true }),
      setDoc(doc(db, 'userLimits/alice'), { characterLimit: 5, campaignLimit: 3 }),
    ]);
  });
});

afterAll(async () => {
  await env?.cleanup();
});

const allowed = (p: Promise<unknown>) => assertSucceeds(p);
const denied = (p: Promise<unknown>) => assertFails(p);

describe('users', () => {
  it('user creates own profile', () =>
    allowed(setDoc(doc(eve, 'users/eve'), { id: 'eve', email: 'e@x', displayName: 'E' })));
  it('user cannot create self as active flag', () =>
    denied(setDoc(doc(bob, 'users/bob'), { id: 'bob', isActive: true })));
  it('user updates own name', () =>
    allowed(
      setDoc(
        doc(alice, 'users/alice'),
        { displayName: 'AA', updatedAt: new Date() },
        { merge: true }
      )
    ));
  it('user cannot reactivate self', () =>
    denied(updateDoc(doc(alice, 'users/alice'), { isActive: true })));
  it('admin deactivates user', () =>
    allowed(updateDoc(doc(admin, 'users/alice'), { isActive: false })));
  it('other cannot edit user', () =>
    denied(updateDoc(doc(bob, 'users/alice'), { displayName: 'hax' })));
});

describe('admins', () => {
  it('SELF-PROMOTION to admin blocked', () =>
    denied(setDoc(doc(eve, 'admins/eve'), { role: 'admin' })));
  it('admin creates admin', () => allowed(setDoc(doc(admin, 'admins/new'), { role: 'admin' })));
  it('admin lists admins', () => allowed(getDocs(collection(admin, 'admins'))));
  it('user reads own admin doc (login check)', () => allowed(getDoc(doc(alice, 'admins/alice'))));
});

describe('campaigns', () => {
  it('create campaign as GM', () =>
    allowed(setDoc(doc(bob, 'campaigns/c3'), { gmId: 'bob', playerIds: [], isPublic: false })));
  it('create campaign for other GM', () =>
    denied(setDoc(doc(bob, 'campaigns/c4'), { gmId: 'gm', playerIds: [] })));
  it('non-member gets campaign by link', () => allowed(getDoc(doc(eve, 'campaigns/c1'))));
  it('list all campaigns blocked', () => denied(getDocs(collection(eve, 'campaigns'))));
  it('list own GM campaigns', () =>
    allowed(getDocs(query(collection(gm, 'campaigns'), where('gmId', '==', 'gm')))));
  it('list player campaigns', () =>
    allowed(
      getDocs(query(collection(alice, 'campaigns'), where('playerIds', 'array-contains', 'alice')))
    ));
  it('list public campaigns', () =>
    allowed(
      getDocs(
        query(
          collection(eve, 'campaigns'),
          where('isPublic', '==', true),
          where('status', 'in', ['planning', 'active'])
        )
      )
    ));
  it('join by link (add self)', () =>
    allowed(updateDoc(doc(eve, 'campaigns/c2'), { playerIds: ['eve'], updatedAt: new Date() })));
  it('cannot add someone else', () =>
    denied(updateDoc(doc(bob, 'campaigns/c1'), { playerIds: ['alice', 'zed'] })));
  it('non-member cannot rename', () => denied(updateDoc(doc(bob, 'campaigns/c1'), { nome: 'x' })));
  it('player moves gm card', () =>
    allowed(updateDoc(doc(alice, 'campaigns/c1'), { gmCards: [1], updatedAt: new Date() })));
  it('player cannot rename', () => denied(updateDoc(doc(alice, 'campaigns/c1'), { nome: 'x' })));
  it('GM edits campaign', () =>
    allowed(updateDoc(doc(gm, 'campaigns/c1'), { nome: 'New', updatedAt: new Date() })));
  it('GM cannot hand off ownership', () =>
    denied(updateDoc(doc(gm, 'campaigns/c1'), { gmId: 'bob' })));
  it('admin lists all campaigns', () => allowed(getDocs(collection(admin, 'campaigns'))));
});

describe('characters', () => {
  it('create own character', () =>
    allowed(setDoc(doc(bob, 'characters/new'), { userId: 'bob', nome: 'N' })));
  it('create character for other', () =>
    denied(setDoc(doc(bob, 'characters/new2'), { userId: 'alice' })));
  it('GM lists campaign characters', () =>
    allowed(getDocs(query(collection(gm, 'characters'), where('campaignId', '==', 'c1')))));
  it('player lists campaign characters', () =>
    allowed(getDocs(query(collection(alice, 'characters'), where('campaignId', '==', 'c1')))));
  it('outsider lists campaign characters', () =>
    denied(getDocs(query(collection(bob, 'characters'), where('campaignId', '==', 'c1')))));
  it('owner lists own characters', () =>
    allowed(getDocs(query(collection(bob, 'characters'), where('userId', '==', 'bob')))));
  it('outsider reads solo char', () => denied(getDoc(doc(alice, 'characters/ch-solo'))));
  it('GM removes char from campaign', () =>
    allowed(
      updateDoc(doc(gm, 'characters/ch-alice'), {
        campaignId: deleteField(),
        updatedAt: new Date(),
      })
    ));
  it('GM cannot edit char stats', () =>
    denied(updateDoc(doc(gm, 'characters/ch-alice'), { nome: 'x' })));
  it('GM applies damage from the table', () =>
    allowed(
      updateDoc(doc(gm, 'characters/ch-alice'), {
        ferimentos: { current: 2, max: 4, modifier: 0 },
        updatedAt: new Date(),
      })
    ));
  it('GM cannot change a resource modifier', () =>
    denied(
      updateDoc(doc(gm, 'characters/ch-alice'), {
        fadiga: { current: 1, max: 5, modifier: 3 },
      })
    ));
  it('player cannot apply damage to another character', () =>
    denied(
      updateDoc(doc(bob, 'characters/ch-alice'), {
        ferimentos: { current: 2, max: 4, modifier: 0 },
      })
    ));
  it('owner edits stats', () =>
    allowed(
      updateDoc(doc(alice, 'characters/ch-alice'), { nome: 'Hero2', updatedAt: new Date() })
    ));
  it('owner cannot transfer', () =>
    denied(updateDoc(doc(alice, 'characters/ch-alice'), { userId: 'bob' })));
  it('admin lists all characters', () => allowed(getDocs(collection(admin, 'characters'))));
});

describe('chat', () => {
  const chat = (db: Db) => collection(db, 'chat_messages');
  it('member sends chat', () =>
    allowed(addDoc(chat(alice), { campaignId: 'c1', userId: 'alice', message: 'x', isPrivate: false })));
  it('chat without isPrivate', () =>
    denied(addDoc(chat(alice), { campaignId: 'c1', userId: 'alice', message: 'x' })));
  it('member sends private roll to the GM', () =>
    allowed(
      addDoc(chat(alice), {
        campaignId: 'c1',
        userId: 'alice',
        message: 'x',
        isPrivate: true,
        targetUserId: 'gm',
      })
    ));
  it('private roll addressed to someone else', () =>
    denied(
      addDoc(chat(gm), {
        campaignId: 'c1',
        userId: 'gm',
        message: 'x',
        isPrivate: true,
        targetUserId: 'alice',
      })
    ));
  it('spoofed chat sender', () =>
    denied(addDoc(chat(alice), { campaignId: 'c1', userId: 'gm', message: 'x', isPrivate: false })));
  it('outsider sends chat', () =>
    denied(addDoc(chat(bob), { campaignId: 'c1', userId: 'bob', message: 'x', isPrivate: false })));
  it('member lists public chat', () =>
    allowed(
      getDocs(query(chat(alice), where('campaignId', '==', 'c1'), where('isPrivate', '==', false)))
    ));
  it('member lists own chat', () =>
    allowed(getDocs(query(chat(alice), where('campaignId', '==', 'c1'), where('userId', '==', 'alice')))));
  it('member lists chat sent to them', () =>
    allowed(
      getDocs(query(chat(alice), where('campaignId', '==', 'c1'), where('targetUserId', '==', 'alice')))
    ));
  it('member lists the whole chat', () =>
    denied(getDocs(query(chat(alice), where('campaignId', '==', 'c1')))));
  it('member reads GM secret roll', () => denied(getDoc(doc(alice, 'chat_messages/gm-secret'))));
  it('GM lists the whole chat', () =>
    allowed(getDocs(query(chat(gm), where('campaignId', '==', 'c1')))));
  it('GM reads roll sent to them', () => allowed(getDoc(doc(gm, 'chat_messages/alice-to-gm'))));
  it('outsider reads chat', () =>
    denied(
      getDocs(query(chat(bob), where('campaignId', '==', 'c1'), where('isPrivate', '==', false)))
    ));
});

describe('creatures', () => {
  it('list all creatures blocked', () => denied(getDocs(collection(alice, 'creatures'))));
  it('list public creatures', () =>
    allowed(getDocs(query(collection(alice, 'creatures'), where('isPrivate', '==', false)))));
  it('list own creatures', () =>
    allowed(getDocs(query(collection(bob, 'creatures'), where('createdBy', '==', 'bob')))));
  it('read other private creature', () => denied(getDoc(doc(alice, 'creatures/priv'))));
  it('vote on public creature', () =>
    allowed(
      updateDoc(doc(alice, 'creatures/pub'), {
        upvotes: increment(1),
        upvotedBy: arrayUnion('alice'),
      })
    ));
  it('favorite public creature', () =>
    allowed(updateDoc(doc(alice, 'creatures/pub'), { favoritedBy: arrayUnion('alice') })));
  it('edit other creature', () => denied(updateDoc(doc(alice, 'creatures/pub'), { nome: 'x' })));
  it('create creature as self', () =>
    allowed(setDoc(doc(alice, 'creatures/a1'), { createdBy: 'alice', isPrivate: true })));
});

describe('limits', () => {
  it('new user writes default limits', () =>
    allowed(
      setDoc(doc(eve, 'userLimits/eve'), {
        characterLimit: 5,
        campaignLimit: 3,
        createdAt: new Date(),
      })
    ));
  it('new user cannot raise limits', () =>
    denied(setDoc(doc(bob, 'userLimits/bob'), { characterLimit: 99, campaignLimit: 3 })));
  it('user cannot update limits', () =>
    denied(updateDoc(doc(alice, 'userLimits/alice'), { characterLimit: 9 })));
});

describe('requests & whitelist', () => {
  it('GM accepts request', () =>
    allowed(updateDoc(doc(gm, 'campaign_requests/r1'), { status: 'accepted' })));
  it('anon reads whitelist', () => allowed(getDocs(collection(anon, 'whitelist'))));
});

describe('admin panel (Fase 5)', () => {
  it('admin lists all users', () => allowed(getDocs(collection(admin, 'users'))));
  it('admin lists all characters', () => allowed(getDocs(collection(admin, 'characters'))));
  it('admin lists all campaigns', () => allowed(getDocs(collection(admin, 'campaigns'))));
  it('admin lists userLimits', () => allowed(getDocs(collection(admin, 'userLimits'))));
  it('admin reactivates user', () =>
    allowed(updateDoc(doc(admin, 'users/alice'), { isActive: true })));
  it('admin deletes whitelist entry', () => allowed(deleteDoc(doc(admin, 'whitelist/w1'))));
  it('admin writes systemConfig', () =>
    allowed(
      setDoc(doc(admin, 'systemConfig/limits'), {
        defaultCharacterLimit: 5,
        defaultCampaignLimit: 3,
      })
    ));
  it('admin writes log', () =>
    allowed(addDoc(collection(admin, 'adminLogs'), { adminId: 'admin', action: 'x' })));
  it('admin spoofs log author', () =>
    denied(addDoc(collection(admin, 'adminLogs'), { adminId: 'other', action: 'x' })));
  it('user writes log', () =>
    denied(addDoc(collection(alice, 'adminLogs'), { adminId: 'alice', action: 'x' })));
  it('user reads logs', () => denied(getDocs(collection(alice, 'adminLogs'))));
  it('admin reads logs', () => allowed(getDocs(collection(admin, 'adminLogs'))));
});
