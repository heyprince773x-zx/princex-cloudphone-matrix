(function () {
  "use strict";

  const modal = document.getElementById("site-modal");
  const modalContent = document.getElementById("modal-content");
  const backdrop = document.getElementById("modal-backdrop");
  const toast = document.getElementById("toast");
  const navToggle = document.querySelector(".menu-toggle");
  const navContent = document.querySelector(".nav-content");
  let lastFocus = null;
  let toastTimer;

  const wings = {
    preprimary: {
      eyebrow: "A joyful first step",
      title: "Little learners, big discoveries.",
      description: "A safe, playful start where curiosity leads the way. Through stories, movement and hands-on exploration, young learners build confidence, friendships and a love of learning.",
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=84",
      alt: "Young child enjoying a creative learning activity",
      note: "Wonder starts here"
    },
    primary: {
      eyebrow: "Skills that take root",
      title: "Growing confident, capable learners.",
      description: "A lively, supportive classroom helps children strengthen core skills, ask thoughtful questions and turn new ideas into lasting understanding.",
      image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=84",
      alt: "Students learning together in a classroom",
      note: "Every day, a new discovery"
    },
    middle: {
      eyebrow: "Ready for what’s next",
      title: "Big goals. Strong foundations.",
      description: "As students take on new challenges, we pair academic focus with collaboration, creativity and the confidence to shape their own future.",
      image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=900&q=84",
      alt: "Teacher guiding students in their classroom",
      note: "Your future is taking shape"
    }
  };

  const details = {
    lab: {
      eyebrow: "Explore & create",
      title: "A little curiosity can go a long way.",
      text: "Our AI & Computer Lab is designed to make technology approachable, creative and useful. Students can explore digital skills, logical thinking and the building blocks of tomorrow.",
      points: ["Hands-on computer learning", "A thoughtful introduction to AI and coding", "Space to experiment, make and share"]
    },
    transport: {
      eyebrow: "The school day, made easier",
      title: "A safer, smoother journey to school.",
      text: "Our Gurauliya and Kushinagar GPS Bus Network connects families to campus with dependable routes and added peace of mind.",
      points: ["Routes serving Gurauliya and surrounding areas", "GPS-enabled school transport", "A caring team supporting the student journey"]
    },
    sports: {
      eyebrow: "Play. Perform. Excel.",
      title: "Room to move, space to grow.",
      text: "Sports build far more than fitness. Students get to practice teamwork, resilience and the joy of giving their best.",
      points: ["Active play and age-appropriate movement", "Teamwork, discipline and confidence", "A balance of learning and wellbeing"]
    }
  };

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("visible"); }, 3600);
  }

  function openModal(content) {
    lastFocus = document.activeElement;
    modalContent.innerHTML = content;
    modal.showModal();
    backdrop.classList.add("visible");
    document.body.classList.add("modal-open");
    const closeButton = modal.querySelector(".modal-close");
    if (closeButton) closeButton.focus();
    initializeAdmissionForms();
    initializeImages(modal);
  }

  function closeModal() {
    if (!modal.open) return;
    modal.close();
    backdrop.classList.remove("visible");
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function admissionModal() {
    return '<div class="modal-admission"><span class="eyebrow">Admissions open 2027–28</span><div class="form-heading"><h2 id="modal-title">Let’s get to know your family.</h2><p>Share a few details and our admissions team will be in touch.</p></div>' +
      admissionFormMarkup() + '</div>';
  }

  function admissionFormMarkup() {
    return '<form class="admission-form" data-admission-form>' +
      '<label>Student’s name<input name="student" type="text" placeholder="e.g. Aarav Singh" autocomplete="name" required></label>' +
      '<div class="form-row"><label>Class applying for<select name="class" required><option value="" selected disabled>Select a class</option><option>Nursery</option><option>LKG</option><option>UKG</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option><option>Class 9</option><option>Class 10</option><option>Class 11</option><option>Class 12</option></select></label>' +
      '<label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}" placeholder="10-digit number" autocomplete="tel" required></label></div>' +
      '<label>Village / area in Kushinagar<input name="area" type="text" placeholder="Your village or neighbourhood" autocomplete="address-level2" required></label>' +
      '<button class="button button-primary form-submit" type="submit">Request a call back <svg class="icon arrow" aria-hidden="true"><use href="#i-arrow"/></svg></button>' +
      '<p class="form-privacy">Your details are only used by our admissions team.</p><p class="form-success" role="status" aria-live="polite" hidden></p></form>';
  }

  function openTour() {
    openModal('<div class="modal-photo"><img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1100&q=86" alt="Students learning together in a bright classroom"><span class="play-large" aria-hidden="true"><svg class="icon"><use href="#i-play"/></svg></span></div><span class="eyebrow">Welcome to SP PUBLIC</span><h2 id="modal-title">A glimpse of where bright futures begin.</h2><p>Take a moment to imagine the questions, ideas and friendships that fill a school day here. We’d love to welcome your family for an in-person visit.</p><a class="button button-primary" href="#contact" data-modal-close-link>Plan a school visit <svg class="icon arrow"><use href="#i-arrow"/></svg></a>');
  }

  function openDetail(key) {
    const item = details[key];
    if (!item) return;
    const points = item.points.map(function (point) {
      return '<li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>' + point + '</li>';
    }).join("");
    openModal('<span class="eyebrow">' + item.eyebrow + '</span><h2 id="modal-title">' + item.title + '</h2><p>' + item.text + '</p><ul class="modal-detail-list">' + points + '</ul><a class="button button-primary" href="#admissions" data-modal-close-link>Ask us about this <svg class="icon arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>');
  }

  function initializeAdmissionForms() {
    document.querySelectorAll("[data-admission-form]").forEach(function (form) {
      if (form.dataset.ready === "true") return;
      form.dataset.ready = "true";
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const values = new FormData(form);
        const name = values.get("student");
        const message = "Hello SP PUBLIC, I would like to enquire about admissions.\nStudent: " +
          name + "\nClass: " + values.get("class") + "\nMobile: " + values.get("mobile") +
          "\nVillage / area: " + values.get("area");
        const whatsappLink = document.createElement("a");
        whatsappLink.href = "https://wa.me/919876543210?text=" + encodeURIComponent(message);
        whatsappLink.target = "_blank";
        whatsappLink.rel = "noopener noreferrer";
        whatsappLink.className = "form-success-link";
        whatsappLink.textContent = "send it via WhatsApp";
        const success = form.querySelector(".form-success");
        success.replaceChildren(
          document.createTextNode("Thank you, " + name + "! Your enquiry is ready — "),
          whatsappLink,
          document.createTextNode(" or call +91 98765 43210.")
        );
        success.hidden = false;
        showToast("Thank you, " + name + " — your enquiry is ready.");
        form.reset();
      });
    });
  }

  function initializeImages(scope) {
    scope.querySelectorAll("img").forEach(function (image) {
      if (image.dataset.fallbackReady === "true") return;
      image.dataset.fallbackReady = "true";
      image.addEventListener("error", function () {
        image.classList.add("image-unavailable");
        image.removeAttribute("src");
        image.alt = image.alt || "School image";
        image.parentElement.classList.add("image-fallback");
      });
    });
  }

  function updateWing(key) {
    const wing = wings[key];
    const panel = document.getElementById("wing-panel");
    if (!wing || !panel) return;
    document.querySelectorAll(".academic-tab").forEach(function (tab) {
      const selected = tab.dataset.wing === key;
      tab.classList.toggle("selected", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    const selectedTab = document.querySelector('[data-wing="' + key + '"]');
    panel.setAttribute("aria-labelledby", selectedTab.id);
    panel.classList.remove("wing-panel");
    void panel.offsetWidth;
    panel.classList.add("wing-panel");
    panel.querySelector(".eyebrow").textContent = wing.eyebrow;
    panel.querySelector("h3").textContent = wing.title;
    panel.querySelector("p").textContent = wing.description;
    const image = panel.querySelector(".wing-image img");
    image.src = wing.image;
    image.alt = wing.alt;
    panel.querySelector(".wing-image-note").innerHTML = wing.note + " <span>✦</span>";
    initializeImages(panel);
  }

  document.querySelectorAll("[data-open-admission]").forEach(function (button) {
    button.addEventListener("click", function () { openModal(admissionModal()); });
  });
  document.querySelectorAll('[data-modal="tour"]').forEach(function (button) {
    button.addEventListener("click", openTour);
  });
  document.querySelectorAll("[data-detail]").forEach(function (element) {
    element.addEventListener("click", function (event) {
      if (element.matches("button")) {
        event.stopPropagation();
      } else if (event.target.closest("button")) {
        return;
      }
      openDetail(element.dataset.detail);
    });
  });
  document.querySelectorAll(".academic-tab").forEach(function (tab) {
    tab.addEventListener("click", function () { updateWing(tab.dataset.wing); });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const tabs = Array.from(document.querySelectorAll(".academic-tab"));
      const next = (tabs.indexOf(tab) + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      tabs[next].focus();
      updateWing(tabs[next].dataset.wing);
    });
  });
  document.querySelectorAll("[data-wing-link]").forEach(function (link) {
    link.addEventListener("click", function () {
      updateWing(link.dataset.wingLink);
      navContent.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
  document.querySelectorAll("[data-modal-close-link]").forEach(function (link) {
    link.addEventListener("click", closeModal);
  });

  document.querySelector(".modal-close").addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);
  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeModal();
  });
  modal.addEventListener("close", function () {
    backdrop.classList.remove("visible");
    document.body.classList.remove("modal-open");
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });
  navToggle.addEventListener("click", function () {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navContent.classList.toggle("open", !expanded);
  });
  document.querySelectorAll(".nav-item > .nav-link").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (!window.matchMedia("(max-width: 850px)").matches) return;
      event.preventDefault();
      const item = link.parentElement;
      const expanded = item.classList.toggle("expanded");
      link.setAttribute("aria-expanded", String(expanded));
      document.querySelectorAll(".nav-item").forEach(function (sibling) {
        if (sibling === item) return;
        sibling.classList.remove("expanded");
        const siblingLink = sibling.querySelector(":scope > .nav-link");
        if (siblingLink) siblingLink.setAttribute("aria-expanded", "false");
      });
    });
  });
  document.querySelectorAll(".dropdown a").forEach(function (link) {
    link.addEventListener("click", function () {
      navContent.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      document.querySelectorAll(".nav-item").forEach(function (item) {
        item.classList.remove("expanded");
        item.querySelector(":scope > .nav-link").setAttribute("aria-expanded", "false");
      });
    });
  });
  document.querySelectorAll(".nav-content > a").forEach(function (link) {
    link.addEventListener("click", function () {
      navContent.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.querySelectorAll(".feature-card").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const tiltX = (event.clientY - rect.top - rect.height / 2) / rect.height * -4;
      const tiltY = (event.clientX - rect.left - rect.width / 2) / rect.width * 4;
      card.style.transform = "perspective(700px) rotateX(" + tiltX + "deg) rotateY(" + tiltY + "deg) translateY(-3px)";
    });
    card.addEventListener("pointerleave", function () { card.style.transform = ""; });
  });

  const observer = new IntersectionObserver(function (entries, currentObserver) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(function (element) { observer.observe(element); });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".reveal").forEach(function (element) { element.classList.add("is-visible"); });
  }

  document.getElementById("year").textContent = String(new Date().getFullYear());
  initializeAdmissionForms();
  initializeImages(document);
})();
