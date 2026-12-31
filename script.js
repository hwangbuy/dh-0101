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

const noTexts = ["너 나랑 데이트 하기시러??", "왜 NO 눌러?!!", "바부탱", "데이트하자니깡??!", "보고시퍼 김동현", "바부얌"];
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
  // 글자를 먼저 바꿔야 새 버튼 크기로 자리를 계산할 수 있음
  noButton.textContent = noTexts[noCount % noTexts.length];
  noCount++;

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
  clearInterval(countdownTimer); // 다시 돌아왔을 때 타이머가 두 개가 되지 않게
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

// 이전 화면으로 돌아가기. 구경하는 동안에도 시간은 계속 재고 있어서, 자정이 되면 폭죽 화면으로 넘어감
document.getElementById("to-postcard").addEventListener("click", () => {
  if (isTest) {
    clearInterval(countdownTimer); // 테스트 모드에서는 10초 만에 넘어가 버리지 않게 멈춤
    countdownTimer = null;
  }
  canLeavePostcard = true;
  showScreen("screen-postcard");
});

document.getElementById("to-invite").addEventListener("click", (event) => {
  event.stopPropagation(); // 엽서 화면을 누른 걸로 처리되지 않게
  noButton.style.transform = ""; // 도망간 NO 버튼을 제자리로
  noButton.textContent = "NO";
  showScreen("screen-invite");
});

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
      saveCakeDone(); // 다음에 열 때는 촛불을 다시 안 꺼도 됨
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
  if (lastTime > 0) return; // 이미 그리고 있으면 또 시작하지 않음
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

  // 화려한 시간에는 자주, 그 뒤에는 가끔 쏘기 (우표와 영수증 화면에서는 화려한 시간에만)
  const isBigShow = now < showUntil;
  const isBirthdayScreen = ["screen-party", "screen-message"].includes(document.body.dataset.screen);

  if (now > nextLaunch && (isBigShow || isBirthdayScreen)) {
    launchRocket();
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

// ===== 화면 7: 우표 모으기 =====
// 코스 이름과 미션은 여기서 바꾸면 됨 (그림은 images 폴더의 stamp-1.svg ~ stamp-7.svg)
const courses = [
  { name: "만나서 밥 먹기", mission: "서로 첫 입 먹여주기" },
  { name: "사진 찍기", mission: "하트 포즈 하고 사진 찍기" },
  { name: "소품샵 가기", mission: "소품 구경하며 미감 기르기" },
  { name: "카페 가기", mission: "상대방 음료 맞히기" },
  { name: "케이크로 축하하기", mission: "소원 빌고 촛불 끄기" },
  { name: "선물 & 편지 공개", mission: "눈 감고 선물 받기" },
  { name: "데이트 마무리", mission: "오늘 제일 좋았던 순간 말하기" },
];

const orderNames = ["첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];

// 이 시각 전에는 "생일 데이트 시작하기" 버튼이 회색으로 잠겨 있음 (시간을 바꾸려면 두 줄 다 바꾸기)
const dateStart = new Date("2027-01-01T15:00:00+09:00").getTime();
const dateStartText = "1/1 15:00부터 데이트가 시작돼요";

// times: 우표를 붙인 시각들 / isOpen: 지금 코스를 열었는지 / best: 제일 좋았던 순간
let dateRecord = { times: [], isOpen: false, best: "" };

const stampPaper = document.getElementById("stamp-paper");
const courseCard = document.querySelector(".course-card");
const courseName = document.getElementById("course-name");
const courseMission = document.getElementById("course-mission");
const courseButton = document.getElementById("course-button");
const bestMoment = document.getElementById("best-moment");
const undoButton = document.getElementById("undo-button");
const retakeButton = document.getElementById("retake-button");
const skipButton = document.getElementById("skip-button");
const photoInput = document.getElementById("photo-input");
const proofImage = document.getElementById("proof-image");

let photos = []; // 코스별 인증 사진 (인터넷에 올라가지 않고 이 폰에만 저장됨)
let isPhotoTried = false; // 사진 고르기를 한 번이라도 눌렀는지

// 코스 개수만큼 우표 자리 만들기. 마지막 자리는 "To. 동현" 글씨 뒤에 놓음
courses.forEach((course, i) => {
  const slot = document.createElement("div");
  slot.className = "stamp-slot";

  if (i < courses.length - 1) {
    stampPaper.insertBefore(slot, stampPaper.querySelector(".stamp-note"));
  } else {
    stampPaper.appendChild(slot);
  }
});

const slots = document.querySelectorAll(".stamp-slot");

function showStamps() {
  showScreen("screen-stamps");
  drawStamps();
}

// dateRecord에 적힌 대로 화면을 다시 그림
function drawStamps() {
  const count = dateRecord.times.length;
  const isFinished = count === courses.length;
  const isLast = count === courses.length - 1;

  slots.forEach((slot, i) => {
    slot.classList.remove("just-done");
    slot.classList.toggle("done", i < count);
    slot.classList.toggle("now", i === count);
    slot.classList.toggle("has-photo", i < count && Boolean(photos[i]));
    slot.innerHTML = i < count ? `<img src="images/stamp-${i + 1}.svg" alt="${courses[i].name}">` : "?";
  });

  document.getElementById("stamp-count").textContent = `모은 우표 ${count} / ${courses.length}장`;
  courseButton.disabled = false;
  bestMoment.classList.add("hidden");
  undoButton.classList.toggle("hidden", count === 0 || dateRecord.isOpen);
  courseCard.classList.remove("wrong");

  // 지금 코스의 사진을 골랐는지에 따라 카드 모양이 달라짐
  const hasPhoto = dateRecord.isOpen && !isLast && Boolean(photos[count]);
  courseCard.classList.toggle("has-photo", hasPhoto);
  proofImage.classList.toggle("hidden", !hasPhoto);
  retakeButton.classList.toggle("hidden", !hasPhoto);
  skipButton.classList.toggle("hidden", !dateRecord.isOpen || isLast || hasPhoto || !isPhotoTried);
  if (hasPhoto) proofImage.src = photos[count];

  if (isFinished) {
    courseName.textContent = "우표를 다 모았어요!";
    courseMission.textContent = "";
    courseButton.textContent = "영수증 보기";
  } else if (dateRecord.isOpen) {
    courseName.textContent = courses[count].name;
    courseMission.textContent = hasPhoto ? "미션 인증 완료!" : `미션: ${courses[count].mission}`;
    courseButton.textContent = "사진으로 미션 인증하기";
    if (hasPhoto) courseButton.textContent = "우표 붙이기";
    if (isLast) courseButton.textContent = "마지막 우표 붙이기";
    bestMoment.classList.toggle("hidden", !isLast);
    bestMoment.value = dateRecord.best;
  } else {
    courseName.textContent = isLast ? "마지막 코스는 무엇일까요?" : `${orderNames[count]} 번째 코스는 무엇일까요?`;
    courseMission.textContent = count === 0 ? "사라를 만나면 열어 보세요" : "";
    courseButton.textContent = "코스 열어 보기";
  }
}

document.getElementById("course-form").addEventListener("submit", (event) => {
  event.preventDefault(); // 새로고침 막기
  const count = dateRecord.times.length;

  // 다 모았으면 영수증으로
  if (count === courses.length) {
    showReceipt();
    return;
  }

  // 아직 비밀이면 코스 열기
  if (!dateRecord.isOpen) {
    dateRecord.isOpen = true;
    saveRecord();
    drawStamps();
    return;
  }

  // 마지막 코스는 좋았던 순간을 적어야 우표를 붙일 수 있음
  const isLast = count === courses.length - 1;
  if (isLast) {
    dateRecord.best = bestMoment.value.trim();

    if (dateRecord.best === "") {
      courseCard.classList.remove("wrong");
      void courseCard.offsetWidth; // 흔들림 애니메이션을 다시 실행시키는 코드
      courseCard.classList.add("wrong");
      return;
    }
    bestMoment.blur(); // 폰 키보드 내리기
  } else if (!photos[count]) {
    choosePhoto(); // 사진이 아직 없으면 사진부터 고르기
    return;
  }

  putStamp();
});

// 우표 붙이기 (이때 시간이 영수증에 찍힘)
function putStamp() {
  const count = dateRecord.times.length;
  const isLast = count === courses.length - 1;

  dateRecord.times.push(Date.now());
  dateRecord.isOpen = false;
  isPhotoTried = false;
  saveRecord();
  drawStamps();
  slots[count].classList.add("just-done");

  // 연달아 눌러서 다음 코스까지 열리지 않게 잠깐 막기
  courseButton.disabled = true;
  setTimeout(() => {
    if (isLast) {
      showReceipt();
      startFireworks();
      showUntil = performance.now() + 8000;
    } else {
      drawStamps();
    }
  }, isLast ? 1600 : 900);
}

// ===== 사진 인증 =====
function choosePhoto() {
  photoInput.value = ""; // 같은 사진을 다시 골라도 되게
  photoInput.click();

  // 사진 고르기가 안 되는 폰을 위해 "그냥 붙이기" 글씨를 보여 줌
  setTimeout(() => {
    isPhotoTried = true;
    if (!courseButton.disabled) drawStamps();
  }, 1000);
}

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (!file) return;

  const count = dateRecord.times.length;
  const image = new Image();
  image.src = URL.createObjectURL(file);

  image.addEventListener("load", () => {
    // 폰 사진은 너무 커서 긴 쪽을 800px로 줄여서 저장
    const scale = Math.min(800 / Math.max(image.width, image.height), 1);
    const small = document.createElement("canvas");
    small.width = Math.round(image.width * scale);
    small.height = Math.round(image.height * scale);
    small.getContext("2d").drawImage(image, 0, 0, small.width, small.height);

    photos[count] = small.toDataURL("image/jpeg", 0.75);
    URL.revokeObjectURL(image.src);
    savePhoto(count);
    drawStamps();
  });

  image.addEventListener("error", () => {
    courseMission.textContent = "이 사진은 열 수 없어요. 다른 사진을 골라 주세요!";
  });
});

