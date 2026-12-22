/* === Estudo do Simão v3.3 — Real-Time Firebase Auth + Firestore Sync === */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCt0p5EuI_g6Td9uKLNrBYUHclqSaZLDxs",
  authDomain: "estudo-simao-f8d94.firebaseapp.com",
  projectId: "estudo-simao-f8d94",
  storageBucket: "estudo-simao-f8d94.firebasestorage.app",
  messagingSenderId: "305730162399",
  appId: "1:305730162399:web:e6f8dc8f2ae43c844c636a"
};

try {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  let unsubSnap = null;
  let userRef = null;
  let synced = false;
  let currentUser = null;
  let pushTimer = null;
  let lastSavedHash = '';

  const bridge = () => window.__estudoApp || null;

  function notifyUI(status, detail = '') {
    const b = bridge();
    if (b && b.onCloudStatus) b.onCloudStatus({ status, detail, user: currentUser });
  }

  function cleanJson(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  async function pushNow() {
    const b = bridge();
    if (!b || !userRef || !synced) return;
    try {
      const snap = cleanJson(b.getState());
      const h = JSON.stringify(snap);
      if (h === lastSavedHash) return;
      lastSavedHash = h;
      snap._updatedAt = Date.now();
      await setDoc(userRef, snap);
      notifyUI('synced', 'Guardado na cloud agora mesmo');
    } catch (err) {
      console.error('Firestore write error:', err);
      const code = (err && err.code) || '';
      if (code === 'permission-denied') {
        notifyUI('error', 'Sem permissão no Firestore — confirma se publicaste as Regras.');
      } else {
        notifyUI('offline', 'Sem ligação — guardado neste aparelho; sincroniza quando voltar a net.');
      }
    }
  }

  function schedulePush() {
    if (!userRef || !synced) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushNow, 400);
  }

  function attachListener(user) {
    if (unsubSnap) { unsubSnap(); unsubSnap = null; }
    synced = false;
    userRef = doc(db, 'familias', user.uid, 'progresso', 'simao');
    notifyUI('connecting', 'A sincronizar...');

    unsubSnap = onSnapshot(userRef, (snap) => {
      const b = bridge();
      if (!b) return;
      const serverData = snap.exists() ? snap.data() : null;
      if (!synced) {
        synced = true;
        if (serverData) {
          const merged = b.mergeRemote(serverData);
          lastSavedHash = JSON.stringify(cleanJson(merged));
          // Se o local tinha dados mais novos, envia o resultado fundido para a cloud
          const mergedCopy = cleanJson(merged);
          mergedCopy._updatedAt = Date.now();
          setDoc(userRef, mergedCopy).catch(() => {});
        } else {
          // Primeira vez: enviar o estado local atual para a cloud
          pushNow();
        }
        notifyUI('synced', 'Sincronizado em tempo real');
        return;
      }
      if (serverData && !snap.metadata.hasPendingWrites) {
        const cleanServer = cleanJson(serverData);
        delete cleanServer._updatedAt;
        const incomingHash = JSON.stringify(cleanServer);
        if (incomingHash !== lastSavedHash) {
          lastSavedHash = incomingHash;
          b.applyRemote(cleanServer);
          notifyUI('synced', 'Atualizado a partir do outro dispositivo');
        }
      }
    }, (err) => {
      console.error('Firestore snapshot error:', err);
      const code = (err && err.code) || '';
      if (code === 'permission-denied') {
        notifyUI('error', 'Permissão negada no Firestore — confirma as Regras em Firebase → Firestore → Regras.');
      } else {
        notifyUI('offline', 'Offline — os dados continuam guardados neste aparelho.');
      }
    });
  }

  // Tratar regresso de signInWithRedirect (telemóveis/PWA)
  getRedirectResult(auth).catch((err) => {
    if (err && err.code) console.warn('Redirect sign-in note:', err.code);
  });

  onAuthStateChanged(auth, (user) => {
    currentUser = user || null;
    if (user) {
      attachListener(user);
    } else {
      if (unsubSnap) { unsubSnap(); unsubSnap = null; }
      userRef = null;
      synced = false;
      notifyUI('signed_out', 'Inicia sessão com Google para sincronizar entre telemóveis.');
    }
  });

  window.__cloudSync = {
    async signIn() {
      notifyUI('connecting', 'A abrir login Google...');
      try {
        await signInWithPopup(auth, provider);
      } catch (err) {
        const code = (err && err.code) || '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          await signInWithRedirect(auth, provider);
        } else if (code === 'auth/unauthorized-domain') {
          notifyUI('error', 'Domínio não autorizado — adiciona andremarques1710-lang.github.io em Firebase → Authentication → Definições → Domínios autorizados.');
        } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
          notifyUI('error', 'Não foi possível iniciar sessão (' + (code || 'erro') + ').');
        } else {
          notifyUI('signed_out', 'Início de sessão cancelado.');
        }
      }
    },
    async signOut() {
      if (unsubSnap) { unsubSnap(); unsubSnap = null; }
      userRef = null; synced = false;
      await signOut(auth);
      notifyUI('signed_out', 'Sessão terminada.');
    },
    push: schedulePush,
    pushNow,
    getUser: () => currentUser
  };
} catch (err) {
  console.warn('Cloud sync unavailable (offline):', err);
}
