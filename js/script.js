const spreads = Array.from(document.querySelectorAll("[data-spread]"));
const dots = Array.from(document.querySelectorAll(".dot"));
const prevButton = document.querySelector("#prevPage");
const nextButton = document.querySelector("#nextPage");
const openButton = document.querySelector("#openPortfolio");
const themeToggle = document.querySelector("#themeToggle");
const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector("#formStatus");

let currentSpread = 0;
let isTurning = false;
const flipDuration = 760;

function activeSpread() {
  return spreads.find((spread) => Number(spread.dataset.spread) === currentSpread);
}

function setControls() {
  dots.forEach((dot) => {
    dot.classList.toggle("is-active", Number(dot.dataset.target) === currentSpread);
  });

  prevButton.disabled = currentSpread === 0 || isTurning;
  nextButton.disabled = currentSpread === spreads.length - 1 || isTurning;
  prevButton.style.opacity = prevButton.disabled ? "0.45" : "1";
  nextButton.style.opacity = nextButton.disabled ? "0.45" : "1";
}

function renderSpread(index) {
  currentSpread = Math.max(0, Math.min(index, spreads.length - 1));

  spreads.forEach((spread) => {
    spread.classList.toggle("is-active", Number(spread.dataset.spread) === currentSpread);
    spread.classList.remove("turn-forward", "turn-backward");
  });

  setControls();
}

function clonePageForTurn(direction) {
  const spread = activeSpread();

  if (!spread) {
    return null;
  }

  if (currentSpread === 0 && direction === "forward") {
    return spread.querySelector(".cover-panel")?.cloneNode(true);
  }

  const selector = direction === "forward" ? ".right-page" : ".left-page";
  return spread.querySelector(selector)?.cloneNode(true);
}

function createFlipSheet(direction) {
  const spread = activeSpread();
  const pageClone = clonePageForTurn(direction);

  if (!spread || !pageClone) {
    return null;
  }

  const bookRect = spread.getBoundingClientRect();
  const isCover = currentSpread === 0 && direction === "forward";
  const sheet = document.createElement("div");
  const inner = document.createElement("div");

  sheet.className = "flip-sheet";
  inner.className = `flip-sheet-inner ${direction === "forward" ? "flip-forward" : "flip-backward"}`;

  const sheetWidth = isCover ? bookRect.width : bookRect.width / 2;
  const sheetLeft = isCover || direction === "backward" ? bookRect.left : bookRect.left + sheetWidth;

  sheet.style.left = `${sheetLeft}px`;
  sheet.style.top = `${bookRect.top}px`;
  sheet.style.width = `${sheetWidth}px`;
  sheet.style.height = `${bookRect.height}px`;

  inner.append(pageClone);
  sheet.append(inner);
  document.body.append(sheet);

  return sheet;
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function turnOnePage(targetSpread) {
  const nextSpread = Math.max(0, Math.min(targetSpread, spreads.length - 1));

  if (nextSpread === currentSpread) {
    return;
  }

  const direction = nextSpread > currentSpread ? "forward" : "backward";
  const useFlip = window.matchMedia("(min-width: 821px)").matches;
  const sheet = useFlip ? createFlipSheet(direction) : null;

  isTurning = true;
  document.body.classList.add("page-turning");
  setControls();

  if (sheet) {
    await wait(flipDuration * 0.45);
    renderSpread(nextSpread);
    await wait(flipDuration * 0.55);
    sheet.remove();
  } else {
    renderSpread(nextSpread);
    await wait(220);
  }

  document.body.classList.remove("page-turning");
  isTurning = false;
  setControls();
}

async function goToSpread(targetSpread) {
  if (isTurning) {
    return;
  }

  const target = Math.max(0, Math.min(targetSpread, spreads.length - 1));

  while (currentSpread !== target) {
    const step = target > currentSpread ? currentSpread + 1 : currentSpread - 1;
    await turnOnePage(step);
  }
}

function toggleTheme() {
  document.body.classList.toggle("light-theme");
  const isLight = document.body.classList.contains("light-theme");

  localStorage.setItem("portfolioTheme", isLight ? "light" : "dark");
}

function restoreTheme() {
  if (localStorage.getItem("portfolioTheme") === "light") {
    document.body.classList.add("light-theme");
  }
}

prevButton.addEventListener("click", () => goToSpread(currentSpread - 1));
nextButton.addEventListener("click", () => goToSpread(currentSpread + 1));
openButton.addEventListener("click", () => goToSpread(1));
themeToggle.addEventListener("click", toggleTheme);

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!contactForm.checkValidity()) {
    formStatus.textContent = "Please complete every field correctly.";
    contactForm.reportValidity();
    return;
  }

  const formData = new FormData(contactForm);
  const name = formData.get("name").trim();
  const email = formData.get("email").trim();
  const message = formData.get("message").trim();
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

  formStatus.textContent = "Opening your email app...";
  window.location.href = `mailto:myangegamichael6@gmail.com?subject=${subject}&body=${body}`;
});

dots.forEach((dot) => {
  dot.addEventListener("click", () => goToSpread(Number(dot.dataset.target)));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    goToSpread(currentSpread - 1);
  }

  if (event.key === "ArrowRight") {
    goToSpread(currentSpread + 1);
  }
});

restoreTheme();
renderSpread(0);
