const IMAGE_FOLDER = "images/";
const TOTAL_MOMENTS = 20;

const moments = Array.from({ length: TOTAL_MOMENTS }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return {
    id: i + 1,
    name: `Moment ${num}`,
    src: `${IMAGE_FOLDER}moment-${num}.jpg`,
    clicks: 0
  };
});

let userName = "";
let selectedEmoji = "🐘";
let queue = [];
let currentChamp = null;
let currentChallenger = null;
let round = 1;
const totalRounds = TOTAL_MOMENTS - 1;

const screenIntro = document.getElementById('screen-intro');
const screenPicker = document.getElementById('screen-picker');
const screenResult = document.getElementById('screen-result');

const nameInput = document.getElementById('username-input');
const nameError = document.getElementById('name-error');
const emojiButtons = document.querySelectorAll('.emoji-btn');
const startBtn = document.getElementById('start-btn');

const roundCounter = document.getElementById('round-counter');
const progressFill = document.getElementById('progress-fill');

const cardLeft = document.getElementById('card-left');
const cardRight = document.getElementById('card-right');
const imgLeft = document.getElementById('img-left');
const imgRight = document.getElementById('img-right');

function preloadUpcoming() {
  const targets = [currentChamp, currentChallenger, queue[0], queue[1]].filter(Boolean);
  targets.forEach((m) => {
    const img = new Image();
    img.decoding = "async";
    img.src = m.src;
  });
}

function attachImageFallback(imgElement, momentObj) {
  imgElement.onerror = () => {
    if (!momentObj.src.endsWith('.png') && !imgElement.dataset.triedPng) {
      imgElement.dataset.triedPng = "1";
      imgElement.src = momentObj.src.replace(/\.jpg$/i, '.png');
    } else if (!imgElement.dataset.triedUpperJpg) {
      imgElement.dataset.triedUpperJpg = "1";
      imgElement.src = momentObj.src.replace(/\.jpg$/i, '.JPG');
    }
  };
}

nameInput.addEventListener('input', () => {
  if (nameInput.value.trim().length > 0) {
    nameInput.classList.remove('error');
    nameError.classList.add('hidden');
  }
});

emojiButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    emojiButtons.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedEmoji = btn.dataset.emoji;
  });
});

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

startBtn.addEventListener('click', () => {
  const typedName = nameInput.value.trim();
  if (!typedName) {
    nameInput.classList.add('error');
    nameError.classList.remove('hidden');
    nameInput.focus();
    return;
  }

  userName = typedName;
  nameInput.classList.remove('error');
  nameError.classList.add('hidden');

  moments.forEach(m => m.clicks = 0);
  queue = shuffle(moments);
  round = 1;

  currentChamp = queue.shift();
  currentChallenger = queue.shift();

  screenIntro.classList.add('hidden');
  screenPicker.classList.remove('hidden');
  renderMatch();
});

function renderMatch() {
  roundCounter.textContent = `Round ${round} of ${totalRounds}`;
  progressFill.style.width = `${(round / totalRounds) * 100}%`;

  imgLeft.dataset.triedPng = "";
  imgLeft.dataset.triedUpperJpg = "";
  imgRight.dataset.triedPng = "";
  imgRight.dataset.triedUpperJpg = "";

  attachImageFallback(imgLeft, currentChamp);
  attachImageFallback(imgRight, currentChallenger);

  imgLeft.src = currentChamp.src;
  imgRight.src = currentChallenger.src;

  preloadUpcoming();
}

function handleChoice(winner) {
  winner.clicks += 1;

  if (queue.length > 0) {
    currentChamp = winner;
    currentChallenger = queue.shift();
    round += 1;
    renderMatch();
  } else {
    showResult(winner);
  }
}

cardLeft.addEventListener('click', () => handleChoice(currentChamp));
cardRight.addEventListener('click', () => handleChoice(currentChallenger));

function showResult(top1Moment) {
  screenPicker.classList.add('hidden');
  screenResult.classList.remove('hidden');

  document.getElementById('display-name').textContent = userName;
  document.getElementById('display-emoji').textContent = selectedEmoji;

  const runnersUp = moments
    .filter(m => m.id !== top1Moment.id)
    .sort((a, b) => b.clicks - a.clicks || a.id - b.id);

  const top2Moment = runnersUp[0];
  const top3Moment = runnersUp[1];

  const t1 = document.getElementById('top1-img');
  const t2 = document.getElementById('top2-img');
  const t3 = document.getElementById('top3-img');

  attachImageFallback(t1, top1Moment);
  attachImageFallback(t2, top2Moment);
  attachImageFallback(t3, top3Moment);

  t1.src = top1Moment.src;
  t2.src = top2Moment.src;
  t3.src = top3Moment.src;
}

