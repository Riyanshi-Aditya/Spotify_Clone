/* ========== script.js ========== */
/* This file contains the interactive logic:
   - Render track list & queue
   - Simulated play/pause/next/prev
   - Progress bar update (simulated time)
   - Simple search filtering
*/

/* ---------- Dummy data (replace with real songs or audio URLs) ---------- */

let audio = new Audio();
audio.volume = 1; // ensure full volume

const songs = [
  {
    id: 1,
    title: "Die With A Smile",
    artist: "Lady Gaga, Bruno Mars",
    duration: 251,
    url: "songs/DieWithASmile.mp3",
  },
  {
    id: 2,
    title: "Dilbar Mere",
    artist: "Kishor Kumar, Anette",
    duration: 268,
    url: "songs/dilbarMere.mp3",
  },
  {
    id: 3,
    title: "Guzarish",
    artist: "Javed Ali",
    duration: 327,
    url: "songs/Guzarish.mp3",
  },
  {
    id: 4,
    title: "Har Funn Maula",
    artist: "Tanishk Bagchi, Vishal Dadlani",
    duration: 247,
    url: "songs/HarFunnMaula.mp3",
  },
  {
    id: 5,
    title: "Jee Le Zaraa",
    artist: "Vishal Dadlani",
    duration: 215,
    url: "songs/JeeLeZaraa.mp3",
  },
  {
    id: 6,
    title: "Kya Khoob Lagti Ho",
    artist: "Mukesh, Kanchan",
    duration: 239,
    url: "songs/kyaKhoobLagtiHo.mp3",
  },
  {
    id: 7,
    title: "Likhe Jo Khat Tujhe",
    artist: "Mohammed Rafi",
    duration: 273,
    url: "songs/LikheJoKhatTujhe.mp3",
  },
  {
    id: 8,
    title: "Neele Neele Ambar Par",
    artist: "Kishor Kumar",
    duration: 320,
    url: "songs/NeeleNeeleAmbar.mp3",
  },
  {
    id: 9,
    title: "Pehli Dafa",
    artist: "Atif Aslam",
    duration: 298,
    url: "songs/PehliDafa.mp3",
  },
  {
    id: 10,
    title: "Perfect",
    artist: "Ed Sheeran",
    duration: 263,
    url: "songs/Perfect.mp3",
  },
  {
    id: 11,
    title: "Photograph",
    artist: "Ed Sheeran",
    duration: 258,
    url: "songs/photograph.mp3",
  },
];

/* ---------- State ---------- */
let currentIndex = null; // index in `songs` of currently playing track
let isPlaying = false; // play/pause state
let currentTime = 0; // current time (seconds) in the playing track (simulated)
let progressInterval = null;

/* ---------- DOM elements ---------- */
const tracksList = document.getElementById("tracksList");
const queueList = document.getElementById("queueList");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playerCover = document.getElementById("playerCover");
const playPauseBtn = document.getElementById("playPauseBtn");
const progressFill = document.getElementById("progressFill");
const curTimeEl = document.getElementById("curTime");
const durTimeEl = document.getElementById("durTime");
const searchInput = document.getElementById("searchInput");

/* ---------- Helper: format seconds to M:SS ---------- */
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

/* ---------- Render track list ----------
   Each track shows index, title, artist/album, duration and a small play button.
*/
function renderTracks(list) {
  tracksList.innerHTML = ""; // clear previous
  list.forEach((t, i) => {
    const tr = document.createElement("div");
    tr.className = "track";

    // inner structure - using accessible content and a play button with data-id
    tr.innerHTML = `
      <div class="idx">${i + 1}</div>
      <div class="meta">
        <div class="title">${t.title}</div>
        <div class="sub">${t.artist} </div>
      </div>
      <div class="time">${formatTime(t.duration)}</div>
      <div class="actions"><button class="btn small play-btn" data-id="${
        t.id
      }">▶</button></div>
    `;
    tracksList.appendChild(tr);
  });

  // attach click handlers to play buttons
  document.querySelectorAll(".play-btn").forEach((btn) => {
    btn.onclick = (e) => {
      const id = +e.currentTarget.dataset.id;
      playSongById(id);
    };
  });
}

/* ---------- Render right-side queue (simple top 4) ---------- */
function renderQueue() {
  queueList.innerHTML = "";
  songs.slice(0, 4).forEach((s) => {
    const item = document.createElement("div");
    item.className = "queue-item";
    item.innerHTML = `
      <div style="width:40px;height:40px;border-radius:6px;background:linear-gradient(135deg,#4e54c8,#8f94fb)"></div>
      <div style="flex:1">
        ${s.title}
        <div style="font-size:12px;color:#9a9a9a">${s.artist}</div>
      </div>
    `;
    queueList.appendChild(item);
  });
}

