// Each reason has its own follow-up question. The text is what gets saved.
const REASONS = [
  ["I finished interviewing", "How did it go, and did Who Asked help?"],
  ["The company tags were wrong or old", "Which company or problem was off?"],
  ["The hints didn’t help", "What did you need that the hints didn’t give you?"],
  ["Something broke", "What broke, and what were you doing?"],
  ["It got in the way on LeetCode", "What was in the way?"],
  ["I didn’t like the access it needs", "Which permission or data worried you?"],
  ["I use something else now", "What do you use, and what does it do better?"],
  ["I’m taking a break from LeetCode", "Anything that would bring you back?"],
  ["I was only trying it out", "What were you hoping to find?"],
  ["Something else", "What happened?"],
];

const $ = (id) => document.getElementById(id);
const form = $("form"), mark = $("mark"), button = $("submit");
const endpoint = document.querySelector('meta[name="feedback-endpoint"]').content.trim();
const version = (new URLSearchParams(location.search).get("v") || "").match(/^\d{1,5}(\.\d{1,5}){0,3}$/)?.[0] || "";
// A retry sends the same id, so the sheet never gets one answer twice.
const id = crypto.randomUUID();

for (const [reason] of REASONS) {
  const label = document.createElement("label"), input = document.createElement("input"), text = document.createElement("span");
  input.type = "radio";
  input.name = "reason";
  input.value = text.textContent = reason;
  label.append(input, text);
  $("reasons").append(label);
}
if (version) $("privacy").textContent = `Only what you enter here and your version (${version}) are saved, in a private Google Sheet.`;

// The logo starts whole, then its pixels come loose.
mark.classList.add("whole");
setTimeout(() => mark.classList.remove("whole"), 450);

$("reasons").addEventListener("change", (event) => {
  $("detail-label").textContent = REASONS.find(([reason]) => reason === event.target.value)[1];
  $("more").hidden = false;
});

function emailOk() {
  const ok = $("email").validity.valid;
  $("email-error").hidden = ok;
  $("email").setAttribute("aria-invalid", String(!ok));
  return ok;
}
// Checked on send and cleared while typing. Doing either on blur would move the
// button under the pointer and lose the click.
$("email").addEventListener("input", () => {
  $("email-error").hidden = true;
  $("email").removeAttribute("aria-invalid");
});

function fail(message) {
  $("form-error").textContent = message;
  $("form-error").hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  $("form-error").hidden = true;
  if (!emailOk()) return $("email").focus();
  if (!endpoint) return fail("This form isn’t connected yet, so your answer was not sent.");
  const answers = { ...Object.fromEntries(new FormData(form)), version, id };
  button.disabled = true;
  button.textContent = "Sending…";
  try {
    // text/plain avoids a CORS preflight, which Apps Script cannot answer.
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify(answers),
      signal: AbortSignal.timeout(20000),
    });
    if (!(await response.json()).ok) throw new Error("Not saved");
    sent();
  } catch {
    fail("Your answer didn’t go through. Check your connection and send it again. Nothing you typed is lost.");
    button.disabled = false;
    button.textContent = "Send feedback";
  }
});

function sent() {
  document.body.classList.add("sent");
  $("title").textContent = "Got it. Thank you.";
  $("lede").textContent = "Your answer is saved and I’ll read it. You can close this tab now.";
  document.title = "Who Asked: thank you";
  scrollTo(0, 0);
  $("title").focus();
  setTimeout(() => mark.classList.add("whole"), 250);
}
