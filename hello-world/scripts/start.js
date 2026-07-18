const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const gitOpenSslBin =
  process.platform === "win32" ? "C:\\Program Files\\Git\\usr\\bin" : "";

const env = { ...process.env };

if (gitOpenSslBin && fs.existsSync(path.join(gitOpenSslBin, "openssl.exe"))) {
  env.PATH = `${gitOpenSslBin};${env.PATH}`;
}

const cliPath = path.join(
  __dirname,
  "..",
  "node_modules",
  ".bin",
  process.platform === "win32" ? "ccweb-add-on-scripts.cmd" : "ccweb-add-on-scripts"
);

const child = spawn(cliPath, ["start"], {
  stdio: "inherit",
  shell: true,
  env,
  cwd: path.join(__dirname, "..")
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
