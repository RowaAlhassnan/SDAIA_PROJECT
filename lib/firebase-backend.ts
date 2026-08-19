import { log } from "./log";
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  linkWithCredential,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  limit,
  query,
  where,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import type { Account, Backend, HeroBundle } from "./backend";
import { firebaseAuth, firebaseDb } from "./firebase";
import type {
  Backdrop,
  Deed,
  Fellowship,
  FellowshipMember,
  Friendship,
  Hero,
  ProfileCard,
  Quest,
} from "./types";
import { pairId } from "./profile";
import { social } from "./firebase-social";

function toAccount(user: User | null): Account | null {
  if (!user) return null;
  return {
    uid: user.uid,
    isAnonymous: user.isAnonymous,
    displayName: user.displayName,
    email: user.email,
    emailVerified: user.emailVerified,
  };
}

/**
 * Firestore layout:
 *   heroes/{uid}                  -> Hero
 *   heroes/{uid}/quests/{questId} -> Quest
 *   heroes/{uid}/deeds/{deedId}   -> Deed, keyed `{questId}__{day}` so a
 *                                    double tap or a second device cannot
 *                                    create two records for one day
 *   fellowships/{CODE}            -> Fellowship (members kept as a map for
 *                                    single-read leaderboards and map markers)
 */
export class FirebaseBackend implements Backend {
  readonly kind = "firebase" as const;

  // Presence, requests, chat, DMs and rooms live in ./firebase-social.
  searchProfiles = social.searchProfiles;
  listRecentProfiles = social.listRecentProfiles;
  subscribeFriends = social.subscribeFriends;
  sendFriendRequest = social.sendFriendRequest;
  subscribeRequests = social.subscribeRequests;
  acceptFriendRequest = social.acceptFriendRequest;
  declineFriendRequest = social.declineFriendRequest;
  heartbeat = social.heartbeat;
  goOffline = social.goOffline;
  subscribePresence = social.subscribePresence;
  sendLobbyMessage = social.sendLobbyMessage;
  subscribeLobby = social.subscribeLobby;
  setTyping = social.setTyping;
  subscribeTyping = social.subscribeTyping;
  sendDirect = social.sendDirect;
  subscribeThreads = social.subscribeThreads;
  subscribeDirect = social.subscribeDirect;
  markThreadRead = social.markThreadRead;
  createRoom = social.createRoom;
  getRoom = social.getRoom;
  joinRoom = social.joinRoom;
  leaveRoom = social.leaveRoom;
  subscribeRoom = social.subscribeRoom;
  postRoomEvent = social.postRoomEvent;
  subscribeRoomFeed = social.subscribeRoomFeed;

  async currentUid(): Promise<string | null> {
    return firebaseAuth().currentUser?.uid ?? null;
  }

  /**
   * Upgrading an anonymous session keeps the same uid, so every quest, deed
   * and badge survives the sign-in. If that Google account already owns a
   * chronicle we sign into it instead rather than failing.
   */
  /**
   * Accounts are required to play, so this normally creates a fresh user. The
   * link branch remains for anyone still holding a guest session from before
   * accounts were required — they upgrade in place and keep their chronicle.
   */
  async signUpWithEmail(email: string, password: string, name: string): Promise<string> {
    const auth = firebaseAuth();
    const current = auth.currentUser;
    const trimmed = email.trim();

    let user: User;
    if (current?.isAnonymous) {
      const credential = EmailAuthProvider.credential(trimmed, password);
      user = (await linkWithCredential(current, credential)).user;
    } else {
      user = (await createUserWithEmailAndPassword(auth, trimmed, password)).user;
    }

    if (name.trim()) {
      await updateProfile(user, { displayName: name.trim() }).catch(() => {});
    }
    // Failure here must not fail the sign-up; the hero can resend from the Hall.
    await sendEmailVerification(user).catch(() => {});
    return user.uid;
  }

  async signInWithEmail(email: string, password: string): Promise<string> {
    const cred = await signInWithEmailAndPassword(
      firebaseAuth(),
      email.trim(),
      password
    );
    return cred.user.uid;
  }

