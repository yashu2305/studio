// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "student-nest-d7t9k",
  appId: "1:592748241921:web:776d6f28926a0aef8a8c00",
  storageBucket: "student-nest-d7t9k.firebasestorage.app",
  apiKey: "AIzaSyCT0CgVJqxLub74wjLMglfB1BISFqqdmXs",
  authDomain: "student-nest-d7t9k.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "592748241921"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
