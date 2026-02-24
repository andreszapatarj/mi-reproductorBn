// =============================
// 1) Playlist "estática"
//    (pon tus mp3 en la misma carpeta y cambia los nombres)
// =============================
const tracks = [
  // Ejemplo:
   { title: "Afuego lento", artist: "Jazus", src: "musica/cancion1.mp3" },
   { title: "Dame más", artist: "Jazus", src: "musica/cancion2.mp3" },
   { title: "goosebumps ft. Kendrick Lamar", artist: "Travis Scott", src: "musica/cancion3.mp3" },
   { title: "FE!N", artist: "Travis Scott", src: "musica/cancion4.mp3" },
   { title: "SICKO MODE", artist: "Travis Scott ft Drake", src: "musica/cancion5.mp3" },
   { title: "Life Is Good", artist: "Future ft Travis Scott ", src: "musica/cancion6.mp3" }


];

// =============================
// Estado
// =============================
let currentIndex = -1;
let isPlaying = false;

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const seek = document.getElementById("seek");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");

const volume = document.getElementById("volume");
const rate = document.getElementById("rate");

const playlistEl = document.getElementById("playlist");
const titleEl = document.getElementById("trackTitle");
const artistEl = document.getElementById("trackArtist");
const fileInput = document.getElementById("fileInput");

// =============================
// Helpers
// =============================
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function setActiveTrack() {
  [...playlistEl.querySelectorAll(".track")].forEach((li, idx) => {
    li.classList.toggle("active", idx === currentIndex);
  });
}

function updateMeta(track) {
  titleEl.textContent = track?.title ?? "Selecciona una canción";
  artistEl.textContent = track?.artist ?? "—";
}

// =============================
// Render playlist
// =============================
function renderPlaylist() {
  playlistEl.innerHTML = "";

  if (tracks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "track";
    empty.style.cursor = "default";
    empty.innerHTML = `
      <div class="name">
        <strong>No hay canciones cargadas</strong>
        <span>Agrega MP3 con el botón “+ Agregar MP3” o edita tracks en script.js</span>
      </div>
      <span class="badge">vacío</span>
    `;
    playlistEl.appendChild(empty);
    return;
  }

  tracks.forEach((t, idx) => {
    const li = document.createElement("li");
    li.className = "track";
    li.innerHTML = `
      <div class="name">
        <strong>${t.title}</strong>
        <span>${t.artist}</span>
      </div>
      <span class="badge">▶</span>
    `;
    li.addEventListener("click", () => loadTrack(idx, true));
    playlistEl.appendChild(li);
  });

  setActiveTrack();
}

renderPlaylist();

// =============================
// Cargar / reproducir
// =============================
function loadTrack(index, autoplay = false) {
  if (index < 0 || index >= tracks.length) return;

  currentIndex = index;
  const track = tracks[currentIndex];

  audio.src = track.src;
  audio.load();

  updateMeta(track);
  setActiveTrack();

  // Reseteo UI
  seek.value = 0;
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";

  if (autoplay) {
    play();
  } else {
    pause();
  }
}

async function play() {
  if (currentIndex === -1 && tracks.length > 0) {
    loadTrack(0, false);
  }
  try {
    await audio.play();
    isPlaying = true;
    playBtn.textContent = "⏸";
  } catch (e) {
    // En iOS puede fallar si no hay interacción del usuario
    console.warn("No se pudo reproducir:", e);
  }
}

function pause() {
  audio.pause();
  isPlaying = false;
  playBtn.textContent = "▶️";
}

function togglePlay() {
  if (isPlaying) pause();
  else play();
}

// =============================
// Controles
// =============================
playBtn.addEventListener("click", togglePlay);

prevBtn.addEventListener("click", () => {
  if (tracks.length === 0) return;
  const next = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
  loadTrack(next, true);
});

nextBtn.addEventListener("click", () => {
  if (tracks.length === 0) return;
  const next = currentIndex >= tracks.length - 1 ? 0 : currentIndex + 1;
  loadTrack(next, true);
});

// =============================
// Progreso / Seek
// =============================
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  currentTimeEl.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    const pct = (audio.currentTime / audio.duration) * 100;
    seek.value = pct;
  }
});

seek.addEventListener("input", () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const pct = Number(seek.value);
  audio.currentTime = (pct / 100) * audio.duration;
});

// Auto siguiente al terminar
audio.addEventListener("ended", () => {
  if (tracks.length === 0) return;
  const next = currentIndex >= tracks.length - 1 ? 0 : currentIndex + 1;
  loadTrack(next, true);
});

// =============================
// Volumen / velocidad
// =============================
audio.volume = Number(volume.value);
volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
});

rate.addEventListener("change", () => {
  audio.playbackRate = Number(rate.value);
});

// =============================
// Agregar archivos (File Input)
// Nota: esto crea URLs temporales (no “sube” nada)
// =============================
fileInput.addEventListener("change", () => {
  const files = [...fileInput.files];
  if (files.length === 0) return;

  for (const f of files) {
    const url = URL.createObjectURL(f);
    const name = f.name.replace(/\.[^/.]+$/, ""); // sin extensión
    tracks.push({
      title: name,
      artist: "Local",
      src: url
    });
  }

  renderPlaylist();

  // Si no hay canción seleccionada, carga la primera
  if (currentIndex === -1 && tracks.length > 0) {
    loadTrack(0, false);
  }

  // Reset input para permitir volver a elegir el mismo archivo
  fileInput.value = "";
});