  /**
   * Resolves even when the address is unknown. Reporting "no such user" here
   * turns the form into a free account-enumeration oracle.
   */
  async sendPasswordReset(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(firebaseAuth(), email.trim());
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "auth/user-not-found" || code === "auth/invalid-email") return;
      throw err;
    }
  }

  async sendVerification(): Promise<void> {
    const user = firebaseAuth().currentUser;
    if (user && !user.emailVerified) await sendEmailVerification(user);
  }

  /** Erases the chronicle first, then the account — never the other way round,
   *  or the rules would lock us out of our own data mid-delete. */
  async deleteAccount(uid: string): Promise<void> {
    const db = firebaseDb();
    const [quests, deeds] = await Promise.all([
      getDocs(collection(db, "heroes", uid, "quests")),
      getDocs(collection(db, "heroes", uid, "deeds")),
    ]);

    const docs = [...quests.docs, ...deeds.docs];
    for (let i = 0; i < docs.length; i += 400) {
      const batch = writeBatch(db);
      docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await deleteDoc(doc(db, "heroes", uid));

    const user = firebaseAuth().currentUser;
    if (user) await deleteUser(user);
  }

  async signOut(): Promise<void> {
    await fbSignOut(firebaseAuth());
  }

  async idToken(): Promise<string | null> {
    return firebaseAuth().currentUser?.getIdToken() ?? null;
  }

  onAccountChange(cb: (account: Account | null) => void): () => void {
    return onAuthStateChanged(firebaseAuth(), (user) => cb(toAccount(user)));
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
    // Deterministic id: writing the same day twice overwrites instead of
    // duplicating the chronicle.
    await setDoc(doc(firebaseDb(), "heroes", uid, "deeds", deed.id), deed);
  }

  /* ---------------- public profiles ---------------- */

  async getProfile(code: string): Promise<ProfileCard | null> {
    const snap = await getDoc(doc(firebaseDb(), "profiles", code.toUpperCase()));
    return snap.exists() ? (snap.data() as ProfileCard) : null;
  }

  async getProfileByUid(uid: string): Promise<ProfileCard | null> {
    const snap = await getDocs(
      query(collection(firebaseDb(), "profiles"), where("uid", "==", uid), limit(1))
    );
    return snap.empty ? null : (snap.docs[0].data() as ProfileCard);
  }

  async getProfileByUsername(username: string): Promise<ProfileCard | null> {
    const snap = await getDoc(doc(firebaseDb(), "usernames", username));
    if (!snap.exists()) return null;
    const { uid } = snap.data() as { uid: string };
    // Resolved through the profile, which needs a signed-in reader. The
    // registry itself deliberately carries nothing worth stealing.
    return uid ? this.getProfileByUid(uid) : null;
  }

  async isUsernameFree(username: string): Promise<boolean> {
    const snap = await getDoc(doc(firebaseDb(), "usernames", username));
    return !snap.exists();
  }

  /**
   * The rules allow `create` on `usernames/{name}` but never `update`, so a
   * name that already exists rejects the write. That rejection *is* the
   * uniqueness guarantee — there is no check-then-write gap to lose.
   */
  async claimUsername(username: string, uid: string, previous: string | null) {
    const db = firebaseDb();
    try {
      await setDoc(doc(db, "usernames", username), { username, uid, at: Date.now() });
    } catch {
      return false; // taken
    }
    if (previous && previous !== username) {
      await deleteDoc(doc(db, "usernames", previous)).catch(() => {});
    }
    return true;
  }

  async putProfile(card: ProfileCard): Promise<void> {
    await setDoc(doc(firebaseDb(), "profiles", card.code), card);
  }

  /* ---------------- friends ---------------- */

  async listFriends(uid: string): Promise<Friendship[]> {
    const snap = await getDocs(
      query(collection(firebaseDb(), "friendships"), where("members", "array-contains", uid))
    );
    return snap.docs.map((d) => ({ ...(d.data() as Friendship), id: d.id }));
  }

  /**
   * Creates the pair document with both cards. Either side may create it —
   * knowing someone's friend code is the consent, the same way a fellowship
   * code is. Afterwards each side may only update its own card.
   */
  async addFriend(mine: ProfileCard, theirs: ProfileCard): Promise<void> {
    const id = pairId(mine.uid, theirs.uid);
    await setDoc(doc(firebaseDb(), "friendships", id), {
      id,
      members: [mine.uid, theirs.uid].sort(),
      createdAt: Date.now(),
      cards: { [mine.uid]: mine, [theirs.uid]: theirs },
    });
  }

  /**
   * The pair document holds a copy of each side's card. Without this the copy
   * made at "accept" would never change, and a friend would sit frozen on your
   * journey map at whatever progress they had the day you met.
   */
  async updateFriendCard(pairId: string, card: ProfileCard): Promise<void> {
    await updateDoc(doc(firebaseDb(), "friendships", pairId), {
      [`cards.${card.uid}`]: card,
    });
  }

  async removeFriend(id: string): Promise<void> {
    await deleteDoc(doc(firebaseDb(), "friendships", id));
  }

  async getBackdrop(uid: string, questId: string): Promise<Backdrop | null> {
    const snap = await getDoc(doc(firebaseDb(), "heroes", uid, "backdrops", questId));
    return snap.exists() ? (snap.data() as Backdrop) : null;
  }

  async putBackdrop(uid: string, questId: string, backdrop: Backdrop): Promise<void> {
    await setDoc(doc(firebaseDb(), "heroes", uid, "backdrops", questId), {
      questId,
      ...backdrop,
      at: Date.now(),
    });
  }

  async getSharedBackdrop(goalKey: string): Promise<Backdrop | null> {
    const snap = await getDoc(doc(firebaseDb(), "roadArt", goalKey));
    return snap.exists() ? (snap.data() as Backdrop) : null;
  }

  async putSharedBackdrop(goalKey: string, backdrop: Backdrop): Promise<void> {
    // Create-only by rule: the first hero to paint a road sets its picture,
    // and nobody can overwrite what everyone else already sees.
    await setDoc(doc(firebaseDb(), "roadArt", goalKey), {
      goalKey,
      ...backdrop,
      at: Date.now(),
    });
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

  subscribeFellowship(code: string, cb: (f: Fellowship | null) => void) {
    return onSnapshot(
      doc(firebaseDb(), "fellowships", code.toUpperCase()),
      (snap) => cb(snap.exists() ? (snap.data() as Fellowship) : null),
      (err) => {
        log.error("Fellowship stream dropped:", err);
      }
    );
  }
}
