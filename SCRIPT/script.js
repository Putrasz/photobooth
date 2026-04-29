const video       = document.getElementById("video");
const countdownEl = document.getElementById("countdown");
const startBtn    = document.getElementById("startBtn");
const resetBtn    = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");
const flashEl     = document.getElementById("flash");

let currentShot   = 0;
let inProgress    = false;
let currentFilter = "none";
let currentLayout = "strip";
let currentBg     = "#fff0f8";

/* ── Camera setup ── */
async function setupCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = stream;
  } catch (err) {
    countdownEl.innerText = "Mohon izinkan akses kamera ya 🙏";
    console.error("Camera error:", err);
  }
}

/* ── Filter pills ── */
document.getElementById("filterPills").addEventListener("click", e => {
  const pill = e.target.closest(".pill");
  if (!pill) return;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  pill.classList.add("active");
  currentFilter = pill.dataset.filter;
  video.style.filter = currentFilter === "none" ? "" : currentFilter;
});

/* ── Layout toggle ── */
document.getElementById("layoutToggle").addEventListener("click", e => {
  const btn = e.target.closest(".toggle-btn");
  if (!btn) return;
  document.querySelectorAll(".toggle-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  currentLayout = btn.dataset.value;
});

/* ── BG swatches ── */
document.getElementById("bgSwatches").addEventListener("click", e => {
  const sw = e.target.closest(".swatch");
  if (!sw) return;
  document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
  sw.classList.add("active");
  currentBg = sw.dataset.color;
});

/* ── Reset ── */
function resetSession() {
  currentShot  = 0;
  inProgress   = false;
  countdownEl.innerText = "Siap untuk foto?";
  startBtn.disabled    = false;
  resetBtn.disabled    = true;
  downloadBtn.disabled = true;

  for (let i = 1; i <= 4; i++) {
    const c   = document.getElementById("c" + i);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    document.getElementById("slot" + i).classList.remove("captured");
    document.getElementById("dot" + i).className = "dot";
  }

  const fc = document.getElementById("finalCanvas");
  fc.getContext("2d").clearRect(0, 0, fc.width, fc.height);
}

/* ── Start ── */
function startSession() {
  if (inProgress) return;
  inProgress   = true;
  currentShot  = 0;
  startBtn.disabled    = true;
  resetBtn.disabled    = true;
  downloadBtn.disabled = true;
  takeNextPhoto();
}

/* ── Countdown & shoot ── */
function takeNextPhoto() {
  if (currentShot >= 4) {
    countdownEl.innerText = "Selesai! Semua foto sudah diambil ✨";
    inProgress   = false;
    resetBtn.disabled    = false;
    downloadBtn.disabled = false;
    buildFinalCanvas();
    return;
  }

  const dotEl = document.getElementById("dot" + (currentShot + 1));
  dotEl.classList.add("active");

  let count = 3;
  countdownEl.innerText = `Foto ke-${currentShot + 1}  •  ${count}`;

  const interval = setInterval(() => {
    count -= 1;
    if (count > 0) {
      countdownEl.innerText = `Foto ke-${currentShot + 1}  •  ${count}`;
    }
    if (count <= 0) {
      clearInterval(interval);
      capturePhoto(currentShot + 1);
      dotEl.classList.remove("active");
      dotEl.classList.add("done");
      document.getElementById("slot" + (currentShot + 1)).classList.add("captured");
      currentShot += 1;
      countdownEl.innerText = "Cheese! 📸";
      setTimeout(() => takeNextPhoto(), 900);
    }
  }, 1000);
}

/* ── Capture single frame ── */
function capturePhoto(index) {
  const canvas = document.getElementById("c" + index);
  const ctx    = canvas.getContext("2d");
  ctx.filter   = currentFilter === "none" ? "none" : currentFilter;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  ctx.filter   = "none";

  // Flash effect
  flashEl.classList.add("active");
  setTimeout(() => flashEl.classList.remove("active"), 350);
}

/* ── Build final composite ── */
function buildFinalCanvas() {
  const finalCanvas = document.getElementById("finalCanvas");
  const ctx         = finalCanvas.getContext("2d");
  const aspect      = 280 / 210; // 4:3

  if (currentLayout === "strip") {
    const W = 380, pad = 20;
    const photoW = W - pad * 2;
    const photoH = Math.round(photoW / aspect);
    const H = pad + (photoH + pad) * 4 + 40;

    finalCanvas.width  = W;
    finalCanvas.height = H;

    ctx.fillStyle = currentBg;
    ctx.fillRect(0, 0, W, H);

    // Inner white card
    roundRect(ctx, 10, 10, W - 20, H - 20, 16, "rgba(255,255,255,0.7)");

    for (let i = 0; i < 4; i++) {
      const src = document.getElementById("c" + (i + 1));
      const y   = pad + i * (photoH + pad);
      ctx.save();
      roundedImage(ctx, src, pad, y, photoW, photoH, 10);
      ctx.restore();
    }

    // Watermark
    ctx.fillStyle = "rgba(180, 80, 140, 0.55)";
    ctx.font      = "italic bold 15px 'Georgia', serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ photobooth ✦", W / 2, H - 14);

  } else {
    const W = 740, pad = 20;
    const cellW = Math.floor((W - 3 * pad) / 2);
    const cellH = Math.round(cellW / aspect);
    const H = pad + (cellH + pad) * 2 + 36;

    finalCanvas.width  = W;
    finalCanvas.height = H;

    ctx.fillStyle = currentBg;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 4; i++) {
      const src = document.getElementById("c" + (i + 1));
      const x   = pad + (i % 2) * (cellW + pad);
      const y   = pad + Math.floor(i / 2) * (cellH + pad);
      ctx.save();
      roundedImage(ctx, src, x, y, cellW, cellH, 12);
      ctx.restore();
    }

    ctx.fillStyle = "rgba(180, 80, 140, 0.55)";
    ctx.font      = "italic bold 18px 'Georgia', serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ photobooth ✦", W / 2, H - 12);
  }
}

/* ── Helpers for rounded images ── */
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function roundedImage(ctx, img, x, y, w, h, r) {
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
}

/* ── Download ── */
function downloadPhoto() {
  if (currentShot < 4) {
    countdownEl.innerText = "Ambil semua 4 foto dulu ya 📷";
    return;
  }
  buildFinalCanvas();
  setTimeout(() => {
    const link    = document.createElement("a");
    link.download = "photobooth_cute.png";
    link.href     = document.getElementById("finalCanvas").toDataURL("image/png");
    link.click();
  }, 80);
}

/* ── Init ── */
setupCamera();
resetSession();
