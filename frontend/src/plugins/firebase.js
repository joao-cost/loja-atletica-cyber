import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const googleHabilitado = !!config.apiKey

const auth = googleHabilitado ? getAuth(initializeApp(config)) : null

// Abre a janela do Google e devolve o token que a API vai conferir
export const obterTokenGoogle = async () => {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })

  const resultado = await signInWithPopup(auth, provider)
  const idToken = await resultado.user.getIdToken()
  await signOut(auth) // a sessão passa a ser controlada pelo JWT da aplicação
  return idToken
}
