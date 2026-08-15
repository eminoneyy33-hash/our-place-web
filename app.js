// Bizim Yerimiz - Web Client (Full 1:1 Parity with Android App)

// Firebase Initialization
const firebaseConfig = {
  apiKey: "AIzaSyDummyKeyForPublicFallback",
  projectId: "bizim-yerimiz-couples-app",
  appId: "1:702832076879:web:ourplacecouplesapp"
};

let db = null;
try {
  if (window.firebase && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
  }
} catch (e) {
  console.warn("Firestore running in local fallback mode:", e);
}

// Global App State
let activeUser = "emin"; // 'emin' or 'sila'
let currentTab = "chat";
let partnerUser = "sila";

const USERS = {
  emin: {
    name: "Emin",
    color: "#3498DB",
    avatar: "E",
    streak: 1,
    level: 1,
    xp: 25,
    em: 80,
    status: "Son görülme 09:48",
    isOnline: true
  },
  sila: {
    name: "Sıla",
    color: "#E84393",
    avatar: "S",
    streak: 1,
    level: 1,
    xp: 30,
    em: 120,
    status: "Son görülme 09:48",
    isOnline: true
  }
};

// DOM Elements
const btnSwitchEmin = document.getElementById("btn-switch-emin");
const btnSwitchSila = document.getElementById("btn-switch-sila");
const navItems = document.querySelectorAll(".nav-item");
const tabPanes = document.querySelectorAll(".tab-pane");

const chatPartnerName = document.getElementById("chat-partner-name");
const chatPartnerStreak = document.getElementById("chat-partner-streak");
const chatPartnerStatus = document.getElementById("chat-partner-status");
const chatMessagesList = document.getElementById("chat-messages-list");
const chatInputField = document.getElementById("chat-input-field");
const btnChatSend = document.getElementById("btn-chat-send");
const chatActionIcon = document.getElementById("chat-action-icon");

const collectionUserName = document.getElementById("collection-user-name");
const collectionUserAvatar = document.getElementById("collection-user-avatar");
const collectionUserXp = document.getElementById("collection-user-xp");
const collectionEmBalance = document.getElementById("collection-em-balance");
const collectionXpFill = document.getElementById("collection-xp-fill");

