// ===== 정답 (나중에 여기만 바꾸면 됨) =====
// 띄어쓰기 없이, 영어는 소문자로 적기. 여러 개 적으면 그중 하나만 맞아도 정답!

const answers = {
  answer1: ["0628", "628", "6월28일", "06월28일"],
  answer2: ["오디세이", "오딧세이", "odyssey", "theodyssey"],
  answer3: ["망원동", "망원"],
};

// ===== 화면 바꾸기 =====
// 모든 화면을 숨기고, 원하는 화면 하나만 보여줌
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
  document.body.dataset.screen = id; // 화면마다 배경색을 바꾸려고 적어 둠
  window.scrollTo(0, 0);
}

// ===== 화면 1: 잠금 화면 =====
const lockForm = document.getElementById("lock-form");
const lockMessage = document.getElementById("lock-message");

// 띄어쓰기, 점(.), 줄표(-), 슬래시(/)를 없애고 소문자로 통일
function cleanText(text) {
  return text.replace(/[\s.\-\/]/g, "").toLowerCase();
}

lockForm.addEventListener("submit", (event) => {
  event.preventDefault(); // 새로고침 막기

  let wrongCount = 0;

  for (const id in answers) {
    const input = document.getElementById(id);
    const question = input.parentElement;
    const isCorrect = answers[id].includes(cleanText(input.value));

    question.classList.remove("wrong");

    if (!isCorrect) {
      wrongCount++;
      void question.offsetWidth; // 흔들림 애니메이션을 다시 실행시키는 코드
      question.classList.add("wrong");
    }
  }

  if (wrongCount === 0) {
    showScreen("screen-invite");
  } else {
    lockMessage.textContent = `${wrongCount}개가 틀렸어요. 다시 생각해 봐요!`;
  }
});


// ===== 화면 2: 데이트 신청 =====
const yesButton = document.getElementById("yes-button");
const noButton = document.getElementById("no-button");

const noTexts = ["어딜!", "땡!", "다시 생각해", "안 잡히지~", "YES 눌러줘"];
let noCount = 0;

// 두 버튼이 겹치는지 확인 (버튼 사이에 20px 여유를 둠)
function isOnYes(x, y) {
  const yes = yesButton.getBoundingClientRect();
  return (
    x < yes.right + 20 &&
    x + noButton.offsetWidth > yes.left - 20 &&
    y < yes.bottom + 20 &&
    y + noButton.offsetHeight > yes.top - 20
  );
}

// NO 버튼을 화면 안의 랜덤한 곳으로 옮김
function runAway() {
  const now = noButton.getBoundingClientRect();
  const maxX = window.innerWidth - noButton.offsetWidth - 16;
  const home = noButton.parentElement.getBoundingClientRect(); // 버튼 두 개가 원래 있던 자리
  const maxY = window.innerHeight - noButton.offsetHeight - 16;
  let x, y, distance;

  // YES와 겹치거나 지금 자리와 너무 가까우면 다시 뽑기
  do {
    x = 16 + Math.random() * (maxX - 16);
    y = 16 + Math.random() * (maxY - 16);
    distance = Math.hypot(x - now.left, y - now.top);
  } while (isOnYes(x, y) || distance < 150);

  // 원래 자리에서 얼마나 움직일지 계산
  const moveX = x - (home.left + noButton.offsetLeft);
  const moveY = y - (home.top + noButton.offsetTop);
  noButton.style.transform = `translate(${moveX}px, ${moveY}px)`;

  noButton.textContent = noTexts[noCount % noTexts.length];
  noCount++;
}

noButton.addEventListener("pointerdown", runAway); // 폰: 손가락이 닿는 순간
noButton.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") runAway(); // 컴퓨터: 마우스가 올라오는 순간
});

yesButton.addEventListener("click", () => {
  showScreen("screen-postcard");

  // YES를 두 번 눌러도 엽서가 휙 지나가지 않게, 1.5초 뒤부터 넘어갈 수 있음
  setTimeout(() => {
    canLeavePostcard = true;
  }, 1500);
});

// ===== 화면 3: 엽서 =====
const postcardScreen = document.getElementById("screen-postcard");
let canLeavePostcard = false;

// 화면 아무 곳이나 누르면 카운트다운으로
postcardScreen.addEventListener("click", () => {
  if (canLeavePostcard) startCountdown();
});

// ===== 화면 4: 카운트다운 =====
const isTest = new URLSearchParams(location.search).has("test"); // 주소 뒤에 ?test가 있는지
const birthday = new Date("2027-01-01T00:00:00+09:00").getTime(); // 한국 시간 자정

