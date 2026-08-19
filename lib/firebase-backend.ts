import {
  GoogleAuthProvider,
  signInAnonymously,
  signInWithPopup,
  signOut as fbSignOut,
} from "firebase/auth";
import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import type { Backend, HeroBundle } from "./backend";
import { firebaseAuth, firebaseDb } from "./firebase";
import type { Deed, Fellowship, FellowshipMember, Hero, Quest } from "./types";

/**
 * Firestore layout:
 *   heroes/{uid}                  -> Hero
 *   heroes/{uid}/quests/{questId} -> Quest
 *   heroes/{uid}/deeds/{deedId}   -> Deed
 *   fellowships/{CODE}            -> Fellowship (members kept as a map for
 *                                    single-read leaderboards)
 */
export class FirebaseBackend implements Backend {
  readonly kind = "firebase" as const;

  async signIn(): Promise<string> {
    const auth = firebaseAuth();
    if (auth.currentUser) return auth.currentUser.uid;
    const cred = await signInAnonymously(auth);
    return cred.user.uid;
  }

  async signInWithGoogle(): Promise<string> {
    const cred = await signInWithPopup(firebaseAuth(), new GoogleAuthProvider());
    return cred.user.uid;
  }

  async signOut(): Promise<void> {
    await fbSignOut(firebaseAuth());
  }

  async load(uid: string): Promise<HeroBundle> {
    const db = firebaseDb();
    const [heroSnap, questSnap, deedSnap] = await Promise.all([
      getDoc(doc(db, "heroes", uid)),
      getDocs(collection(db, "heroes", uid, "quests")),
      getDocs(collection(db, "heroes", uid, "deeds")),
    ]);
    return {
      hero: heroSnap.exists() ? (heroSnap.data() as Hero) : null,
      quests: questSnap.docs.map((d) => d.data() as Quest),
      deeds: deedSnap.docs.map((d) => d.data() as Deed),
    };
  }

  async putHero(uid: string, hero: Hero) {
    await setDoc(doc(firebaseDb(), "heroes", uid), hero, { merge: true });
  }

  async putQuest(uid: string, quest: Quest) {
    await setDoc(doc(firebaseDb(), "heroes", uid, "quests", quest.id), quest);
  }

  async putDeed(uid: string, deed: Deed) {
    await setDoc(doc(firebaseDb(), "heroes", uid, "deeds", deed.id), deed);
  }

  async getFellowship(code: string) {
    const snap = await getDoc(doc(firebaseDb(), "fellowships", code.toUpperCase()));
    return snap.exists() ? (snap.data() as Fellowship) : null;
  }

  async createFellowship(f: Fellowship) {
    await setDoc(doc(firebaseDb(), "fellowships", f.code), f);
  }

  async upsertMember(code: string, member: FellowshipMember) {
    await updateDoc(doc(firebaseDb(), "fellowships", code.toUpperCase()), {
      [`members.${member.id}`]: member,
    });
  }

  async removeMember(code: string, memberId: string) {
    await updateDoc(doc(firebaseDb(), "fellowships", code.toUpperCase()), {
      [`members.${memberId}`]: deleteField(),
    });
  }
}
