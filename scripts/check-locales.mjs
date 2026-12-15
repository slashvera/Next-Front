import fs from "node:fs";

const files = [
  "src/i18n/locales/es.js",
  "src/i18n/locales/en.js",
  "src/i18n/locales/ko.js",
];

let bad = 0;

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  const lines = src.split(/\r?\n/);
  lines.forEach((line, i) => {
    // '?' between letters (accent replaced) or runs of '??' inside strings
    if (/[A-Za-zÀ-ÿ]\?[A-Za-zÀ-ÿ]/.test(line) || /\?{2,}/.test(line)) {
      console.error(`${file}:${i + 1}: posible carácter corrupto -> ${line.trim()}`);
      bad++;
    }
  });
}

if (bad) {
  console.error(`\ncheck-locales: ${bad} línea(s) sospechosa(s).`);
  process.exit(1);
}
console.log("check-locales: OK");
