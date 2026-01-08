importScripts("https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js");

firebase.initializeApp({
  apiKey: "AIzaSyCmmltkZv0n4l_O809s0_8Nx1BpKBldg3Y",
  projectId: "notification-93f29",
  messagingSenderId: "934279104100",
  appId: "1:934279104100:web:3e6a03794bf9538c188171",
});

const messaging = firebase.messaging();
