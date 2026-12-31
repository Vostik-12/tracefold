const test = require("node:test"),
  assert = require("node:assert/strict");
const { analyze, rules } = require("./core");
const samples = [
  "Cannot read properties of null",
  "ReferenceError: x is not defined",
  "TypeError: foo is not a function",
  "ModuleNotFoundError",
  "KeyError: 1",
  "IndexError: index",
  "ZeroDivisionError",
  "EADDRINUSE",
  "ECONNREFUSED",
  "ENOENT",
  "SyntaxError: invalid JSON",
];
samples.forEach((log, i) =>
  test(log, () => assert.equal(analyze(log).rule, rules[i])),
);
test("ignores dependencies for JS focus", () =>
  assert.equal(
    analyze("at fn (node_modules/a.js:2:7)\n at src/app.js:5:7").focus.line,
    "5",
  ));
test("takes deepest Python frame", () =>
  assert.equal(
    analyze(
      'Traceback (most recent call last):\nFile "a.py", line 1\nFile "b.py", line 2',
    ).focus.file,
    "b.py",
  ));
test("project filter is literal", () =>
  assert.equal(analyze("at x.js:3:4", "[").focus, undefined));
test("unknown log has no fix", () =>
  assert.equal(analyze("no match").rule, undefined));
test("strips ANSI", () =>
  assert.equal(analyze("\x1b[31mError\x1b[0m").lines[0], "Error"));