const timeBoxes = document.getElementById("time-boxes");
const lastWindow = document.getElementById("last-window");
const lastNumber = document.getElementById("last-number");

let targetTime = birthday;
let countdownTimer = null;

function startCountdown() {
  if (isTest) {
    targetTime = Date.now() + 10 * 1000; // 테스트 모드: 지금부터 10초 뒤
  } else {
    savePassed(); // 다음에 열 때는 질문을 건너뜀
  }
  showScreen("screen-countdown");
  countdownTimer = setInterval(updateCountdown, 200);
  updateCountdown(); // 이미 생일이 지났으면 여기서 바로 폭죽 화면으로
}

// 매번 현재 시각으로 새로 계산하기 때문에 폰 화면이 꺼졌다 켜져도 정확함
function updateCountdown() {
  if (countdownTimer === null) return; // 카운트다운 중이 아니면 아무것도 안 함

  const left = Math.ceil((targetTime - Date.now()) / 1000); // 남은 시간(초)

  if (left <= 0) {
    clearInterval(countdownTimer);
    countdownTimer = null;
    startParty();
    return;
  }

  // 마지막 10초는 큰 창문 하나로
  if (left <= 10) {
    timeBoxes.classList.add("hidden");
    lastWindow.classList.remove("hidden");

    if (lastNumber.textContent !== String(left)) {
      lastNumber.textContent = left;
      lastNumber.classList.remove("pop");
      void lastNumber.offsetWidth; // 애니메이션을 다시 실행시키는 코드
      lastNumber.classList.add("pop");
    }
    return;
  }

  document.getElementById("days").textContent = Math.floor(left / 86400);
  document.getElementById("hours").textContent = twoDigits(Math.floor(left / 3600) % 24);
  document.getElementById("minutes").textContent = twoDigits(Math.floor(left / 60) % 60);
  document.getElementById("seconds").textContent = twoDigits(left % 60);
}

// 7 → "07"
function twoDigits(number) {
  return String(number).padStart(2, "0");
}

// 폰 화면을 다시 켜는 순간 바로 계산
document.addEventListener("visibilitychange", updateCountdown);


// ===== 화면 5: 케이크와 촛불 =====
const candleGuide = document.getElementById("candle-guide");
const candleColors = ["red", "blue", "white"]; // images 폴더의 candle-red.svg, candle-blue.svg, candle-white.svg
let candlesLeft = 0;

// 케이크 층마다 data-candles에 적힌 개수만큼 촛불 꽂기
document.querySelectorAll(".tier").forEach((tier) => {
  const row = document.createElement("div");
  row.className = "candle-row";

  for (let i = 0; i < Number(tier.dataset.candles); i++) {
    const candle = document.createElement("button");
    candle.type = "button";
    candle.className = "candle";
    candle.setAttribute("aria-label", "촛불 끄기");

    const color = candleColors[(Number(tier.dataset.start) + i) % candleColors.length];
    candle.innerHTML = `
      <img class="stick" src="images/candle-${color}.svg" alt="">
      <img class="flame" src="images/candle-${color}.svg" alt="">
    `;
    candle.style.setProperty("--delay", `${Math.random() * -1}s`); // 불꽃이 제각각 흔들리게
    candle.addEventListener("pointerdown", () => blowOut(candle));
    candle.addEventListener("click", () => blowOut(candle)); // 키보드로 누를 때
    row.appendChild(candle);
    candlesLeft++;
  }

  tier.appendChild(row);
});

function startParty() {
  showScreen("screen-party");
  startFireworks();
}

function blowOut(candle) {
  if (candle.classList.contains("out")) return; // 이미 꺼진 촛불

  candle.classList.add("out");
  candlesLeft--;

  if (candlesLeft > 0) {
    candleGuide.textContent = `남은 촛불 ${candlesLeft}개`;
  } else {
    candleGuide.textContent = "다 껐다!";
    setTimeout(() => {
      showScreen("screen-message");
      showUntil = performance.now() + 8000; // 폭죽 한 번 더 화려하게
    }, 1500);
  }
}

// ===== 폭죽 =====
const canvas = document.getElementById("fireworks");
const pen = canvas.getContext("2d");
const inkColor = "#2d2d3a";
const burstColors = ["#d74b3c", "#ffffff", "#fefadc", "#7db4e6"];

let rockets = []; // 올라가는 폭죽
let bursts = []; // 터진 폭죽
let rem = 10; // 화면 크기에 맞춘 기준 크기
let lastTime = 0;
let nextLaunch = 0;
let showUntil = 0; // 이 시각까지는 폭죽을 많이 쏨

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1; // 폰 화면에서도 선이 또렷하게
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
}

