// Add your details between the quotes
const MY_EMAIL = "";
const MY_LINKEDIN = "";

const $ = (id) => document.getElementById(id);

// Mobile menu
$("menu").onclick = () => $("links").classList.toggle("open");
$("links").onclick = () => $("links").classList.remove("open");

// Highlight the current section and show the back-to-top button
function onScroll() {
  let current = "home";
  document.querySelectorAll("section").forEach((section) => {
    if (section.getBoundingClientRect().top < 200) current = section.id;
  });
  document.querySelectorAll("#links a").forEach((link) => {
    link.classList.toggle("on", link.hash === "#" + current);
  });
  $("top").style.display = window.scrollY > 500 ? "inline-flex" : "none";
}
window.addEventListener("scroll", onScroll);
onScroll();

// Fade cards in as they appear
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
});
document.querySelectorAll(".card").forEach((card) => {
  card.classList.add("reveal");
  observer.observe(card);
});

// Show contact links once the details are filled in
if (MY_LINKEDIN) {
  $("linkedin").href = MY_LINKEDIN;
  $("linkedin").hidden = false;
}
if (MY_EMAIL) {
  $("email").href = "mailto:" + MY_EMAIL;
  $("email").hidden = false;
}

// Contact form: opens the visitor's email app with the message filled in
$("form").onsubmit = (event) => {
  event.preventDefault();
  const name = $("name-field").value.trim();
  const from = $("from-field").value.trim();
  const message = $("message-field").value.trim();

  if (!name || !message) {
    $("status").textContent = "Please enter your name and a message.";
    return;
  }
  if (!MY_EMAIL) {
    $("status").textContent =
      "Email is not set up yet. Please reach out on GitHub.";
    return;
  }
  const subject = encodeURIComponent("Portfolio message from " + name);
  const body = encodeURIComponent(message + "\n\nReply to: " + from);
  window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
  $("status").textContent = "Opening your email app. Press send there.";
};
