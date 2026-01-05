const http = require("http");
const options = {
  hostname: "127.0.0.1",
  port: 5000,
  path: "/",
  method: "GET",
  timeout: 5000,
};

const req = http.request(options, (res) => {
  console.log("STATUS:", res.statusCode);
  console.log("HEADERS:", JSON.stringify(res.headers));
  let data = "";
  res.on("data", (chunk) => {
    data += chunk;
  });
  res.on("end", () => {
    console.log("BODY:", data.substring(0, 200));
  });
});

req.on("error", (e) => {
  console.error("Request error:", e.message);
});
req.on("timeout", () => {
  console.error("Request timed out");
  req.destroy();
});
req.end();