retakeButton.addEventListener("click", choosePhoto);
skipButton.addEventListener("click", putStamp);

// 붙인 우표를 누르면 인증 사진 보기
const photoViewer = document.getElementById("photo-viewer");

slots.forEach((slot, i) => {
  slot.addEventListener("click", () => {
    if (!slot.classList.contains("has-photo")) return;
    document.getElementById("viewer-image").src = photos[i];
    document.getElementById("viewer-name").textContent = courses[i].name;
    document.getElementById("viewer-time").textContent = clockText(dateRecord.times[i]);
    photoViewer.classList.remove("hidden");
  });
});

photoViewer.addEventListener("click", () => {
  photoViewer.classList.add("hidden");
});

// 잘못 붙였을 때 되돌리기
undoButton.addEventListener("click", () => {
  if (courseButton.disabled) return;
  dateRecord.times.pop();
  dateRecord.isOpen = true;
  saveRecord();
  drawStamps();
});

// 정오 전에는 잠그고, 정오가 되면 켜기
const dateButton = document.getElementById("date-button");

function updateDateButton() {
  const canStart = isTest || Date.now() >= dateStart;
  dateButton.disabled = !canStart;
  dateButton.textContent = canStart ? "생일 데이트 시작하기" : dateStartText;
}

updateDateButton();
setInterval(updateDateButton, 1000); // 화면을 열어 둔 채로 정오가 되어도 저절로 켜지게

