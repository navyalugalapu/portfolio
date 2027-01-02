// Contact form messages go to this address
const MY_EMAIL = "navyalugalapu@gmail.com";

const $ = (id) => document.getElementById(id);
const pages = $("pages");
const sections = [...pages.children];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0;

/* ---------- Horizontal page navigation ---------- */
function setActive(index) {
  current = index;
  document.querySelectorAll("#links a, #dots a").forEach((link) => {
    link.classList.toggle("on", link.hash === "#" + sections[index].id);
  });
}

function goTo(index, smooth = true) {
  const next = Math.max(0, Math.min(index, sections.length - 1));
  setActive(next);
  pages.scrollTo({ left: next * pages.clientWidth, behavior: smooth && !reducedMotion ? "smooth" : "auto" });
  history.replaceState(null, "", "#" + sections[next].id);
}

// Menu links, dots and buttons
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const index = sections.findIndex((section) => "#" + section.id === link.hash);
  if (index < 0) return;
  event.preventDefault();
  goTo(index);
  $("links").classList.remove("open");
  $("menu").setAttribute("aria-expanded", "false");
});

$("menu").onclick = () => {
  $("menu").setAttribute("aria-expanded", $("links").classList.toggle("open"));
};

// Swiping updates the active dot
let timer;
pages.addEventListener("scroll", () => {
  clearTimeout(timer);
  timer = setTimeout(() => setActive(Math.round(pages.scrollLeft / pages.clientWidth)), 80);
});

// Keyboard arrows (ignored while typing in the form)
document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, textarea")) return;
  if (event.key === "ArrowRight") { event.preventDefault(); goTo(current + 1); }
  if (event.key === "ArrowLeft") { event.preventDefault(); goTo(current - 1); }
});

// Mouse wheel: scroll inside a page first, then move to the next page
let wheelLocked = false;
pages.addEventListener("wheel", (event) => {
  if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  const page = sections[current];
  const down = event.deltaY > 0;
  const canScroll = down ? page.scrollTop + page.clientHeight < page.scrollHeight - 2 : page.scrollTop > 0;
  if (canScroll || event.target.matches("textarea")) return;
  event.preventDefault();
  if (wheelLocked) return;
  wheelLocked = true;
  goTo(current + (down ? 1 : -1));
  setTimeout(() => (wheelLocked = false), 700);
}, { passive: false });

window.addEventListener("resize", () => goTo(current, false));
goTo(Math.max(0, sections.findIndex((s) => "#" + s.id === location.hash)), false);

/* ---------- Light / dark theme ---------- */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch {}
}
try { setTheme(localStorage.getItem("theme") || "dark"); } catch { setTheme("dark"); }
$("theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

/* ---------- Typing effect ---------- */
if (!reducedMotion) {
  const words = ["dream • code • build", "learning Java and Python", "building with HTML, CSS, JS"];
  let word = 0, letters = 0, step = 1;
  (function type() {
    letters += step;
    $("typed").textContent = words[word].slice(0, letters);
    let wait = step > 0 ? 80 : 35;
    if (letters === words[word].length) { step = -1; wait = 1500; }
    if (letters === 0) { step = 1; word = (word + 1) % words.length; }
    setTimeout(type, wait);
  })();
}

/* ---------- Certificate preview fallback ----------
   If a certificate image cannot load, draw page 1 of its PDF instead. */
function drawFromPdf(image) {
  const base = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  const script = document.createElement("script");
  script.src = base + "pdf.min.js";
  script.onload = async () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.js";
    const pdf = await pdfjsLib.getDocument(image.dataset.pdf).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", image.alt);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    image.replaceWith(canvas);
  };
  document.head.append(script);
}
document.querySelectorAll("img[data-pdf]").forEach((image) => {
  if (image.complete && !image.naturalWidth) drawFromPdf(image);
  else image.addEventListener("error", () => drawFromPdf(image));
});

/* ---------- Contact form (sent through formsubmit.co) ---------- */
const form = $("form");
const statusText = $("status");
const button = form.querySelector("button");

form.onsubmit = async (event) => {
  event.preventDefault();
  let firstWrong = null;
  form.querySelectorAll("[required]").forEach((field) => {
    const wrong = !field.value.trim() || !field.checkValidity();
    field.setAttribute("aria-invalid", wrong);
    if (wrong && !firstWrong) firstWrong = field;
  });
  if (firstWrong) {
    statusText.textContent = "Please fill in every field with a valid email address.";
    firstWrong.focus();
    return;
  }
  button.disabled = true;
  statusText.textContent = "Sending...";
  try {
    const response = await fetch("https://formsubmit.co/ajax/" + MY_EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!response.ok || String(result.success) !== "true") throw new Error();
    statusText.textContent = "Thank you! Your message has been sent.";
    form.reset();
  } catch {
    statusText.textContent = "Sorry, your message was not sent. Please email " + MY_EMAIL;
  }
  button.disabled = false;
};
