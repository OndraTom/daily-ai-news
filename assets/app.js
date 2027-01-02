// Daily AI news: the mobile menu and the audio player. Without JavaScript the native audio
// controls show instead and the menu button is not needed (the nav links are in the menu only
// on narrow screens, which then fall back to the footer and the archive).
(() => {
  const button = document.querySelector(".menu-button");
  const menu = document.getElementById("menu");
  if (button && menu) {
    const setOpen = (open) => {
      menu.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    button.addEventListener("click", () => setOpen(menu.hidden));
    menu.querySelector(".menu-backdrop").addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  }

  const player = document.querySelector(".player");
  if (!player) return;
  const audio = player.querySelector("audio");
  const play = player.querySelector(".play");
  const seek = player.querySelector(".seek");
  const now = player.querySelector(".t-now");
  const total = player.querySelector(".t-total");
  const speed = player.querySelector(".speed");
  const speeds = [1, 1.25, 1.5, 1.75, 2, 0.75];
  const key = "daily-ai-news:" + location.pathname.replace(/index\.html$/, "") + ":" + audio.getAttribute("src");
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  let seeking = false;

  const paint = () => {
    const duration = audio.duration || Number(seek.max) || 0;
    if (!seeking) seek.value = audio.currentTime;
    seek.style.setProperty("--progress", duration ? `${(seek.value / duration) * 100}%` : "0%");
    now.textContent = fmt(Number(seek.value));
  };

  const savedRate = Number(localStorage.getItem("daily-ai-news:rate")) || 1;
  const setRate = (rate) => {
    audio.playbackRate = rate;
    speed.textContent = `${rate}×`;
    localStorage.setItem("daily-ai-news:rate", String(rate));
  };
  setRate(savedRate);

  const resume = Number(localStorage.getItem(key)) || 0;
  if (resume > 5) {
    seek.value = resume;
    paint();
  }

  play.addEventListener("click", () => {
    if (audio.paused) {
      if (resume > 5 && audio.currentTime === 0) audio.currentTime = resume;
      audio.play();
    } else {
      audio.pause();
    }
  });
  speed.addEventListener("click", () => setRate(speeds[(speeds.indexOf(audio.playbackRate) + 1) % speeds.length] || 1));
  seek.addEventListener("input", () => {
    seeking = true;
    paint();
  });
  seek.addEventListener("change", () => {
    audio.currentTime = Number(seek.value);
    seeking = false;
  });
  audio.addEventListener("play", () => {
    player.classList.add("playing");
    play.setAttribute("aria-label", "Pause");
  });
  audio.addEventListener("pause", () => {
    player.classList.remove("playing");
    play.setAttribute("aria-label", "Play");
    localStorage.setItem(key, String(audio.currentTime));
  });
  audio.addEventListener("ended", () => localStorage.removeItem(key));
  audio.addEventListener("loadedmetadata", () => {
    seek.max = Math.round(audio.duration);
    total.textContent = fmt(audio.duration);
    paint();
  });
  let lastSave = 0;
  audio.addEventListener("timeupdate", () => {
    paint();
    if (Date.now() - lastSave > 5000) {
      lastSave = Date.now();
      localStorage.setItem(key, String(audio.currentTime));
    }
  });

  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: player.dataset.title,
      artist: "Daily AI news",
      artwork: [{ src: player.dataset.artwork, sizes: "1400x1400", type: "image/png" }],
    });
    navigator.mediaSession.setActionHandler("seekbackward", () => (audio.currentTime = Math.max(0, audio.currentTime - 15)));
    navigator.mediaSession.setActionHandler("seekforward", () => (audio.currentTime = audio.currentTime + 30));
  }
})();
