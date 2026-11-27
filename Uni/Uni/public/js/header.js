const isInsidePagesFolder = window.location.pathname.includes("/pages/");
const filePrefix = isInsidePagesFolder ? "../" : "";
const COVENTRY_EMAIL_PATTERN = /^[^\s@]+@coventry\.ac\.uk$/i;

const ROLE_LABELS = {
  student: "Student",
  club_leader: "Club Leader",
  administrator: "Administrator"
};

const header = document.getElementById("siteHeader");

if (header) {
  header.innerHTML = `
    <header class="site-header" id="home">
      <div class="topbar">
        <a class="brand" href="${filePrefix}pages/clubs.html" aria-label="Coventry University Kazakhstan home">
          <img class="brand-mark" src="${filePrefix}images/logo/coventry-logo.png" alt="Coventry University Kazakhstan logo">
          <span>Coventry University<br><strong>Kazakhstan</strong></span>
        </a>
        <label class="header-search">
          <span class="search-icon" aria-hidden="true"></span>
          <span class="sr-only">Search clubs</span>
          <input id="clubSearch" type="search" placeholder="Search for a club" autocomplete="off">
          <button id="clearSearch" class="clear-search" type="button" aria-label="Clear search" hidden>&times;</button>
        </label>
        <div class="header-actions">
          <button class="notification-button" id="notificationButton" type="button" aria-label="Notifications">🔔</button>
          <div class="account-menu">
            <button class="account-button" id="accountButton" type="button" aria-expanded="false">Sign in</button>
            <div class="account-dropdown" id="accountDropdown" hidden></div>
          </div>
        </div>
      </div>
      <nav class="main-nav" aria-label="Primary navigation">
        <a class="nav-link active" href="${filePrefix}pages/clubs.html#clubs">Clubs info</a>
        <a class="nav-link" href="${filePrefix}pages/clubs.html#categories">Categories</a>
        <a class="nav-link" href="${filePrefix}pages/clubs.html#events">Upcoming events</a>
        <a class="nav-link" href="${filePrefix}pages/clubs.html#announcements">Announcements</a>
        <a class="nav-link" href="${filePrefix}pages/create-club.html">Create club</a>
        <a class="nav-link support" href="${filePrefix}pages/contact.html">Support</a>
      </nav>
    </header>
    <div class="modal login-modal" id="loginModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="loginTitle">
      <div class="login-card">
        <button class="modal-close login-close" id="loginClose" type="button" aria-label="Close sign in dialog">&times;</button>
        <h2 id="loginTitle">Welcome back to Coventry Life!</h2>
        <p class="login-subtitle">Sign in with your university e-mail and your password.</p>
        <form id="loginForm" novalidate>
          <div class="login-field">
            <label for="loginEmail">e-mail</label>
            <input id="loginEmail" name="email" type="email" autocomplete="email" placeholder="example@coventry.ac.uk" required>
          </div>
          <div class="login-field">
            <label for="loginPassword">password</label>
            <input id="loginPassword" name="password" type="password" autocomplete="current-password" required>
          </div>
          <p class="login-error" id="loginError" role="alert"></p>
          <button class="login-submit" id="loginSubmit" type="submit">Sign in</button>
        </form>
      </div>
    </div>
  `;

  const accountButton = document.getElementById("accountButton");
  const accountDropdown = document.getElementById("accountDropdown");
  const accountMenu = header.querySelector(".account-menu");
  const notificationButton = document.getElementById("notificationButton");
  const loginModal = document.getElementById("loginModal");
  const loginClose = document.getElementById("loginClose");
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");
  const loginSubmit = document.getElementById("loginSubmit");

  let currentUser = null;

  function renderUser(user) {
    currentUser = user || null;
    if (!currentUser) {
      accountButton.textContent = "Sign in";
      accountButton.setAttribute("aria-expanded", "false");
      accountDropdown.hidden = true;
      accountDropdown.innerHTML = "";
      return;
    }

    accountButton.textContent = currentUser.displayName || currentUser.first_name || currentUser.name;
    // Only fixed markup goes into innerHTML; database strings use textContent.
    accountDropdown.innerHTML = `<strong></strong><span></span><a href="${filePrefix}pages/about.html">My profile</a><p>My clubs</p><ul></ul><button class="account-logout" id="logoutButton" type="button">Sign out</button>`;
    accountDropdown.querySelector("strong").textContent = currentUser.name;
    accountDropdown.querySelector("span").textContent = ROLE_LABELS[currentUser.role] || currentUser.role;

    const clubList = accountDropdown.querySelector("ul");
    const clubNames = Array.isArray(currentUser.clubs) && currentUser.clubs.length > 0
      ? currentUser.clubs.map((club) => club.name)
      : ["No clubs yet"];
    clubNames.forEach((clubName) => {
      const item = document.createElement("li");
      item.textContent = clubName;
      clubList.append(item);
    });

    document.getElementById("logoutButton")?.addEventListener("click", handleLogout);
  }

  function openLoginModal() {
    loginError.textContent = "";
    loginModal.classList.add("open");
    loginModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    loginEmail.focus();
  }

  function closeLoginModal() {
    loginModal.classList.remove("open");
    loginModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    accountButton.focus();
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session state even if network request fails.
    }
    window.location.href = `${filePrefix}pages/clubs.html`;
  }

  accountButton?.addEventListener("click", () => {
    if (!currentUser) {
      openLoginModal();
      return;
    }
    const isOpen = !accountDropdown.hidden;
    accountDropdown.hidden = isOpen;
    accountButton.setAttribute("aria-expanded", String(!isOpen));
  });

  document.addEventListener("click", (event) => {
    if (currentUser && !accountDropdown.hidden && !accountMenu.contains(event.target)) {
      accountDropdown.hidden = true;
      accountButton.setAttribute("aria-expanded", "false");
    }
  });

  loginClose?.addEventListener("click", closeLoginModal);

  loginModal?.addEventListener("click", (event) => {
    if (event.target === loginModal) closeLoginModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && loginModal.classList.contains("open")) {
      closeLoginModal();
    }
  });

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.textContent = "";

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!COVENTRY_EMAIL_PATTERN.test(email)) {
      loginError.textContent = "Please use your @coventry.ac.uk university email.";
      loginEmail.focus();
      return;
    }
    if (!password) {
      loginError.textContent = "Please enter your password.";
      loginPassword.focus();
      return;
    }

    loginSubmit.disabled = true;
    loginSubmit.textContent = "Signing in...";

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        loginError.textContent = data.error || "Sign in failed. Please try again.";
        return;
      }

      renderUser(data);
      loginForm.reset();
      closeLoginModal();
      window.dispatchEvent(new CustomEvent("auth:change", { detail: data }));
    } catch {
      loginError.textContent = "Could not reach the server. Please try again.";
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.textContent = "Sign in";
    }
  });

  notificationButton?.addEventListener("click", () => {
    window.location.href = `${filePrefix}pages/notifications.html`;
  });

  fetch("/api/me")
    .then((response) => (response.ok ? response.json() : null))
    .then((user) => renderUser(user))
    .catch(() => renderUser(null));
}
