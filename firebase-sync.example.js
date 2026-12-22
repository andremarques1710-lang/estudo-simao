/*
 * Exemplo pronto para ligar a sincronização em tempo real com Firebase Auth + Firestore
 * quando decidires publicar o Estudo do Simão no Google Cloud.
 *
 * Basta adicionar o Firebase SDK (modular v10+) e substituir o hook `window.claude.use('db')`
 * pelo adaptador abaixo — toda a lógica de `merge(a, b)` e `save()` já está preparada!
 */

/*
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';

export function initCloudSync(firebaseConfig, { getState, setState, merge, renderAll, setSync }) {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  let userRef = null;
  let synced = false;

  onAuthStateChanged(auth, (user) => {
    if (!user) {
      setSync('Inicia sessão com Google para sincronizar entre telemóvel e computador.');
      return;
    }
    userRef = doc(db, 'familias', user.uid, 'progresso', 'simao');
    onSnapshot(userRef, (snap) => {
      if (snap.exists()) {
        const merged = merge(snap.data(), getState());
        setState(merged);
      }
      synced = true;
      setSync('Sincronizado em tempo real na cloud.');
      renderAll();
    });
  });

  return {
    signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
    push: (state) => (userRef && synced ? setDoc(userRef, state, { merge: true }) : Promise.resolve())
  };
}
*/
