import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Para conferir o token do Google basta o id do projeto: não precisa de chave privada
const projectId = process.env.FIREBASE_PROJECT_ID;
const app = projectId ? initializeApp({ projectId }) : null;

export const googleConfigurado = () => !!app;

// lança erro se a assinatura, o projeto ou a validade não conferirem
export const verificarTokenGoogle = (idToken) => getAuth(app).verifyIdToken(idToken);