dateButton.addEventListener("click", () => {
  saveRecord(); // 다음에 열 때는 바로 우표 화면으로
  showStamps();
});

// ===== 화면 8: 생일 데이트 영수증 =====
function showReceipt() {
  const list = document.getElementById("receipt-list");
  list.innerHTML = "";

  courses.forEach((course, i) => {
    const item = document.createElement("li");
    item.innerHTML = `<span>${course.name}</span><time>${clockText(dateRecord.times[i])}</time>`;
    list.appendChild(item);
  });

  document.getElementById("receipt-best").textContent = `“${dateRecord.best}”`;
  showScreen("screen-receipt");
}

// 저장된 시각 → "14:30"
function clockText(time) {
  const date = new Date(time);
  return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

document.getElementById("back-button").addEventListener("click", showStamps);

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

// 촛불을 다 껐는지 저장하고 확인하기
function saveCakeDone() {
  if (isTest) return;
  try {
    localStorage.setItem("cakeDone", "yes");
  } catch (error) {}
}

function isCakeDone() {
  try {
    return localStorage.getItem("cakeDone") === "yes";
  } catch (error) {
    return false;
  }
}

// 데이트 기록 저장하고 불러오기 (테스트 모드에서는 저장 안 함)
function saveRecord() {
  if (isTest) return;
  try {
    localStorage.setItem("dateRecord", JSON.stringify(dateRecord));
  } catch (error) {}
}

function loadRecord() {
  try {
    return JSON.parse(localStorage.getItem("dateRecord"));
  } catch (error) {
    return null;
  }
}

// 인증 사진도 이 폰에만 저장
function savePhoto(i) {
  if (isTest) return;
  try {
    localStorage.setItem(`photo-${i}`, photos[i]);
  } catch (error) {}
}

function loadPhotos() {
  try {
    photos = courses.map((course, i) => localStorage.getItem(`photo-${i}`));
  } catch (error) {}
}

// 사이트를 열었을 때 어디서부터 시작할지 정하기
const savedRecord = isTest ? null : loadRecord();

if (new URLSearchParams(location.search).get("test") === "date") {
  showStamps(); // 주소 뒤에 ?test=date를 붙이면 우표 화면부터 테스트
} else if (savedRecord) {
  dateRecord = savedRecord;
  loadPhotos();
  if (dateRecord.times.length === courses.length) {
    showReceipt();
  } else {
    showStamps();
  }
} else if (isCakeDone() && !isTest) {
  showScreen("screen-message"); // 촛불까지 다 껐으면 생일 메시지부터
  startFireworks();
} else if (hasPassed() && !isTest) {
  startCountdown(); // 통과한 적이 있으면 바로 카운트다운으로 (생일이 지났으면 폭죽으로)
}