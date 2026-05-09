/* =============================================
   Firebase Configuration & Initialization
   ============================================= */

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyALbCyiDIverI8nmBdHrZzrwIqnIxMiSHk",
  authDomain: "tjoeunjj-57df0.firebaseapp.com",
  projectId: "tjoeunjj-57df0",
  storageBucket: "tjoeunjj-57df0.firebasestorage.app",
  messagingSenderId: "13789690406",
  appId: "1:13789690406:web:4543d9b24feb6af21384e7",
  measurementId: "G-TNGF4P60X8"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firestore reference
const firestore = firebase.firestore();

// Auth reference & Google provider
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = 'dbl63a16d';
const CLOUDINARY_UPLOAD_PRESET = 'tjoeunj';
const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
