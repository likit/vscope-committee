// Import the functions you need from the SDKs you need
import router from '../src/routes'
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { ToastProgrammatic as Toast } from 'buefy'

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyAOq_ej_YvUa_SMXiHt9HeFpVYCDph0BBs",
    authDomain: "virtual-microscope-beta.firebaseapp.com",
    projectId: "virtual-microscope-beta",
    storageBucket: "virtual-microscope-beta.appspot.com",
    messagingSenderId: "951825524060",
    appId: "1:951825524060:web:3257e6053c90f8a8528d99",
    measurementId: "${config.measurementId}"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app)
const storage = getStorage(app)
const auth = getAuth(app)

onAuthStateChanged(auth, (user) => {
    if (user) {
        Toast.open({
            message: 'You have logged in.',
            type: 'is-success',
        })
        console.log(user, 'User has signed in.')
    } else {
        console.log('User has signed out.')
        Toast.open({
            message: 'You have logged out.',
            type: 'is-warning',
        })
        router.push({ name: 'Main' })
    }
});

export {
    storage,
    db,
    auth
}