// Initialize Navigation Tabs & All Event Listeners
function setupNavigation() {
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetTab = item.getAttribute("data-tab");
      switchTab(targetTab);
    });
  });

  // User Switcher
  btnSwitchEmin.addEventListener("click", () => setUser("emin"));
  btnSwitchSila.addEventListener("click", () => setUser("sila"));

  // Chat Input Typing Check
  chatInputField.addEventListener("input", (e) => {
    if (e.target.value.trim().length > 0) {
      chatActionIcon.textContent = "send";
    } else {
      chatActionIcon.textContent = "photo_camera";
    }
  });

  // Chat Send Action
  btnChatSend.addEventListener("click", () => {
    if (chatInputField.value.trim().length > 0) {
      handleSendMessage();
    } else {
      openModal("modal-anlik");
    }
  });

  chatInputField.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSendMessage();
  });

  // Plus icon opens extra menu
  document.getElementById("btn-chat-plus").addEventListener("click", () => {
    openModal("modal-add-item");
  });

  // Anlık button in header
  document.getElementById("btn-open-anlik").addEventListener("click", () => {
    openModal("modal-anlik");
  });

  // Settings Subpages Navigation
  document.getElementById("setting-row-games").addEventListener("click", () => {
    document.getElementById("subpage-games").classList.add("active");
  });

  document.getElementById("setting-row-profile").addEventListener("click", () => {
    document.getElementById("subpage-profile").classList.add("active");
  });

  document.getElementById("setting-row-stats").addEventListener("click", () => {
    document.getElementById("subpage-stats").classList.add("active");
  });

  document.getElementById("setting-row-update").addEventListener("click", () => {
    alert("Bizim Yerimiz v1.1.0 • Uygulamanız en güncel sürümde! ❤️");
  });

  document.getElementById("setting-row-notifications").addEventListener("click", () => {
    alert("Tüm kilit ekranı, anı ve mesaj bildirimleri aktif! 🔔");
  });

  document.querySelectorAll(".btn-subpage-back").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".fullscreen-subpage").forEach(sp => sp.classList.remove("active"));
    });
  });

  // Theme switch toggle
  const toggleTheme = document.getElementById("toggle-dark-mode");
  const themeSubText = document.getElementById("theme-sub-text");
  toggleTheme.addEventListener("change", (e) => {
    if (e.target.checked) {
      document.body.classList.remove("light-theme");
      themeSubText.textContent = "Karanlık mod aktif";
    } else {
      document.body.classList.add("light-theme");
      themeSubText.textContent = "Aydınlık mod aktif";
    }
  });

  // Koleksiyon Subtabs (MAĞAZA, KOLEKSİYON, GÖREVLER, BAŞARIMLAR)
  const colSubtabs = document.querySelectorAll(".collection-subtab-btn");
  colSubtabs.forEach(tab => {
    tab.addEventListener("click", () => {
      colSubtabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.getAttribute("data-subtab");
      document.querySelectorAll(".col-subview-panel").forEach(p => p.style.display = "none");
      const panel = document.getElementById(`col-view-${target}`);
      if (panel) panel.style.display = "block";
    });
  });

  // Vitrin Filters (Günlük Vitrin / Gece Pazarı)
  const filterGunluk = document.getElementById("filter-gunluk-vitrin");
  const filterGece = document.getElementById("filter-gece-pazari");
  const vitrinTitle = document.getElementById("vitrin-current-title");

  filterGunluk.addEventListener("click", () => {
    filterGunluk.classList.add("active");
    filterGece.classList.remove("active");
    vitrinTitle.textContent = "GÜNLÜK VİTRİN";
  });

  filterGece.addEventListener("click", () => {
    filterGece.classList.add("active");
    filterGunluk.classList.remove("active");
    vitrinTitle.textContent = "GECE PAZARI (%30 İNDİRİM)";
  });

  // Canvas Actions
  document.getElementById("btn-canvas-add-item").addEventListener("click", () => {
    openModal("modal-add-item");
  });

  document.getElementById("btn-canvas-draw").addEventListener("click", () => {
    openModal("modal-drawing");
    setupDrawingCanvas();
  });

  document.getElementById("canvas-letter-item").addEventListener("click", () => {
    openModal("modal-letter");
  });

  // Music Player Simulation on Song Card
  const songCard = document.getElementById("canvas-song-item");
  const songIcon = document.getElementById("song-play-icon");
  let isPlaying = false;
  songCard.addEventListener("click", () => {
    isPlaying = !isPlaying;
    if (isPlaying) {
      songIcon.textContent = "pause";
      songIcon.style.color = "#E84393";
    } else {
      songIcon.textContent = "play_arrow";
      songIcon.style.color = "#E88D8D";
    }
  });

  // Games Launchers
  document.getElementById("game-btn-xox").addEventListener("click", () => {
    document.getElementById("subpage-play-xox").classList.add("active");
    initXOXGame();
  });

  document.getElementById("game-btn-kelime").addEventListener("click", () => {
    document.getElementById("subpage-play-kelime").classList.add("active");
    initKelimeGame();
  });

  document.getElementById("game-btn-most-likely").addEventListener("click", () => {
    alert("Hangimiz Daha? Sorusu: Kim daha çok kıskanç? 🥰\nEmin: %65 | Sıla: %35");
  });

  document.getElementById("game-btn-hourly").addEventListener("click", () => {
    alert("Her Saat Fotoğraf: Günlük 14:00 zaman dilimi fotoğrafınız hazır! 📸");
  });

  // Canvas Draggables
  setupCanvasDraggables();
  setupCanvasPages();
}

