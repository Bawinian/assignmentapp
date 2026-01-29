// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAwGrKfjgq1GLcdRqOveChRZAx1MRwjK5o",
  authDomain: "assignmentapp-9a102.firebaseapp.com",
  databaseURL: "https://assignmentapp-9a102-default-rtdb.firebaseio.com",
  projectId: "assignmentapp-9a102",
  storageBucket: "assignmentapp-9a102.firebasestorage.app",
  messagingSenderId: "245231355362",
  appId: "1:245231355362:web:6534b5b026ac630fbee5bb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getDatabase(app);