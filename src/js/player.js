const audio = document.getElementById("bgAudio");
const playerCard = document.getElementById("playerCard");
const coverShowcase = document.getElementById("coverShowcase");
const playBtn = document.getElementById("playBtn");
const playIcon = document.getElementById("playIcon");
const restartBtn = document.getElementById("restartBtn");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const currentTimeEl = document.getElementById("currentTime");
const durationTimeEl = document.getElementById("durationTime");
const volumeSlider = document.getElementById("volumeSlider");
const muteBtn = document.getElementById("muteBtn");

const lyricPrevEl = document.getElementById("lyricPrev");
const lyricCurrentEl = document.getElementById("lyricCurrent");
const lyricNextEl = document.getElementById("lyricNext");

const lyricsData = [
  { time: 0.0, end: 1.0, text: "♪ ♪ ♪" },
  { time: 1.0, end: 4.1, text: "На математике Саня внимательно" },
  { time: 4.1, end: 7.3, text: "Смотрит на доску и не говорит" },
  { time: 7.3, end: 10.6, text: "Хвалит училка так Саню старательно" },
  { time: 10.6, end: 13.9, text: "Саня примером классу служит" },
  { time: 13.9, end: 17.2, text: "Но только не знает Марья Ивановна" },
  { time: 17.2, end: 20.6, text: "Почему Саня молчит и молчит" },
  { time: 20.6, end: 23.8, text: "Саня..." },
  { time: 23.8, end: 27.4, text: "Саня на матише" },
  { time: 27.4, end: 30.8, text: "Саня не может иначе" },
  { time: 30.8, end: 34.1, text: "Саня хочет быть как мы" },
  { time: 34.1, end: 37.5, text: "Саня ночами не спит и плачет" },
  { time: 37.5, end: 41.3, text: "Саня хочет любви" },
  { time: 41.3, end: 44.5, text: "Саня пытался стать лучше не раз" },
  { time: 44.5, end: 47.8, text: "Саня книжки читал и уроки учил" },
  { time: 47.8, end: 51.1, text: "Саня хотел, чтоб дружил с ним весь класс" },
  { time: 51.1, end: 54.6, text: "Только к Сане никто так и не подходил" },
  { time: 54.6, end: 57.9, text: "Саня не может понять, в чём проблема" },
  { time: 57.9, end: 61.2, text: "Про Саню забыли все и везде" },
  { time: 61.2, end: 64.5, text: "Саня не может нести это бремя" },
  { time: 64.5, end: 67.8, text: "Единственный выход нашёл..." },
  { time: 67.8, end: 71.2, text: "Саня не может иначе" },
  { time: 71.2, end: 74.5, text: "Саня хочет быть как мы" },
  { time: 74.5, end: 77.9, text: "Саня ночами не спит и плачет" },
  { time: 77.9, end: 81.4, text: "Саня хочет любви!" },
  { time: 81.4, end: 96.0, text: "♪ Проигрыш ♪" },
];

let lastLyricIndex = -1;
let wordSpans = [];
let wordWeights = [];
let animationFrameId = null;

function triggerLineAnimation(element) {
  element.classList.remove("is-entering");
  void element.offsetWidth;
  element.classList.add("is-entering");
}

function updateLyrics(currentTime) {
  let activeIndex = 0;
  for (let i = 0; i < lyricsData.length; i++) {
    if (currentTime >= lyricsData[i].time) {
      activeIndex = i;
    } else {
      break;
    }
  }

  if (activeIndex !== lastLyricIndex) {
    lastLyricIndex = activeIndex;
    lyricPrevEl.textContent =
      activeIndex > 0 ? lyricsData[activeIndex - 1].text : "♪ ♪ ♪";
    lyricNextEl.textContent =
      activeIndex < lyricsData.length - 1
        ? lyricsData[activeIndex + 1].text
        : "♪ Конец трека ♪";

    const words = lyricsData[activeIndex].text.split(" ");
    lyricCurrentEl.innerHTML = words
      .map((w) => `<span class="karaoke-word">${w}</span>`)
      .join(" ");
    wordSpans = lyricCurrentEl.querySelectorAll(".karaoke-word");

    triggerLineAnimation(lyricPrevEl);
    triggerLineAnimation(lyricCurrentEl);
    triggerLineAnimation(lyricNextEl);

    const lengths = words.map((w) =>
      Math.max(2, w.replace(/[^а-яА-Яa-zA-Z0-9]/g, "").length),
    );
    const totalLength = lengths.reduce((sum, len) => sum + len, 0);
    let cumulative = 0;
    wordWeights = lengths.map((len) => {
      const startRatio = cumulative / totalLength;
      cumulative += len;
      const endRatio = cumulative / totalLength;
      return { startRatio, endRatio };
    });
  }

  if (wordSpans.length > 0) {
    const lineStart = lyricsData[activeIndex].time;
    const lineEnd = lyricsData[activeIndex].end;
    const lineDuration = Math.max(0.2, lineEnd - lineStart);
    const lineProgress = Math.min(
      1,
      Math.max(0, (currentTime - lineStart) / lineDuration),
    );

    wordSpans.forEach((span, idx) => {
      const { startRatio, endRatio } = wordWeights[idx];
      if (lineProgress >= endRatio) {
        span.classList.add("is-sung");
        span.classList.remove("is-current");
      } else if (lineProgress >= startRatio) {
        span.classList.add("is-current");
        span.classList.remove("is-sung");
      } else {
        span.classList.remove("is-current", "is-sung");
      }
    });
  }
}

