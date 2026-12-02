import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider, signInWithPopup, signInAnonymously, signOut } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0758786889",
  appId: "1:339694963546:web:1e2110425c7c814d5f8163",
  apiKey: "AIzaSyDnAJlhRxCVA58CDehVuz6bWrMJJpFSiuY",
  authDomain: "gen-lang-client-0758786889.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-6dc25c98-ee99-403d-a5c8-d55ec270cb05",
  storageBucket: "gen-lang-client-0758786889.firebasestorage.app",
  messagingSenderId: "339694963546",
  measurementId: ""
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId || "(default)");
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

export { signInWithPopup, signInAnonymously, signOut };

