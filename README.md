<p align="center">
  <img src="assets/logo.svg" alt="অক্ষরবদল লোগো" width="160">
</p>

<h1 align="center">AkhorBodol — অক্ষরবদল</h1>

<p align="center">
  <strong>BangliSH থেকে Bangla</strong>
</p>

<p align="center">
  বাংলা · English
</p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-v1.1.0-e4573d">
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-20303c">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-20303c">
  <img alt="no network" src="https://img.shields.io/badge/privacy-no%20network-e4573d">
</p>

<p align="center">
  <a href="https://github.com/sajedrahmanorpo/akkhorBodol/archive/refs/heads/main.zip">
    <img alt="Download ZIP" src="https://img.shields.io/badge/Download-ZIP-e4573d?style=for-the-badge">
  </a>
  <a href="#install">
    <img alt="Install guide" src="https://img.shields.io/badge/Install-guide-20303c?style=for-the-badge">
  </a>
</p>

<p align="center">
  Type Banglish on any website, press space, and the word becomes Bangla.<br>
  যেকোনো ওয়েবসাইটে Banglish লিখে <strong>স্পেস</strong> দিলেই শব্দটা বাংলায় বদলে যাবে।
</p>

```text
ami banglay kotha boli   ->   আমি বাংলায় কথা বলি
tumi kemon acho?         ->   তুমি কেমন আছো?
dhonnobad                ->   ধন্যবাদ
```

## Features

- **লিখতে লিখতেই বদল** — স্পেস, কমা, দাঁড়ি বা ট্যাব দিলেই আগের শব্দটা
  বাংলায় বদলে যায়। Facebook, YouTube, Gmail, Google সার্চ, সব জায়গায়।
- **আগে লেখা বদলানো** — লেখা সিলেক্ট করে ডান ক্লিক, তারপর **বাংলায় বদলাও**।
  পপআপের বোতাম দিয়েও একই কাজ হয়।
- **কপি-পেস্ট কনভার্টার** — পপআপে বড় Banglish লেখা বসালে পুরোটা একসাথে
  বাংলায় বদলে কপি করা যায়।
- **অপশন** — বাক্যের শেষে দাঁড়ি (।), বাংলা সংখ্যা (১২৩), আর চালু/বন্ধের
  শর্টকাট `Alt` + `B`।
- **নিরাপদ** — পাসওয়ার্ড, ইমেইল, ওয়েবসাইটের ঠিকানা, ফোন নম্বর আর কোড
  লেখার জায়গায় হাত দেয় না। লিংক আর ইমেইল লেখার মাঝখানে থাকলেও বদলায় না।
- **ট-বর্গ** — বড় হাতের অক্ষরে লেখা যায়: `paTh` → **পাঠ**, `baRi` → **বাড়ি**।

ভেতরে দুইটা স্তর আছে: এক হাজারের বেশি সাধারণ Banglish শব্দের সঠিক বাংলা
বানানের তালিকা, আর তালিকায় না থাকা শব্দের জন্য ধ্বনি অনুযায়ী বদলানোর নিয়ম।
তাই মাঝে মাঝে কোনো শব্দের বানান প্রত্যাশার চেয়ে আলাদা হতে পারে — সেটা
হাতে ঠিক করে নিলেই হবে, পরের শব্দ থেকে আবার নিজে নিজে চলবে।

## Install

1. উপরের **Download ZIP** বোতাম থেকে ZIP নামিয়ে আনজিপ করো।
2. Chrome-এ `chrome://extensions` খোলো।
3. উপরের ডান দিক থেকে **Developer mode** চালু করো।
4. **Load unpacked** চেপে আনজিপ করা ফোল্ডারটি বেছে নাও।
5. টুলবারে পাজল আইকন থেকে **AkhorBodol** পিন করে রাখো।
6. আইকনে ক্লিক করে **পরীক্ষা করে দেখুন** চেপে আগে নিজে লিখে দেখে নাও।

## Privacy

সব কাজ ব্রাউজারের ভেতরেই হয়। কোনো লেখা কোনো সার্ভারে পাঠানো হয় না,
কোথাও জমাও থাকে না। শুধু চালু/বন্ধ আর অপশনগুলোর সেটিংস Chrome-এর
নিজের স্টোরেজে থাকে।

## Development

```bash
node tests/test.js
```

কোনো বিল্ড ধাপ নেই — ফোল্ডারটা সরাসরি **Load unpacked** দিয়ে লোড করা যায়।

## License

MIT

Made by Sajed Rahman
