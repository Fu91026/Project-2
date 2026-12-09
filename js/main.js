const themeBtn = document.querySelector("#themeBtn");
const savedCount = document.querySelector("#savedCount");
const yearSpan = document.querySelector("#year");

const itemList = document.querySelector("#itemList"); // index.html

const itemTitle = document.querySelector("#itemTitle"); // detail.html
const itemLead = document.querySelector("#itemLead");
const itemImage = document.querySelector("#itemImage");
const itemOverview = document.querySelector("#itemOverview");
const itemOverviewMore = document.querySelector("#itemOverviewMore");
const readMoreBtn = document.querySelector("#readMoreBtn");
const keyPoints = document.querySelector("#keyPoints");
const faqList = document.querySelector("#faqList");
const saveBtn = document.querySelector("#saveBtn");

const contactForm = document.querySelector("#contactForm"); // contact.html
const confirmBox = document.querySelector("#confirmBox");
const messageField = document.querySelector("#message");
const charCount = document.querySelector("#charCount");


// ---------- saved items (list of ids) ----------
let savedIds = [];

// get the saved ids from localStorage
function loadSavedIds() {
  try {
    const stored = localStorage.getItem("savedIds");
    if (stored) {
      const list = JSON.parse(stored);
      if (Array.isArray(list)) {
        savedIds = list;
      }
    }
  } catch (error) {
    savedIds = [];
  }
  // only keep ids that still exist in data.js
  savedIds = savedIds.filter(function (id) {
    return items.some(function (item) {
      return item.id === id;
    });
  });
}

// save the ids so the count is still there on the other pages
function storeSavedIds() {
  try {
    localStorage.setItem("savedIds", JSON.stringify(savedIds));
  } catch (error) {
    // if storage does not work the site still works, the count just resets
  }
}

// show the number in the navbar badge
function updateSavedCount() {
  if (savedCount) {
    savedCount.textContent = savedIds.length;
  }
}

// check if one item is saved
function isSaved(id) {
  return savedIds.includes(id);
}

// add or remove an id, returns true if it is saved now
function toggleSaved(id) {
  if (isSaved(id)) {
    savedIds = savedIds.filter(function (savedId) {
      return savedId !== id;
    });
  } else {
    savedIds.push(id);
  }
  storeSavedIds();
  updateSavedCount();
  return isSaved(id);
}

// change a Save button to look saved or not saved
function updateSaveButton(button, saved) {
  button.classList.toggle("is-saved", saved);
  button.textContent = saved ? "Saved" : "Save";
  button.setAttribute("aria-pressed", String(saved));
}


// ---------- dark mode ----------
// switch data-bs-theme on <html>, change the button text and aria-pressed
function setTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  themeBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
  try {
    localStorage.setItem("theme", theme);
  } catch (error) {
    // ignore, the theme just will not be remembered
  }
}

// click the button to go light <-> dark
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-bs-theme");
  setTheme(current === "dark" ? "light" : "dark");
}


// ---------- index.html: cards ----------
// make the html for one card from one item object
function makeCard(item) {
  const saved = isSaved(item.id);

  const tagsHTML = item.tags
    .map(function (tag) {
      return `<li><span class="badge badge-outline theme-secondary">${tag}</span></li>`;
    })
    .join("");

  return `
    <div class="col-12 md:col-6 lg:col-4">
      <article class="card h-100">
        <img class="card-img-top card-img" src="${item.image}" alt="${item.imageAlt}" loading="lazy">
        <div class="card-body">
          <div class="card-meta">
            <span class="badge badge-subtle theme-primary">${item.category}</span>
            <span>${item.year}</span>
          </div>
          <h3>${item.title}</h3>
          <p class="card-text-short">${item.description}</p>
          <ul class="tag-list">${tagsHTML}</ul>
          <div class="card-buttons">
            <a class="btn-solid theme-primary" href="detail.html?id=${item.id}">Details<span class="visually-hidden"> of ${item.title}</span></a>
            <button type="button" class="btn-subtle theme-secondary save-btn${saved ? " is-saved" : ""}" data-id="${item.id}" aria-pressed="${saved}" aria-label="Save ${item.title}">${saved ? "Saved" : "Save"}</button>
          </div>
        </div>
      </article>
    </div>`;
}

// draw all the cards with map + join
function showCards() {
  itemList.innerHTML = items.map(makeCard).join("");
}


// ---------- detail.html ----------
let currentItem = null;

// read ?id=3 from the url and find that item
function getItemFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const idText = params.get("id");
  if (idText === null) {
    return items[0];
  }
  const id = Number(idText);
  return items.find(function (item) {
    return item.id === id;
  });
}

// make the html for one accordion question (details + summary)
function makeFaqItem(faq) {
  return `
    <details class="accordion-item">
      <summary class="accordion-header">
        ${faq.question}
        <svg class="accordion-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m2 5 6 6 6-6"></path></svg>
      </summary>
      <div class="accordion-body">${faq.answer}</div>
    </details>`;
}

