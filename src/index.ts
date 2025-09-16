import inquirer from "inquirer";
import chalk from "chalk";
import ora from "ora";
import fs from "fs";
import path from "path";
import { Assistant } from "./assistant";
import { CONFIG } from "./config";

const assistant = new Assistant();

async function main() {
  console.log(chalk.green.bold("AI Net Assistant — terminal edition"));
  console.log(chalk.dim(`Model: ${CONFIG.ollamaModel} @ ${CONFIG.ollamaBase}`));
  let keep = true;

  while (keep) {
    const { action } = await inquirer.prompt({
      name: "action",
      type: "list",
      message: "Pilih aksi",
      choices: [
        { name: "Buat skrip / minta script", value: "make" },
        { name: "Refine / perbaiki script", value: "refine" },
        { name: "Eksekusi command (whitelist only)", value: "exec" },
        { name: "Lihat sessions directory", value: "list" },
        { name: "Keluar", value: "exit" }
      ]
    });

    if (action === "make") {
      const { task } = await inquirer.prompt({ name: "task", message: "Deskripsikan task (contoh: scan port 10.0.0.0/24 dan simpan hasil)", type: "input" });
      const spinner = ora("Generating script...").start();
      const scriptText = await assistant.generateScript(task);
      spinner.succeed("Script generated.");
      console.log(chalk.yellow("=== SCRIPT ==="));
      console.log(scriptText);
      console.log(chalk.yellow("=============="));
      const { save } = await inquirer.prompt({ type: "confirm", name: "save", message: "Simpan hasil ke sessions?", default: true });
      if (save) {
        const p = assistant.save(scriptText, "script");
        console.log(chalk.green(`Tersimpan: ${p}`));
      }
    } else if (action === "refine") {
      const { fileOrScript } = await inquirer.prompt({ name: "fileOrScript", type: "list", message: "Refine dari", choices: ["Paste script", "Pilih file dari sessions"] });
      let scriptRaw = "";
      if (fileOrScript === "Pilih file dari sessions") {
        const files = fs.existsSync(CONFIG.sessionDir) ? fs.readdirSync(CONFIG.sessionDir) : [];
        const sel = await inquirer.prompt({ name: "sel", type: "list", message: "Pilih file", choices: files });
        scriptRaw = fs.readFileSync(path.join(CONFIG.sessionDir, sel.sel), "utf8");
      } else {
        const r = await inquirer.prompt({ name: "script", type: "editor", message: "Paste script lalu simpan editor" });
        scriptRaw = r.script;
      }
      const { inst } = await inquirer.prompt({ name: "inst", message: "Perbaikan (contoh: tambahkan logging ke file /tmp/out.log)", type: "input" });
      const spinner = ora("Refining script...").start();
      const out = await assistant.refineScript(scriptRaw, inst);
      spinner.succeed("Refined.");
      console.log(chalk.yellow("=== REFINED SCRIPT ==="));
      console.log(out);
      console.log(chalk.yellow("======================"));
      const { save } = await inquirer.prompt({ name: "save", message: "Simpan hasil?", type: "confirm", default: true });
      if (save) assistant.save(out, "refined-script");
    } else if (action === "exec") {
      const { cmd } = await inquirer.prompt({ name: "cmd", message: `Masukkan command (whitelist: ${CONFIG.whitelist.join(", ")})`, type: "input" });
      const { dry } = await inquirer.prompt({ name: "dry", type: "confirm", message: "Dry run? (tidak ada perintah nyata akan dijalankan)", default: true });
      const spinner = ora("Executing...").start();
      const res = await assistant.runPreparedCommand(cmd, dry);
      spinner.stop();
      if (!res.ok || !res.result) {
        console.log(chalk.red(res.msg));
      } else {
        console.log(chalk.green("=== STDOUT ==="));
        console.log(res.result.stdout || "");
        if (res.result.stderr) {
          console.log(chalk.red("=== STDERR ==="));
          console.log(res.result.stderr);
        }
      }
    } else if (action === "list") {
      const files = fs.existsSync(CONFIG.sessionDir) ? fs.readdirSync(CONFIG.sessionDir) : [];
      console.log(chalk.blue("Sessions:"));
      files.forEach(f => console.log(" -", f));
    } else if (action === "exit") {
      keep = false;
    }
  }

  console.log("Bye.");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