function startFireworks() {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  lastTime = performance.now();
  showUntil = lastTime + 8000; // 처음 8초는 화려하게
  requestAnimationFrame(drawFireworks);
}

function randomColor() {
  return burstColors[Math.floor(Math.random() * burstColors.length)];
}

// 화면 5의 제목 근처인지 확인 (글자 위에서 터지면 읽기 힘들어서 피함)
function isOnTitle(x, y) {
  const title = document.querySelector("#screen-party .title").getBoundingClientRect();
  const space = rem * 5;
  return x < title.right + space && y < title.bottom + space;
}

function launchRocket() {
  const isParty = document.body.dataset.screen === "screen-party";
  let x, targetY;

  do {
    x = window.innerWidth * (0.06 + Math.random() * 0.88);
    targetY = window.innerHeight * (0.06 + Math.random() * 0.42);
  } while (isParty && isOnTitle(x, targetY));

  rockets.push({ x: x, y: window.innerHeight, targetY: targetY });
}

function drawFireworks(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05); // 지난 장면부터 흐른 시간(초)
  lastTime = now;

  pen.clearRect(0, 0, window.innerWidth, window.innerHeight); // 이전 그림 지우기
  pen.strokeStyle = inkColor;
  pen.lineWidth = rem * 0.15;
  pen.lineCap = "round";

  // 화려한 시간에는 자주, 그 뒤에는 가끔 쏘기
  if (now > nextLaunch) {
    launchRocket();
    const isBigShow = now < showUntil;
    nextLaunch = now + (isBigShow ? 260 : 1500) + Math.random() * 300;
  }

  rockets = rockets.filter((rocket) => {
    rocket.y -= window.innerHeight * 0.9 * dt;
    pen.globalAlpha = 1;
    drawLine(rocket.x, rocket.y, rocket.x, rocket.y + rem * 2.4);

    if (rocket.y <= rocket.targetY) {
      bursts.push({
        x: rocket.x,
        y: rocket.y,
        size: rem * (2.6 + Math.random() * 3.2),
        start: now,
        longColor: randomColor(),
        shortColor: randomColor(),
      });
      return false; // 터졌으니 목록에서 빼기
    }
    return true;
  });

  bursts = bursts.filter((burst) => {
    const age = (now - burst.start) / 1000; // 터진 뒤 흐른 시간(초)
    if (age > 1.7) return false;
    drawBurst(burst, age);
    return true;
  });

  requestAnimationFrame(drawFireworks);
}

// 피그마 그림처럼 긴 선과 짧은 선이 번갈아 퍼지고, 끝에 동그라미가 달린 폭죽
function drawBurst(burst, age) {
  const grow = 1 - Math.pow(1 - Math.min(age / 0.6, 1), 3); // 빠르게 퍼지다가 천천히
  pen.globalAlpha = age < 1.1 ? 1 : 1 - (age - 1.1) / 0.6; // 1.1초 뒤부터 사라짐

  for (let i = 0; i < 12; i++) {
    const isLong = i % 2 === 0;
    const angle = (Math.PI * 2 * i) / 12;
    const end = burst.size * (isLong ? 1 : 0.68) * grow;
    const start = burst.size * 0.3 * grow;
    const endX = burst.x + Math.cos(angle) * end;
    const endY = burst.y + Math.sin(angle) * end;

    drawLine(burst.x + Math.cos(angle) * start, burst.y + Math.sin(angle) * start, endX, endY);

    pen.fillStyle = isLong ? burst.longColor : burst.shortColor;
    pen.beginPath();
    pen.arc(endX, endY, rem * (isLong ? 0.42 : 0.29), 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  }
}

function drawLine(x1, y1, x2, y2) {
  pen.beginPath();
  pen.moveTo(x1, y1);
  pen.lineTo(x2, y2);
  pen.stroke();
}

// ===== 다시 열었을 때 =====
// 브라우저에 "통과했음"을 저장 (저장이 막힌 브라우저에서도 에러가 안 나게 try 사용)
function savePassed() {
  try {
    localStorage.setItem("passed", "yes");
  } catch (error) {}
}

function hasPassed() {
  try {
    return localStorage.getItem("passed") === "yes";
  } catch (error) {
    return false;
  }
}

// 통과한 적이 있으면 바로 카운트다운으로 (생일이 지났으면 폭죽으로)
if (hasPassed() && !isTest) startCountdown();