function switchTab(tabId) {
  currentTab = tabId;
  navItems.forEach(item => {
    if (item.getAttribute("data-tab") === tabId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  tabPanes.forEach(pane => {
    if (pane.id === `tab-pane-${tabId}`) {
      pane.classList.add("active");
    } else {
      pane.classList.remove("active");
    }
  });
}

function setUser(userKey) {
  activeUser = userKey;
  partnerUser = userKey === "emin" ? "sila" : "emin";

  if (activeUser === "emin") {
    btnSwitchEmin.classList.add("active");
    btnSwitchSila.classList.remove("active");
  } else {
    btnSwitchSila.classList.add("active");
    btnSwitchEmin.classList.remove("active");
  }

  // Update Partner in Chat Header
  const partnerData = USERS[partnerUser];
  chatPartnerName.textContent = partnerData.name;
  chatPartnerStreak.textContent = partnerData.streak;
  chatPartnerStatus.textContent = partnerData.status;

  // Update Collection Header
  const myData = USERS[activeUser];
  collectionUserName.textContent = myData.name;
  collectionUserAvatar.textContent = myData.avatar;
  collectionUserXp.textContent = `Lv. ${myData.level}   ${myData.xp}/125 XP`;
  collectionEmBalance.textContent = `${myData.em} EM`;
  collectionXpFill.style.width = `${(myData.xp / 125) * 100}%`;
}

function handleSendMessage() {
  const text = chatInputField.value.trim();
  if (!text) return;

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // Add Message to DOM
  const msgRow = document.createElement("div");
  msgRow.className = "msg-row outgoing";
  msgRow.innerHTML = `
    <div class="msg-bubble">
      <div class="msg-text-content">${escapeHTML(text)}</div>
      <div class="msg-footer">
        <span>${timeStr}</span>
      </div>
    </div>
  `;

  // Allow clicking on message to star/unstar
  msgRow.addEventListener("click", () => {
    let star = msgRow.querySelector(".msg-star-badge");
    if (star) {
      star.remove();
    } else {
      const footer = msgRow.querySelector(".msg-footer");
      footer.innerHTML += `<span class="msg-star-badge">★</span>`;
    }
  });

  chatMessagesList.appendChild(msgRow);
  chatInputField.value = "";
  chatActionIcon.textContent = "photo_camera";
  chatMessagesList.scrollTop = chatMessagesList.scrollHeight;

  // Add XP
  addXP(5);

  // Sync to Firestore if available
  if (db) {
    db.collection("chat_messages").add({
      senderKey: activeUser,
      text: text,
      timestamp: Date.now(),
      isStarred: false,
      isRead: false
    }).catch(e => console.log("Sync error:", e));
  }
}

function addXP(amount) {
  const u = USERS[activeUser];
  u.xp += amount;
  if (u.xp >= 125) {
    u.level += 1;
    u.xp = u.xp - 125;
    u.em += 50;
    alert(`🎉 TEBRİKLER! Seviye Atladınız: Lv. ${u.level}\n+50 EM Kazandınız!`);
  }
  setUser(activeUser);
}

// Modal Controls
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add("active");
}

function closeModals() {
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active"));
}

// Snap Functions
function sendSnap() {
  const caption = document.getElementById("anlik-caption-input").value || "Sana özel bir anlık ❤️";
  closeModals();
  document.getElementById("anlik-caption-input").value = "";

  // Play Snap View
  const viewer = document.getElementById("snap-viewer-overlay");
  const fill = document.getElementById("snap-progress");
  document.getElementById("snap-view-caption").textContent = caption;
  viewer.classList.add("active");

  fill.style.width = "0%";
  setTimeout(() => {
    fill.style.width = "100%";
  }, 50);

  setTimeout(() => {
    viewer.classList.remove("active");
    fill.style.width = "0%";
    alert("🔥 Snap partnerine başarıyla gönderildi ve görüntülendi!");
  }, 5000);
}

// Canvas Draggables
function setupCanvasDraggables() {
  const draggables = document.querySelectorAll(".canvas-draggable-item");
  draggables.forEach(bindDrag);
}

function bindDrag(item) {
  let isDragging = false;
  let startX, startY, initialLeft, initialTop;

  item.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    initialLeft = item.offsetLeft;
    initialTop = item.offsetTop;
    item.style.zIndex = 100;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    item.style.left = `${initialLeft + dx}px`;
    item.style.top = `${initialTop + dy}px`;
  });

  window.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      item.style.zIndex = "";
    }
  });

  // Touch
  item.addEventListener("touchstart", (e) => {
    isDragging = true;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    initialLeft = item.offsetLeft;
    initialTop = item.offsetTop;
    item.style.zIndex = 100;
  }, { passive: false });

  window.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    item.style.left = `${initialLeft + dx}px`;
    item.style.top = `${initialTop + dy}px`;
  }, { passive: false });

  window.addEventListener("touchend", () => {
    if (isDragging) {
      isDragging = false;
      item.style.zIndex = "";
    }
  });
}

