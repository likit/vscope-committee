// Import the functions you need from the SDKs you need
import router from '../src/routes'
import { addDoc, collection, getDocs, getFirestore, limit, query, where } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { initializeApp } from "firebase/app";
import { browserLocalPersistence, getAuth, onAuthStateChanged, setPersistence, signOut } from "firebase/auth";
import { ToastProgrammatic as Toast } from 'buefy'

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBUXOBX9NzSligGSTc8_RnVGKL2o3N4UU4",
    authDomain: "vscope-committee.firebaseapp.com",
    projectId: "vscope-committee",
    storageBucket: "vscope-committee.firebasestorage.app",
    messagingSenderId: "681780314510",
    appId: "1:681780314510:web:4f22f434d1d274611124df",
    measurementId: "G-CDGV69M2FM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app)
const storage = getStorage(app)
const auth = getAuth(app)
const authPersistenceReady = setPersistence(auth, browserLocalPersistence).catch((error) => {
    console.error('Failed to set auth persistence:', error)
})

let authReadyResolve
let authReadySettled = false
let sawInitialAuthState = false

const authReady = new Promise((resolve) => {
    authReadyResolve = resolve
})

async function findCommitteeMember(user) {
    const userEmail = user.email
    if (!userEmail) {
        return null
    }

    const committeeQuery = query(
        collection(db, 'committee'),
        where('email', '==', userEmail),
        limit(1)
    )
    const committeeSnapshot = await getDocs(committeeQuery)
    console.log('[firebase] committee query by email:', userEmail, {
        empty: committeeSnapshot.empty,
        size: committeeSnapshot.size,
        docs: committeeSnapshot.docs.map((committeeDoc) => ({
            id: committeeDoc.id,
            data: committeeDoc.data(),
        })),
    })

    return committeeSnapshot.empty ? null : committeeSnapshot.docs[0]
}

onAuthStateChanged(auth, (user) => {
    if (!authReadySettled) {
        authReadySettled = true
        authReadyResolve()
    }

    if (!sawInitialAuthState && !user) {
        sawInitialAuthState = true
        return
    }

    sawInitialAuthState = true

    if (user) {
        findCommitteeMember(user)
            .then(async (committeeDoc) => {
                if (!committeeDoc) {
                    sessionStorage.removeItem('committee_member_doc_id')
                    sessionStorage.removeItem('google_signin_pending')
                    Toast.open({
                        message: 'Your Google account is not authorized.',
                        type: 'is-danger',
                    })
                    await signOut(auth)
                    return
                }

                sessionStorage.setItem('committee_member_doc_id', committeeDoc.id)

                Toast.open({
                    message: 'You have logged in.',
                    type: 'is-success',
                })
                console.log(user, 'User has signed in.')

                if (sessionStorage.getItem('google_signin_pending') === '1') {
                    addDoc(collection(db, 'logs'), {
                        email: user.email,
                        displayName: user.displayName,
                        loggedAt: new Date()
                    }).catch((error) => {
                        console.error('Failed to write login log:', error)
                    })
                    sessionStorage.removeItem('google_signin_pending')
                }

                console.log('Committee membership verified for:', user.email)

                if (router.currentRoute.name !== 'Index') {
                    router.replace({ name: 'Index' }).catch(() => {})
                }

            })
            .catch((error) => {
                console.error('Failed to verify committee membership:', error)
                Toast.open({
                    message: 'Could not verify committee access.',
                    type: 'is-danger',
                })
            })
    } else {
        console.log('User has signed out.')
        sessionStorage.removeItem('committee_member_doc_id')

        sessionStorage.removeItem('google_signin_pending')

        if (sawInitialAuthState) {
            Toast.open({
                message: 'You have logged out.',
                type: 'is-warning',
            })
        }

        if (router.currentRoute.name !== 'Main') {
            router.replace({ name: 'Main' }).catch(() => {})
        }
    }
});

export {
    storage,
    db,
    auth,
    authPersistenceReady,
    authReady
}
