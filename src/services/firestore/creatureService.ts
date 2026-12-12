import {
  collection,
  addDoc,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
  runTransaction,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { Creature } from '../../types';

const creaturesCollection = collection(db, 'creatures');
/**
 * Live list of the creatures a user may see: every public creature plus
 * their own private ones. Firestore rules reject an unfiltered query, so this
 * merges two queries.
 */
const onAllCreaturesChange = (userId: string, callback: (creatures: Creature[]) => void) => {
  let publicCreatures: Creature[] = [];
  let ownCreatures: Creature[] = [];
  let publicReady = false;
  let ownReady = false;

  const emit = () => {
    if (!publicReady || !ownReady) return;
    const byId = new Map<string, Creature>();
    [...publicCreatures, ...ownCreatures].forEach((c) => byId.set(c.id!, c));
    callback([...byId.values()]);
  };

  const toCreatures = (docs: { id: string; data: () => unknown }[]) =>
    docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as Creature);

  const unsubscribePublic = onSnapshot(
    query(creaturesCollection, where('isPrivate', '==', false)),
    (snapshot) => {
      publicCreatures = toCreatures(snapshot.docs);
      publicReady = true;
      emit();
    }
  );
  const unsubscribeOwn = onSnapshot(
    query(creaturesCollection, where('createdBy', '==', userId)),
    (snapshot) => {
      ownCreatures = toCreatures(snapshot.docs);
      ownReady = true;
      emit();
    }
  );

  return () => {
    unsubscribePublic();
    unsubscribeOwn();
  };
};

// Create
const create = async (creatureData: Omit<Creature, 'id' | 'createdAt'>): Promise<string> => {
  const docRef = await addDoc(creaturesCollection, {
    ...creatureData,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

// Read One
const getById = async (id: string): Promise<Creature | null> => {
  const docRef = doc(db, 'creatures', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Creature;
  }
  return null;
};

// Update
const update = async (id: string, data: Partial<Omit<Creature, 'id'>>): Promise<void> => {
  const docRef = doc(db, 'creatures', id);
  await updateDoc(docRef, data);
};

// Delete
const remove = async (id: string): Promise<void> => {
  const docRef = doc(db, 'creatures', id);
  await deleteDoc(docRef);
};

// Vote on a creature
const vote = async (creatureId: string, userId: string, voteType: 'up' | 'down') => {
    const creatureRef = doc(db, 'creatures', creatureId);
  
    await runTransaction(db, async (transaction) => {
      const creatureDoc = await transaction.get(creatureRef);
      if (!creatureDoc.exists()) {
        throw "Document does not exist!";
      }
  
      const data = creatureDoc.data();
      const upvotedBy = data.upvotedBy || [];
      const downvotedBy = data.downvotedBy || [];
  
      const isUpvoted = upvotedBy.includes(userId);
      const isDownvoted = downvotedBy.includes(userId);
  
      let newUpvotedBy = [...upvotedBy];
      let newDownvotedBy = [...downvotedBy];
      let upvotesIncrement = 0;
      let downvotesIncrement = 0;
  
      if (voteType === 'up') {
        if (isUpvoted) { // User is un-upvoting
          newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
          upvotesIncrement = -1;
        } else { // User is upvoting
          newUpvotedBy.push(userId);
          upvotesIncrement = 1;
          if (isDownvoted) { // Was previously downvoted, so remove downvote
            newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
            downvotesIncrement = -1;
          }
        }
      } else if (voteType === 'down') {
        if (isDownvoted) { // User is un-downvoting
          newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
          downvotesIncrement = -1;
        } else { // User is downvoting
          newDownvotedBy.push(userId);
          downvotesIncrement = 1;
          if (isUpvoted) { // Was previously upvoted, so remove upvote
            newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
            upvotesIncrement = -1;
          }
        }
      }
  
      transaction.update(creatureRef, {
        upvotedBy: newUpvotedBy,
        downvotedBy: newDownvotedBy,
        upvotes: increment(upvotesIncrement),
        downvotes: increment(downvotesIncrement)
      });
    });
  };

// Favorite a creature
const favorite = async (id: string, userId: string): Promise<void> => {
  const docRef = doc(db, 'creatures', id);
  await updateDoc(docRef, {
    favoritedBy: arrayUnion(userId),
  });
};

// Unfavorite a creature
const unfavorite = async (id: string, userId: string): Promise<void> => {
  const docRef = doc(db, 'creatures', id);
  await updateDoc(docRef, {
    favoritedBy: arrayRemove(userId),
  });
};


export const creatureService = {
  create,
  getById,
  update,
  remove,
  vote,
  favorite,
  unfavorite,
  onAllCreaturesChange,
}; 