// put one item's info into the detail page
function showDetail(item) {
  currentItem = item;

  document.title = item.title + " | Fu Zhiyuan";
  itemTitle.textContent = item.title;
  itemLead.textContent = item.description;
  itemImage.src = item.image;
  itemImage.alt = item.imageAlt;
  itemOverview.textContent = item.overview;
  itemOverviewMore.textContent = item.overviewMore;

  keyPoints.innerHTML = item.keyPoints
    .map(function (point) {
      return `<li>${point}</li>`;
    })
    .join("");

  faqList.innerHTML = item.faq.map(makeFaqItem).join("");

  // sidebar info
  document.querySelector("#metaCategory").textContent = item.category;
  document.querySelector("#metaYear").textContent = item.year;
  document.querySelector("#metaPeriod").textContent = item.period;
  document.querySelector("#metaOrganization").textContent = item.organization;
  document.querySelector("#metaRole").textContent = item.role;
  document.querySelector("#metaTags").innerHTML = item.tags
    .map(function (tag) {
      return `<span class="badge badge-subtle theme-primary">${tag}</span>`;
    })
    .join(" ");

  updateSaveButton(saveBtn, isSaved(item.id));
}

// if the id in the url is wrong show a message and hide the empty parts
function showNotFound() {
  document.title = "Item not found | Fu Zhiyuan";
  itemTitle.textContent = "Item not found";
  itemLead.textContent = "Sorry, I could not find that item. Please go back and pick one from the list.";
  itemImage.classList.add("d-none");
  saveBtn.classList.add("d-none");
  readMoreBtn.classList.add("d-none");
}

// Read more / Show less for the overview text
function toggleReadMore() {
  const isHidden = itemOverviewMore.classList.toggle("d-none");
  readMoreBtn.textContent = isHidden ? "Read more" : "Show less";
  readMoreBtn.setAttribute("aria-expanded", String(!isHidden));
}


// ---------- contact.html ----------
// show the live character count under the message box
function updateCharCount() {
  charCount.textContent = `${messageField.value.length} / ${messageField.maxLength} characters`;
}

// show an error message under a field
function showError(field, message) {
  document.querySelector("#" + field.id + "Feedback").textContent = message;
  field.classList.add("is-invalid");
  field.setAttribute("aria-invalid", "true");
}

// remove the error from a field
function clearError(field) {
  document.querySelector("#" + field.id + "Feedback").textContent = "";
  field.classList.remove("is-invalid");
  field.removeAttribute("aria-invalid");
}

// check one field, give back an error message or "" if it is ok
function getError(field) {
  const value = field.value.trim();

  if (field.id === "firstName" && value === "") {
    return "Please enter your first name.";
  }
  if (field.id === "lastName" && value === "") {
    return "Please enter your last name.";
  }
  if (field.id === "email") {
    if (value === "") {
      return "Please enter your email.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Please enter a real email like name@example.com.";
    }
  }
  if (field.id === "topic" && value === "") {
    return "Please choose a topic.";
  }
  if (field.id === "message") {
    if (value === "") {
      return "Please write a message.";
    }
    if (value.length < 10) {
      return "Your message is too short. Please write at least 10 characters.";
    }
  }
  if (field.id === "consent" && !field.checked) {
    return "Please tick the box so I can contact you.";
  }
  return "";
}

// when the form is sent: check all fields, then show errors or the thank-you box
function handleSubmit(event) {
  event.preventDefault();
  confirmBox.classList.add("d-none");

  const fields = [
    document.querySelector("#firstName"),
    document.querySelector("#lastName"),
    document.querySelector("#email"),
    document.querySelector("#topic"),
    messageField,
    document.querySelector("#consent")
  ];

  let firstBadField = null;

  for (const field of fields) {
    const error = getError(field);
    if (error !== "") {
      showError(field, error);
      if (firstBadField === null) {
        firstBadField = field;
      }
    } else {
      clearError(field);
    }
  }

  if (firstBadField !== null) {
    firstBadField.focus();
    return;
  }

  const firstName = document.querySelector("#firstName").value.trim();
  confirmBox.textContent = `Thanks, ${firstName}! Your message was received. I will reply by email soon.`;
  confirmBox.classList.remove("d-none");
  contactForm.reset();
  updateCharCount();
}


// ---------- run things when the page loads ----------
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// saved ids first, so the badge is right on every page
loadSavedIds();
updateSavedCount();

// theme (all pages have the button)
if (themeBtn) {
  let startTheme = "light";
  try {
    if (localStorage.getItem("theme") === "dark") {
      startTheme = "dark";
    }
  } catch (error) {
    startTheme = "light";
  }
  setTheme(startTheme);
  themeBtn.addEventListener("click", toggleTheme);
}

// index page
if (itemList) {
  showCards();

  // one listener for all Save buttons
  itemList.addEventListener("click", function (event) {
    const button = event.target.closest(".save-btn");
    if (!button) {
      return;
    }
    const saved = toggleSaved(Number(button.dataset.id));
    updateSaveButton(button, saved);
  });
}

// detail page
if (itemTitle) {
  const item = getItemFromUrl();
  if (item) {
    showDetail(item);

    readMoreBtn.addEventListener("click", toggleReadMore);

    saveBtn.addEventListener("click", function () {
      const saved = toggleSaved(currentItem.id);
      updateSaveButton(saveBtn, saved);
    });
  } else {
    showNotFound();
  }
}

// contact page
if (contactForm) {
  updateCharCount();
  messageField.addEventListener("input", updateCharCount);
  contactForm.addEventListener("submit", handleSubmit);

  for (const field of contactForm.querySelectorAll("input, select, textarea")) {
    field.addEventListener("input", function () {
      clearError(field);
    });
    field.addEventListener("change", function () {
      clearError(field);
    });
  }
}