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
  const settingsKey = "spPublicSiteSettings";
  const gallerySlots = {
    building: "Campus building",
    classrooms: "Classrooms",
    labs: "Labs",
    buses: "GPS buses",
    sports: "Sports ground"
  };
  let siteSettings;
  const attendance = { "101": true, "102": true, "103": true, "104": true, "105": true };
  const sampleStudents = {
    "101": { name: "Aarav Singh", percent: "96%", homework: "Complete", fee: "Paid" },
    "102": { name: "Sana Khan", percent: "92%", homework: "2 assignments due", fee: "Pending" }
  };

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

  function loadSiteSettings() {
    const defaults = { phone: "919876543210", notice: "Admissions Open 2027–28", gallery: {} };
    try {
      const saved = window.localStorage.getItem(settingsKey);
      if (!saved) return defaults;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid settings format");
      const gallery = {};
      Object.keys(gallerySlots).forEach(function (slot) {
        const image = parsed.gallery && parsed.gallery[slot];
        if (typeof image === "string" && image.indexOf("data:image/") === 0) gallery[slot] = image;
      });
      return {
        phone: typeof parsed.phone === "string" && /^\d{10,15}$/.test(parsed.phone) ? parsed.phone : defaults.phone,
        notice: typeof parsed.notice === "string" && parsed.notice.trim() ? parsed.notice.trim().slice(0, 120) : defaults.notice,
        gallery: gallery
      };
    } catch (error) {
      showToast("Saved site settings could not be loaded. Check this browser’s local storage.");
      return defaults;
    }
  }

  function saveSiteSettings(nextSettings) {
    try {
      window.localStorage.setItem(settingsKey, JSON.stringify(nextSettings));
      siteSettings = nextSettings;
      return true;
    } catch (error) {
      showToast("Could not save this change. The browser may be out of local storage space.");
      return false;
    }
  }

  function formattedPhone(phone) {
    if (phone.length === 12 && phone.indexOf("91") === 0) {
      return "+91 " + phone.slice(2, 7) + " " + phone.slice(7);
    }
    return "+" + phone;
  }

  function applySiteSettings() {
    const displayPhone = formattedPhone(siteSettings.phone);
    document.querySelectorAll("[data-school-phone]").forEach(function (element) {
      element.textContent = displayPhone;
    });
    document.querySelectorAll("[data-school-phone-link]").forEach(function (element) {
      element.href = "tel:+" + siteSettings.phone;
    });
    document.querySelectorAll("[data-admission-notice]").forEach(function (element) {
      element.textContent = siteSettings.notice;
    });
    const admissionMessage = "Hello SP PUBLIC, I would like to know about admissions.";
    document.querySelectorAll("[data-school-whatsapp]").forEach(function (element) {
      element.href = "https://wa.me/" + siteSettings.phone + "?text=" + encodeURIComponent(admissionMessage);
    });
    document.querySelectorAll("[data-gallery-slot]").forEach(function (card) {
      const image = siteSettings.gallery[card.dataset.gallerySlot];
      if (image) card.querySelector("img").src = image;
    });
  }

  function openModal(content) {
    lastFocus = document.activeElement;
    modalContent.innerHTML = content;
    modal.classList.toggle("admin-modal", Boolean(modalContent.querySelector(".admin-dashboard")));
    modal.showModal();
    backdrop.classList.add("visible");
    document.body.classList.add("modal-open");
    const closeButton = modal.querySelector(".modal-close");
    if (closeButton) closeButton.focus();
    initializeAdmissionForms();
    initializeAdminForms();
    initializeImages(modal);
  }

  function closeModal() {
    if (!modal.open) return;
    modal.close();
    modal.classList.remove("admin-modal");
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
    openModal('<div class="modal-photo"><img src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1100&q=86" alt="SP PUBLIC campus building and grounds"><span class="play-large" aria-hidden="true"><svg class="icon"><use href="#i-play"/></svg></span></div><span class="eyebrow">Welcome to SP PUBLIC</span><h2 id="modal-title">A glimpse of where bright futures begin.</h2><p>Take a moment to imagine the questions, ideas and friendships that fill a school day here. We’d love to welcome your family for an in-person visit.</p><a class="button button-primary" href="#contact" data-modal-close-link>Plan a school visit <svg class="icon arrow"><use href="#i-arrow"/></svg></a>');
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
        whatsappLink.href = "https://wa.me/" + siteSettings.phone + "?text=" + encodeURIComponent(message);
        whatsappLink.target = "_blank";
        whatsappLink.rel = "noopener noreferrer";
        whatsappLink.className = "form-success-link";
        whatsappLink.textContent = "send it via WhatsApp";
        const success = form.querySelector(".form-success");
        success.replaceChildren(
          document.createTextNode("Thank you, " + name + "! Your enquiry is ready — "),
          whatsappLink,
          document.createTextNode(" or call " + formattedPhone(siteSettings.phone) + ".")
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

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function adminLoginMarkup() {
    return '<div class="admin-login-form"><span class="eyebrow">School website tools</span><h2 id="modal-title">Admin Login</h2><p>Enter the demo PIN to open the local website settings dashboard.</p><form data-admin-login><label for="admin-pin">Demo PIN<input id="admin-pin" name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="4" required></label><p class="admin-error" data-admin-error role="status" aria-live="polite"></p><button class="button button-primary" type="submit">Open dashboard</button></form><p class="admin-footnote">Demo PIN is 1234. This client-side demo does not provide production-grade access control.</p></div>';
  }

  function adminDashboardMarkup() {
    const uploads = Object.keys(gallerySlots).map(function (slot) {
      const currentImage = siteSettings.gallery[slot] || document.querySelector('[data-gallery-slot="' + slot + '"] img').src;
      return '<label class="gallery-upload"><img src="' + escapeHtml(currentImage) + '" alt="' + gallerySlots[slot] + ' preview" data-gallery-preview="' + slot + '"><span>' + gallerySlots[slot] + '<input type="file" accept="image/*" data-gallery-upload="' + slot + '"><small class="admin-error" data-gallery-status="' + slot + '" role="status"></small></span></label>';
    }).join("");
    return '<div class="admin-dashboard"><span class="eyebrow">Local website controls</span><h2 id="modal-title">Admin Dashboard</h2><p>Changes are saved in this browser and reflected on this page. They are not published to other visitors.</p><form class="admin-settings-form" data-admin-settings><label class="admin-field">School contact phone (digits only)<input name="phone" type="tel" inputmode="numeric" pattern="[0-9]{10,15}" value="' + siteSettings.phone + '" required></label><label class="admin-field">Admission notice<input name="notice" type="text" maxlength="120" value="' + escapeHtml(siteSettings.notice) + '" required></label><button class="button button-primary" type="submit">Save contact &amp; notice</button></form><h3>Campus gallery</h3><div class="gallery-upload-grid">' + uploads + '</div><p class="admin-footnote">Choose building, classroom, lab, bus or sports-ground photos. Images are resized and stored in local browser storage (max file size 3 MB). Use campus-only photos; avoid student close-ups. <button class="admin-login" type="button" data-admin-logout>Back to login</button></p></div>';
  }

  function openAdminLogin() {
    openModal(adminLoginMarkup());
  }

  function initializeAdminForms() {
    const loginForm = modalContent.querySelector("[data-admin-login]");
    if (loginForm) {
      loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const pin = new FormData(loginForm).get("pin");
        if (pin !== "1234") {
          modalContent.querySelector("[data-admin-error]").textContent = "That PIN did not match. Please try again.";
          loginForm.elements.pin.focus();
          return;
        }
        modalContent.innerHTML = adminDashboardMarkup();
        modal.classList.add("admin-modal");
        initializeAdminForms();
        initializeImages(modal);
        modalContent.querySelector('[name="phone"]').focus();
      });
    }

    const settingsForm = modalContent.querySelector("[data-admin-settings]");
    if (settingsForm) {
      settingsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!settingsForm.reportValidity()) return;
        const formData = new FormData(settingsForm);
        let phone = String(formData.get("phone")).replace(/\D/g, "");
        if (phone.length === 10) phone = "91" + phone;
        if (phone.length < 10 || phone.length > 15) {
          showToast("Enter a phone number containing 10 to 15 digits.");
          return;
        }
        const notice = String(formData.get("notice")).trim();
        if (!notice) {
          showToast("Enter an admission notice before saving.");
          return;
        }
        const nextSettings = { phone: phone, notice: notice.slice(0, 120), gallery: siteSettings.gallery };
        if (!saveSiteSettings(nextSettings)) return;
        applySiteSettings();
        showToast("Contact number and admission notice updated on this page.");
      });
    }

    modalContent.querySelectorAll("[data-gallery-upload]").forEach(function (input) {
      input.addEventListener("change", function () {
        const file = input.files && input.files[0];
        if (!file) return;
        const slot = input.dataset.galleryUpload;
        const status = modalContent.querySelector('[data-gallery-status="' + slot + '"]');
        if (!file.type || file.type.indexOf("image/") !== 0) {
          status.textContent = "Choose an image file.";
          input.value = "";
          return;
        }
        if (file.size > 3 * 1024 * 1024) {
          status.textContent = "Image must be 3 MB or smaller.";
          input.value = "";
          return;
        }
        status.textContent = "Preparing image…";
        const reader = new FileReader();
        reader.onerror = function () {
          status.textContent = "Could not read this image. Please try another file.";
        };
        reader.onload = function () {
          const source = new Image();
          source.onerror = function () {
            status.textContent = "This image could not be decoded. Please try another file.";
          };
          source.onload = function () {
            const scale = Math.min(1, 1200 / Math.max(source.naturalWidth, source.naturalHeight));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
            const context = canvas.getContext("2d");
            if (!context) {
              status.textContent = "Image processing is unavailable in this browser.";
              return;
            }
            try {
              context.drawImage(source, 0, 0, canvas.width, canvas.height);
              const imageData = canvas.toDataURL("image/jpeg", .78);
              const nextGallery = Object.assign({}, siteSettings.gallery);
              nextGallery[slot] = imageData;
              const nextSettings = { phone: siteSettings.phone, notice: siteSettings.notice, gallery: nextGallery };
              if (!saveSiteSettings(nextSettings)) {
                status.textContent = "Could not save this image; browser storage may be full.";
                return;
              }
              applySiteSettings();
              const preview = modalContent.querySelector('[data-gallery-preview="' + slot + '"]');
              if (preview) preview.src = imageData;
              status.textContent = "Photo saved for this browser.";
              showToast(gallerySlots[slot] + " photo updated on this page.");
            } catch (error) {
              status.textContent = "Could not process this image. Please choose another.";
            }
          };
          source.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
    });

    const logoutButton = modalContent.querySelector("[data-admin-logout]");
    if (logoutButton) logoutButton.addEventListener("click", function () {
      modalContent.innerHTML = adminLoginMarkup();
      modal.classList.remove("admin-modal");
      initializeAdminForms();
      modalContent.querySelector("#admin-pin").focus();
    });
  }

  function initializePortal() {
    document.querySelectorAll("[data-portal-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        const key = tab.dataset.portalTab;
        document.querySelectorAll("[data-portal-tab]").forEach(function (otherTab) {
          const selected = otherTab === tab;
          otherTab.classList.toggle("selected", selected);
          otherTab.setAttribute("aria-selected", String(selected));
          otherTab.tabIndex = selected ? 0 : -1;
        });
        document.querySelectorAll("[data-portal-panel]").forEach(function (panel) {
          const selected = panel.dataset.portalPanel === key;
          panel.hidden = !selected;
          panel.setAttribute("aria-labelledby", selected ? tab.id : "tab-" + panel.dataset.portalPanel);
        });
      });
      tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
    });

    document.querySelectorAll("[data-attendance-toggle]").forEach(function (button) {
      button.addEventListener("click", function () {
        const roll = button.dataset.attendanceToggle;
        attendance[roll] = !attendance[roll];
        button.textContent = attendance[roll] ? "Present" : "Absent";
        button.classList.toggle("present", attendance[roll]);
        button.classList.toggle("absent", !attendance[roll]);
        button.setAttribute("aria-pressed", String(attendance[roll]));
      });
    });

    const simulateButton = document.querySelector("[data-simulate-alert]");
    const previews = document.querySelector("[data-alert-previews]");
    simulateButton.addEventListener("click", function () {
      const absent = Object.keys(attendance).filter(function (roll) { return !attendance[roll]; });
      previews.replaceChildren();
      if (!absent.length) {
        const empty = document.createElement("p");
        empty.className = "portal-empty";
        empty.textContent = "All five sample students are marked present. No alert previews to show.";
        previews.appendChild(empty);
        return;
      }
      absent.forEach(function (roll) {
        const row = document.querySelector('[data-attendance-row="' + roll + '"]');
        const name = row.querySelector(".student-info b").textContent;
        const message = "SP PUBLIC Alert: Your ward " + name + " has not reached school by 10:00 AM. Please contact the school if you need assistance.";
        const card = document.createElement("article");
        card.className = "alert-card";
        const copy = document.createElement("div");
        copy.className = "alert-copy";
        const heading = document.createElement("b");
        heading.textContent = "Parent alert preview · Roll No. " + roll;
        const preview = document.createElement("p");
        preview.textContent = message;
        const sendButton = document.createElement("button");
        sendButton.type = "button";
        sendButton.className = "whatsapp-test";
        sendButton.textContent = "Send WhatsApp Alert · test";
        sendButton.addEventListener("click", function () {
          const link = document.createElement("a");
          link.href = "https://wa.me/?text=" + encodeURIComponent(message);
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          document.body.appendChild(link);
          link.click();
          link.remove();
          showToast("WhatsApp opens a message draft; choose a recipient and send it yourself.");
        });
        copy.append(heading, preview);
        card.append(copy, sendButton);
        previews.appendChild(card);
      });
    });

    const trackerForm = document.querySelector("[data-tracker-form]");
    trackerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const roll = String(new FormData(trackerForm).get("roll")).trim();
      const result = document.querySelector("[data-tracker-result]");
      const error = document.querySelector("[data-tracker-error]");
      const student = sampleStudents[roll];
      result.replaceChildren();
      if (!student) {
        error.hidden = false;
        error.textContent = "No sample record for that roll number. Try 101 or 102.";
        return;
      }
      error.hidden = true;
      error.textContent = "";
      const name = document.createElement("p");
      name.className = "tracker-student";
      name.textContent = student.name + " · Roll No. " + roll;
      result.appendChild(name);
      [["Attendance", student.percent], ["Homework", student.homework], ["Fee status", student.fee]].forEach(function (item) {
        const stat = document.createElement("div");
        stat.className = "tracker-stat";
        const label = document.createElement("small");
        label.textContent = item[0];
        const value = document.createElement("b");
        value.textContent = item[1];
        stat.append(label, value);
        result.appendChild(stat);
      });
    });
  }

  function initializeCounters() {
    document.querySelectorAll("[data-counter]").forEach(function (counter) {
      const target = counter.dataset.counter;
      const suffix = counter.dataset.counterSuffix || "";
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        counter.textContent = target + suffix;
      } else {
        counter.textContent = "0" + suffix;
      }
    });
  }

  function animateCounters() {
    document.querySelectorAll("[data-counter]").forEach(function (counter) {
      if (counter.dataset.animated === "true") return;
      counter.dataset.animated = "true";
      const target = Number(counter.dataset.counter);
      const suffix = counter.dataset.counterSuffix || "";
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        counter.textContent = target + suffix;
        return;
      }
      const start = performance.now();
      const duration = 1100;
      function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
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
  document.querySelectorAll("[data-open-admin]").forEach(function (button) {
    button.addEventListener("click", openAdminLogin);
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

  siteSettings = loadSiteSettings();
  applySiteSettings();
  initializePortal();
  initializeCounters();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.id === "trust") animateCounters();
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll(".reveal").forEach(function (element) { observer.observe(element); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (element) { element.classList.add("is-visible"); });
    animateCounters();
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".reveal").forEach(function (element) { element.classList.add("is-visible"); });
    animateCounters();
  }

  document.getElementById("year").textContent = String(new Date().getFullYear());
  initializeAdmissionForms();
  initializeImages(document);
})();