/* ---------- Play logic (simulated timers) ---------- */
/* Set currentIndex to the song id and start playing from 0 */
function playSongById(id) {
  const idx = songs.findIndex((s) => s.id === id);
  if (idx === -1) return;

  const s = songs[idx];
  if (!s.url) {
    alert("Audio file missing for this song!");
    return;
  }

  currentIndex = idx;
  currentTime = 0;
  isPlaying = true;

  // Set audio source and play
  audio.src = s.url;
  audio.play();

  // Update UI
  updatePlayerUI();

  // Start progress interval
  startProgress();
}

/* Update player UI (title, artist, cover, durations, play button text) */
function updatePlayerUI() {
  if (currentIndex === null) {
    playerTitle.textContent = "No track";
    playerArtist.textContent = "—";
    playerCover.textContent = "AL";
    durTimeEl.textContent = "0:00";
    curTimeEl.textContent = "0:00";
    progressFill.style.width = "0%";
    playPauseBtn.textContent = "▶";
    return;
  }
  const s = songs[currentIndex];
  playerTitle.textContent = s.title;
  playerArtist.textContent = s.artist;
  playerCover.textContent = s.title
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("");
  durTimeEl.textContent = formatTime(s.duration);
  playPauseBtn.textContent = isPlaying ? "⏸" : "▶";
}

/* Start simulated progress interval (1 second ticks) */
function startProgress() {
  clearInterval(progressInterval);
  progressInterval = setInterval(() => {
    if (!isPlaying) return;
    if (currentIndex === null) return;
    currentTime += 1;
    const dur = songs[currentIndex].duration;
    if (currentTime >= dur) {
      nextTrack();
      return;
    }
    const pct = (currentTime / dur) * 100;
    progressFill.style.width = pct + "%";
    curTimeEl.textContent = formatTime(currentTime);
  }, 1000);
}

/* Toggle pause/play. If nothing loaded, start first song. */
function pausePlayToggle() {
  if (currentIndex === null) {
    playSongById(songs[0].id);
    return;
  }

  if (isPlaying) {
    audio.pause();
  } else {
    audio.play();
  }

  isPlaying = !isPlaying;
  playPauseBtn.textContent = isPlaying ? "⏸" : "▶";
}

/* Prev / Next logic (wrap around) */
function prevTrack() {
  if (currentIndex === null) return;
  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  const s = songs[currentIndex];
  if (!s.url) return;
  audio.src = s.url;
  audio.play();
  isPlaying = true;
  currentTime = 0;
  updatePlayerUI();
}
function nextTrack() {
  if (currentIndex === null) return;
  currentIndex = (currentIndex + 1) % songs.length;
  const s = songs[currentIndex];
  if (!s.url) return;
  audio.src = s.url;
  audio.play();
  isPlaying = true;
  currentTime = 0;
  updatePlayerUI();
}

/* ---------- Search (client-side filter) ---------- */
function applySearch(q) {
  q = q.trim().toLowerCase();
  if (!q) {
    renderTracks(songs);
    return;
  }
  const filtered = songs.filter((s) =>
    (s.title + s.artist).toLowerCase().includes(q)
  );
  renderTracks(filtered);
}

/* ---------- Event bindings ---------- */
playPauseBtn.onclick = () => pausePlayToggle();
document.getElementById("prevBtn").onclick = () => prevTrack();
document.getElementById("nextBtn").onclick = () => nextTrack();
document.getElementById("shuffleBtn").onclick = () =>
  alert("Shuffle: simulated");
document.getElementById("repeatBtn").onclick = () => alert("Repeat: simulated");

searchInput.oninput = (e) => applySearch(e.target.value);

/* Click on progress bar to seek (simulated, updates currentTime) */
document.getElementById("progressBar").onclick = (e) => {
  if (currentIndex === null) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const pct = Math.max(0, Math.min(1, x / rect.width)); // clamp 0..1
  currentTime = Math.floor(pct * songs[currentIndex].duration);
  progressFill.style.width = pct * 100 + "%";
  curTimeEl.textContent = formatTime(currentTime);
};

/* ---------- Initialize UI on load ---------- */
renderTracks(songs);
renderQueue();
updatePlayerUI();
startProgress(); // starts interval but only increments when isPlaying artist = true
// 🎧 Volume Control Logic
const volumeRange = document.getElementById("volumeRange");
volumeRange.oninput = (e) => {
  audio.volume = e.target.value;
};
