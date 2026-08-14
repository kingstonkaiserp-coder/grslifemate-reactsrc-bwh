// firebase-config.js
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyCaZPWzhjCmKuiuBmYm6YiHmAyVpYCKaZ4",
  authDomain: "grsystems-2bbbb.firebaseapp.com",
  projectId: "grsystems-2bbbb",
  storageBucket: "grsystems-2bbbb.firebasestorage.app",
  messagingSenderId: "583763161165",
  appId: "1:583763161165:web:b3613afd0d76e36c74ec04",
  measurementId: "G-HH29GTV7GFY"
};

const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

export { messaging, getToken, onMessage };


// // firebase-config.js
// import { initializeApp } from "firebase/app";
// import { getMessaging, getToken, onMessage, isSupported } from "firebase/messaging";

// const firebaseConfig = {
//   apiKey: "AIzaSyCaZPWzhjCmKuiuBmYm6YiHmAyVpYCKaZ4",
//   authDomain: "grsystems-2bbbb.firebaseapp.com",
//   projectId: "grsystems-2bbbb",
//   storageBucket: "grsystems-2bbbb.firebasestorage.app",
//   messagingSenderId: "583763161165",
//   appId: "1:583763161165:web:b3613afd0d76e36c74ec04",
//   measurementId: "G-HH29GTV7GFY"
// };

// const firebaseApp = initializeApp(firebaseConfig);
// let messaging = null;
// isSupported().then((supported) => {
//   if (supported) {
//     messaging = getMessaging(firebaseApp);
//   } else {
//     console.warn("Firebase messaging is not supported in this browser.");
//   }
// });
// // const messaging = getMessaging(firebaseApp);

// export { messaging, getToken, onMessage };