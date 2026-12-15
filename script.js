document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sections = document.querySelectorAll("main:first-of-type > section");

  /* 1. Nav buttons: smooth scroll to sections */
  // order: About Me, Skills, Projects, Contact Me
  const targets = [sections[0], sections[3], sections[4], sections[7]];
  document.querySelectorAll("header a").forEach((link, i) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      if (targets[i]) targets[i].scrollIntoView({ behavior: "smooth" });
    });
  });

  /* 2. Typing effect on the greeting */
  const greeting = document.querySelector("header h2");
  if (greeting && !reduceMotion) {
    const fullText = greeting.textContent;
    greeting.style.minHeight = greeting.offsetHeight + "px";
    greeting.textContent = "";
    let i = 0;
    const typer = setInterval(() => {
      greeting.textContent += fullText.charAt(i);
      i++;
      if (i >= fullText.length) clearInterval(typer);
    }, 80);
  }

  /* 3. Fade-in sections while scrolling */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "none";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll("main > section").forEach((section) => {
      section.style.opacity = "0";
      section.style.transform = "translateY(40px)";
      section.style.transition = "opacity 0.8s ease, transform 0.8s ease";
      observer.observe(section);
    });
  }

  /* 4. Back-to-top button */
  const topBtn = document.createElement("button");
  topBtn.textContent = "↑";
  topBtn.setAttribute("aria-label", "Back to top");
  Object.assign(topBtn.style, {
    position: "fixed",
    right: "20px",
    bottom: "20px",
    width: "48px",
    height: "48px",
    padding: "0",
    fontSize: "1.4rem",
    zIndex: "100",
    display: "none",
  });
  document.body.appendChild(topBtn);

  window.addEventListener("scroll", () => {
    topBtn.style.display = window.scrollY > 400 ? "block" : "none";
  });
  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* 5. Contact form: thank-you message instead of reload */
  const form = document.querySelector("form");
  if (form) {
    const msg = document.createElement("p");
    msg.style.color = "#e9bfa9";
    form.appendChild(msg);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.querySelector("#name").value.trim();
      msg.textContent = `Thank you, ${name}! 💌 Your message has been received.`;
      form.reset();
    });
  }
});
