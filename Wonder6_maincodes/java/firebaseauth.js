import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCnWhWjXV_aUR3V1coE1fPmJ1UEhA7m0dc",
  authDomain: "wonder6-7cc49.firebaseapp.com",
  projectId: "wonder6-7cc49",
  storageBucket: "wonder6-7cc49.firebasestorage.app",
  messagingSenderId: "478265573233",
  appId: "1:478265573233:web:62941c5256a2bf46d280d0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const $ = (id) => document.getElementById(id);
const show = (text) => { if ($("message")) $("message").textContent = text; };

const friendlyErrors = {
  "auth/email-already-in-use": "That email is already registered.",
  "auth/invalid-email": "Please enter a valid email.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/missing-password": "Please enter a password.",
  "auth/operation-not-allowed": "Enable Email/Password in the Firebase Console.",
  "auth/too-many-requests": "Too many attempts. Try again later."
};
const errText = (err) => friendlyErrors[err.code] || err.code;

$("signupBtn")?.addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(auth, $("email").value.trim(), $("password").value);
    show("Account created.");
  } catch (err) { show(errText(err)); }
});

$("loginBtn")?.addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value);
    show("Logged in.");
  } catch (err) { show(errText(err)); }
});

$("resetBtn")?.addEventListener("click", async () => {
  try {
    await sendPasswordResetEmail(auth, $("email").value.trim());
    show("Password reset email sent.");
  } catch (err) { show(errText(err)); }
});

$("logoutBtn")?.addEventListener("click", async () => {
  await signOut(auth);
  show("Logged out.");
});

onAuthStateChanged(auth, (user) => {
  if ($("authForm")) $("authForm").hidden = !!user;
  if ($("userPanel")) $("userPanel").hidden = !user;
  if (user && $("userEmail")) $("userEmail").textContent = user.email;
});