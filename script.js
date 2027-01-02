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
  const principalPinDigest = "ef80e37bb1d4df6187d03734d5a87d53bdd1ad88da933a0468ee6914816e21b6";
  let siteSettings;
  const attendance = { "101": true, "102": true, "103": true, "104": true, "105": true };
  const suiteAttendance = { "201": true, "202": true, "203": true, "204": true };
  const admissionLeads = [];
  let applicationSequence = 42;
  let principalAttempts = 0;
  let principalLockUntil = 0;
  let principalLockTimer = null;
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
    const defaults = {
      phone: "919876543210",
      notice: "Admissions Open 2027–28",
      holidayNotice: "Tomorrow Holiday Notice",
      gallery: {}
    };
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
        holidayNotice: typeof parsed.holidayNotice === "string" && parsed.holidayNotice.trim() ?
          parsed.holidayNotice.trim().slice(0, 120) : defaults.holidayNotice,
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
    document.querySelectorAll("[data-holiday-notice]").forEach(function (element) {
      element.textContent = siteSettings.holidayNotice;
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

  function addAdmissionLead(name, studentClass, mobile, source) {
    admissionLeads.unshift({
      name: String(name).trim(),
      studentClass: String(studentClass),
      mobile: String(mobile),
      source: source,
      created: new Date().toLocaleString()
    });
    admissionLeads.splice(25);
    renderAdmissionLeads();
  }

  function renderAdmissionLeads() {
    const list = modalContent.querySelector("[data-admission-leads]");
    if (!list) return;
    list.replaceChildren();
    if (!admissionLeads.length) {
      const empty = document.createElement("p");
      empty.className = "portal-note";
      empty.textContent = "No enquiries in this browser session yet.";
      list.appendChild(empty);
      return;
    }
    admissionLeads.forEach(function (lead) {
      const row = document.createElement("div");
      row.className = "lead-row";
      const details = document.createElement("span");
      details.textContent = lead.name + " · " + lead.studentClass + " · " + lead.mobile;
      const timestamp = document.createElement("small");
      timestamp.textContent = lead.created + " · " + lead.source;
      row.append(details, timestamp);
      list.appendChild(row);
    });
  }

  function openWhatsAppDraft(message, phone) {
    const destination = phone ? "https://wa.me/" + phone : "https://wa.me/";
    const link = document.createElement("a");
    link.href = destination + "?text=" + encodeURIComponent(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function printElement(element) {
    if (!element || element.hidden) return;
    document.querySelectorAll(".print-target").forEach(function (target) {
      target.classList.remove("print-target");
    });
    element.classList.add("print-target");
    document.body.classList.add("printing-preview");
    function cleanUp() {
      document.body.classList.remove("printing-preview");
      element.classList.remove("print-target");
    }
    window.addEventListener("afterprint", cleanUp, { once: true });
    window.setTimeout(cleanUp, 30000);
    window.print();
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
        addAdmissionLead(name, values.get("class"), values.get("mobile"), "Callback request");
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
    let pinBoxes = "";
    for (let index = 0; index < 4; index += 1) {
      pinBoxes += '<input class="pin-box" type="password" inputmode="numeric" pattern="[0-9]" maxlength="1" autocomplete="' +
        (index === 0 ? "one-time-code" : "off") + '" aria-label="PIN digit ' + (index + 1) + '" data-pin-box required>';
    }
    return '<div class="admin-login-form"><span class="eyebrow">Secure principal access</span><h2 id="modal-title">Principal Portal</h2><p>Enter your 4-digit access PIN.</p><form data-admin-login><div class="pin-pad" role="group" aria-label="Four digit principal PIN">' +
      pinBoxes + '</div><p class="admin-error" data-admin-error role="status" aria-live="polite"></p><button class="button button-primary" type="submit">Unlock Principal Portal</button></form><p class="admin-footnote">Verification uses Web Crypto SHA-256. This static-site demo is not production authentication; secure access requires a server-side verifier.</p></div>';
  }

  function adminDashboardMarkup() {
    const uploads = Object.keys(gallerySlots).map(function (slot) {
      const currentImage = siteSettings.gallery[slot] || document.querySelector('[data-gallery-slot="' + slot + '"] img').src;
      return '<label class="gallery-upload"><img src="' + escapeHtml(currentImage) + '" alt="' + gallerySlots[slot] + ' preview" data-gallery-preview="' + slot + '"><span>' + gallerySlots[slot] + '<input type="file" accept="image/*" data-gallery-upload="' + slot + '"><small class="admin-error" data-gallery-status="' + slot + '" role="status"></small></span></label>';
    }).join("");
    return '<div class="admin-dashboard"><span class="eyebrow">Local website controls</span><h2 id="modal-title">Principal Control Panel</h2><p>Settings and photos are stored in this browser only. Enquiry leads remain in memory for this page session.</p><form class="admin-settings-form" data-admin-settings><label class="admin-field">School contact phone (digits only)<input name="phone" type="tel" inputmode="numeric" pattern="[0-9]{10,15}" value="' + siteSettings.phone + '" required></label><label class="admin-field">Admission notice<input name="notice" type="text" maxlength="120" value="' + escapeHtml(siteSettings.notice) + '" required></label><label class="admin-field">Holiday notice<input name="holiday" type="text" maxlength="120" value="' + escapeHtml(siteSettings.holidayNotice) + '" required></label><button class="button button-primary" type="submit">Save website notices &amp; phone</button></form><h3>Campus gallery</h3><div class="gallery-upload-grid">' + uploads + '</div><h3>Admission leads · this session</h3><div class="lead-list" data-admission-leads></div><p class="admin-footnote">Choose campus building, classroom, lab, bus or sports-ground photos (max file size 3 MB). Avoid student close-ups. <button class="admin-login" type="button" data-admin-logout>Back to login</button></p></div>';
  }

  function openAdminLogin() {
    openModal(adminLoginMarkup());
  }

  async function verifyPrincipalPin(pin) {
    if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
      throw new Error("Web Crypto is unavailable in this browser context.");
    }
    const bytes = new TextEncoder().encode(pin);
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    const actual = Array.from(new Uint8Array(digest)).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
    let difference = actual.length ^ principalPinDigest.length;
    for (let index = 0; index < principalPinDigest.length; index += 1) {
      difference |= actual.charCodeAt(index) ^ principalPinDigest.charCodeAt(index);
    }
    return difference === 0;
  }

  function initializeAdminForms() {
    const loginForm = modalContent.querySelector("[data-admin-login]");
    if (loginForm) {
      const pinBoxes = Array.from(loginForm.querySelectorAll("[data-pin-box]"));
      const error = modalContent.querySelector("[data-admin-error]");
      const submitButton = loginForm.querySelector("button[type='submit']");
      let requestPending = false;
      function setPinDigits(digits) {
        const cleanDigits = digits.replace(/\D/g, "").slice(0, 4);
        pinBoxes.forEach(function (box, index) {
          box.value = cleanDigits[index] || "";
        });
        const nextBox = pinBoxes[Math.min(cleanDigits.length, pinBoxes.length - 1)];
        nextBox.focus();
        if (cleanDigits.length === 4) {
          requestPending = true;
          window.setTimeout(function () {
            requestPending = false;
            loginForm.requestSubmit();
          }, 0);
        }
      }
      pinBoxes.forEach(function (box, index) {
        box.addEventListener("input", function () {
          const digits = box.value.replace(/\D/g, "");
          if (digits.length > 1) {
            setPinDigits(digits);
            return;
          }
          box.value = digits.slice(0, 1);
          if (box.value && index < pinBoxes.length - 1) pinBoxes[index + 1].focus();
          if (pinBoxes.every(function (pinBox) { return pinBox.value.length === 1; }) && !requestPending) {
            requestPending = true;
            window.setTimeout(function () {
              requestPending = false;
              loginForm.requestSubmit();
            }, 0);
          }
        });
        box.addEventListener("keydown", function (event) {
          if (event.key === "Backspace" && !box.value && index > 0) pinBoxes[index - 1].focus();
        });
        box.addEventListener("paste", function (event) {
          const pasted = event.clipboardData && event.clipboardData.getData("text");
          if (!pasted) return;
          event.preventDefault();
          setPinDigits(pasted);
        });
      });
      function updateLockout() {
        const remaining = Math.max(0, Math.ceil((principalLockUntil - Date.now()) / 1000));
        if (remaining === 0) {
          window.clearInterval(principalLockTimer);
          principalLockTimer = null;
          principalAttempts = 0;
          principalLockUntil = 0;
          pinBoxes.forEach(function (box) { box.disabled = false; });
          submitButton.disabled = false;
          error.textContent = "You may try again.";
          return;
        }
        pinBoxes.forEach(function (box) { box.disabled = true; });
        submitButton.disabled = true;
        error.textContent = "Too many attempts. Try again in " + remaining + " seconds.";
      }
      if (Date.now() < principalLockUntil) {
        window.clearInterval(principalLockTimer);
        updateLockout();
        principalLockTimer = window.setInterval(updateLockout, 1000);
      }
      loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        requestPending = false;
        if (Date.now() < principalLockUntil) {
          updateLockout();
          return;
        }
        const pin = pinBoxes.map(function (box) { return box.value; }).join("");
        let isValid;
        try {
          isValid = await verifyPrincipalPin(pin);
        } catch (verificationError) {
          error.textContent = "PIN verification is unavailable. Open this site in a secure browser context.";
          return;
        }
        if (!isValid) {
          principalAttempts += 1;
          pinBoxes.forEach(function (box) { box.value = ""; });
          if (principalAttempts >= 3) {
            principalLockUntil = Date.now() + 60000;
            pinBoxes.forEach(function (box) { box.disabled = true; });
            submitButton.disabled = true;
            updateLockout();
            principalLockTimer = window.setInterval(updateLockout, 1000);
            return;
          }
          error.textContent = "PIN not recognized. " + (3 - principalAttempts) + " attempt(s) remaining.";
          pinBoxes[0].focus();
          return;
        }
        principalAttempts = 0;
        modalContent.innerHTML = adminDashboardMarkup();
        modal.classList.add("admin-modal");
        initializeAdminForms();
        initializeImages(modal);
        renderAdmissionLeads();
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
        const holidayNotice = String(formData.get("holiday")).trim();
        if (!notice || !holidayNotice) {
          showToast("Enter both admissions and holiday notices before saving.");
          return;
        }
        const nextSettings = {
          phone: phone,
          notice: notice.slice(0, 120),
          holidayNotice: holidayNotice.slice(0, 120),
          gallery: siteSettings.gallery
        };
        if (!saveSiteSettings(nextSettings)) return;
        applySiteSettings();
        showToast("Contact number and school notices updated on this page.");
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
              const nextSettings = {
                phone: siteSettings.phone,
                notice: siteSettings.notice,
                holidayNotice: siteSettings.holidayNotice,
                gallery: nextGallery
              };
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
      modalContent.querySelector("[data-pin-box]").focus();
    });
  }

  function makeQrBadge(value) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const modules = 21;
    svg.setAttribute("viewBox", "0 0 25 25");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Decorative QR-style demo badge, not scannable");
    svg.classList.add("qr-code-art");
    const background = document.createElementNS(namespace, "rect");
    background.setAttribute("width", "25");
    background.setAttribute("height", "25");
    background.setAttribute("fill", "#fff");
    svg.appendChild(background);

    let seed = 0;
    for (let index = 0; index < value.length; index += 1) {
      seed = (seed * 31 + value.charCodeAt(index)) >>> 0;
    }
    function finderModule(row, column) {
      const origins = [{ row: 0, column: 0 }, { row: 0, column: 14 }, { row: 14, column: 0 }];
      for (let index = 0; index < origins.length; index += 1) {
        const origin = origins[index];
        const localRow = row - origin.row;
        const localColumn = column - origin.column;
        if (localRow < 0 || localRow > 6 || localColumn < 0 || localColumn > 6) continue;
        return localRow === 0 || localRow === 6 || localColumn === 0 || localColumn === 6 ||
          (localRow >= 2 && localRow <= 4 && localColumn >= 2 && localColumn <= 4);
      }
      return null;
    }
    for (let row = 0; row < modules; row += 1) {
      for (let column = 0; column < modules; column += 1) {
        const finder = finderModule(row, column);
        seed = (seed * 1664525 + 1013904223) >>> 0;
        if (finder === false || (finder === null && (seed & 3) < 2)) continue;
        const block = document.createElementNS(namespace, "rect");
        block.setAttribute("x", String(column + 2));
        block.setAttribute("y", String(row + 2));
        block.setAttribute("width", "1");
        block.setAttribute("height", "1");
        block.setAttribute("fill", "#0b2850");
        svg.appendChild(block);
      }
    }
    return svg;
  }

  function updateStudentDocuments(form) {
    const preview = document.querySelector("[data-id-preview]");
    if (!form.checkValidity()) {
      preview.hidden = true;
      return;
    }
    const values = new FormData(form);
    const name = String(values.get("studentName")).trim();
    const studentClass = String(values.get("studentClass"));
    const roll = String(values.get("rollNumber")).trim();
    if (!name || !studentClass || !roll) {
      preview.hidden = true;
      return;
    }

    preview.hidden = false;
    preview.querySelector("[data-id-name]").textContent = name;
    preview.querySelector("[data-id-class]").textContent = studentClass;
    preview.querySelector("[data-id-roll]").textContent = roll;
    preview.querySelector("[data-receipt-name]").textContent = name;
    preview.querySelector("[data-receipt-class]").textContent = studentClass;
    preview.querySelector("[data-receipt-roll]").textContent = roll;
    preview.querySelector("[data-receipt-month]").textContent =
      new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date());
    const qrContainer = preview.querySelector("[data-id-qr]");
    qrContainer.replaceChildren(makeQrBadge(name + "|" + studentClass + "|" + roll));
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

    const idForm = document.querySelector("[data-id-form]");
    idForm.addEventListener("input", function () { updateStudentDocuments(idForm); });
    idForm.addEventListener("change", function () { updateStudentDocuments(idForm); });
    idForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!idForm.reportValidity()) return;
      updateStudentDocuments(idForm);
    });
    document.querySelector("[data-print-id]").addEventListener("click", function () {
      printElement(document.querySelector("[data-id-preview]"));
    });
  }

  function initializeAutomationSuite() {
    const admissionForm = document.querySelector("[data-suite-admission]");
    const admissionResult = document.querySelector("[data-suite-admission-result]");
    admissionForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!admissionForm.reportValidity()) return;
      const values = new FormData(admissionForm);
      const name = String(values.get("student")).trim();
      const studentClass = String(values.get("class"));
      const mobile = String(values.get("mobile"));
      const applicationNumber = "SP-2027-" + String(applicationSequence).padStart(3, "0");
      applicationSequence += 1;
      addAdmissionLead(name, studentClass, mobile, "Online admission");
      const message = "SP PUBLIC admission enquiry received.\nApplication #" + applicationNumber +
        "\nStudent: " + name + "\nClass: " + studentClass + "\nParent mobile: " + mobile;
      const title = document.createElement("b");
      title.textContent = "Application #" + applicationNumber + " Received Successfully!";
      const details = document.createElement("p");
      details.textContent = name + " · " + studentClass + " · Your sample application receipt is ready.";
      const whatsapp = document.createElement("a");
      whatsapp.className = "suite-button suite-whatsapp-button";
      whatsapp.href = "https://wa.me/" + siteSettings.phone + "?text=" + encodeURIComponent(message);
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener noreferrer";
      whatsapp.textContent = "Send receipt on WhatsApp";
      admissionResult.replaceChildren(title, details, whatsapp);
      admissionResult.hidden = false;
      showToast("Demo application receipt created. It has not been submitted to the school.");
    });

    document.querySelector("[data-upi-qr]").replaceChildren(makeQrBadge("SPPUBLIC-DEMO-UPI-2300"));
    document.querySelector("[data-pay-fee]").addEventListener("click", function () {
      const preview = document.querySelector("[data-suite-fee-preview]");
      const receipt = document.createElement("div");
      receipt.className = "suite-fee-receipt print-target";
      const heading = document.createElement("b");
      heading.textContent = "SP PUBLIC · Sample fee receipt";
      const amount = document.createElement("strong");
      amount.textContent = "₹2,300";
      const note = document.createElement("small");
      note.textContent = "DEMO ONLY · No payment has been processed or recorded.";
      const printButton = document.createElement("button");
      printButton.type = "button";
      printButton.className = "suite-print-button";
      printButton.textContent = "Print / Save PDF";
      printButton.addEventListener("click", function () { printElement(receipt); });
      receipt.append(heading, amount, note, printButton);
      preview.replaceChildren(receipt);
      preview.hidden = false;
      showToast("Sample fee receipt preview created. No payment was made.");
    });

    document.querySelectorAll("[data-suite-status]").forEach(function (button) {
      button.addEventListener("click", function () {
        const roll = button.dataset.suiteStatus;
        suiteAttendance[roll] = !suiteAttendance[roll];
        button.textContent = suiteAttendance[roll] ? "Present" : "Absent";
        button.classList.toggle("present", suiteAttendance[roll]);
        button.classList.toggle("absent", !suiteAttendance[roll]);
        button.setAttribute("aria-pressed", String(suiteAttendance[roll]));
        button.closest(".suite-student-row").classList.toggle("student-absent", !suiteAttendance[roll]);
      });
    });

    const suiteAlertResult = document.querySelector("[data-suite-alert-result]");
    document.querySelector("[data-suite-auto-check]").addEventListener("click", function () {
      suiteAlertResult.replaceChildren();
      const absentRolls = Object.keys(suiteAttendance).filter(function (roll) {
        return !suiteAttendance[roll];
      });
      if (!absentRolls.length) {
        const message = document.createElement("p");
        message.textContent = "All four sample students are marked present. No alert drafts to preview.";
        suiteAlertResult.appendChild(message);
      } else {
        absentRolls.forEach(function (roll) {
          const studentRow = document.querySelector('[data-suite-student="' + roll + '"]');
          const studentName = studentRow.querySelector("span").childNodes[0].textContent.trim();
          const card = document.createElement("div");
          card.className = "suite-alert-card";
          const alert = document.createElement("p");
          alert.textContent = "SP PUBLIC Alert: Your ward " + studentName +
            " has not reached school by 10:00 AM.";
          const send = document.createElement("button");
          send.type = "button";
          send.textContent = "Send on WhatsApp";
          send.addEventListener("click", function () {
            openWhatsAppDraft(alert.textContent);
            showToast("WhatsApp draft opened. Choose a parent and send it manually.");
          });
          card.append(alert, send);
          suiteAlertResult.appendChild(card);
        });
      }
      suiteAlertResult.hidden = false;
    });

    const reports = {
      "101": { name: "Aarav Sharma", studentClass: "Class 5", marks: [["English", 88], ["Mathematics", 94], ["Science", 91], ["Social Studies", 86]] },
      "102": { name: "Sana Verma", studentClass: "Class 5", marks: [["English", 93], ["Mathematics", 89], ["Science", 95], ["Social Studies", 90]] },
      "103": { name: "Rohan Singh", studentClass: "Class 6", marks: [["English", 84], ["Mathematics", 92], ["Science", 87], ["Social Studies", 90]] },
      "104": { name: "Meera Gupta", studentClass: "Class 6", marks: [["English", 96], ["Mathematics", 91], ["Science", 94], ["Social Studies", 93]] }
    };
    const reportForm = document.querySelector("[data-report-form]");
    const reportResult = document.querySelector("[data-report-result]");
    reportForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!reportForm.reportValidity()) return;
      const roll = String(new FormData(reportForm).get("roll"));
      const student = reports[roll];
      if (!student) return;
      const report = document.createElement("article");
      report.className = "report-mark-sheet";
      const header = document.createElement("header");
      const title = document.createElement("b");
      title.textContent = "SP PUBLIC · STUDENT MARKSHEET";
      const subtitle = document.createElement("small");
      subtitle.textContent = student.name + " · " + student.studentClass + " · Roll " + roll;
      header.append(title, subtitle);
      const table = document.createElement("table");
      table.innerHTML = "<thead><tr><th>Subject</th><th>Marks / 100</th></tr></thead>";
      const body = document.createElement("tbody");
      student.marks.forEach(function (mark) {
        const row = document.createElement("tr");
        const subject = document.createElement("td");
        const score = document.createElement("td");
        subject.textContent = mark[0];
        score.textContent = String(mark[1]);
        row.append(subject, score);
        body.appendChild(row);
      });
      table.appendChild(body);
      const disclaimer = document.createElement("p");
      disclaimer.textContent = "SAMPLE REPORT · NOT AN OFFICIAL SCHOOL RECORD";
      const printButton = document.createElement("button");
      printButton.type = "button";
      printButton.className = "suite-print-button";
      printButton.textContent = "Print / Save as PDF";
      printButton.addEventListener("click", function () { printElement(report); });
      report.append(header, table, disclaimer, printButton);
      reportResult.replaceChildren(report);
      reportResult.hidden = false;
    });

    document.querySelector("[data-broadcast-holiday]").addEventListener("click", function () {
      openWhatsAppDraft(siteSettings.holidayNotice + " — SP PUBLIC, Gurauliya Bazar");
      const status = document.querySelector("[data-holiday-status]");
      status.textContent = "WhatsApp draft opened · not sent";
      showToast("Holiday notice draft opened. Select the parent group and send it manually.");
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
    let motionTimer;
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const tiltX = (event.clientY - rect.top - rect.height / 2) / rect.height * -4;
      const tiltY = (event.clientX - rect.left - rect.width / 2) / rect.width * 4;
      card.style.transform = "perspective(700px) rotateX(" + tiltX + "deg) rotateY(" + tiltY + "deg) translateY(-3px)";
    });
    card.addEventListener("pointerdown", function () {
      window.clearTimeout(motionTimer);
      card.classList.add("is-energized");
    });
    card.addEventListener("pointerup", function () {
      window.clearTimeout(motionTimer);
      motionTimer = window.setTimeout(function () { card.classList.remove("is-energized"); }, 900);
    });
    card.addEventListener("pointercancel", function () { card.classList.remove("is-energized"); });
    card.addEventListener("pointerleave", function () {
      card.style.transform = "";
      card.classList.remove("is-energized");
      window.clearTimeout(motionTimer);
    });
  });
  document.querySelectorAll(".feature-card, .suite-module").forEach(function (card) {
    let tapTimer;
    card.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse") return;
      const bounds = card.getBoundingClientRect();
      const ripple = document.createElement("span");
      const diameter = Math.max(bounds.width, bounds.height) * 1.65;
      ripple.className = "tap-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.left = (event.clientX - bounds.left) + "px";
      ripple.style.top = (event.clientY - bounds.top) + "px";
      ripple.style.width = diameter + "px";
      ripple.style.height = diameter + "px";
      card.appendChild(ripple);
      ripple.addEventListener("animationend", function () { ripple.remove(); }, { once: true });
      card.classList.add("is-tapped");
      window.clearTimeout(tapTimer);
    });
    function releaseTap() {
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(function () { card.classList.remove("is-tapped"); }, 240);
    }
    card.addEventListener("pointerup", releaseTap);
    card.addEventListener("pointercancel", releaseTap);
    card.addEventListener("pointerleave", releaseTap);
  });

  siteSettings = loadSiteSettings();
  applySiteSettings();
  initializePortal();
  initializeAutomationSuite();
  initializeCounters();

  if ("IntersectionObserver" in window) {
    const revealElements = Array.from(document.querySelectorAll(".reveal"));
    const observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.id === "trust") animateCounters();
        currentObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px 120px 0px", threshold: 0.01 });
    document.body.classList.add("reveal-ready");
    revealElements.forEach(function (element) { observer.observe(element); });
    function revealNearViewport() {
      const revealEdge = window.innerHeight + 150;
      revealElements.forEach(function (element) {
        if (element.classList.contains("is-visible") || element.getBoundingClientRect().top > revealEdge) return;
        element.classList.add("is-visible");
        if (element.id === "trust") animateCounters();
        observer.unobserve(element);
      });
    }
    let revealFrame = 0;
    window.addEventListener("scroll", function () {
      if (revealFrame) return;
      revealFrame = window.requestAnimationFrame(function () {
        revealFrame = 0;
        revealNearViewport();
      });
    }, { passive: true });
    revealNearViewport();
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
  const preloader = document.getElementById("royal-preloader");
  const skipPreloader = document.querySelector("[data-skip-preloader]");
  const preloaderProgress = document.querySelector("[data-preloader-progress]");
  const preloaderProgressTrack = document.querySelector(".preloader-progress");
  const preloaderPercent = document.querySelector("[data-preloader-percent]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let preloaderDismissed = false;
  let preloaderFrame = 0;
  let preloaderTimer = 0;
  function dismissPreloader() {
    if (!preloader || !preloader.isConnected || preloaderDismissed) return;
    preloaderDismissed = true;
    document.body.classList.remove("preloading");
    if (prefersReducedMotion) {
      preloader.remove();
      return;
    }
    preloader.classList.add("is-leaving");
    function removeAfterTransition(event) {
      if (event.target !== preloader) return;
      preloader.removeEventListener("transitionend", removeAfterTransition);
      preloader.remove();
    }
    preloader.addEventListener("transitionend", removeAfterTransition);
    window.setTimeout(function () {
      if (preloader.isConnected) preloader.remove();
    }, 1000);
  }
  if (preloader) {
    if (prefersReducedMotion) {
      dismissPreloader();
    } else {
      const duration = 4500;
      const startedAt = window.performance.now();
      function updatePreloaderProgress(now) {
        if (!preloader.isConnected || preloaderDismissed) return;
        const progress = Math.min((now - startedAt) / duration, 1);
        const percentage = Math.round(progress * 100);
        preloaderProgress.style.transform = "scaleX(" + progress + ")";
        preloaderProgressTrack.setAttribute("aria-valuenow", String(percentage));
        preloaderPercent.textContent = percentage + "%";
        if (progress < 1) preloaderFrame = window.requestAnimationFrame(updatePreloaderProgress);
      }
      preloaderFrame = window.requestAnimationFrame(updatePreloaderProgress);
      preloaderTimer = window.setTimeout(function () {
        preloaderProgress.style.transform = "scaleX(1)";
        preloaderProgressTrack.setAttribute("aria-valuenow", "100");
        preloaderPercent.textContent = "100%";
        dismissPreloader();
      }, duration);
      skipPreloader.addEventListener("click", function () {
        window.clearTimeout(preloaderTimer);
        window.cancelAnimationFrame(preloaderFrame);
        dismissPreloader();
      });
    }
  }
})();