document.getElementById('save-img-btn').addEventListener('click', async () => {
  const captureArea = document.getElementById('capture-area');
  const brandEl = captureArea.querySelector('.result-brand');
  const editionEl = captureArea.querySelector('.result-edition');
  const displayNameEl = document.getElementById('display-name');
  const displayEmojiEl = document.getElementById('display-emoji');
  const taglineEl = captureArea.querySelector('.result-tagline');
  const rankEls = captureArea.querySelectorAll('.top-rank-title');
  const footerEl = captureArea.querySelector('.result-footer');

  const saveBtnText = document.querySelector('#save-img-btn .btn-main-text');
  const originalText = saveBtnText.textContent;
  saveBtnText.textContent = "SAVING...";

  const prevStyles = {
    width: captureArea.style.width,
    maxWidth: captureArea.style.maxWidth,
    padding: captureArea.style.padding,
    brand: brandEl ? brandEl.style.fontSize : "",
    edition: editionEl ? editionEl.style.fontSize : "",
    name: displayNameEl ? displayNameEl.style.fontSize : "",
    emoji: displayEmojiEl ? displayEmojiEl.style.fontSize : "",
    tagline: taglineEl ? taglineEl.style.fontSize : "",
    taglineMargin: taglineEl ? taglineEl.style.marginBottom : "",
    ranks: Array.from(rankEls).map(el => el.style.fontSize),
    footer: footerEl ? footerEl.style.fontSize : ""
  };

  try {
    captureArea.style.width = "1080px";
    captureArea.style.maxWidth = "1080px";
    captureArea.style.padding = "32px 36px 28px";

    if (brandEl) brandEl.style.fontSize = "44px";
    if (editionEl) editionEl.style.fontSize = "18px";
    if (displayNameEl) displayNameEl.style.fontSize = "44px";
    if (displayEmojiEl) displayEmojiEl.style.fontSize = "40px";
    if (taglineEl) {
      taglineEl.style.fontSize = "20px";
      taglineEl.style.marginBottom = "18px";
    }
    rankEls.forEach(el => {
      el.style.fontSize = "24px";
    });
    if (footerEl) footerEl.style.fontSize = "20px";

    const rawCanvas = await html2canvas(captureArea, {
      scale: 2,
      backgroundColor: "#F3EC6B",
      useCORS: true,
      allowTaint: false,
      width: 1080
    });

    const outW = 1920;
    const outH = 1080;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d');

    ctx.fillStyle = "#F3EC6B";
    ctx.fillRect(0, 0, outW, outH);

    const scaleRatio = Math.min(outW / rawCanvas.width, outH / rawCanvas.height) * 0.92;
    const drawW = rawCanvas.width * scaleRatio;
    const drawH = rawCanvas.height * scaleRatio;
    const offsetX = (outW - drawW) / 2;
    const offsetY = (outH - drawH) / 2;

    ctx.drawImage(rawCanvas, offsetX, offsetY, drawW, drawH);

    const fileName = `SungTon-Wrapped-2026-${userName}.png`;

    await new Promise((resolve, reject) => {
      outCanvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Blob creation failed"));
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve();
      }, 'image/png');
    });
  } catch (err) {
    alert("ไม่สามารถบันทึกรูปได้ กรุณาลองใหม่อีกครั้ง");
  } finally {
    captureArea.style.width = prevStyles.width;
    captureArea.style.maxWidth = prevStyles.maxWidth;
    captureArea.style.padding = prevStyles.padding;
    if (brandEl) brandEl.style.fontSize = prevStyles.brand;
    if (editionEl) editionEl.style.fontSize = prevStyles.edition;
    if (displayNameEl) displayNameEl.style.fontSize = prevStyles.name;
    if (displayEmojiEl) displayEmojiEl.style.fontSize = prevStyles.emoji;
    if (taglineEl) {
      taglineEl.style.fontSize = prevStyles.tagline;
      taglineEl.style.marginBottom = prevStyles.taglineMargin;
    }
    rankEls.forEach((el, idx) => {
      el.style.fontSize = prevStyles.ranks[idx];
    });
    if (footerEl) footerEl.style.fontSize = prevStyles.footer;
    saveBtnText.textContent = originalText;
  }
});

document.getElementById('share-x-btn').addEventListener('click', () => {
  const tweetText = encodeURIComponent(
    `SungTon Wrapped 2026 — ${userName} ${selectedEmoji}\n- the favorite moments of the year -\n\n#sungtonwrapped2026`
  );
  window.open(`https://twitter.com/intent/tweet?text=${tweetText}`, '_blank');
});

document.getElementById('restart-btn').addEventListener('click', () => {
  screenResult.classList.add('hidden');
  screenIntro.classList.remove('hidden');
});