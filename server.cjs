const http = require("node:http"),
  fs = require("node:fs");
const types = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  png: "image/png",
  svg: "image/svg+xml",
  webmanifest: "application/manifest+json",
};
http
  .createServer((req, res) => {
    let file = req.url.split("?")[0].slice(1) || "index.html";
    if (
      !/^[\w-]+\.\w+$/.test(file) ||
      !types[file.split(".")[1]] ||
      !fs.existsSync(file)
    ) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader(
      "Content-Type",
      types[file.split(".")[1]] + "; charset=utf-8",
    );
    res.end(fs.readFileSync(file));
  })
  .listen(4174, "127.0.0.1", () => console.log("http://127.0.0.1:4174"));
