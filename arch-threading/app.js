// The Arch demo: service tabs, a service picker and a text-to-book request.
// Nothing is sent anywhere: the button opens the phone's Messages app with
// the request typed out, and the salon confirms by text.

const PHONE = "+17732349897";
const DAYS_AHEAD = 6;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// Tabs (Threading / Waxing / Facials), with arrow-key support.
const tabs = $$(".tab");
const selectTab = (tab) => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
};
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

// Day chips: today, tomorrow, then the next few days by name.
const daysBox = $("#days");
const dayLabel = (date, offset) => {
  if (offset === 0) return { chip: "Today", text: "today" };
  if (offset === 1) return { chip: "Tomorrow", text: "tomorrow" };
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
  const long = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  return { chip: `${weekday} ${date.getDate()}`, text: `on ${long}` };
};
daysBox.replaceChildren(
  ...Array.from({ length: DAYS_AHEAD }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const { chip, text } = dayLabel(date, offset);
    const button = document.createElement("button");
    button.className = "chip";
    button.dataset.day = text;
    button.textContent = chip;
    button.setAttribute("aria-pressed", String(offset === 1));
    return button;
  }),
);

// Single-choice chip groups (day, time).
const pickOne = (box) => {
  box.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$(".chip", box).forEach((c) =>
      c.setAttribute("aria-pressed", String(c === chip)),
    );
    update();
  });
};
pickOne(daysBox);
pickOne($("#times"));

// Services: tap to add or remove.
$$(".item").forEach((item) =>
  item.addEventListener("click", () => {
    const on = item.getAttribute("aria-pressed") === "true";
    item.setAttribute("aria-pressed", String(!on));
    update();
  }),
);

const listOf = (words) =>
  words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

const summary = $("#summary");
const send = $("#send");
const count = $("#picked-count");

function update() {
  const services = $$('.item[aria-pressed="true"]').map(
    (i) => i.dataset.service,
  );
  const day = $('#days [aria-pressed="true"]')?.dataset.day ?? "";
  const time = $('#times [aria-pressed="true"]')?.dataset.time ?? "";
  count.textContent = services.length
    ? `${services.length} added`
    : "Tap to add";
  if (!services.length) {
    summary.textContent = "Add a service above to start.";
    send.setAttribute("aria-disabled", "true");
    send.href = `sms:${PHONE}`;
    return;
  }
  const what = listOf(services);
  const message = `Hi! I'd like to book ${what} ${day} ${time}. Is there a time that works?`;
  summary.textContent = `${what[0].toUpperCase()}${what.slice(1)} ${day} ${time}.`;
  send.removeAttribute("aria-disabled");
  send.href = `sms:${PHONE}?&body=${encodeURIComponent(message)}`;
}

update();
