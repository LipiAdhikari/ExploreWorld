// ─── Scroll-to-Top Button ────────────────────
const topBtn = document.getElementById("topBtn");

if (topBtn) {
  window.addEventListener("scroll", () => {
    topBtn.style.display = window.scrollY > 300 ? "block" : "none";
  });

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
// ─── Package prices map (for booking summary) ─
const packagePrices = {
  "Everest Base Camp Trek": 1200,
  "Pokhara Lakeside Tour": 300,
  "Chitwan Jungle Safari": 250,
  "Kathmandu Heritage Tour": 150,
  "Lumbini Spiritual Tour": 180,
  "Upper Mustang Expedition": 950,
  "Ghandruk Village Trek": 420,
  "Marpha Apple Trail": 580,
  "Dhorpatan Wildlife Reserve": 490,
};

// ─── Booking Form ────────────────────────────
const bookingForm = document.getElementById("booking-form");

if (bookingForm) {
  // Populate the select from XML
  fetch("xml/packages.xml")
    .then((res) => res.text())
    .then((str) => new DOMParser().parseFromString(str, "text/xml"))
    .then((xmlDoc) => {
      const pkgs = xmlDoc.getElementsByTagName("package");
      const sel = document.getElementById("package");
      if (!sel) return;
      while (sel.options.length > 1) sel.remove(1);
      for (let i = 0; i < pkgs.length; i++) {
        const name = pkgs[i].getElementsByTagName("name")[0]?.textContent || "";
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        sel.appendChild(opt);
      }
    })
    .catch(() => {
      /* keep static options as fallback */
    });
  // Dynamic booking summary update
  const updateSummary = () => {
    const pkg = document.getElementById("package")?.value || "";
    const travelers =
      parseInt(document.getElementById("travelers")?.value) || 1;
    const date = document.getElementById("travel-date")?.value || "";
    const fname = document.getElementById("fname")?.value || "";
    const lname = document.getElementById("lname")?.value || "";

    const summaryEl = document.getElementById("booking-summary");
    if (!summaryEl) return;

    const price = packagePrices[pkg] || 0;
    const total = price * travelers;

    let dateStr = date
      ? new Date(date).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "—";

    summaryEl.innerHTML = `
      <h6> Booking Summary</h6>
      <div class="summary-row"><span>Name</span><span>${fname || "—"} ${lname || ""}</span></div>
      <div class="summary-row"><span>Package</span><span>${pkg || "—"}</span></div>
      <div class="summary-row"><span>Travel Date</span><span>${dateStr}</span></div>
      <div class="summary-row"><span>Travelers</span><span>${travelers}</span></div>
      <div class="summary-row"><span>Price/person</span><span>$${price || "—"}</span></div>
      <div class="summary-row"><span>Total</span><span>${total ? "$" + total.toLocaleString() : "—"}</span></div>
    `;
  };

  ["package", "travelers", "travel-date", "fname", "lname"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", updateSummary);
    if (el) el.addEventListener("change", updateSummary);
  });

  // Form submit
  bookingForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const firstName = document.getElementById("fname")?.value.trim();
    const lastName = document.getElementById("lname")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const phone = document.getElementById("phone")?.value.trim();
    const packageSelected = document.getElementById("package")?.value;
    const travelDate = document.getElementById("travel-date")?.value;

    if (!firstName || !lastName || !email || !packageSelected || !travelDate) {
      showToast(
        "⚠️",
        "Missing Fields",
        "Please fill in all required fields.",
        "#f59e0b",
      );
      return;
    }

    const phoneRegex = /^\+?[\d\s\-]{7,15}$/;
    if (phone && !phoneRegex.test(phone)) {
      showToast(
        "⚠️",
        "Invalid Phone",
        "Please enter a valid phone number.",
        "#f59e0b",
      );
      return;
    }

    const submitBtn = bookingForm.querySelector("button[type='submit']");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Processing…";
    }

    setTimeout(() => {
      showToast(
        "✅",
        "Booking Confirmed!",
        `Thank you, ${firstName}! We'll contact you at ${email}.`,
        "#22c55e",
      );
      bookingForm.reset();
      updateSummary();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Book Now";
      }
    }, 900);
  });
}

// ─── Contact Form ────────────────────────────
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    showToast(
      "✅",
      "Message Sent!",
      "We'll get back to you shortly.",
      "#22c55e",
    );
    contactForm.reset();
  });
}

