const video = document.getElementById("video");
const countdownText = document.getElementById("countdown");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");
const filterSelect = document.getElementById("filter");

let currentShot = 0;
let inProgress = false;
let currentFilter = "none";

function applyFilter() {
  currentFilter = filterSelect.value;
  video.style.filter = currentFilter;
}

async function setupCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    video.srcObject = stream;
  } catch (error) {
    countdownText.innerText = "Mohon izinkan kamera dulu ya ";
    console.error("Camera access error", error);
  }
}

function resetSession() {
  currentShot = 0;
  inProgress = false;
  countdownText.innerText = "Siap untuk foto?";
  startBtn.disabled = false;
  resetBtn.disabled = true;
  downloadBtn.disabled = true;
  for (let i = 1; i <= 4; i++) {
    const c = document.getElementById("c" + i);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
  }
  const finalCtx = document.getElementById("finalCanvas").getContext("2d");
  finalCtx.clearRect(0, 0, finalCtx.canvas.width, finalCtx.canvas.height);
}

function startSession() {
  if (inProgress) return;
  inProgress = true;
  currentShot = 0;
  startBtn.disabled = true;
  resetBtn.disabled = true;
  downloadBtn.disabled = true;
  takeNextPhoto();
}

function takeNextPhoto() {
  if (currentShot >= 4) {
    countdownText.innerText = "Selesai! Semua foto sudah diambil ";
    inProgress = false;
    resetBtn.disabled = false;
    downloadBtn.disabled = false;
    return;
  }

  let count = 3;
  countdownText.innerText = `Foto ke ${currentShot + 1} dalam ${count}...`;

  const interval = setInterval(() => {
    count -= 1;
    if (count > 0) {
      countdownText.innerText = `Foto ke ${currentShot + 1} dalam ${count}...`;
    }

    if (count <= 0) {
      clearInterval(interval);
      capturePhoto(currentShot + 1);
      currentShot += 1;
      countdownText.innerText = "Cheese! ";
      setTimeout(() => takeNextPhoto(), 1000);
    }
  }, 1000);
}

function capturePhoto(index) {
  const canvas = document.getElementById("c" + index);
  const ctx = canvas.getContext("2d");
  ctx.filter = currentFilter;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  ctx.filter = "none";
}

function downloadPhoto() {
  if (currentShot < 4) {
    countdownText.innerText = "Ambil semua 4 foto dulu ya ";
    return;
  }

  const finalCanvas = document.getElementById("finalCanvas");
  const ctx = finalCanvas.getContext("2d");
  const layout = document.getElementById("layout").value;
  const bgColor = document.getElementById("bg").value;

  const srcWidth = 280;
  const srcHeight = 210;
  const aspect = srcWidth / srcHeight; // 4/3

  if (layout === "strip") {
    const outputWidth = 360;
    const photoWidth = outputWidth - 40;
    const photoHeight = Math.round(photoWidth / aspect);
    const padding = 20;
    const totalHeight = padding + (photoHeight + padding) * 4;

    finalCanvas.width = outputWidth;
    finalCanvas.height = totalHeight;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(10, 10, finalCanvas.width - 20, finalCanvas.height - 20);

    for (let i = 0; i < 4; i++) {
      const src = document.getElementById("c" + (i + 1));
      ctx.drawImage(
        src,
        20,
        padding + i * (photoHeight + padding),
        photoWidth,
        photoHeight,
      );
    }
  } else {
    const cols = 2;
    const rows = 2;
    const outputWidth = 720;
    const cellWidth = Math.floor((outputWidth - 3 * 20) / cols);
    const cellHeight = Math.round(cellWidth / aspect);
    const outputHeight = 20 + (cellHeight + 20) * rows;

    finalCanvas.width = outputWidth;
    finalCanvas.height = outputHeight;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    for (let i = 0; i < 4; i++) {
      const src = document.getElementById("c" + (i + 1));
      const x = 20 + (i % cols) * (cellWidth + 20);
      const y = 20 + Math.floor(i / cols) * (cellHeight + 20);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(x - 3, y - 3, cellWidth + 6, cellHeight + 6);
      ctx.drawImage(src, x, y, cellWidth, cellHeight);
    }
  }

  ctx.fillStyle = "#ad4684";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText(
    finalCanvas.width / 2,
    finalCanvas.height - 22,
  );

  const link = document.createElement("a");
  link.download = "photobooth_cute.png";
  link.href = finalCanvas.toDataURL("image/png");
  link.click();
}

setupCamera();
resetSession();
