const mdn =
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/";
const py = "https://docs.python.org/3/library/exceptions.html#";
const node = "https://nodejs.org/api/errors.html#";
const rules = [
  [
    /Cannot read propert(?:ies|y) of (undefined|null)/i,
    "Missing value",
    "A property was read before its parent object had a value. Check the response shape and the first render before data arrives.",
    "if (user == null) return null;\nconst name = user.name;",
    mdn + "No_properties",
  ],
  [
    /ReferenceError: .+ is not defined/i,
    "Unknown variable",
    "The identifier is missing from this scope. Check spelling, imports and where the variable is declared.",
    'import { format } from "./format.js";',
    mdn + "Not_defined",
  ],
  [
    /TypeError: .+ is not a function/i,
    "Value is not callable",
    "Inspect the value at the call site. A missing export or a reassigned callback can replace a function with data.",
    "console.log(typeof callback, callback);",
    mdn + "Not_a_function",
  ],
  [
    /ModuleNotFoundError/,
    "Missing Python module",
    "The active interpreter cannot find a module. Check the virtual environment and the package name before installing anything.",
    "import sys\nprint(sys.executable, sys.path)",
    py + "ModuleNotFoundError",
  ],
  [
    /KeyError:/,
    "Missing dictionary key",
    "The lookup requires a key that is absent. Inspect the keys first. Use a fallback only for optional fields.",
    'print(record.keys())\nlabel = record.get("label", "Untitled")',
    py + "KeyError",
  ],
  [
    /IndexError:/,
    "Index out of range",
    "An index falls outside the sequence. Check for an empty result and loop boundaries.",
    "if items:\n    first = items[0]",
    py + "IndexError",
  ],
  [
    /ZeroDivisionError/,
    "Division by zero",
    "The divisor evaluated to zero. Decide what an empty input means before computing an average.",
    "if count == 0:\n    return None\nreturn total / count",
    py + "ZeroDivisionError",
  ],
  [
    /EADDRINUSE/,
    "Port already in use",
    "Another listener holds the requested address. Check for duplicate starts or configure an available port.",
    "server.listen(process.env.PORT || 3001);",
    node + "eaddrinuse-address-already-in-use",
  ],
  [
    /ECONNREFUSED/,
    "Connection refused",
    "Check the configured host and port against the service startup output. Confirm the intended service is running.",
    "console.log(new URL(endpoint).host);",
    node + "econnrefused-connection-refused",
  ],
  [
    /ENOENT/,
    "Missing file or directory",
    "A path could not be resolved. Compare the working directory and relative file path.",
    "console.log(process.cwd());",
    node + "enoent-no-such-file-or-directory",
  ],
  [
    /SyntaxError:.*JSON/i,
    "Invalid JSON",
    "Inspect the raw response and content type. An HTML error page or an empty body can break JSON parsing.",
    'console.log(response.status, response.headers.get("content-type"));',
    mdn + "JSON_bad_parse",
  ],
];
function analyze(log, root = "") {
  const lines = log.replace(/\x1b\[[\d;]*m/g, "").split(/\r?\n/);
  let hit = -1,
    rule,
    frames = [];
  lines.forEach((line, i) => {
    let r = rules.find(([regex]) => regex.test(line.slice(0, 2000)));
    if (r) {
      rule = r;
      hit = i;
    }
    const m =
      line.trim().match(/^File "([^"]+)", line (\d+)/) ||
      line
        .trim()
        .replace(/^at\s+/, "")
        .match(/^(?:.*?\()?([^()\s]+):(\d+):(\d+)\)?$/);
    if (m) {
      const file = m[1].replace(/^at /, "");
      frames.push({
        i,
        file,
        line: m[2],
        local: root
          ? file.includes(root)
          : !/(node_modules|site-packages|node:internal)/.test(file),
      });
    }
  });
  if (hit < 0) hit = lines.findIndex((l) => /error|exception|failed/i.test(l));
  const candidates = frames.filter((f) => f.local);
  const focus = lines.some((l) => l.includes("Traceback ("))
    ? candidates.at(-1)
    : candidates[0];
  return { lines, hit, rule, frames, focus };
}
if (typeof module !== "undefined") module.exports = { analyze, rules };