function syncLoop() {
  if (!audio.paused) {
    const percent = (audio.currentTime / audio.duration) * 100 || 0;
    progressFill.style.width = `${percent}%`;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    updateLyrics(audio.currentTime);
    animationFrameId = requestAnimationFrame(syncLoop);
  }
}

audio.volume = 0.8;

function formatTime(sec) {
  if (isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

playBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play();
    playerCard.classList.add("is-playing");
    coverShowcase?.classList.add("is-playing");
    playIcon.textContent = "❚❚";
    cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(syncLoop);
  } else {
    audio.pause();
    playerCard.classList.remove("is-playing");
    coverShowcase?.classList.remove("is-playing");
    playIcon.textContent = "▶";
    cancelAnimationFrame(animationFrameId);
  }
});

restartBtn.addEventListener("click", () => {
  audio.currentTime = 0;
  lastLyricIndex = -1;
  updateLyrics(0);
  audio.play();
  playerCard.classList.add("is-playing");
  coverShowcase?.classList.add("is-playing");
  playIcon.textContent = "❚❚";

  cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(syncLoop);

  restartBtn.classList.remove("is-spinning");
  void restartBtn.offsetWidth;
  restartBtn.classList.add("is-spinning");
});

audio.addEventListener("loadedmetadata", () => {
  durationTimeEl.textContent = formatTime(audio.duration);
});

progressBar.addEventListener("click", (e) => {
  const rect = progressBar.getBoundingClientRect();
  if (audio.duration) {
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
    progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    lastLyricIndex = -1;
    updateLyrics(audio.currentTime);
  }
});

volumeSlider.addEventListener("input", (e) => {
  audio.volume = e.target.value;
  audio.muted = false;
  muteBtn.textContent = audio.volume == 0 ? "🔇" : "🔊";
});

muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteBtn.textContent = audio.muted || audio.volume == 0 ? "🔇" : "🔊";
});

audio.addEventListener("ended", () => {
  cancelAnimationFrame(animationFrameId);
  playerCard.classList.remove("is-playing");
  coverShowcase?.classList.remove("is-playing");
  playIcon.textContent = "▶";
  progressFill.style.width = "0%";
  lastLyricIndex = -1;
});

/* --- Интерактивный 3D-наклон и блик на обложке --- */
const coverFrame = document.getElementById("coverFrame");
const coverGlare = document.getElementById("coverGlare");

if (coverShowcase && coverFrame) {
  coverShowcase.addEventListener("mousemove", (e) => {
    const rect = coverShowcase.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;

    coverFrame.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.04)`;

    if (coverGlare) {
      const percentX = (x / rect.width) * 100;
      const percentY = (y / rect.height) * 100;
      coverGlare.style.background = `radial-gradient(circle at ${percentX}% ${percentY}%, rgba(255, 255, 255, 0.35) 0%, transparent 65%)`;
      coverGlare.style.opacity = "1";
    }
  });

  coverShowcase.addEventListener("mouseleave", () => {
    coverFrame.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    if (coverGlare) {
      coverGlare.style.opacity = "0";
    }
  });
}

/* --- Эффект падающего красно-белого дождя на фоне --- */
const rainCanvas = document.getElementById("rainCanvas");
if (rainCanvas) {
  const ctx = rainCanvas.getContext("2d");
  let drops = [];

  function resizeRain() {
    rainCanvas.width = window.innerWidth;
    rainCanvas.height = window.innerHeight;
  }

  function createDrops() {
    const count = Math.floor(window.innerWidth / 9);
    drops = Array.from({ length: count }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * rainCanvas.width,
        y: Math.random() * rainCanvas.height,
        length: 5 + depth * 10,
        speed: 1.5 + depth * 2.7,
        baseWind: -0.3 + (Math.random() - 0.5) * 0.9,
        swayAmp: 0.2 + Math.random() * 0.5,
        swaySpeed: 0.01 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.1 + depth * 0.22,
        width: 0.7 + depth * 0.7,
        isRed: Math.random() > 0.65,
      };
    });
  }

  function drawRain() {
    ctx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);

    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.phase += d.swaySpeed;

      const currentWind = d.baseWind + Math.sin(d.phase) * d.swayAmp;
      const color = d.isRed
        ? `rgba(255, 30, 56, ${d.opacity})`
        : `rgba(255, 255, 255, ${d.opacity})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + currentWind * 2.2, d.y + d.length);
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 4;
      ctx.lineWidth = d.width;
      ctx.lineCap = "round";
      ctx.stroke();
      d.x += currentWind;
      d.y += d.speed;
      if (d.y > rainCanvas.height) {
        d.y = -d.length;
        d.x = Math.random() * rainCanvas.width;
      } else if (d.x < -20) {
        d.x = rainCanvas.width + 10;
      } else if (d.x > rainCanvas.width + 20) {
        d.x = -10;
      }
    }
    requestAnimationFrame(drawRain);
  }
  window.addEventListener("resize", () => {
    resizeRain();
    createDrops();
  });
  resizeRain();
  createDrops();
  drawRain();
}
