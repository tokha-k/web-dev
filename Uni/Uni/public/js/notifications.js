const notificationsList = document.getElementById("notificationsList");
const notificationsStatus = document.getElementById("notificationsStatus");

const CLUB_REQUEST_ICON = `
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="M24 6l4.6 9.3 10.3 1.5-7.4 7.2 1.8 10.2L24 29.4l-9.3 4.8 1.8-10.2-7.4-7.2 10.3-1.5L24 6z" stroke="#0c1b66" stroke-width="2.6" stroke-linejoin="round"/>
  </svg>
`;

const GENERAL_ICON = `
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="M24 6l14 6v11c0 9.4-6 16.7-14 19-8-2.3-14-9.6-14-19V12l14-6z" stroke="#0c1b66" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M18 24l4.2 4.2L30 20" stroke="#0c1b66" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

function createCardElement({ prefix, highlight, suffix, bodyText, iconSvg, actions }) {
  const card = document.createElement("article");
  card.className = "notification-card";

  const tab = document.createElement("div");
  tab.className = "notification-tab";
  if (prefix) tab.append(document.createTextNode(prefix));
  if (highlight) {
    const accent = document.createElement("span");
    accent.className = "notification-highlight";
    accent.textContent = highlight;
    tab.append(accent);
  }
  if (suffix) tab.append(document.createTextNode(suffix));

  const body = document.createElement("div");
  body.className = "notification-body";

  const iconWrap = document.createElement("div");
  iconWrap.className = "notification-icon";
  iconWrap.innerHTML = iconSvg;

  const text = document.createElement("p");
  text.className = "notification-text";
  text.textContent = bodyText;

  body.append(iconWrap, text);
  if (actions) body.append(actions);

  card.append(tab, body);
  return card;
}

function buildPendingClubCard(application) {
  const actions = document.createElement("div");
  actions.className = "notification-actions";

  const acceptBtn = document.createElement("button");
  acceptBtn.type = "button";
  acceptBtn.className = "btn-accept";
  acceptBtn.textContent = "Accept";

  const declineBtn = document.createElement("button");
  declineBtn.type = "button";
  declineBtn.className = "btn-decline";
  declineBtn.textContent = "Decline";

  actions.append(acceptBtn, declineBtn);

  const vpNote = application.vice_president_name
    ? ` Vice-president: ${application.vice_president_name}.`
    : "";

  const card = createCardElement({
    prefix: "! ",
    highlight: `New club request: ${application.proposed_name}`,
    suffix: " !",
    bodyText: `${application.applicant_name} submitted a request to create ${application.proposed_name} (${application.category_name}). Purpose: ${application.purpose}${vpNote}`,
    iconSvg: CLUB_REQUEST_ICON,
    actions
  });

  async function review(action) {
    acceptBtn.disabled = true;
    declineBtn.disabled = true;
    notificationsStatus.textContent = "";

    try {
      const response = await fetch(`/api/club-applications/${application.id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      const result = await response.json();

      if (!response.ok) {
        notificationsStatus.textContent = result.error || "Action failed. Please try again.";
        acceptBtn.disabled = false;
        declineBtn.disabled = false;
        return;
      }

      card.remove();
      notificationsStatus.textContent = result.message;
      if (notificationsList.children.length === 0) {
        const empty = document.createElement("p");
        empty.className = "notifications-empty";
        empty.textContent = "No notifications right now.";
        notificationsList.append(empty);
      }
    } catch {
      notificationsStatus.textContent = "Could not reach the server. Please try again.";
      acceptBtn.disabled = false;
      declineBtn.disabled = false;
    }
  }

  acceptBtn.addEventListener("click", () => review("approve"));
  declineBtn.addEventListener("click", () => review("decline"));

  return card;
}

async function loadNotifications(providedUser) {
  notificationsStatus.textContent = "";
  notificationsList.innerHTML = "";

  let user = providedUser;
  if (user === undefined) {
    try {
      const meRes = await fetch("/api/me");
      user = meRes.ok ? await meRes.json() : null;
    } catch {
      user = null;
    }
  }

  if (!user) {
    notificationsStatus.textContent = "Please sign in to view your notifications.";
    return;
  }

  try {
    const requests = [fetch("/api/me/notifications")];
    if (user.role === "administrator") {
      requests.push(fetch("/api/club-applications/pending"));
    }

    const [notifRes, pendingRes] = await Promise.all(requests);
    const notifications = notifRes.ok ? await notifRes.json() : [];
    const pendingApps = pendingRes && pendingRes.ok ? await pendingRes.json() : [];

    pendingApps.forEach((app) => {
      notificationsList.append(buildPendingClubCard(app));
    });

    notifications
      .filter((n) => !(user.role === "administrator" && n.type === "new request" && n.title === "New club application"))
      .forEach((n) => {
        notificationsList.append(createCardElement({
          prefix: "! ",
          highlight: n.title,
          suffix: " !",
          bodyText: n.message,
          iconSvg: GENERAL_ICON
        }));
      });

    if (notificationsList.children.length === 0) {
      const empty = document.createElement("p");
      empty.className = "notifications-empty";
      empty.textContent = "No notifications right now.";
      notificationsList.append(empty);
    }
  } catch {
    notificationsStatus.textContent = "Could not load notifications.";
  }
}

window.addEventListener("auth:change", (event) => loadNotifications(event.detail));
loadNotifications();
