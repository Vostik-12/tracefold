const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function openPanel(title, body) {
  modal.innerHTML =
    '<div class="row"><h2>' +
    esc(title) +
    '</h2><button aria-label="Close" onclick="modal.close()">' +
    icon("x") +
    "</button></div>" +
    body;
  modal.showModal();
}
const examples = [
  "TypeError: Cannot read properties of undefined (reading 'name')\n    at UserCard (src/components/UserCard.tsx:18:21)\n    at Profile (src/pages/Profile.tsx:44:9)\n    at render (node_modules/react/render.js:120:4)",
  'Traceback (most recent call last):\n  File "app/main.py", line 36, in main\n    show_profile(data)\n  File "app/profile.py", line 12, in show_profile\n    print(data["name"])\nKeyError: \'name\'',
  "Error: listen EADDRINUSE: address already in use :::3000\n    at Server.listen (node:net:2000:7)\n    at start (src/server.js:32:12)",
];
let historyList = [];
try {
  historyList = JSON.parse(sessionStorage.tracefold || "[]");
} catch {}
const wave =
  '<svg viewBox="0 0 440 170" aria-hidden="true">' +
  Array.from(
    { length: 34 },
    (_, i) =>
      '<path d="M0 ' +
      (96 + i) +
      " C120 " +
      (170 - i * 4) +
      " 130 " +
      (-115 + i * 7) +
      " 229 " +
      (91 + i) +
      " S365 " +
      (12 - i * 2) +
      " 440 " +
      (86 + i) +
      '" fill="none" stroke="hsl(' +
      (250 + i) +
      ',95%,74%)" stroke-width="1" opacity="' +
      (0.9 - i * 0.014) +
      '"/>',
  ).join("") +
  "</svg>";
main.innerHTML =
  '<section class="intro">' +
  wave +
  '<h1>Decode the <em>error.</em></h1><p>Paste a stack trace to find the cause and your next step.</p></section><section class="editor"><div class="row bar"><span>' +
  icon("terminal") +
  ' Error input</span><button id="upload">' +
  icon("file-up") +
  ' Load log</button><input type="file" hidden accept=".log,.txt"></div><textarea aria-label="Error log" spellcheck="false" maxlength="120000" placeholder="Paste your error or stack trace here…"></textarea><div class="controls row"><input id="root" maxlength="120" placeholder="Project path (optional)" aria-label="Project path"><button class="primary" id="run">Analyze error ' +
  icon("arrow-right") +
  '</button></div></section><p id="error" role="alert"></p><div class="samples"><span>Try a sample</span>' +
  ["JavaScript", "Python", "Node.js"]
    .map(
      (n, i) => '<button onclick="sample(' + i + ')"><i></i>' + n + "</button>",
    )
    .join("") +
  '</div><div id="result"></div><footer>' +
  icon("lock-keyhole") +
  " Runs locally. Logs stay in this tab.</footer>";
const input = $("textarea"),
  file = $("[type=file]"),
  root = $("#root"),
  result = $("#result");
$("#historyBtn").innerHTML = icon("history") + " History";
$("#historyBtn").onclick = () =>
  openPanel(
    "Session history",
    "<p>Last 10 analyses in this tab.</p>" +
      historyList
        .map(
          ([log], i) =>
            '<button onclick="restore(' +
            i +
            ')"><strong>' +
            esc(log.slice(0, 90)) +
            "</strong><small>" +
            log.split("\n").length +
            " lines</small></button>",
        )
        .join("") +
      (historyList.length
        ? '<button id="clear" onclick="clearHistory()">Clear history</button>'
        : "No analyses yet."),
  );
function persist() {
  try {
    sessionStorage.tracefold = JSON.stringify(historyList);
  } catch {}
}
function clearHistory() {
  historyList = [];
  persist();
  modal.close();
}
function restore(i) {
  modal.close();
  [input.value, root.value] = historyList[i];
  run();
}
function sample(i) {
  input.value = examples[i];
  root.value = "";
  run();
}
$("#upload").onclick = () => file.click();
file.onchange = async () => {
  const f = file.files[0];
  if (!f) return;
  file.value = "";
  if (f.size > 120000)
    return ($("#error").textContent = "Choose a text log under 120 KB.");
  input.value = await f.text();
  run();
};
input.oninput = root.oninput = () => {
  result.innerHTML = "";
  $("#error").textContent = "";
};
input.onkeydown = (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run();
};
$("#run").onclick = run;
function jump(i) {
  const el = $("#line" + i);
  $(".selected")?.classList.remove("selected");
  el.classList.add("selected");
  el.scrollIntoView({ block: "center" });
}
function run() {
  const raw = input.value;
  if (!raw.trim()) {
    input.focus();
    $("#error").textContent = "Paste an error or choose a sample first.";
    return;
  }
  $("#error").textContent = "";
  const { lines, hit, rule, frames, focus } = analyze(raw, root.value.trim());
  historyList = [
    [raw, root.value],
    ...historyList.filter(([v]) => v !== raw),
  ].slice(0, 10);
  persist();
  result.innerHTML =
    "<article><h2>" +
    (rule ? rule[1] : "No matching rule") +
    "</h2><p>" +
    (rule
      ? rule[2]
      : "Check the first failure and the nearest application frame. Include the exception type and full message for a more specific match.") +
    "</p>" +
    (focus
      ? "<p>Start at <strong>" +
        esc(focus.file) +
        ":" +
        focus.line +
        "</strong></p>"
      : "") +
    (rule
      ? '<div class="row"><b>Example to adapt</b><button id="copy">' +
        icon("copy") +
        " Copy</button></div><pre>" +
        esc(rule[3]) +
        '</pre><a target="_blank" rel="noreferrer" href="' +
        rule[4] +
        '">Documentation ' +
        icon("arrow-up-right") +
        "</a>"
      : "") +
    '</article><article><h2>Stack trace</h2><div class="frames">' +
    frames
      .slice(0, 60)
      .map(
        (f) =>
          '<button onclick="jump(' +
          f.i +
          ')">' +
          (f.local ? "Project" : "External") +
          " · " +
          esc(f.file) +
          ":" +
          f.line +
          "</button>",
      )
      .join("") +
    '</div><div class="log">' +
    lines
      .map(
        (s, i) =>
          '<div class="' +
          (i === hit ? "hit" : "") +
          '" id="line' +
          i +
          '">' +
          String(i + 1).padStart(4) +
          "  " +
          esc(s) +
          "</div>",
      )
      .join("") +
    "</div></article>";
  if (rule)
    $("#copy").onclick = async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(rule[3]);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Select text below";
      }
    };
  result.scrollIntoView({ block: "start" });
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("sw.js").catch(() => {});
