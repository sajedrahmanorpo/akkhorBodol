/* Run with: node tests/test.js */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const bangla = require("../transliterate.js");

let passed = 0;
function check(input, expected, options) {
  const got = bangla.convert(input, options);
  assert.strictEqual(got, expected, `"${input}" -> "${got}", expected "${expected}"`);
  passed += 1;
}

// Everyday sentences
check("ami banglay kotha boli", "আমি বাংলায় কথা বলি");
check("tumi kemon acho?", "তুমি কেমন আছো?");
check(
  "amar jonno ekta extension banao, jaar kaaj hobe banglish shob lekha ke banglay likhbe",
  "আমার জন্য একটা এক্সটেনশন বানাও, যার কাজ হবে বাংলিশ সব লেখা কে বাংলায় লিখবে"
);
check("dhonnobad, ami ekhon bashay jacchi", "ধন্যবাদ, আমি এখন বাসায় যাচ্ছি");
check("amar naam Sajed Rahman", "আমার নাম সাজেদ রহমান");
check("ami tomake bhalobashi", "আমি তোমাকে ভালোবাসি");
check("ajke brishti hocche, baire jawa hobe na", "আজকে বৃষ্টি হচ্ছে, বাইরে যাওয়া হবে না");
check("school e jabo, tarpor college e porbo", "স্কুল এ যাবো, তারপর কলেজ এ পড়বো");
check("computer e code likhchi, project ta publish korbo", "কম্পিউটার এ কোড লিখছি, প্রজেক্ট টা পাবলিশ করবো");
check("bondhuder sathe adda dilam", "বন্ধুদের সাথে আড্ডা দিলাম");
check("krishok maathe kaaj kore", "কৃষক মাঠে কাজ করে");
check("chhatro ra porikkha dicche", "ছাত্র রা পরীক্ষা দিচ্ছে");
check("se kalke ashbe, tumi thakbe to?", "সে কালকে আসবে, তুমি থাকবে তো?");
check("shokal bela ghum theke uthlam", "সকাল বেলা ঘুম থেকে উঠলাম");
check("website ta sundor hoyeche", "ওয়েবসাইট টা সুন্দর হয়েছে");

// Phonetic fallback for words outside the dictionary
check("paTh", "পাঠ");
check("golap", "গোলাপ");
check("nodi", "নদী");
check("bazar", "বাজার");
check("baRi", "বাড়ি");

// Things that must not be touched
check("ami CSE te pori", "আমি CSE তে পড়ি");
check(
  "site https://example.com ar mail sajedrahman.work@gmail.com",
  "সাইট https://example.com আর মেইল sajedrahman.work@gmail.com"
);
check("portfolio sajed-9qz.pages.dev e ache", "পোর্টফোলিও sajed-9qz.pages.dev এ আছে");
check("ami 2026 sale asbo", "আমি 2026 সালে আসবো");
check("আমি বাংলায় লিখি", "আমি বাংলায় লিখি");

// Options
check("ami asbo. tumi asbe?", "আমি আসবো। তুমি আসবে?", { danda: true });
check("ami 3 ta boi kinlam", "আমি ৩ টা বই কিনলাম", { banglaDigits: true });

// Typed-word conversion (what the content script calls on space)
assert.strictEqual(bangla.convertTypedWord("ami", {}), "আমি");
assert.strictEqual(bangla.convertTypedWord("example.com", {}), "example.com");
passed += 2;

// Manifest sanity
const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
assert.strictEqual(manifest.manifest_version, 3);
for (const file of [
  manifest.action.default_popup,
  manifest.background.service_worker,
  ...manifest.content_scripts[0].js,
  ...Object.values(manifest.icons)
]) {
  assert.ok(fs.existsSync(path.join(root, file)), `missing file: ${file}`);
}
passed += 1;

// Privacy: no network calls anywhere in the extension source
for (const file of ["transliterate.js", "content.js", "background.js", "popup.js", "demo.js"]) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(source),
    `${file} must not make network calls`);
}
passed += 1;

console.log(`All ${passed} checks passed. Dictionary words: ${bangla.dictionarySize}`);