// ─── Packages XML Loader (packages.html) ─────
const packagesContainer = document.getElementById("packages-container");

if (packagesContainer) {
  packagesContainer.innerHTML = `
    <div class="col-12 text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-3 text-muted">Loading packages…</p>
    </div>`;

  fetch("xml/packages.xml")
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load packages");
      return response.text();
    })
    .then((str) => new DOMParser().parseFromString(str, "text/xml"))
    .then((data) => {
      const packages = data.getElementsByTagName("package");

      if (!packages.length) {
        packagesContainer.innerHTML = `<div class="col-12 text-center text-muted py-4">No packages found.</div>`;
        return;
      }

      let output = "";

      for (let i = 0; i < packages.length; i++) {
        const get = (tag) =>
          packages[i].getElementsByTagName(tag)[0]?.textContent?.trim() || "";

        const name = get("name");
        const image = get("image");
        const destinations = get("destinations");
        const duration = get("duration");
        const price = get("price");
        const type = get("type");
        const rating = get("rating");
        const stars = parseFloat(rating) || 0;
        const fullStars = Math.floor(stars);
        const starStr = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);

        output += `
          <div class="col-md-6 col-lg-4">
            <div class="card package-card h-100 shadow-sm">
              <div style="position:relative;overflow:hidden;">
                <img src="${image}" class="card-img-top" alt="${name}" 
                     style="height:200px;object-fit:cover;transition:transform 0.4s ease;"
                     onmouseover="this.style.transform='scale(1.05)'"
                     onmouseout="this.style.transform='scale(1)'">
                <span class="badge position-absolute" 
                      style="top:12px;left:12px;background:rgba(11,31,58,0.75);color:white;
                             backdrop-filter:blur(6px);border-radius:8px;padding:5px 12px;font-size:0.75rem;">
                  ${type}
                </span>
              </div>
              <div class="card-body d-flex flex-column">
                <h5 class="fw-bold mb-1" style="font-size:1rem;">${name}</h5>
                <p class="text-muted mb-2" style="font-size:0.82rem;">📍 ${destinations}</p>
                <div class="d-flex gap-3 mb-3" style="font-size:0.85rem;color:#5a6a8a;">
                  <span>🕒 ${duration}</span>
                  <span style="color:#f5b942;">${starStr} <small style="color:#5a6a8a;">(${rating})</small></span>
                </div>
                <div class="mt-auto d-flex justify-content-between align-items-center">
                  <div>
                    <span style="font-size:1.4rem;font-weight:800;color:#1a56db;">$${price}</span>
                    <span style="font-size:0.75rem;color:#8899bb;"> / person</span>
                  </div>
                  <a href="booking.html?pkg=${encodeURIComponent(name)}" class="btn btn-primary btn-sm">
                    Book Now
                  </a>
                </div>
              </div>
            </div>
          </div>
        `;
      }

      packagesContainer.innerHTML = output;
    })
    .catch((err) => {
      packagesContainer.innerHTML = `
        <div class="col-12 text-center py-5">
          <p class="text-danger">⚠️ Could not load packages. Please try again.</p>
        </div>`;
      console.error("Package load error:", err);
    });
}

// ─── Pre-select package from URL param ───────
if (document.getElementById("package")) {
  const urlParams = new URLSearchParams(window.location.search);
  const pkgParam = urlParams.get("pkg");
  if (pkgParam) {
    // Wait for XML-populated options, then set
    setTimeout(() => {
      const sel = document.getElementById("package");
      if (sel) {
        for (let opt of sel.options) {
          if (opt.value === pkgParam) {
            opt.selected = true;
            break;
          }
        }
        // Trigger summary update
        sel.dispatchEvent(new Event("change"));
      }
    }, 800);
  }
}

// ─── Toast Helper ─────────────────────────────
function showToast(icon, title, body, color = "#22c55e") {
  let toast = document.getElementById("ew-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "ew-toast";
    toast.className = "booking-toast";
    document.body.appendChild(toast);
  }

  toast.style.borderLeftColor = color;
  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-title">${title}</div>
    <div class="toast-body">${body}</div>
  `;
  toast.style.display = "block";

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.4s ease";
    setTimeout(() => {
      toast.style.display = "none";
      toast.style.opacity = "1";
    }, 400);
  }, 4000);
}
