import { spawn } from "node:child_process";
import { readdirSync, existsSync, watch } from "node:fs";

const entrySet = () =>
    readdirSync("blocks", { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(`blocks/${d.name}/scripts.js`))
        .map((d) => d.name)
        .sort()
        .join(",");

let known = entrySet();
let child;
let restarting = false;

const start = () => {
    restarting = false;
    child = spawn("vite", ["build", "--watch"], { stdio: "inherit", shell: true });
};

const restart = () => {
    const next = entrySet();
    if (next === known || restarting) return;
    known = next;
    restarting = true;
    console.log("\n[dev-vite] entrées blocs modifiées → redémarrage de vite\n");
    child.once("exit", start);
    child.kill("SIGTERM");
};

start();

let debounce;
watch("blocks", { recursive: true }, (_event, file) => {
    if (!file || !file.replace(/\\/g, "/").endsWith("scripts.js")) return;
    clearTimeout(debounce);
    debounce = setTimeout(restart, 300);
});

const stop = () => {
    if (child) child.kill("SIGTERM");
    process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
