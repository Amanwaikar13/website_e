/* ============================================================
   EVERYTHING YOU MIGHT WANT TO PERSONALISE LIVES IN THIS FILE
   ============================================================ */
window.STORY = {
  name: "Piku",

  // Optional: put your song at music/song.mp3 (or change the path).
  // If the file is missing, a soft built-in music-box melody plays instead.
  music: "music/song.mp3",

  // Welcome scene
  welcome: {
    title: "Hi Piku",
    lines: [
      "I made something for you…",
      "every photo, every word,",
      "a little piece of my heart. ❤️",
    ],
  },

  // Photo story: one unique compliment per photo.
  // Put photos in the photos/ folder. Portrait photos (4:5 or 3:4) look best.
  // fit: "contain" never crops (blurred fill behind). Use "cover" + position
  //      (e.g. "center 30%") if you prefer the photo to fill the frame.
  photos: [
  { src: "photos/piku-1.jpeg", compliment: "Tujhe haste hue dekhta hoon na, shayad hi maine kabhi itni sundar ladki dekhi ho. Your smile makes you 100 times more beautiful. ❤️" },

  { src: "photos/piku-2.jpeg", compliment: "Pata hai, teri ek smile mera poora din achha bana sakti hai. Itni pyaari smile kaise hai yaar? 🥹" },

  { src: "photos/piku-3.jpeg", compliment: "Teri aankhon mein kuch toh alag hi baat hai. Ek baar dekhta hoon toh nazar hatane ka mann hi nahi karta. ❤️" },

  { src: "photos/piku-5.jpeg", compliment: "Tu simple si bhi hoti hai na, tab bhi itni beautiful lagti hai. Tujhe special dikhne ke liye kuch karne ki zaroorat hi nahi. 🌸" },

  { src: "photos/piku-4.jpeg", compliment: "Teri hasi sunke na, automatically mere face pe bhi smile aa jaati hai. Keep smiling like this, Piku. 💗" },

  { src: "photos/piku-6.jpeg", compliment: "Sach bolun toh, stars bhi tere saamne thode फीके lagte honge. Tu sach mein bahut sundar hai. ✨" },

  { src: "photos/piku-11.jpeg", compliment: "Koi bhi camera teri asli beauty capture nahi kar sakta. Tu real life mein aur bhi zyada beautiful lagti hai. 🥰" },

  { src: "photos/piku-8.jpeg", compliment: "Duniya mein itne saare log hain, par pata nahi kyun, mera dil tujhe hi itna special maanta hai. ❤️" },

  { src: "photos/piku-9.jpeg", compliment: "Tere saath bitaya hua har chhota moment bhi ek beautiful memory ban jaata hai. 🌷" },

  { src: "photos/piku-10.jpeg", compliment: "Pata nahi kaise, par teri presence se sab kuch thoda aur achha lagne lagta hai. 💕" },

  { src: "photos/piku-12.jpeg", compliment: "Bas itna kehna hai, Piku... tu mere liye hamesha bahut special rahegi. Stay happy and keep smiling. 🥹❤️" },
  ],
  secondsPerPhoto: 8,

  // First-love message, shown stanza by stanza, line by line.
  message: [
    ["Piku,", "before you, I never knew a heart could feel this full."],
    ["You came into my life so quietly,", "and suddenly everything had colour."],
    ["You are my first love —", "the first thought of my mornings,", "the last smile of my nights."],
    ["I don't need a perfect world.", "I just need you in it."],
    ["Thank you for being you.", "I love you, Piku. ❤️"],
  ],

  galleryTitle: "Our little memories",
  galleryCaption: "Every picture of you is my favourite one.",

  // Second-to-last page: a request full of love (shown line by line)
  request: [
    { // page 1
      heading: "Piku…",
      lines: [
        "You are the first girl I truly met, and you are my first love.",
        "I just love you so, so much.",
      ],
    },
    { // page 2
      lines: [
        "Today suhagraat is here… but all I have is you, you are my everything, my love, my life, my world.",
        "So I request you — let's enjoy a little bit together, just for today.",
        "Isse aage kuch nahi hoga, sachme… 🤞",
      ],
      signature: "Ye Hamare Bich he Rehega ...Hamesha I Promise 🤞❤️",
    },
  ],

  // Last page
  deal: {
    title: "You show me, I will show you…",
    line: "a little secret, only between us two forever 🙈💕",
    button: "Deal 🤝",
    agreed: "Deal done! 🤝💞 I love you, Piku 😘",
    buttonAgain: "Pakka deal 🤝❤️",
  },
};