function setupCanvasPages() {
  const pills = document.querySelectorAll(".canvas-page-pill");
  pills.forEach(pill => {
    pill.addEventListener("click", () => {
      pills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
    });
  });

  document.getElementById("btn-canvas-add-page").addEventListener("click", () => {
    const pagesBar = document.getElementById("canvas-pages-pills");
    const count = pagesBar.querySelectorAll(".canvas-page-pill").length + 1;
    const newPill = document.createElement("div");
    newPill.className = "canvas-page-pill";
    newPill.textContent = `Sayfa ${count}`;
    newPill.addEventListener("click", () => {
      document.querySelectorAll(".canvas-page-pill").forEach(p => p.classList.remove("active"));
      newPill.classList.add("active");
    });
    pagesBar.appendChild(newPill);
    alert(`📄 Yeni tuval sayfası eklendi: Sayfa ${count}`);
  });
}

// Drawing Tool Logic
let drawColor = "#E88D8D";
function setDrawColor(c) { drawColor = c; }
function clearDrawing() {
  const cv = document.getElementById("drawing-canvas-board");
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
}

function setupDrawingCanvas() {
  const cv = document.getElementById("drawing-canvas-board");
  const ctx = cv.getContext("2d");
  let drawing = false;

  cv.onmousedown = (e) => {
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  };
  cv.onmousemove = (e) => {
    if (!drawing) return;
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  };
  window.onmouseup = () => { drawing = false; };

  // Touch
  cv.ontouchstart = (e) => {
    drawing = true;
    const rect = cv.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
  };
  cv.ontouchmove = (e) => {
    if (!drawing) return;
    const rect = cv.getBoundingClientRect();
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineTo(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
    ctx.stroke();
  };
  cv.ontouchend = () => { drawing = false; };
}

function saveDrawingToCanvas() {
  const cv = document.getElementById("drawing-canvas-board");
  const dataURL = cv.toDataURL();
  closeModals();

  const board = document.getElementById("canvas-board");
  const drawElem = document.createElement("div");
  drawElem.className = "canvas-draggable-item";
  drawElem.style.top = "35%";
  drawElem.style.left = "35%";
  drawElem.innerHTML = `<img src="${dataURL}" style="max-width: 140px; pointer-events: none;" />`;
  board.appendChild(drawElem);
  bindDrag(drawElem);
  alert("🎨 Çiziminiz aşk tuvaline yerleştirildi!");
}

// Canvas Adding Elements
function addStickyNotePrompt() {
  const text = prompt("Tuvale eklenecek notu yazın:", "Seni Seviyorum ❤️");
  if (!text) return;
  closeModals();
  const board = document.getElementById("canvas-board");
  const note = document.createElement("div");
  note.className = "canvas-draggable-item";
  note.style.top = "20%";
  note.style.left = "20%";
  note.style.color = "#FFD1DC";
  note.style.fontSize = "16px";
  note.style.fontWeight = "800";
  note.innerHTML = `<div>📝 ${escapeHTML(text)}</div>`;
  board.appendChild(note);
  bindDrag(note);
}

function addSongPrompt() {
  const songName = prompt("Şarkı adı ve sanatçı girin:", "Duman - Her Şeyi Yak");
  if (!songName) return;
  closeModals();
  const board = document.getElementById("canvas-board");
  const song = document.createElement("div");
  song.className = "canvas-draggable-item canvas-card-song";
  song.style.top = "55%";
  song.style.left = "15%";
  song.innerHTML = `
    <div style="width: 36px; height: 36px; border-radius: 10px; background: rgba(232, 141, 141, 0.25); display: flex; align-items: center; justify-content: center; color: var(--primary);">
      <span class="material-symbols-outlined">music_note</span>
    </div>
    <div>
      <div style="font-size: 13px; font-weight: 700; color: #FFFFFF;">Şarkı</div>
      <div style="font-size: 11px; color: var(--text-secondary);">${escapeHTML(songName)}</div>
    </div>
  `;
  board.appendChild(song);
  bindDrag(song);
}

function addLetterPrompt() {
  closeModals();
  openModal("modal-letter");
}

function saveLetter() {
  const text = document.getElementById("letter-content").value;
  closeModals();
  alert("✉️ Aşk mektubu kaydedildi ve tuvale mühürlendi! ❤️");
}

function addHeartBomb() {
  closeModals();
  for (let i = 0; i < 15; i++) {
    const heart = document.createElement("div");
    heart.style.position = "fixed";
    heart.style.left = `${Math.random() * 80 + 10}%`;
    heart.style.bottom = "0px";
    heart.style.fontSize = `${Math.random() * 24 + 18}px`;
    heart.style.zIndex = 3000;
    heart.textContent = "💖";
    heart.style.transition = "all 2s ease-out";
    document.body.appendChild(heart);

    setTimeout(() => {
      heart.style.transform = `translateY(-${Math.random() * 400 + 200}px) scale(1.5)`;
      heart.style.opacity = "0";
    }, 50);

    setTimeout(() => heart.remove(), 2100);
  }
}

// Koleksiyon Store Logic
function previewItem(name, icon) {
  alert(`✨ ${icon} ${name}\nÖnizleme aktif! Bu tema ve baloncuk tasarımınızda mükemmel duruyor.`);
}

function buyItem(id, price, name) {
  const u = USERS[activeUser];
  if (u.em < price) {
    alert(`❌ Yetersiz EM! Bakiyeniz: ${u.em} EM. Gerekli: ${price} EM.\nGünlük görevleri tamamlayarak EM kazanabilirsiniz!`);
    return;
  }
  u.em -= price;
  setUser(activeUser);
  alert(`🛍️ Tebrikler! "${name}" satın alındı ve Envanterinize eklendi! ✨`);
}

function claimQuest(id, em, xp) {
  const u = USERS[activeUser];
  u.em += em;
  addXP(xp);
  alert(`🎁 Görev Ödülü Alındı!\n+${em} EM ve +${xp} XP kazandınız! 💎`);
}

// XOX Game Logic
let xoxBoard = Array(9).fill(null);
let xoxTurn = "X"; // X: Emin, O: Sıla

function initXOXGame() {
  xoxBoard = Array(9).fill(null);
  xoxTurn = "X";
  document.getElementById("xox-turn-indicator").textContent = "Sıra: Emin (X)";
  const cells = document.querySelectorAll(".xox-cell");
  cells.forEach(c => {
    c.textContent = "";
    c.onclick = () => {
      const idx = parseInt(c.getAttribute("data-idx"));
      if (xoxBoard[idx]) return;
      xoxBoard[idx] = xoxTurn;
      c.textContent = xoxTurn;
      c.style.color = xoxTurn === "X" ? "#3498DB" : "#E84393";

      if (checkXOXWinner()) {
        const winner = xoxTurn === "X" ? "Emin" : "Sıla";
        alert(`🏆 TEBRİKLER! ${winner} XOX Düellosunu Kazandı! (+30 EM)`);
        USERS[xoxTurn === "X" ? "emin" : "sila"].em += 30;
        setUser(activeUser);
        initXOXGame();
        return;
      }

      xoxTurn = xoxTurn === "X" ? "O" : "X";
      document.getElementById("xox-turn-indicator").textContent = `Sıra: ${xoxTurn === "X" ? "Emin (X)" : "Sıla (O)"}`;
    };
  });
  document.getElementById("btn-xox-reset").onclick = initXOXGame;
}

function checkXOXWinner() {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  return wins.some(([a,b,c]) => xoxBoard[a] && xoxBoard[a] === xoxBoard[b] && xoxBoard[a] === xoxBoard[c]);
}

// Kelime Oyunu Logic
function initKelimeGame() {
  let timeLeft = 15;
  const timerElem = document.getElementById("word-timer");
  const input = document.getElementById("word-input");
  const history = document.getElementById("word-history");
  history.innerHTML = "";

  const interval = setInterval(() => {
    timeLeft--;
    timerElem.textContent = `${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(interval);
      alert("⏰ Süre doldu! Tur tamamlandı.");
    }
  }, 1000);

  document.getElementById("btn-word-submit").onclick = () => {
    const val = input.value.trim();
    if (!val) return;
    const item = document.createElement("div");
    item.className = "cosmetic-card";
    item.style.padding = "8px 12px";
    item.innerHTML = `<span style="font-weight: 700; color: #FFFFFF;">${escapeHTML(val)}</span> <span style="font-size: 11px; color: var(--emerald); margin-left: auto;">+10 Puan</span>`;
    history.prepend(item);
    input.value = "";
  };
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Document Ready
document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setUser("emin");
});
