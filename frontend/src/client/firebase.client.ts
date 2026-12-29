import { initializeApp } from "firebase/app";
import { connectDatabaseEmulator, getDatabase } from "firebase/database"
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth } from "firebase/auth"



const firebaseConfig = {
    apiKey: import.meta.env.FIREBASE_API_KEY,
    authDomain: "v-authentication-7050.firebaseapp.com",
    databaseURL: "https://v-authentication-7050-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "v-authentication-7050",
    storageBucket: "v-authentication-7050.firebasestorage.app",
    messagingSenderId: "1073189565524",
    appId: "1:1073189565524:web:d947d644b13431ce32a9c1",
    measurementId: "G-HFFBP25JT7"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
});

if (import.meta.env.VITE_USE_EMULATORS === "true") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectDatabaseEmulator(db, "127.0.0.1", 9000);
}

export { db, auth }