// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: clock;
// Ayyam v1.1.0 · small / medium / large widget · English / Bangla
// Widget Parameter (comma separated, any order): en|bn · live|time · hanafi|standard · auto|dark|light · fast · #RRGGBB · c|f · -2..2 · ds+N · di+N · isha0.5
// iOS: Settings → Privacy & Security → Location Services → Scriptable → "Always" + "Precise Location".

const CONFIG = {
  language: "en",          // "en" | "bn"
  banglaDigits: true,
  asr: "standard",         // "standard" | "hanafi"
  theme: "auto",           // "auto" | "dark" | "light"
  bnCountdown: "live",     // "live" = ticking timers | "time" = static end times
  tapAction: "large",      // "large" | "table" | "widget" | "small"

  small: {
    pad: 10,
    place: true,
    hijri: true,
    tag: true,
    yearLeft: true,
    dayLeft: true,
    hiLo: false
  },

  accent: "#0477BF",
  accentLight: null,       // null = derived from accent
  warnColor: "#ff9f0a",
  alertColor: "#ff453a",
  ramadanColor: "#30d158",
  bgDark: "#1c1c1e",
  bgLight: "#ffffff",

  showWeather: true,
  tempUnit: "C",           // "C" | "F"
  showPlace: true,
  showHijri: true,
  showMoon: true,
  showMoonPct: true,
  weekendHighlight: true,
  weekendDays: "friSat",   // "friSat" | "satSun" | "fri"
  showNextFajr: true,
  showJumuahName: true,

  ishaEndFrac: 0.5,        // Isha ends at this share of the night; 0.667 = no gap

  staleLocationMin: 60,
  staleWeatherMin: 90,

  nafl: { ishraq: true, chasht: true, awwabin: true, tahajjud: true },
  naflTimes: {
    ishraqAfter: 15,       // minutes after sunrise
    chashtAt: 0.25,        // share of the daylight after sunrise
    awwabinAfter: 15       // minutes after Maghrib
  },

  showFastTimes: true,
  showRamadanHeat: true,
  fasting: { ramadan: true, monThu: true, ayyamBid: true, ashura: true, arafah: true, shawwalSix: false },
  extraFastDates: [],      // e.g. ["2027-01-15"]

  showRamadanInfo: true,
  ramadanCountDays: 15,
  ramLeftFromDay: 20,
  showLaylatMark: true,

  showEventCountdown: true,
  countdownDays: 3,
  events: { ramadan: true, eidFitr: true, eidAdha: true, shabBarat: true, shabMeraj: true, arafah: true, ashura: true },

  showMoonSight: true,

  showSpecialDots: true,
  heatDots: { eid: true, arafah: true, ashura: true },

  showFastReminder: true,
  reminder: { monThu: true, ayyamBid: true, ashura: true, arafah: true, shawwalSix: true },

  // Month start priority: confirmed by you (saved file) → hijriStarts → hijriPlanned (shifted) → tabular.
  hijriOffset: 0,
  hijriStarts: {
    "1447-09": "2026-02-19",
    "1447-10": "2026-03-21",
    "1447-11": "2026-04-20",
    "1447-12": "2026-05-19",
    "1448-01": "2026-06-17",
    "1448-02": "2026-07-16",
    "1448-03": "2026-08-15",
    "1448-04": "2026-09-13",
    "1448-05": "2026-10-13",
    "1448-06": "2026-11-12",
    "1448-07": "2026-12-11"
  },
  hijriPlanned: {
    "1448-08": "2027-01-10",
    "1448-09": "2027-02-09",
    "1448-10": "2027-03-10",
    "1448-11": "2027-04-09",
    "1448-12": "2027-05-08",
    "1449-01": "2027-06-07",
    "1449-02": "2027-07-06",
    "1449-03": "2027-08-04",
    "1449-04": "2027-09-03",
    "1449-05": "2027-10-02",
    "1449-06": "2027-11-01",
    "1449-07": "2027-11-30",
    "1449-08": "2027-12-30"
  },

  ifb: { districtSehri: 0, districtIftar: 0 },   // minutes (+ later, − earlier)

  adj: { Fajr: 0, Sunrise: 0, Dhuhr: 1, Asr: 0, Sunset: 0, Maghrib: 0, Isha: 0 },
  forbidden: { sunriseFrom: 0, sunriseTo: 15, noonFrom: -6, noonTo: 0, sunsetFrom: -15 },
  warnMinutes: 15,

  defaultLocation: { lat: 23.8103, lon: 90.4125, place: "Dhaka", placeBn: "ঢাকা" },

  refreshMin: 30,
  retryMin: 1,
  locationAccuracy: "hundred",   // "best" | "tenMeters" | "hundred" | "kilometer" | "threeKilometers"
  locationMoveKm: 1,
  cacheMaxAgeHours: 24,
  checkUpdates: true,            // once a day, notify only (never downloads anything)
  updateRepo: "rr-uchchash360/Ayyam"
};

// ── SETTINGS ───────────────────────────────────────────────
// Saved values override CONFIG defaults; the widget parameter overrides both.
CONFIG.show = {
  medium: { hero: true, pill: true, bar: true, heatmap: true, months: true, footer: true },
  large:  { hero: true, pill: true, bar: true, prayers: true, extras: true, heatmap: true, months: true, footer: true }
};
CONFIG.sizeAdj = { width: 0, height: 0 };
CONFIG.fajrAngle = 18;
CONFIG.ishaAngle = 18;

const setDefaults = JSON.parse(JSON.stringify(CONFIG));
let setFm = FileManager.local(), setCloud = false;
try { const f = FileManager.iCloud(); if (f.fileExists(f.documentsDirectory())) { setFm = f; setCloud = true; } } catch (e) {}
const setDir = setFm.joinPath(setFm.documentsDirectory(), "config.ayyam");
const setFile = setFm.joinPath(setDir, "settings.json");
let SAVED = {};
let SET_OK = true; // false when the settings file cannot be read
try {
  await migrate(setFm, setCloud, "settings.json");
  if (setFm.fileExists(setFile)) {
    if (setCloud && !setFm.isFileDownloaded(setFile)) await withTimeout(setFm.downloadFileFromiCloud(setFile), 8000, "iCloud");
    const raw = JSON.parse(setFm.readString(setFile));
    if (!raw || typeof raw !== "object") throw new Error("unreadable settings");
    SAVED = raw;
  }
} catch (e) { SAVED = {}; SET_OK = false; }

/** Applies one dotted-path value (e.g. "small.place"); unknown or mistyped values are ignored. */
function setApply(path, val) {
  const keys = path.split("."), last = keys.pop();
  let o = CONFIG;
  for (const k of keys) { o = o[k]; if (!o || typeof o !== "object") return; }
  const ok = keys[0] === "hijriStarts" || path === "accentLight" ||
    (last in o && typeof o[last] === typeof val && Array.isArray(o[last]) === Array.isArray(val));
  if (ok) o[last] = val;
}
function setApplyAll() {
  Object.assign(CONFIG, JSON.parse(JSON.stringify(setDefaults)));
  Object.keys(SAVED).forEach(p => setApply(p, SAVED[p]));
}
function setWrite() {
  if (!SET_OK) return;
  if (!setFm.fileExists(setDir)) setFm.createDirectory(setDir, true);
  setFm.writeString(setFile, JSON.stringify(SAVED));
}
const setGet = p => p.split(".").reduce((o, k) => (o == null ? o : o[k]), CONFIG);
async function setPick(title, options) {
  const a = new Alert();
  a.title = title;
  options.forEach(o => a.addAction(o));
  a.addCancelAction(tr("Cancel|বাতিল"));
  return await a.presentSheet();
}

// UI labels are written as "English|Bangla"
const tr = s => s.split("|")[CONFIG.language === "bn" ? 1 : 0] || s;

// Plain-language names for every on/off option
const setNames = {
  hero: "Clock and weather|ঘড়ি ও আবহাওয়া", pill: "Current prayer|চলতি ওয়াক্ত", bar: "Day progress bar|দিনের বার",
  heatmap: "Year calendar|বছরের ক্যালেন্ডার", months: "Month names|মাসের নাম", footer: "Date line|তারিখের লাইন",
  prayers: "Prayer times|নামাজের সময়", extras: "Nafl and forbidden times|নফল ও নিষিদ্ধ সময়",
  place: "Place name|জায়গার নাম", hijri: "Hijri date|হিজরি তারিখ", tag: "Reminder line|রিমাইন্ডার লাইন",
  yearLeft: "Days left in year|বছরের বাকি দিন", dayLeft: "Time left today|আজকের বাকি সময়", hiLo: "High and low temperature|সর্বোচ্চ ও সর্বনিম্ন তাপমাত্রা",
  ishraq: "Ishraq|ইশরাক", chasht: "Chasht|চাশত", awwabin: "Awwabin|আওয়াবিন", tahajjud: "Tahajjud|তাহাজ্জুদ",
  ramadan: "Ramadan|রমজান", monThu: "Monday and Thursday|সোম ও বৃহস্পতি", ayyamBid: "Ayyam al-Bid|আইয়ামে বীজ",
  ashura: "Ashura|আশুরা", arafah: "Arafah|আরাফা", shawwalSix: "Six of Shawwal|শাওয়ালের ছয় রোজা",
  eid: "Eid|ঈদ", eidFitr: "Eid al-Fitr|ঈদুল ফিতর", eidAdha: "Eid al-Adha|ঈদুল আযহা",
  shabBarat: "Shab-e-Barat|শবে বরাত", shabMeraj: "Shab-e-Meraj|শবে মেরাজ"
};
const setColors = [["#0477BF", "Blue|নীল"], ["#2dd4bf", "Teal|ফিরোজা"], ["#30d158", "Green|সবুজ"],
  ["#ff9f0a", "Orange|কমলা"], ["#ff453a", "Red|লাল"], ["#bf5af2", "Purple|বেগুনি"]];

// Items: [path, label, type] or ["@page", label, symbol]. No type means an on/off switch.
const group = (path, keys) => keys.split(" ").map(k => [path + "." + k, setNames[k]]);
const num2 = (path, label, min, max) => [path, label, [min, max]];
const setPages = {
  home: [["language", "Language / ভাষা|ভাষা / Language", [["en", "English"], ["bn", "বাংলা"]]],
    ["theme", "Theme|থিম", [["auto", "Automatic|স্বয়ংক্রিয়"], ["dark", "Dark|ডার্ক"], ["light", "Light|লাইট"]]],
    ["accent", "Color|রং", "color"],
    ["asr", "Asr method|আসরের পদ্ধতি", [["standard", "Standard|সাধারণ"], ["hanafi", "Hanafi|হানাফি"]]],
    ["@small", "Small widget|ছোট উইজেট", "square.fill"], ["@medium", "Medium widget|মাঝারি উইজেট", "rectangle.fill"],
    ["@large", "Large widget|বড় উইজেট", "square.grid.2x2.fill"], ["@worship", "Nafl and fasting|নফল ও রোজা", "moon.stars.fill"],
    ["@advanced", "Advanced|আরও অপশন", "gearshape.fill"]],
  small: group("small", "place hijri tag yearLeft dayLeft hiLo"),
  medium: group("show.medium", "hero pill bar heatmap months footer"),
  large: group("show.large", "hero pill bar prayers extras heatmap months footer"),
  worship: [...group("nafl", "ishraq chasht awwabin tahajjud"), ["@fasting", "Fasting days|রোজার দিন", "sun.max.fill"],
    ["@reminder", "Fasting reminders|রোজার রিমাইন্ডার", "bell.fill"], ["@events", "Special days|বিশেষ দিন", "calendar"]],
  fasting: group("fasting", "ramadan monThu ayyamBid ashura arafah shawwalSix"),
  reminder: group("reminder", "monThu ayyamBid ashura arafah shawwalSix"),
  events: group("events", "ramadan eidFitr eidAdha shabBarat shabMeraj arafah ashura"),
  advanced: [["@content", "Extra details|বাড়তি তথ্য", "eye.fill"], ["@times", "Time adjustments|সময় সমন্বয়", "clock.fill"],
    ["@colors", "More colors|আরও রং", "paintbrush.fill"], ["@location", "Location and refresh|লোকেশন ও রিফ্রেশ", "mappin.and.ellipse"],
    ["@dates", "Dates|তারিখ", "calendar"], ["@size", "Widget size|উইজেটের মাপ", "slider.horizontal.3"]],
  content: [["showWeather", "Weather|আবহাওয়া"], ["showPlace", "Place name|জায়গার নাম"], ["showHijri", "Hijri date|হিজরি তারিখ"],
    ["showMoon", "Moon phase|চাঁদের দশা"], ["showMoonPct", "Moon percentage|চাঁদের শতাংশ"], ["showNextFajr", "Next Fajr at night|রাতে পরের ফজর"],
    ["showJumuahName", "Show Jumu'ah on Friday|শুক্রবারে জুমা লেখা"], ["weekendHighlight", "Highlight weekends|ছুটির দিন আলাদা রং"],
    ["weekendDays", "Weekend|সাপ্তাহিক ছুটি", [["friSat", "Fri, Sat|শুক্র, শনি"], ["satSun", "Sat, Sun|শনি, রবি"], ["fri", "Fri|শুক্র"]]],
    ["showFastTimes", "Sehri and Iftar|সেহরি ও ইফতার"], ["showRamadanHeat", "Ramadan on calendar|ক্যালেন্ডারে রমজান"],
    ["showRamadanInfo", "Ramadan days left|রমজানের বাকি দিন"], ["showLaylatMark", "Laylat al-Qadr mark|কদরের রাতের চিহ্ন"],
    ["showEventCountdown", "Special day countdown|বিশেষ দিনের কাউন্টডাউন"], ["showMoonSight", "Moon sighting|চাঁদ দেখা"],
    ["showSpecialDots", "Dots on special days|বিশেষ দিনে ডট"], ...group("heatDots", "eid arafah ashura"),
    ["showFastReminder", "Fasting reminder line|রোজার রিমাইন্ডার"], ["banglaDigits", "Bangla digits|বাংলা সংখ্যা"],
    ["checkUpdates", "Check for updates|আপডেট চেক"],
    ["tapAction", "Preview style|প্রিভিউ ধরন", [["large", "Large|বড়"], ["widget", "Medium|মাঝারি"], ["small", "Small|ছোট"], ["table", "Timetable|টাইমটেবিল"]]],
    ["bnCountdown", "Countdown style|কাউন্টডাউনের ধরন", [["live", "Live|চলমান"], ["time", "End time|শেষ সময়"]]],
    ["tempUnit", "Temperature|তাপমাত্রা", [["C", "Celsius"], ["F", "Fahrenheit"]]]],
  times: [num2("fajrAngle", "Fajr angle|ফজরের কোণ", 10, 24), num2("ishaAngle", "Isha angle|এশার কোণ", 10, 24),
    num2("ishaEndFrac", "Isha ends (part of night)|এশার শেষ (রাতের অংশ)", 0.3, 0.667), num2("warnMinutes", "Warning minutes|সতর্কতার মিনিট", 0, 60),
    ..."Fajr Sunrise Dhuhr Asr Sunset Maghrib Isha".split(" ").map(k => num2("adj." + k, k + " (+/- min)|" + k + " (+/- মিনিট)", -60, 60)),
    ..."sunriseFrom sunriseTo noonFrom noonTo sunsetFrom".split(" ").map(k => num2("forbidden." + k, "Forbidden " + k + "|নিষিদ্ধ " + k, -60, 60)),
    num2("naflTimes.ishraqAfter", "Ishraq after sunrise|সূর্যোদয়ের পরে ইশরাক", 0, 90), num2("naflTimes.chashtAt", "Chasht (part of day)|চাশত (দিনের অংশ)", 0.1, 0.45),
    num2("naflTimes.awwabinAfter", "Awwabin after Maghrib|মাগরিবের পরে আওয়াবিন", 0, 60),
    num2("ifb.districtSehri", "District Sehri (min)|জেলার সেহরি", -30, 30), num2("ifb.districtIftar", "District Iftar (min)|জেলার ইফতার", -30, 30)],
  colors: [["accentLight", "Light theme color|লাইট থিমের রং", "color"], ["warnColor", "Warning|সতর্কতা", "color"],
    ["alertColor", "Forbidden|নিষিদ্ধ", "color"], ["ramadanColor", "Ramadan|রমজান", "color"],
    ["bgDark", "Dark background|ডার্ক ব্যাকগ্রাউন্ড", "color"], ["bgLight", "Light background|লাইট ব্যাকগ্রাউন্ড", "color"]],
  location: [num2("defaultLocation.lat", "Default latitude|ডিফল্ট latitude", -90, 90), num2("defaultLocation.lon", "Default longitude|ডিফল্ট longitude", -180, 180),
    ["defaultLocation.place", "Place (English)|জায়গা (English)", "text"], ["defaultLocation.placeBn", "Place (Bangla)|জায়গা (বাংলা)", "text"],
    ["locationAccuracy", "Accuracy|নির্ভুলতা", [["best", "Best|সেরা"], ["tenMeters", "10 m|১০ মিটার"], ["hundred", "100 m|১০০ মিটার"], ["kilometer", "1 km|১ কিমি"], ["threeKilometers", "3 km|৩ কিমি"]]],
    num2("refreshMin", "Refresh minutes|রিফ্রেশ (মিনিট)", 1, 180), num2("retryMin", "Retry minutes|পুনঃচেষ্টা (মিনিট)", 1, 60),
    num2("locationMoveKm", "Update after km|কত কিমি সরলে আপডেট", 0.1, 25), num2("staleLocationMin", "Old location after (min)|পুরনো লোকেশন (মিনিট)", 5, 1440),
    num2("staleWeatherMin", "Old weather after (min)|পুরনো আবহাওয়া (মিনিট)", 5, 180), num2("cacheMaxAgeHours", "Cache hours|ক্যাশ (ঘণ্টা)", 1, 168)],
  dates: [num2("hijriOffset", "Hijri offset|হিজরি অফসেট", -2, 2), ["extraFastDates", "Extra fasting dates|বাড়তি রোজার তারিখ", "list"],
    num2("ramadanCountDays", "Ramadan countdown days|রমজান কাউন্টডাউন", 0, 60), num2("countdownDays", "Event countdown days|ইভেন্ট কাউন্টডাউন", 0, 30),
    num2("ramLeftFromDay", "Show days left from fast|কত রোজা থেকে বাকি", 1, 30)],
  size: [num2("sizeAdj.width", "Width +/-|প্রস্থ +/-", -60, 60), num2("sizeAdj.height", "Height +/-|উচ্চতা +/-", -60, 60),
    num2("small.pad", "Small widget padding|ছোট উইজেটের প্যাডিং", 6, 16)]
};

/** Runs the real widget script inside the WebView against a browser version of the Scriptable API. */
async function runPreview(D, saved, family) {
  var noop = function () {};
  function Size(w, h) { this.width = w; this.height = h; }
  function Rect(x, y, w, h) { this.x = x; this.y = y; this.width = w; this.height = h; }
  function Point(x, y) { this.x = x; this.y = y; }
  function Color(hex, a) {
    var h = hex.replace("#", ""), n = parseInt(h, 16);
    this.css = "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + (a == null ? 1 : a) + ")";
  }
  Color.gray = function () { return new Color("#8e8e93"); };
  var font = function (weight, family) { return function (s) { return { size: s, css: weight + " " + s + "px " + (family || "-apple-system") }; }; };
  var Font = { systemFont: font(400), mediumSystemFont: font(500), semiboldSystemFont: font(600), boldSystemFont: font(700),
    mediumRoundedSystemFont: font(500, "ui-rounded,-apple-system"), semiboldRoundedSystemFont: font(600, "ui-rounded,-apple-system"),
    boldRoundedSystemFont: font(700, "ui-rounded,-apple-system"), semiboldMonospacedSystemFont: font(600, "ui-monospace,monospace") };
  function Node(kind) { this.kind = kind; this.items = []; this.pad = [0, 0, 0, 0]; this.dir = "row"; }
  Node.prototype = {
    add: function (n) { this.items.push(n); return n; },
    addStack: function () { return this.add(new Node("stack")); },
    addText: function (t) { var n = this.add(new Node("text")); n.text = t; return n; },
    addDate: function (d) { var n = this.add(new Node("date")); n.date = d; return n; },
    addImage: function (i) { var n = this.add(new Node("image")); n.image = i; return n; },
    addSpacer: function (len) { this.add(new Node("spacer")).len = len; },
    layoutVertically: function () { this.dir = "column"; }, layoutHorizontally: function () { this.dir = "row"; },
    centerAlignContent: function () { this.center = true; }, setPadding: function (t, l, b, r) { this.pad = [t, r, b, l]; },
    applyTimerStyle: noop, leftAlignText: function () { this.align = "left"; }, rightAlignText: function () { this.align = "right"; }
  };
  function ListWidget() { var n = new Node("stack"); n.dir = "column"; n.pad = [16, 16, 16, 16]; return n; }
  function Path() { this.parts = []; }
  Path.prototype.addRoundedRect = function (r, x) { this.parts.push([r, x]); };
  function DrawContext() { this.canvas = null; }
  DrawContext.prototype = {
    get c() {
      if (!this.canvas) {
        this.canvas = document.createElement("canvas");
        this.canvas.width = this.size.width * 3; this.canvas.height = this.size.height * 3;
        this.canvas.getContext("2d").scale(3, 3);
      }
      return this.canvas.getContext("2d");
    },
    addPath: function (p) { this.path = p; },
    trace: function () {
      var c = this.c; c.beginPath();
      this.path.parts.forEach(function (p) {
        var r = p[0], q = p[1], x = r.x, y = r.y, w = r.width, h = r.height;
        c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q);
        c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath();
      });
    },
    setFillColor: function (v) { this.fill = v.css; }, setStrokeColor: function (v) { this.stroke = v.css; },
    setLineWidth: function (v) { this.line = v; }, setFont: function (v) { this.font = v; }, setTextColor: function (v) { this.ink = v.css; },
    fillPath: function () { this.trace(); this.c.fillStyle = this.fill; this.c.fill(); },
    strokePath: function () { this.trace(); this.c.strokeStyle = this.stroke; this.c.lineWidth = this.line; this.c.stroke(); },
    fillEllipse: function (r) { var c = this.c; c.beginPath(); c.arc(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, 0, 7); c.fillStyle = this.fill; c.fill(); },
    drawText: function (s, p) { var c = this.c; c.font = this.font.css; c.fillStyle = this.ink; c.textBaseline = "top"; c.fillText(s, p.x, p.y); },
    getImage: function () { this.c; return { url: this.canvas.toDataURL() }; }
  };
  var files = { "settings.json": JSON.stringify(saved), "ayyam.json": D.files.cache, "hijri.json": D.files.hijri };
  var name = function (p) { return p.split("/").pop(); };
  var fm = { documentsDirectory: function () { return "/d"; }, joinPath: function (a, b) { return a + "/" + b; },
    fileExists: function (p) { return !!files[name(p)] || !/\.json$/.test(p); }, readString: function (p) { return files[name(p)]; },
    writeString: function (p, s) { files[name(p)] = s; }, createDirectory: noop, remove: noop, listContents: function () { return []; },
    modificationDate: function () { return new Date(); }, isFileStoredIniCloud: function () { return false; } };
  var offline = function () { return Promise.reject(new Error("preview")); };
  var cache = JSON.parse(D.files.cache || "{}"), widget = null;
  function Timer() { this.schedule = function (f) { this.id = setTimeout(f, this.timeInterval); }; this.invalidate = function () { clearTimeout(this.id); }; }
  function Request() { this.loadJSON = offline; }
  var api = {
    Size: Size, Rect: Rect, Point: Point, Color: Color, Font: Font, ListWidget: ListWidget, Path: Path, DrawContext: DrawContext,
    Timer: Timer, Request: Request, FileManager: { local: function () { return fm; }, iCloud: function () { throw new Error("off"); } },
    SFSymbol: { named: function (n) { return D.symbols[n] ? { applyFont: noop, image: { url: D.symbols[n] } } : null; } },
    Location: { current: function () { return cache.lat == null ? offline() : Promise.resolve({ latitude: cache.lat, longitude: cache.lon }); },
      reverseGeocode: offline, setAccuracyToBest: noop, setAccuracyToNearestTenMeters: noop, setAccuracyToHundredMeters: noop,
      setAccuracyToKilometer: noop, setAccuracyToThreeKilometers: noop },
    Device: { screenSize: function () { return D.screen; }, isUsingDarkAppearance: function () { return D.dark; } },
    config: { runsInWidget: true, runsInApp: false, widgetFamily: family }, args: { widgetParameter: "" },
    Script: { setWidget: function (w) { widget = w; }, complete: noop, name: function () { return "Ayyam"; } }
  };
  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await AsyncFunction.apply(null, Object.keys(api).concat(D.source)).apply(null, Object.values(api));
  return widget;
}

/** Converts the recorded widget tree into DOM elements. */
function paint(n, parentDir) {
  var el = document.createElement(n.kind === "image" && !n.tintColor ? "img" : "div"), s = el.style;
  s.boxSizing = "border-box"; s.flex = "0 1 auto"; s.minWidth = "0";
  if (n.kind === "spacer") {
    s.flex = n.len == null ? "1 1 0" : "0 0 " + n.len + "px";
  } else if (n.kind === "image") {
    var size = n.imageSize || { width: 12, height: 12 };
    s.width = size.width + "px"; s.height = size.height + "px"; s.flex = "none"; s.alignSelf = parentDir === "column" ? "flex-start" : "auto";
    if (n.tintColor) {
      s.background = n.tintColor.css;
      s.webkitMask = "url(" + n.image.url + ") center/contain no-repeat";
    } else el.src = n.image.url;
  } else if (n.kind === "text" || n.kind === "date") {
    var tick = function () {
      var t = Math.floor(Math.abs(Date.now() - n.date) / 1000), h = Math.floor(t / 3600);
      el.textContent = (h ? h + ":" : "") + ("0" + Math.floor(t / 60) % 60).slice(-2) + ":" + ("0" + t % 60).slice(-2);
    };
    if (n.kind === "date") { tick(); (window.pvTimers = window.pvTimers || []).push(setInterval(tick, 1000)); } else el.textContent = n.text;
    s.font = n.font.css; s.color = n.textColor.css; s.whiteSpace = "nowrap"; s.overflow = "hidden"; s.textAlign = n.align || "left";
    el.className = "fit"; el.dataset.min = n.minimumScaleFactor || 1;
    if (n.kind === "date") { s.flex = "1"; el.dataset.date = "1"; }
  } else {
    s.display = "flex"; s.flexDirection = n.dir; s.flexShrink = "1";
    s.alignItems = n.dir === "column" ? "stretch" : n.center ? "center" : "flex-start";
    s.padding = n.pad.join("px ") + "px"; s.gap = (n.spacing || 0) + "px";
    if (n.size && n.size.width) { s.width = n.size.width + "px"; s.flex = "none"; }
    if (n.size && n.size.height) { s.height = n.size.height + "px"; s.flexShrink = "0"; }
    if (n.backgroundColor) s.backgroundColor = n.backgroundColor.css;
    if (n.backgroundImage) { s.backgroundImage = "url(" + n.backgroundImage.url + ")"; s.backgroundSize = "100% 100%"; }
    if (n.cornerRadius) s.borderRadius = n.cornerRadius + "px";
    n.items.forEach(function (child) { el.appendChild(paint(child, n.dir)); });
  }
  return el;
}

/** Runs inside the WebView. It is serialized with toString, so it must stay self-contained. */
function settingsApp(D) {
  var S = D.saved, stack = ["home"], titles = [], root = document.getElementById("app");
  var tr = function (s) { var p = String(s).split("|"); return p[value("language") === "bn" ? 1 : 0] || p[0]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function value(path) { return path in S ? S[path] : D.values[path]; }
  function icon(name, color) { return '<span class="ic" style="background:' + color + '"><img src="' + D.icons[name] + '"></span>'; }
  function find(path) {
    for (var k in D.pages) for (var i = 0; i < D.pages[k].length; i++) if (D.pages[k][i][0] === path) return D.pages[k][i];
  }
  function control(path, label, type) {
    var v = value(path), attr = ' data-path="' + path + '"', name = "<span>" + esc(tr(label)) + "</span>";
    if (!type) return '<label class="row">' + name + '<input type="checkbox" class="sw"' + attr + (v ? " checked" : "") + "></label>";
    if (type === "color") {
      var dots = D.colors.map(function (c) {
        return '<button class="dot' + (c[0] === v ? " on" : "") + '" style="background:' + c[0] + '" data-set="' + path + '" data-v="' + c[0] + '"></button>';
      }).join("");
      return '<div class="row col">' + name + '<div class="dots">' + dots + "</div></div>" +
        '<label class="row"><span>' + esc(tr("Color picker|কালার পিকার")) + '</span><input type="color"' + attr + ' value="' + esc(v || "#0477BF") + '"></label>' +
        '<label class="row"><span>' + esc(tr("Hex code|হেক্স কোড")) + '</span><input inputmode="text" autocapitalize="off" autocorrect="off" maxlength="7" placeholder="#RRGGBB"' + attr + ' value="' + esc(v || "") + '"></label>';
    }
    if (Array.isArray(type) && Array.isArray(type[0])) {
      if (type.length > 3) return '<label class="row">' + name + "<select" + attr + ">" + type.map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === v ? " selected" : "") + ">" + esc(tr(o[1])) + "</option>";
      }).join("") + "</select></label>";
      return '<div class="row col">' + name + '<div class="seg">' + type.map(function (o) {
        return '<button class="' + (o[0] === v ? "on" : "") + '" data-set="' + path + '" data-v="' + o[0] + '">' + esc(tr(o[1])) + "</button>";
      }).join("") + "</div></div>";
    }
    var mode = Array.isArray(type) ? ' inputmode="text"' : "";
    return '<label class="row">' + name + "<input" + mode + attr + ' value="' + esc(v == null ? "" : v) + '"></label>';
  }
  function card(html) { return html ? '<div class="card">' + html + "</div>" : ""; }
  function button(action, label, cls) { return '<button class="row act ' + (cls || "") + '" data-act="' + action + '">' + esc(tr(label)) + "</button>"; }
  function render() {
    var theme = value("theme");
    document.documentElement.classList.toggle("dark", theme === "dark" || (theme !== "light" && D.dark));
    var page = stack[stack.length - 1], links = "", fields = "";
    D.pages[page].forEach(function (it) {
      if (it[0].charAt(0) !== "@") { fields += control(it[0], it[1], it[2]); return; }
      links += '<button class="row link" data-go="' + it[0].slice(1) + '" data-title="' + esc(it[1]) + '">' + icon(it[2], D.tints[it[2]] || "#8e8e93") +
        "<span>" + esc(tr(it[1])) + '</span><img class="chev" src="' + D.icons["chevron.right"] + '"></button>';
    });
    var html = titles.length ? '<button class="back" data-act="back">' + esc(tr("Back|পেছনে")) + "</button>" : "";
    html += "<h1>" + esc(tr(titles.length ? titles[titles.length - 1] : "Settings|সেটিংস")) + "</h1>";
    html += card(fields) + card(links);
    if (page === "dates") html += card('<label class="row"><span>' + esc(tr("Hijri month|হিজরি মাস")) + '</span><input id="hm" placeholder="1448-08"></label>' +
      '<label class="row"><span>' + esc(tr("Starts on|শুরুর তারিখ")) + '</span><input id="hd" type="date"></label>' + button("month", "Save month start|মাস শুরু সেভ"));
    if (page === "dates") html += card(Object.keys(S).filter(function (k) { return k.indexOf("hijriStarts.") === 0; }).sort().map(function (k) {
      return '<button class="row" data-del="' + esc(k) + '"><span>' + esc(k.slice(12) + " · " + S[k]) +
        '</span><span class="red">' + esc(tr("Delete|মুছুন")) + "</span></button>";
    }).join(""));
    if (page === "advanced") html += card('<textarea id="bk" rows="4">' + esc(JSON.stringify(S)) + "</textarea>" +
      button("restore", "Restore from this text|এই লেখা থেকে ফেরান"));
    if (page === "colors") html += card(button("autoLight", "Automatic light theme color|লাইট থিমের রং স্বয়ংক্রিয়"));
    if (page === "home") html += card(button("reset", "Reset everything|সব রিসেট", "red")) +
      "<p>" + esc(tr("Close this screen to save and preview.|সেভ ও প্রিভিউ দেখতে স্ক্রিনটি বন্ধ করুন।")) + "</p>";
    root.innerHTML = html;
    preview(page);
  }
  var turn = 0;
  /** Redraws the live widget preview; older unfinished runs are discarded. */
  async function preview(size) {
    var mine = ++turn, stage = document.getElementById("pv");
    var active = size === "small" || size === "medium" || size === "large";
    stage.style.display = active ? "block" : "none";
    if (!active) { stage.innerHTML = ""; return; }
    try {
      var w = await runPreview(D, JSON.parse(JSON.stringify(S)), size);
      if (mine !== turn || !w) return;
      var dim = { small: [D.sz[3], D.sz[3]], medium: [D.sz[0], D.sz[1]], large: [D.sz[0], D.sz[2]] }[size];
      if (size !== "small") dim = [dim[0] + value("sizeAdj.width") - D.adj.width, dim[1] + value("sizeAdj.height") - D.adj.height];
      (window.pvTimers || []).forEach(clearInterval);
      window.pvTimers = [];
      var el = paint(w, "row"), scale = Math.min(1, stage.clientWidth / dim[0]);
      var box = document.createElement("div");
      box.style.cssText = "margin:0 auto;overflow:hidden;width:" + dim[0] * scale + "px;height:" + dim[1] * scale + "px";
      el.style.width = dim[0] + "px"; el.style.height = dim[1] + "px"; el.style.borderRadius = "22px";
      el.style.overflow = "hidden"; el.style.justifyContent = "center"; el.style.alignItems = "center";
      el.style.transformOrigin = "0 0"; el.style.transform = "scale(" + scale + ")";
      stage.innerHTML = "";
      box.appendChild(el);
      stage.appendChild(box);
      el.querySelectorAll(".fit").forEach(function (t) {
        var px = parseFloat(t.style.fontSize), min = px * t.dataset.min;
        while (t.scrollWidth > t.clientWidth && px > min) t.style.fontSize = (px -= 0.5) + "px";
        if (t.dataset.date) t.parentNode.querySelectorAll(".fit").forEach(function (x) { x.style.fontSize = t.style.fontSize; });
      });
    } catch (err) {
      stage.textContent = "Preview error: " + err.message;
    }
  }
  function flash(message) {
    var box = document.createElement("div");
    box.textContent = message;
    box.style.cssText = "position:fixed;left:16px;right:16px;bottom:30px;z-index:9;padding:12px;border-radius:10px;background:#ff3b30;color:#fff;text-align:center";
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 2500);
  }
  /** A confirmed month must be 29 or 30 days from its confirmed neighbours. */
  function monthFits(key, iso) {
    var known = {};
    var name = function (y, m) { return y + "-" + m; };
    var add = function (k, v) { var q = k.split("-"); known[name(+q[0], +q[1])] = v; };
    Object.keys(D.starts).forEach(function (k) { add(k, D.starts[k]); });
    try { var f = JSON.parse(D.files.hijri).starts; Object.keys(f).forEach(function (k) { add(k, f[k]); }); } catch (e) {}
    Object.keys(S).forEach(function (k) { if (k.indexOf("hijriStarts.") === 0) add(k.slice(12), S[k]); });
    var q = key.split("-"), y = +q[0], m = +q[1];
    var prev = known[m === 1 ? name(y - 1, 12) : name(y, m - 1)];
    var next = known[m === 12 ? name(y + 1, 1) : name(y, m + 1)];
    var days = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); };
    var fits = function (n) { return n === 29 || n === 30; };
    if (prev && !fits(days(prev, iso))) return false;
    if (next && !fits(days(iso, next))) return false;
    return !!(prev || next) || !D.planned[key] || Math.abs(days(D.planned[key], iso)) <= 2;
  }
  root.addEventListener("change", function (e) {
    var el = e.target, path = el.getAttribute("data-path");
    if (!path) return;
    var type = find(path)[2], v = el.type === "checkbox" ? el.checked : el.value;
    if (type === "color") {
      if (!/^#?[0-9a-f]{6}$/i.test(v.trim())) return render();
      v = "#" + v.trim().replace("#", "");
    } else if (type === "list") v = v.split(/[,\s]+/).filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x); });
    else if (Array.isArray(type) && typeof type[0] === "number") {
      var n = Number(v.replace(/[০-৯]/g, function (c) { return "০১২৩৪৫৬৭৮৯".indexOf(c); }));
      if (v === "" || !isFinite(n)) { render(); return flash(tr("Enter a number|একটি সংখ্যা দিন")); }
      v = Math.max(type[0], Math.min(type[1], n));
    }
    S[path] = v;
    render();
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var act = b.getAttribute("data-act");
    if (b.getAttribute("data-del")) delete S[b.getAttribute("data-del")];
    else if (b.getAttribute("data-go")) { stack.push(b.getAttribute("data-go")); titles.push(b.getAttribute("data-title")); window.scrollTo(0, 0); }
    else if (b.getAttribute("data-set")) S[b.getAttribute("data-set")] = b.getAttribute("data-v");
    else if (act === "back") { stack.pop(); titles.pop(); }
    else if (act === "autoLight") delete S.accentLight;
    else if (act === "reset") {
      if (b.className.indexOf("sure") < 0) { b.className += " sure"; b.textContent = tr("Tap again to reset|রিসেট করতে আবার ট্যাপ করুন"); return; }
      S = {};
    } else if (act === "month") {
      var m = document.getElementById("hm").value.trim(), d = document.getElementById("hd").value;
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m) || !d) { b.textContent = tr("Check the month and date|মাস ও তারিখ ঠিক করুন"); return; }
      if (!monthFits(m, d)) return flash(tr("This date does not fit the months around it|আশেপাশের মাসের সাথে তারিখটি মেলে না"));
      S["hijriStarts." + m] = d;
    } else if (act === "restore") {
      try { var o = JSON.parse(document.getElementById("bk").value); if (o && typeof o === "object" && !Array.isArray(o)) S = o; } catch (err) { return flash(tr("This text is not valid|লেখাটি সঠিক নয়")); }
    }
    render();
  });
  window.getSettings = function () {
    if (document.activeElement) document.activeElement.blur();
    return JSON.stringify({ saved: S });
  };
  render();
}

const SET_CSS = `
:root{color-scheme:light;--bg:#f2f2f7;--card:#fff;--text:#000;--sub:#6c6c70;--line:#d1d1d6;--field:#e9e9eb}
:root.dark{color-scheme:dark;--bg:#000;--card:#1c1c1e;--text:#fff;--sub:#98989f;--line:#38383a;--field:#2c2c2e}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;width:100%;overflow-x:hidden;padding:12px 16px 40px;background:var(--bg);color:var(--text);font:17px -apple-system}
h1{font-size:32px;margin:8px 4px 16px}p{color:var(--sub);font-size:13px;text-align:center}
.card{background:var(--card);border-radius:12px;overflow:hidden;margin-bottom:20px}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;padding:9px 14px;margin:0;border:0;background:none;color:inherit;font:inherit;text-align:left}
.row+.row,textarea+.row{border-top:.5px solid var(--line)}
.col{flex-direction:column;align-items:stretch}
button:active{opacity:.5}
.link span:nth-child(2){flex:1}
.ic{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px}
.ic img{max-width:20px;max-height:20px;filter:brightness(0) invert(1)}
.chev{height:13px;filter:invert(55%)}
.sw{-webkit-appearance:none;flex:none;position:relative;width:51px;height:31px;border-radius:16px;background:var(--field);margin:0;transition:.2s}
.sw:after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px #0004;transition:.2s}
.sw:checked{background:#34c759}.sw:checked:after{left:22px}
.seg{display:flex;background:var(--field);border-radius:9px;padding:2px}
.seg button{flex:1;border:0;border-radius:7px;background:none;color:inherit;font-size:14px;padding:7px 4px}
.seg button.on{background:var(--card);font-weight:600;box-shadow:0 1px 4px #0003}
.dots{display:flex;justify-content:space-between;align-items:center}
.dot{width:32px;height:32px;border-radius:50%;border:0;padding:0}
.dot.on{box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--text)}
input[type=color]{width:52px;height:32px;border:0;padding:0;background:none}
input:not([type]),input[type=date],input[inputmode],select{border:0;background:var(--field);color:inherit;font:16px -apple-system;border-radius:8px;padding:6px 10px;max-width:50%;text-align:right}
textarea{width:100%;border:0;padding:12px;background:none;color:inherit;font:12px ui-monospace}
.act{justify-content:center;color:#007aff}.red{color:#ff3b30}
#pv{position:sticky;top:0;z-index:2;display:none;width:100%;overflow:hidden;padding:6px 0 14px;background:var(--bg)}
.back{border:0;background:none;color:#007aff;font:inherit;padding:4px 0}
#nav{position:sticky;top:0;z-index:5;margin:-12px -16px 0;padding:6px 8px;background:var(--bg);border-bottom:.5px solid var(--line)}
#nav button{display:flex;align-items:center;gap:4px;min-height:40px;padding:0 10px;border:0;background:none;color:#007aff;font:17px -apple-system}
#nav i{width:11px;height:11px;border-left:2.5px solid;border-bottom:2.5px solid;transform:rotate(45deg)}
#app .back{display:none}
body.sub #pv{top:53px}
.link:active{background:var(--field);opacity:1}
#app.fwd{animation:fwd .25s ease-out}#app.bwd{animation:bwd .25s ease-out}
@keyframes fwd{from{transform:translateX(40px);opacity:0}}
@keyframes bwd{from{transform:translateX(-40px);opacity:0}}
@media(prefers-reduced-motion:reduce){#app{animation:none!important}}

`;

const SET_TINTS = {
  "square.fill": "#007aff", "rectangle.fill": "#5856d6", "square.grid.2x2.fill": "#af52de", "moon.stars.fill": "#34c759",
  "sun.max.fill": "#ff9500", "bell.fill": "#ff3b30", "calendar": "#ff2d55", "eye.fill": "#007aff", "clock.fill": "#ff9500",
  "paintbrush.fill": "#af52de", "mappin.and.ellipse": "#34c759", "slider.horizontal.3": "#5856d6"
};

/** Presents the settings screen and saves the changes when it is closed. */
async function showSettings() {
  if (!SET_OK) {
    const a = new Alert();
    a.title = tr("Settings could not be read|সেটিংস পড়া যায়নি");
    a.message = tr("Check iCloud and try again, or reset the settings.|iCloud দেখে আবার চেষ্টা করুন, অথবা সেটিংস রিসেট করুন।");
    a.addDestructiveAction(tr("Reset settings|সেটিংস রিসেট"));
    a.addCancelAction(tr("Cancel|বাতিল"));
    if (await a.presentAlert() !== 0) return;
    try {
      const backup = setFile + ".bak";
      if (setFm.fileExists(backup)) setFm.remove(backup);
      setFm.copy(setFile, backup);
    } catch (e) { return; } // keep the original file if it cannot be backed up
    SET_OK = true;
  }
  const icons = {}, values = {};
  const loadIcon = name => {
    const symbol = SFSymbol.named(name) || SFSymbol.named("circle");
    symbol.applyFont(Font.semiboldSystemFont(40));
    icons[name] = "data:image/png;base64," + Data.fromPNG(symbol.image).toBase64String();
  };
  loadIcon("chevron.right");
  Object.keys(setPages).forEach(key => setPages[key].forEach(([path, label, type]) => {
    if (path[0] === "@") loadIcon(type);
    else values[path] = JSON.parse(JSON.stringify(setDefaultOf(path)));
  }));
  // Pre-render every SF Symbol named in this script so the preview can tint them
  const local = FileManager.local(), docs = local.documentsDirectory();
  const source = (module.filename.includes("Mobile Documents") ? FileManager.iCloud() : local).readString(module.filename);
  (source.match(/"[a-z]+(\.[a-z0-9]+)*"/g) || []).forEach(quoted => {
    const name = quoted.slice(1, -1);
    if (!icons[name] && SFSymbol.named(name)) loadIcon(name);
  });
  const read = (fm, path) => (fm.fileExists(path) ? fm.readString(path) : "");
  const screen = Device.screenSize(), short = Math.min(screen.width, screen.height);
  const data = {
    starts: setDefaults.hijriStarts, planned: CONFIG.hijriPlanned,
    adj: { width: CONFIG.sizeAdj.width, height: CONFIG.sizeAdj.height },
    pages: setPages, values: values, saved: SAVED, colors: setColors, icons: icons, symbols: icons, tints: SET_TINTS,
    source: source, dark: Device.isUsingDarkAppearance(), screen: { width: screen.width, height: screen.height },
    sz: previewSizes(short, Math.max(screen.width, screen.height)),
    files: { cache: read(local, local.joinPath(docs, "cache/ayyam.json")), hijri: read(setFm, setFm.joinPath(setDir, "hijri.json")) }
  };
  const theme = SAVED.theme || CONFIG.theme;
  const dark = theme === "dark" || (theme !== "light" && Device.isUsingDarkAppearance());
  const html = '<!DOCTYPE html><html class="' + (dark ? "dark" : "") + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><style>' + SET_CSS +
    '</style></head><body><div id="pv"></div><div id="app"></div><script>' + runPreview.toString() + paint.toString() + '(' + settingsApp.toString() + ")(" +
    JSON.stringify(data).replace(/</g, "\\u003c") + ")</script><script>(" + navExtras.toString() + ")()</script></body></html>";
  const view = new WebView();
  await view.loadHTML(html);
  await view.present(true);
  const result = JSON.parse(await view.evaluateJavaScript("getSettings()"));
  SAVED = result.saved;
  setApplyAll();
  setWrite();
}
/** Widget dimensions [width, medium height, large height, small side] for the preview frame. */
function previewSizes(w, h) {
  const table = { "320x568": [292, 141, 311, 141], "375x667": [321, 148, 324, 148], "414x736": [348, 157, 357, 159],
    "360x780": [329, 155, 345, 155], "375x812": [329, 155, 345, 155], "390x844": [338, 158, 354, 158], "393x852": [338, 158, 354, 158],
    "402x874": [338, 158, 354, 158], "414x896": [360, 169, 379, 169] };
  const size = (table[w + "x" + h] || [364, 170, 382, 170]).slice();
  size[0] += CONFIG.sizeAdj.width; size[1] += CONFIG.sizeAdj.height; size[2] += CONFIG.sizeAdj.height;
  return size;
}
const setDefaultOf = path => {
  const v = path.split(".").reduce((o, k) => (o == null ? o : o[k]), setDefaults);
  return v === undefined ? null : v;
};

// ── AYYAM-NOTIFY: settings ─────────────────────────────────
CONFIG.notify = {
  enabled: false, daysAhead: 7, sound: "default",
  start: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  before: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }, beforeMin: 15,
  ending: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }, endingMin: 20,
  jumuah: false, jumuahMin: 45, kahf: false, kahfHour: 9,
  nafl: { ishraq: false, chasht: false, awwabin: false, tahajjud: false },
  forbid: { sunrise: false, noon: false, sunset: false, ended: false },
  sunriseAt: false,
  sehriWake: false, sehriWakeMin: 60, sehriEnd: false, sehriEndMin: 10, iftar: false, iftarBefore: false, iftarMin: 10,
  fastEve: false, fastEveHour: 21,
  events: false, eventHour: 18, qadr: false, moon: false, newMonth: false,
  summary: false, summaryHour: 7, rain: false, update: false, location: false,
  quiet: false, quietFrom: 23, quietTo: 5
};
CONFIG.notify.quietUrgent = true;
setDefaults.notify = JSON.parse(JSON.stringify(CONFIG.notify));

const nItem = (key, label, type) => ["notify." + key, label, type];
const nFive = (group) => ["fajr|ফজর", "dhuhr|যোহর", "asr|আসর", "maghrib|মাগরিব", "isha|এশা"].map(s => {
  const [k, bn] = s.split("|");
  return nItem(group + "." + k, k[0].toUpperCase() + k.slice(1) + "|" + bn);
});
setPages.home.splice(setPages.home.findIndex(i => i[0] === "@worship"), 0,
  ["@notify", "Notifications|নোটিফিকেশন", "bell.badge.fill"]);
Object.assign(setPages, {
  notify: [nItem("enabled", "Allow notifications|নোটিফিকেশন চালু"),
    ["@nStart", "Prayer start|ওয়াক্ত শুরু", "clock.fill"], ["@nBefore", "Before prayer|ওয়াক্তের আগে", "alarm.fill"],
    ["@nEnding", "Prayer ending|ওয়াক্ত শেষ হওয়ার আগে", "hourglass"], ["@nFriday", "Friday|শুক্রবার", "calendar"],
    ["@nNafl", "Nafl and forbidden times|নফল ও নিষিদ্ধ সময়", "sparkles"], ["@nFast", "Sehri, Iftar and fasting|সেহরি, ইফতার ও রোজা", "moon.stars.fill"],
    ["@nDays", "Special days and moon|বিশেষ দিন ও চাঁদ", "star.fill"], ["@nInfo", "Daily and system|দৈনিক ও অন্যান্য", "info.circle.fill"],
    ["@nDelivery", "Sound and quiet hours|শব্দ ও নীরব সময়", "speaker.wave.2.fill"]],
  nStart: nFive("start"),
  nBefore: [...nFive("before"), nItem("beforeMin", "Minutes before|কত মিনিট আগে", [1, 90])],
  nEnding: [...nFive("ending"), nItem("endingMin", "Minutes before end|শেষের কত মিনিট আগে", [1, 90])],
  nFriday: [nItem("jumuah", "Jumu'ah preparation|জুমার প্রস্তুতি"), nItem("jumuahMin", "Minutes before|কত মিনিট আগে", [5, 180]),
    nItem("kahf", "Surah Al-Kahf|সূরা কাহফ"), nItem("kahfHour", "Reminder hour (0-23)|কয়টায় (0-23)", [0, 23])],
  nNafl: [nItem("nafl.ishraq", "Ishraq|ইশরাক"), nItem("nafl.chasht", "Chasht|চাশত"), nItem("nafl.awwabin", "Awwabin|আওয়াবিন"),
    nItem("nafl.tahajjud", "Tahajjud|তাহাজ্জুদ"), nItem("sunriseAt", "Sunrise|সূর্যোদয়"),
    nItem("forbid.sunrise", "Forbidden at sunrise|সূর্যোদয়ের নিষিদ্ধ সময়"), nItem("forbid.noon", "Forbidden at noon|দুপুরের নিষিদ্ধ সময়"),
    nItem("forbid.sunset", "Forbidden at sunset|সূর্যাস্তের নিষিদ্ধ সময়"), nItem("forbid.ended", "When forbidden time ends|নিষিদ্ধ সময় শেষ হলে")],
  nFast: [nItem("sehriWake", "Wake for Sehri|সেহরিতে ওঠা"), nItem("sehriWakeMin", "Minutes before Fajr|ফজরের কত মিনিট আগে", [15, 180]),
    nItem("sehriEnd", "Sehri ending|সেহরি শেষ হচ্ছে"), nItem("sehriEndMin", "Minutes before|কত মিনিট আগে", [1, 60]),
    nItem("iftarBefore", "Before Iftar|ইফতারের আগে"), nItem("iftarMin", "Minutes before|কত মিনিট আগে", [1, 60]),
    nItem("iftar", "Iftar time|ইফতারের সময়"), nItem("fastEve", "Sunnah fast, evening before|আগের রাতে রোজার রিমাইন্ডার"),
    nItem("fastEveHour", "Reminder hour (0-23)|কয়টায় (0-23)", [12, 23]), ["@reminder", "Which fasts|কোন কোন রোজা", "bell.fill"]],
  nDays: [nItem("events", "Special days, day before|বিশেষ দিনের আগের দিন"), nItem("eventHour", "Reminder hour (0-23)|কয়টায় (0-23)", [0, 23]),
    ["@events", "Which days|কোন কোন দিন", "calendar"], nItem("qadr", "Odd nights of late Ramadan|রমজানের শেষ দশকের বেজোড় রাত"),
    nItem("moon", "Moon sighting evening|চাঁদ দেখার সন্ধ্যা"), nItem("newMonth", "New Hijri month|নতুন হিজরি মাস")],
  nInfo: [nItem("summary", "Daily prayer summary|দিনের নামাজের সময়সূচি"), nItem("summaryHour", "Summary hour (0-23)|কয়টায় (0-23)", [0, 23]),
    nItem("rain", "Rain and storm alert|বৃষ্টি ও ঝড়ের সতর্কতা"), nItem("update", "New version|নতুন ভার্সন"),
    nItem("location", "Location not updating|লোকেশন আপডেট না হলে")],
  nDelivery: [nItem("sound", "Sound|শব্দ", [["default", "Default|ডিফল্ট"], ["accent", "Accent|অ্যাকসেন্ট"], ["event", "Event|ইভেন্ট"], ["complete", "Complete|কমপ্লিট"], ["none", "Silent|নীরব"]]),
    nItem("quiet", "Quiet hours|নীরব সময়"), nItem("quietUrgent", "Still allow Fajr, Sehri, Iftar and night alerts|ফজর, সেহরি, ইফতার ও রাতের সতর্কতা চালু রাখুন"), nItem("quietFrom", "From hour (0-23)|শুরু (0-23)", [0, 23]),
    nItem("quietTo", "To hour (0-23)|শেষ (0-23)", [0, 23]), nItem("daysAhead", "Days to schedule|কত দিনের শিডিউল", [1, 14])]
});
["bell.badge.fill", "alarm.fill", "hourglass", "sparkles", "star.fill", "info.circle.fill", "speaker.wave.2.fill"]
  .forEach(n => { SET_TINTS[n] = "#ff9500"; });

// ── AYYAM-NOTIFY: scheduling ───────────────────────────────
const NOTE_PREFIX = "ayyam.";
const NOTE_LIMIT = 60; // iOS keeps at most 64 pending notifications per app

/** Builds every upcoming notification the user has switched on, soonest first. */
function buildNotifications(N) {
  const say = (en, bn) => (LANG === "bn" ? bn : en);
  const list = [];
  const quiet = h => N.quietFrom > N.quietTo ? h >= N.quietFrom || h < N.quietTo : h >= N.quietFrom && h < N.quietTo;
  const add = (id, time, title, body, urgent) => {
    if (!time || time.getTime() <= Date.now() + 5000) return;
    if (N.quiet && !(urgent && N.quietUrgent) && quiet(time.getHours())) return;
    list.push({ id: NOTE_PREFIX + id, time: time, title: title, body: body || "" });
  };
  const atHour = (day, h) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), h);
  const dayAt = i => new Date(year, now.getMonth(), now.getDate() + i);

  for (let i = -1; i < N.daysAhead; i++) {
    const day = dayAt(i), d = dayEvents(day), next = dayEvents(dayAt(i + 1));
    const key = dayKey(day), friday = day.getDay() === 5;
    const night = next[0].t - d[6].t;
    const lastThird = new Date(d[6].t.getTime() + night * 2 / 3);
    const ishaEnd = new Date(Math.min(lastThird.getTime(), Math.max(d[7].t.getTime() + 60000, d[6].t.getTime() + night * ISHA_FRAC)));
    const prayers = [["fajr", d[0].t, d[1].t], ["dhuhr", d[3].t, d[4].t], ["asr", d[4].t, d[6].t],
      ["maghrib", d[6].t, d[7].t], ["isha", d[7].t, ishaEnd]];

    prayers.forEach(([k, s, e]) => {
      const name = waqtName(k, s), urgent = k === "fajr";
      const span = `${fmtTime(s)} – ${fmtTime(e)}`;
      if (N.start[k]) add(`${key}.start.${k}`, s, say(`${name} has started`, `${name} শুরু হয়েছে`), span, urgent);
      if (N.before[k]) add(`${key}.before.${k}`, addMin(s, -N.beforeMin),
        say(`${name} in ${N.beforeMin} min`, `${num(N.beforeMin)} মিনিট পরে ${name}`), span, urgent);
      if (N.ending[k]) add(`${key}.ending.${k}`, addMin(e, -N.endingMin),
        say(`${name} ends in ${N.endingMin} min`, `${name} শেষ হতে ${num(N.endingMin)} মিনিট`), say("Ends ", "শেষ ") + fmtTime(e), urgent);
    });

    if (friday && N.jumuah) add(`${key}.jumuah`, addMin(d[3].t, -N.jumuahMin), say("Prepare for Jumu'ah", "জুমার প্রস্তুতি নিন"), fmtTime(d[3].t));
    if (friday && N.kahf) add(`${key}.kahf`, atHour(day, N.kahfHour), say("Surah Al-Kahf", "সূরা কাহফ"), say("It is Friday.", "আজ শুক্রবার।"));

    const nw = naflOf(d);
    const nafl = { ishraq: nw.ishraq.s, chasht: nw.chasht.s, awwabin: nw.awwabin.s, tahajjud: lastThird };
    Object.keys(nafl).forEach(k => {
      if (N.nafl[k]) add(`${key}.nafl.${k}`, nafl[k], say(`${L[k]} time`, `${L[k]}-এর সময়`), fmtTime(nafl[k]), k === "tahajjud");
    });
    if (N.sunriseAt) add(`${key}.sunrise`, d[1].t, L.sunrise, fmtTime(d[1].t));

    [["sunrise", addMin(d[1].t, FB.sunriseFrom), addMin(d[1].t, FB.sunriseTo)],
      ["noon", addMin(d[2].t, FB.noonFrom), addMin(d[2].t, FB.noonTo)],
      ["sunset", addMin(d[5].t, FB.sunsetFrom), d[6].t]].forEach(([k, s, e]) => {
      if (!N.forbid[k]) return;
      add(`${key}.forbid.${k}`, s, say("Forbidden time started", "নিষিদ্ধ সময় শুরু"), `${L[k]} · ${fmtTime(s)} – ${fmtTime(e)}`);
      // Sunset ends at Maghrib, which has its own notification.
      if (N.forbid.ended && k !== "sunset") add(`${key}.free.${k}`, e, say("Forbidden time is over", "নিষিদ্ধ সময় শেষ"), fmtTime(e));
    });

    if (fastKind(day)) {
      const fajr = d[0].t, maghrib = d[6].t;
      if (N.sehriWake) add(`${key}.wake`, addMin(fajr, -N.sehriWakeMin), say("Time for Sehri", "সেহরির সময়"), `${L.sehriEnd} ${fmtTime(fajr)}`, true);
      if (N.sehriEnd) add(`${key}.sehri`, addMin(fajr, -N.sehriEndMin), say("Sehri is ending", "সেহরি শেষ হচ্ছে"), fmtTime(fajr), true);
      if (N.iftarBefore) add(`${key}.preiftar`, addMin(maghrib, -N.iftarMin),
        say(`Iftar in ${N.iftarMin} min`, `ইফতার ${num(N.iftarMin)} মিনিট পরে`), fmtTime(maghrib));
      if (N.iftar) add(`${key}.iftar`, maghrib, say("Iftar time", "ইফতারের সময়"), fmtTime(maghrib), true);
    }

    const tomorrow = dayAt(i + 1);
    const sunnah = sunnahKind(tomorrow);
    if (N.fastEve && sunnah) add(`${key}.eve`, atHour(day, N.fastEveHour), say("Fast tomorrow", "আগামীকাল রোজা"), L.rem[sunnah]);

    const h = hijriOf(day), ht = hijriOf(tomorrow);
    if (N.events && ht) EVT.forEach(ev => {
      if (!(CONFIG.events || {})[ev.k] || ht.m !== ev.m || ht.d !== ev.d) return;
      // Night events begin at Maghrib on the evening before their civil date.
      const when = ev.night ? say("tonight", "আজ রাতে") : say("tomorrow", "আগামীকাল");
      add(`${key}.event.${ev.k}`, atHour(day, N.eventHour), `${L.ev[ev.k]} · ${when}`, hijriStr(ht, false, true));
    });
    const evening = hijriOf(day, 1);
    if (N.qadr && evening && evening.m === 9 && evening.d >= 21 && evening.d % 2 === 1)
      add(`${key}.qadr`, d[7].t, say("Odd night of Ramadan", "রমজানের বেজোড় রাত"), hijriStr(evening, false, false), true);
    if (N.moon && h && h.d === 29 && OVR[`${hNext(h.y, h.m).y}-${hNext(h.y, h.m).m}`] == null) add(`${key}.moon`, addMin(d[6].t, 5), L.moonSight,
      say("Open Ayyam to confirm the sighting.", "নিশ্চিত করতে Ayyam খুলুন।"), true);
    if (N.newMonth && h && h.d === 1) add(`${key}.month`, atHour(day, 9), say("New Hijri month", "নতুন হিজরি মাস"), hijriStr(h, false, true));
    if (N.summary) add(`${key}.summary`, atHour(day, N.summaryHour), fmtDate(day) + (h ? " · " + hijriStr(h, false, false) : ""),
      prayers.map(([k, s]) => `${waqtName(k, s)} ${fmtTime(s)}`).join(", "));
  }

  // Alerts about the current state are sent at once, at most once per period.
  const soon = new Date(Date.now() + 10000);
  const stamp = Math.floor(Date.now() / (6 * 3600000));
  if (N.rain && wx && wx.code >= 61) add(`now.rain.${stamp}`, soon, ([71, 73, 75, 77, 85, 86].includes(wx.code) ? say("Snow nearby", "তুষারপাত হতে পারে") : say("Rain or storm nearby", "বৃষ্টি বা ঝড় হতে পারে")), place);
  if (N.update && UPDATE) add(`now.update.${UPDATE.v}`, soon, L.upd.title, L.upd.msg(UPDATE.v, VERSION));
  if (N.location && starLoc) add(`now.location.${dayKey(today0)}`, soon, say("Location is out of date", "লোকেশন পুরনো"),
    say("Open Ayyam to refresh it.", "রিফ্রেশ করতে Ayyam খুলুন।"));

  return list.sort((a, b) => a.time - b.time);
}

/** Makes the pending iOS notifications match the current settings. */
async function syncNotifications() {
  if (typeof Notification === "undefined" || !SET_OK) return; // settings preview has no Notification API
  // Widgets with a parameter may calculate differently, so they never reschedule.
  if (config.runsInWidget && args.widgetParameter && Date.now() - (C.nPlain || 0) < 12 * 3600000) return;
  try {
    const N = CONFIG.notify;
    let list = N.enabled ? buildNotifications(N) : [];
    // Remember immediate alerts so they are not repeated.
    const sent = (C.nSent || []).slice(-30);
    list = list.filter(x => !(x.id.startsWith(NOTE_PREFIX + "now.") && sent.includes(x.id)));
    if (list.length > NOTE_LIMIT) {
      list = list.slice(0, NOTE_LIMIT - 1);
      list.push({ id: NOTE_PREFIX + "more", time: addMin(list[list.length - 1].time, 1),
        title: LANG === "bn" ? "নোটিফিকেশনের শিডিউল শেষ" : "Notification schedule ended",
        body: LANG === "bn" ? "নতুন শিডিউলের জন্য Ayyam খুলুন।" : "Open Ayyam to schedule more." });
    }
    const sig = JSON.stringify([N.sound, list.filter(x => !x.id.includes(".now.")).map(x => [x.id, Math.floor(x.time / 60000), x.title, x.body])]);
    const hasAlert = list.some(x => x.id.includes(".now."));
    if (!APP_RUN && !hasAlert && C.nSig === sig && Date.now() - (C.nTs || 0) < 6 * 3600000) return;

    const ids = list.map(x => x.id);
    const pending = await Notification.allPending();
    const stale = pending.map(p => p.identifier).filter(id => id.startsWith(NOTE_PREFIX) && !ids.includes(id));
    if (stale.length) await Notification.removePending(stale);

    for (const x of list) {
      const n = new Notification();
      n.identifier = x.id;
      n.threadIdentifier = "ayyam";
      n.title = x.title;
      n.body = x.body;
      if (N.sound !== "none") n.sound = N.sound;
      n.openURL = URLScheme.forRunningScript();
      n.setTriggerDate(x.time);
      await n.schedule();
    }
    updateCache(d => {
      d.nSig = sig;
      d.nTs = Date.now();
      d.nUntil = list.length ? list[list.length - 1].time.getTime() : 0;
      if (!args.widgetParameter) d.nPlain = Date.now();
      d.nSent = sent.concat(ids.filter(id => id.includes(".now.")));
    });
  } catch (e) {
    console.error("Ayyam notifications: " + e);
    if (APP_RUN) { const a = new Alert(); a.title = "Notify error"; a.message = String(e); await a.presentAlert(); }
  }
}

setApplyAll();
if (config.runsInApp) {
  const choice = await setPick("Ayyam", [tr("Preview|প্রিভিউ"), tr("Timetable|টাইমটেবিল"), tr("Settings|সেটিংস"), tr("Backup|ব্যাকআপ")]);
  if (choice === -1) CONFIG.tapAction = "none";
  if (choice === 1) CONFIG.tapAction = "table";
  if (choice === 3) { await backupMenu(); CONFIG.tapAction = "none"; }
  if (choice === 2) { await showSettings(); CONFIG.tapAction = "none"; }
}

const VERSION = "1.1.0";
const ADJ = CONFIG.adj, FB = CONFIG.forbidden, WARN = CONFIG.warnMinutes;
const DL = CONFIG.defaultLocation;
const FASTCFG = CONFIG.fasting || {};
const REMCFG = CONFIG.reminder || {};
const NF = CONFIG.nafl || {};
const NT = CONFIG.naflTimes || {};
const IFB = CONFIG.ifb || {};
const okHex = h => /^#[0-9a-f]{6}$/i.test(h || "");
const nv = (v, d) => { const x = parseFloat(v); return isFinite(x) ? x : d; };
let ISHA_FRAC = Math.max(0.3, Math.min(2 / 3, nv(CONFIG.ishaEndFrac, 0.5)));
let DIST_SEHRI = nv(IFB.districtSehri, 0), DIST_IFTAR = nv(IFB.districtIftar, 0);
const RAM_LEFT_FROM = Math.max(1, Math.min(30, nv(CONFIG.ramLeftFromDay, 20)));

let LANG = CONFIG.language === "bn" ? "bn" : "en";
let HIJRI_OFFSET = parseInt(CONFIG.hijriOffset) || 0;
let ACCENT_HEX = okHex(CONFIG.accent) ? CONFIG.accent : "#2dd4bf";
let ACCENT_LIGHT = okHex(CONFIG.accentLight) ? CONFIG.accentLight : null;
let UNIT = String(CONFIG.tempUnit).toUpperCase() === "F" ? "F" : "C";
let BN_CD = CONFIG.bnCountdown === "time" ? "time" : "live";
let ASR_METHOD = String(CONFIG.asr).toLowerCase() === "hanafi" ? "hanafi" : "standard";
let THEME = /^(dark|light)$/i.test(String(CONFIG.theme)) ? String(CONFIG.theme).toLowerCase() : "auto";
let FORCE_FAST = false;
(args.widgetParameter || "").split(/[,\s|;]+/).filter(Boolean).forEach(t => {
  if (/^(en|bn)$/i.test(t)) LANG = t.toLowerCase();
  else if (/^(live|time)$/i.test(t)) BN_CD = t.toLowerCase();
  else if (/^(hanafi|hanafy)$/i.test(t)) ASR_METHOD = "hanafi";
  else if (/^(standard|shafii|shafi)$/i.test(t)) ASR_METHOD = "standard";
  else if (/^(auto|dark|light)$/i.test(t)) THEME = t.toLowerCase();
  else if (/^fast$/i.test(t)) FORCE_FAST = true;
  else if (/^#?[0-9a-f]{6}$/i.test(t)) { ACCENT_HEX = t[0] === "#" ? t : "#" + t; ACCENT_LIGHT = null; }
  else if (/^[cf]$/i.test(t)) UNIT = t.toUpperCase();
  else if (/^[+-]?[0-2]$/.test(t)) HIJRI_OFFSET = parseInt(t);
  else if (/^ds[+-]?\d+(\.\d+)?$/i.test(t)) DIST_SEHRI = parseFloat(t.slice(2));
  else if (/^di[+-]?\d+(\.\d+)?$/i.test(t)) DIST_IFTAR = parseFloat(t.slice(2));
  else if (/^isha\d*\.?\d+$/i.test(t)) ISHA_FRAC = Math.max(0.3, Math.min(2 / 3, parseFloat(t.slice(4))));
});
const ASR_FACTOR = ASR_METHOD === "hanafi" ? 2 : 1;
const LIVE = BN_CD === "live";

function shade(hex, k) {
  const h = hex.replace("#", "");
  const c = [0, 2, 4].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.substring(i, i + 2), 16) * k))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}

// ── LANGUAGE ───────────────────────────────────────────────
const STR = {
  en: {
    fajr: "Fajr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha", tahajjud: "Tahajjud",
    nowaqt: "No Waqt", forbidden: "Forbidden", chasht: "Chasht", ishraq: "Ishraq", awwabin: "Awwabin",
    jumuah: "Jumu'ah",
    sunrise: "Sunrise", noon: "Noon", sunset: "Sunset",
    forbidNow: "Forbidden now", forbidSoon: "Forbidden soon", soon: "Soon",
    left: " left", toStart: " to start", until: " until", from: " at",
    iftar: "Iftar", sehri: "Sehri", sehriEnd: "Sehri end",
    iftarIn: "Iftar in ", iftarAt: "Iftar ",
    sehriIn: "Sehri in ", sehriAt: "Sehri ends ",
    remTmrw: "Tomorrow: ", remToday: "Today: ",
    moonSight: "Moon sighting tonight",
    ramLeft: n => `Ramadan · ~${n} left`,
    ev: { ramadan: "Ramadan", eidFitr: "Eid al-Fitr", eidAdha: "Eid al-Adha", shabBarat: "Shab-e-Barat",
          shabMeraj: "Shab-e-Meraj", arafah: "Arafah", ashura: "Ashura" },
    evLine: (nm, n, night) => n === 0 ? `${nm} ${night ? "tonight" : "today"}`
                            : n === 1 ? `${nm} ${night ? "tomorrow night" : "tomorrow"}`
                            : `${nm} in ${n} days`,
    rem: { bid: "Ayyam al-Bid", tasua: "Tasu'a", ashura: "Ashura", arafah: "Arafah",
           shawwal: "Shawwal fast", custom: "Planned fast", mon: "Monday fast", thu: "Thursday fast" },
    dayLeft: "Day left",
    mq: { title: "Moon sighting",
          ask: (nm, plan) => `${nm}: was the new moon sighted on the evening of the 29th?\nIFB plan: ${plan}`,
          yes: d => `Sighted · starts ${d}`, no: d => `Not sighted · starts ${d}`, later: "Later" },
    daysLeft: n => `${n} days left`,
    upd: { title: "Update available", msg: (n, c) => `Ayyam ${n} is available (you have ${c}).`, open: "Open release page", later: "Later" },
    ampm: ["AM", "PM"],
    wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    monShort: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    monLong: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    hijri: ["Muharram","Safar","Rabi I","Rabi II","Jumada I","Jumada II","Rajab",
            "Shaban","Ramadan","Shawwal","Dhul Qadah","Dhul Hijjah"],
    hijriS: ["Muharram","Safar","Rabi I","Rabi II","Jumada I","Jumada II","Rajab",
             "Shaban","Ramadan","Shawwal","Dhul Qadah","Dhul Hijjah"],
    moon: ["New Moon","Waxing Crescent","First Quarter","Waxing Gibbous",
           "Full Moon","Waning Gibbous","Last Quarter","Waning Crescent"]
  },
  bn: {
    fajr: "ফজর", dhuhr: "যোহর", asr: "আসর", maghrib: "মাগরিব", isha: "এশা", tahajjud: "তাহাজ্জুদ",
    nowaqt: "ওয়াক্ত নেই", forbidden: "নিষিদ্ধ", chasht: "চাশত", ishraq: "ইশরাক", awwabin: "আওয়াবিন",
    jumuah: "জুমা",
    sunrise: "সূর্যোদয়", noon: "মধ্যাহ্ন", sunset: "সূর্যাস্ত",
    forbidNow: "এখন নিষিদ্ধ", forbidSoon: "শীঘ্রই নিষিদ্ধ", soon: "শীঘ্রই",
    left: " বাকি", toStart: " পরে শুরু", until: " পর্যন্ত", from: " থেকে",
    iftar: "ইফতার", sehri: "সেহরি", sehriEnd: "সেহরি শেষ",
    iftarIn: "ইফতার বাকি ", iftarAt: "ইফতার ",
    sehriIn: "সেহরি বাকি ", sehriAt: "সেহরি শেষ ",
    remTmrw: "কাল: ", remToday: "আজ: ",
    moonSight: "আজ চাঁদ দেখার রাত",
    ramLeft: n => `রমজান · ~${num(n)} দিন বাকি`,
    ev: { ramadan: "রমজান", eidFitr: "ঈদুল ফিতর", eidAdha: "ঈদুল আযহা", shabBarat: "শবে বরাত",
          shabMeraj: "শবে মেরাজ", arafah: "আরাফা", ashura: "আশুরা" },
    evLine: (nm, n, night) => n === 0 ? `${nm} ${night ? "আজ রাতে" : "আজ"}`
                            : n === 1 ? `${nm} ${night ? "কাল রাতে" : "কাল"}`
                            : `${nm} ${num(n)} দিন পর`,
    rem: { bid: "আইয়ামে বীজ", tasua: "তাসু'আ", ashura: "আশুরা", arafah: "আরাফা",
           shawwal: "শাওয়ালের রোজা", custom: "নির্ধারিত রোজা", mon: "সোমবারের রোজা", thu: "বৃহস্পতিবারের রোজা" },
    dayLeft: "আজ বাকি",
    mq: { title: "চাঁদ দেখা",
          ask: (nm, plan) => `${nm}: ২৯ তারিখ সন্ধ্যায় কি চাঁদ দেখা গেছে?\nIFB-র সম্ভাব্য শুরু: ${plan}`,
          yes: d => `দেখা গেছে · শুরু ${d}`, no: d => `দেখা যায়নি · শুরু ${d}`, later: "পরে" },
    daysLeft: n => `${num(n)} দিন বাকি`,
    upd: { title: "নতুন ভার্সন পাওয়া যাচ্ছে", msg: (n, c) => `Ayyam ${n} পাওয়া যাচ্ছে (আপনার ভার্সন ${c})।`, open: "রিলিজ পেজ খুলুন", later: "পরে" },
    ampm: ["পূ", "অপ"],
    wd: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"],
    monShort: ["জানু","ফেব","মার্চ","এপ্র","মে","জুন","জুল","আগ","সেপ","অক্ট","নভে","ডিসে"],
    monLong: ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট",
              "সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"],
    hijri: ["মুহাররম","সফর","রবিউল আউয়াল","রবিউস সানি","জমাদিউল আউয়াল","জমাদিউস সানি","রজব",
            "শাবান","রমজান","শাওয়াল","জিলকদ","জিলহজ"],
    hijriS: ["মুহাররম","সফর","রবি-১","রবি-২","জমা-১","জমা-২","রজব",
             "শাবান","রমজান","শাওয়াল","জিলকদ","জিলহজ"],
    moon: ["অমাবস্যা","শুক্লপক্ষের চাঁদ","প্রথম চতুর্থাংশ","শুক্লপক্ষের প্রায়-পূর্ণ চাঁদ",
           "পূর্ণিমা","কৃষ্ণপক্ষের প্রায়-পূর্ণ চাঁদ","শেষ চতুর্থাংশ","কৃষ্ণপক্ষের চাঁদ"]
  }
};
const L = STR[LANG];
const BN = LANG === "bn" && CONFIG.banglaDigits;
function num(x) { const s = String(x); return BN ? s.replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[d]) : s; }
function fmtTime(d) {
  const h = d.getHours() % 12 || 12;
  return num(`${h}:${String(d.getMinutes()).padStart(2, "0")}`);
}
const GEO_LOCALE = LANG === "bn" ? "bn_BD" : "en_US";

// ── STORAGE ────────────────────────────────────────────────
const LOCAL_FM = FileManager.local();
const CACHE_DIR = LOCAL_FM.joinPath(LOCAL_FM.documentsDirectory(), "cache");
const cachePath = LOCAL_FM.joinPath(CACHE_DIR, "ayyam.json");
const CACHE_MAX_MS = Math.max(1, nv(CONFIG.cacheMaxAgeHours, 24)) * 3600000;
const CACHE_V = 1;

// Hijri confirmations are user data, so they live in iCloud Drive (or locally if iCloud is off).
let hfm = LOCAL_FM, ICLOUD = false;
try {
  const f = FileManager.iCloud();
  if (f.fileExists(f.documentsDirectory())) { hfm = f; ICLOUD = true; }
} catch (e) { /* iCloud off */ }
const CONFIG_DIR = hfm.joinPath(hfm.documentsDirectory(), "config.ayyam");
const hijriPath = hfm.joinPath(CONFIG_DIR, "hijri.json");

function prepareCache() {
  try {
    if (!LOCAL_FM.fileExists(CACHE_DIR)) LOCAL_FM.createDirectory(CACHE_DIR, true);
    LOCAL_FM.listContents(CACHE_DIR).forEach(n => {
      if (n === "ayyam.json") return; // holds the last known location
      const p = LOCAL_FM.joinPath(CACHE_DIR, n);
      const m = LOCAL_FM.modificationDate(p);
      if (!m || Date.now() - m.getTime() > CACHE_MAX_MS) LOCAL_FM.remove(p);
    });
  } catch (e) { /* cache is optional */ }
}
function loadCache() {
  try {
    if (LOCAL_FM.fileExists(cachePath)) {
      const o = JSON.parse(LOCAL_FM.readString(cachePath));
      if (o && typeof o === "object" && o.v === CACHE_V) return o;
    }
  } catch (e) { /* corrupt file → start clean */ }
  return { v: CACHE_V };
}
async function pullHijri() {
  try { await migrate(hfm, ICLOUD, "hijri.json"); } catch (e) {}
  try {
    if (ICLOUD && hfm.fileExists(hijriPath) && hfm.isFileStoredIniCloud(hijriPath) && !hfm.isFileDownloaded(hijriPath)) {
      await withTimeout(hfm.downloadFileFromiCloud(hijriPath), 8000, "iCloud");
    }
  } catch (e) { /* use whatever is on the device */ }
}

// ── LOCATION + WEATHER ─────────────────────────────────────
function distKm(a1, o1, a2, o2) {
  const R = Math.PI / 180;
  const dLat = (a2 - a1) * R, dLon = (o2 - o1) * R;
  const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(a1 * R) * Math.cos(a2 * R) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * 6371 * Math.asin(Math.sqrt(x));
}
function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const t = new Timer();
    t.timeInterval = ms;
    t.repeats = false;
    t.schedule(() => reject(new Error(label + " timeout")));
    promise.then(v => { t.invalidate(); resolve(v); }, e => { t.invalidate(); reject(e); });
  });
}
function sleep(ms) {
  return new Promise(resolve => {
    const t = new Timer();
    t.timeInterval = ms;
    t.repeats = false;
    t.schedule(resolve);
  });
}
function setLocationAccuracy() {
  switch (String(CONFIG.locationAccuracy)) {
    case "best":            Location.setAccuracyToBest(); break;
    case "tenMeters":       Location.setAccuracyToNearestTenMeters(); break;
    case "kilometer":       Location.setAccuracyToKilometer(); break;
    case "threeKilometers": Location.setAccuracyToThreeKilometers(); break;
    default:                Location.setAccuracyToHundredMeters();
  }
}

prepareCache();
await pullHijri();
let C = loadCache();
let cacheFail = false;
// Read-modify-write against the file as it is now, so concurrent runs never overwrite each other.
function updateCache(fn) {
  const d = loadCache();
  try { fn(d); } catch (e) { /* a cache edit must never break the widget */ }
  C = d;
  try {
    if (!LOCAL_FM.fileExists(CACHE_DIR)) LOCAL_FM.createDirectory(CACHE_DIR, true);
    LOCAL_FM.writeString(cachePath, JSON.stringify(d));
    cacheFail = false;
  } catch (e) { cacheFail = true; }
}

const nowMs = Date.now();
const APP_RUN = !config.runsInWidget;
const MOVE_KM = Math.max(0.1, nv(CONFIG.locationMoveKm, 1));
const REFRESH_MS = Math.max(60000, nv(CONFIG.refreshMin, 15) * 60000);
const RETRY_MS = Math.max(30000, nv(CONFIG.retryMin, 1) * 60000);
const LOCK_MS = 30000;
const FAR_KM = 25;
const okTs = x => (typeof x === "number" && x > 0 && x <= Date.now() + 60000) ? x : 0;
const cycleDue = t => APP_RUN || (t - okTs(C.cycTs) >= REFRESH_MS && t - okTs(C.cycTry) >= RETRY_MS);

async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
    `&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min` +
    `&temperature_unit=celsius&timezone=auto&forecast_days=1`;
  const req = new Request(url);
  req.timeoutInterval = 6;
  const j = await withTimeout(req.loadJSON(), 9000, "weather");
  const t = j && j.current && j.current.temperature_2m;
  const code = j && j.current && j.current.weather_code;
  const hi = j && j.daily && j.daily.temperature_2m_max && j.daily.temperature_2m_max[0];
  const lo = j && j.daily && j.daily.temperature_2m_min && j.daily.temperature_2m_min[0];
  if (![t, code, hi, lo].every(v => typeof v === "number" && isFinite(v))) throw new Error("bad data");
  return { t: t, code: code, hi: hi, lo: lo };
}

// Weather for exactly that fix → both saved together (or neither).
async function refreshCycle() {
  let t = Date.now();
  let waited = 0;
  while (C.cycLock && t >= C.cycLock && t - C.cycLock < LOCK_MS && waited < 20000) {
    await sleep(1000);
    waited += 1000;
    C = loadCache();
    t = Date.now();
  }
  if (!cycleDue(t)) return;
  updateCache(d => { d.cycLock = t; d.cycTry = t; });

  let fix = null, errLoc = "", errWx = "";
  let useLat = null, useLon = null, wxNew = null;
  const haveBase = C.lat != null && C.lon != null;
  let cLat = C.lat, cLon = C.lon;
  try {
    try {
      setLocationAccuracy();
      const loc = await withTimeout(Location.current(), 8000, "location");
      if (loc && isFinite(loc.latitude) && isFinite(loc.longitude)) fix = loc; else errLoc = "no fix";
    } catch (e) { errLoc = String(e); }
    if (fix) {
      if (!haveBase || distKm(C.lat, C.lon, fix.latitude, fix.longitude) > MOVE_KM) {
        cLat = fix.latitude; cLon = fix.longitude;
      }
      useLat = cLat; useLon = cLon;
    } else if (haveBase) {
      useLat = C.lat; useLon = C.lon;
    } else {
      useLat = DL.lat; useLon = DL.lon;
    }
    if (CONFIG.showWeather && useLat != null) {
      try { wxNew = await fetchWeather(useLat, useLon); } catch (e) { errWx = String(e); }
    }
  } catch (e) {
    errLoc = errLoc || String(e);
  }

  const weatherOk = !CONFIG.showWeather || !!wxNew;
  const t2 = Date.now();
  updateCache(d => {
    d.cycLock = 0;
    d.locErr = errLoc;
    d.wxErr = errWx;
    if (fix) {
      d.lat = cLat; d.lon = cLon;
      d.locTs = t2;
      d.locAcc = isFinite(fix.horizontalAccuracy) ? fix.horizontalAccuracy : null;
    }
    if (wxNew) { d.wx = wxNew; d.wxTs = t2; d.wxLat = useLat; d.wxLon = useLon; }
    if (fix && weatherOk) d.cycTs = t2;
  });
}

// The place name depends on the language, so it is resolved per language.
async function ensurePlace() {
  if (!CONFIG.showPlace || C.lat == null) return;
  const lat0 = C.lat, lon0 = C.lon;
  const e = (C.pl || {})[GEO_LOCALE];
  if (e && distKm(e.lat, e.lon, lat0, lon0) <= MOVE_KM) return;
  const t = Date.now();
  const tr = okTs((C.plTry || {})[GEO_LOCALE]);
  if (!APP_RUN && t - tr < RETRY_MS) return;
  let name = "", err = "";
  try {
    const g = await withTimeout(Location.reverseGeocode(lat0, lon0, GEO_LOCALE), 5000, "place");
    const p = g && g[0];
    name = (p && (p.locality || p.subAdministrativeArea || p.administrativeArea || p.country)) || "";
    if (!name) err = "no name";
  } catch (e2) { err = String(e2); }
  updateCache(d => {
    d.pl = d.pl || {};
    d.plTry = d.plTry || {};
    d.plTry[GEO_LOCALE] = t;
    if (name) { d.pl[GEO_LOCALE] = { n: name, lat: lat0, lon: lon0 }; d.placeErr = ""; }
    else d.placeErr = err;
  });
}

const verNum = v => String(v).replace(/^v/i, "").split(".").map(x => parseInt(x) || 0);
function isNewer(a, b) {
  const x = verNum(a), y = verNum(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
// At most one GitHub request per day; any failure is silent.
async function checkUpdate() {
  const repo = String(CONFIG.updateRepo || "");
  if (!CONFIG.checkUpdates || !/^[\w.-]+\/[\w.-]+$/.test(repo) || /^OWNER\//.test(repo)) return;
  const t = Date.now();
  if (t - okTs(C.updTs) < 86400000 || t - okTs(C.updTry) < 3600000) return;
  updateCache(d => { d.updTry = t; });
  try {
    const req = new Request(`https://api.github.com/repos/${repo}/releases/latest`);
    req.timeoutInterval = 6;
    req.headers = { "Accept": "application/vnd.github+json" };
    const j = await withTimeout(req.loadJSON(), 8000, "update");
    if (!j || !j.tag_name) throw new Error("no release");
    updateCache(d => { d.updTs = Date.now(); d.updV = String(j.tag_name); d.updUrl = String(j.html_url || ""); });
  } catch (e) { /* silent */ }
}

await refreshCycle();
await ensurePlace();
await checkUpdate();
const UPDATE = (CONFIG.checkUpdates && C.updV && isNewer(C.updV, VERSION))
  ? { v: String(C.updV).replace(/^v/i, ""), url: C.updUrl || "" } : null;

let LAT = C.lat != null ? C.lat : DL.lat;
let LON = C.lon != null ? C.lon : DL.lon;
const plE = (C.pl || {})[GEO_LOCALE];
let place = !CONFIG.showPlace ? "" :
  (plE && plE.n && distKm(plE.lat, plE.lon, LAT, LON) < 10 ? plE.n : (C.lat == null ? (LANG === "bn" ? DL.placeBn : DL.place) : ""));

const toUnit = c => UNIT === "F" ? c * 9 / 5 + 32 : c;
let wx = null;
if (CONFIG.showWeather && C.wx && C.wxTs && C.wxLat != null &&
    nowMs - C.wxTs < 3 * 3600000 && distKm(C.wxLat, C.wxLon, LAT, LON) < FAR_KM) {
  wx = { code: C.wx.code, t: Math.round(toUnit(C.wx.t)), hi: Math.round(toUnit(C.wx.hi)), lo: Math.round(toUnit(C.wx.lo)) };
}

function wxSymbol(code, day) {
  if (code <= 1) return day ? "sun.max.fill" : "moon.stars.fill";
  if (code === 2) return day ? "cloud.sun.fill" : "cloud.moon.fill";
  if (code === 3) return "cloud.fill";
  if (code === 45 || code === 48) return "cloud.fog.fill";
  if (code >= 51 && code <= 57) return "cloud.drizzle.fill";
  if (code === 66 || code === 67) return "cloud.sleet.fill";
  if (code === 65 || code === 82) return "cloud.heavyrain.fill";
  if ((code >= 61 && code <= 64) || (code >= 80 && code <= 81)) return "cloud.rain.fill";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "cloud.snow.fill";
  if (code >= 95) return "cloud.bolt.rain.fill";
  return "cloud.fill";
}

// ── MOON PHASE ─────────────────────────────────────────────
const SYNODIC = 29.530588853;
const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
function moonInfo(date) {
  const days = date.getTime() / 86400000 - KNOWN_NEW;
  const ph = ((days % SYNODIC) + SYNODIC) % SYNODIC;
  const illum = Math.round((1 - Math.cos(2 * Math.PI * ph / SYNODIC)) / 2 * 100);
  const idx = Math.floor((ph / SYNODIC) * 8 + 0.5) % 8;
  return { idx, illum };
}
function moonSymbol(idx) {
  return ["moonphase.new.moon","moonphase.waxing.crescent","moonphase.first.quarter",
          "moonphase.waxing.gibbous","moonphase.full.moon","moonphase.waning.gibbous",
          "moonphase.last.quarter","moonphase.waning.crescent"][idx];
}
function moonSym() {
  return SFSymbol.named(moonSymbol(moonInfo(now).idx))
      || SFSymbol.named("moon.fill")
      || SFSymbol.named("moon");
}

// ── DATE / TIME ────────────────────────────────────────────
const now = new Date();
const year = now.getFullYear();
const MS = 86400000;
const startOfYear = new Date(year, 0, 1);
const today0 = new Date(year, now.getMonth(), now.getDate());
const yday0  = new Date(year, now.getMonth(), now.getDate() - 1);
const tmrw0  = new Date(year, now.getMonth(), now.getDate() + 1);
const DAY_MS = tmrw0 - today0;
const totalDays = Math.round((new Date(year + 1, 0, 1) - startOfYear) / MS);
const dayOfYear = Math.round((today0 - startOfYear) / MS) + 1;
const daysLeft = totalDays - dayOfYear;
const startDOW = startOfYear.getDay();
const numWeeks = Math.ceil((startDOW + totalDays) / 7);
const curMonth = now.getMonth();

const dayProgress = Math.max(0, Math.min(1, (now - today0) / DAY_MS));
const dayLeftPct = Math.max(0, 100 - Math.round(dayProgress * 100));
const yearLeftPct = Math.round(((daysLeft + 1 - dayProgress) / totalDays) * 100);

// ── PRAYER / SUN CALCULATION ───────────────────────────────
const RD = Math.PI / 180;
const sin = a => Math.sin(a * RD), cos = a => Math.cos(a * RD), tan = a => Math.tan(a * RD);
const arcsin = x => Math.asin(x) / RD, arccos = x => Math.acos(x) / RD;
const arctan = x => Math.atan(x) / RD, arctan2 = (y, x) => Math.atan2(y, x) / RD;
function mod(a, n) { return ((a % n) + n) % n; }
const addMin = (t, m) => new Date(t.getTime() + m * 60000);
const floorMin = t => new Date(Math.floor(t.getTime() / 60000 + 1e-7) * 60000);
const ceilMin  = t => new Date(Math.ceil(t.getTime() / 60000 - 1e-7) * 60000);

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sunPos(jd) {
  const D = jd - 2451545.0;
  const g = mod(357.529 + 0.98560028 * D, 360);
  const q = mod(280.459 + 0.98564736 * D, 360);
  const Lg = mod(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = mod(arctan2(cos(e) * sin(Lg), cos(Lg)) / 15, 24);
  return { decl: arcsin(sin(e) * sin(Lg)), eqt: q / 15 - RA };
}
// Order: Fajr (Sehri end), Sunrise, Zenith, Dhuhr, Asr, Sunset, Maghrib (Iftar), Isha.
let highLat = false;
function dayEvents(d) {
  const y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
  const { decl, eqt } = sunPos(julian(y, m + 1, dd) + 0.5 - LON / 360);
  const mid = mod(12 - eqt, 24);
  // Where the sun does not rise or set, use the nearest supported latitude.
  const horizon = (-sin(0.833) - sin(decl) * sin(LAT)) / (cos(decl) * cos(LAT));
  const lat = Math.abs(horizon) <= 1 ? LAT : Math.sign(LAT) * 48.5;
  if (lat !== LAT) highLat = true;
  const T = a => arccos((-sin(a) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
  const ah = arctan(1 / (ASR_FACTOR + tan(Math.abs(lat - decl))));
  const asrT = arccos((sin(ah) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
  // Angle-based rule: Fajr and Isha stay within (angle / 60) of the night.
  const half = T(0.833);
  const twilight = angle => {
    const limit = half + (angle / 60) * (24 - 2 * half);
    const exact = T(angle);
    if (isFinite(exact) && exact <= limit) return exact;
    highLat = true;
    return limit;
  };
  const utcMid = Date.UTC(y, m, dd);
  const at = h => new Date(utcMid + (h - LON / 15) * 3600000);
  const fajrRaw = at(mid - twilight(CONFIG.fajrAngle) + ADJ.Fajr / 60);
  const maghRaw = at(mid + T(0.833) + ADJ.Maghrib / 60);
  return [
    { t: floorMin(addMin(fajrRaw, DIST_SEHRI)) },
    { t: at(mid - T(0.833) + ADJ.Sunrise / 60) },
    { t: at(mid) },
    { t: at(mid + ADJ.Dhuhr / 60) },
    { t: at(mid + asrT     + ADJ.Asr / 60) },
    { t: at(mid + T(0.833) + ADJ.Sunset / 60) },
    { t: ceilMin(addMin(maghRaw, DIST_IFTAR)) },
    { t: at(mid + twilight(CONFIG.ishaAngle)    + ADJ.Isha / 60) }
  ];
}
let E = [yday0, today0, tmrw0].map(dayEvents);
let polarFallback = false;
if (E.some(d => d.some(e => isNaN(e.t.getTime())))) {
  LAT = DL.lat; LON = DL.lon;
  E = [yday0, today0, tmrw0].map(dayEvents);
  place = !CONFIG.showPlace ? "" : (LANG === "bn" ? DL.placeBn : DL.place);
  wx = null;
  polarFallback = true;
}

// ── DATA HEALTH (accent-colored * marks) ───────────────────
const locAgeMin = C.locTs ? (nowMs - C.locTs) / 60000 : Infinity;
let starLoc = polarFallback || locAgeMin > nv(CONFIG.staleLocationMin, 180);
if (CONFIG.showPlace && !place) { place = "–"; starLoc = true; }
const wxFail = !!CONFIG.showWeather && !wx;
const wxStale = !!wx && (nowMs - (C.wxTs || 0)) / 60000 > nv(CONFIG.staleWeatherMin, 60);

const maghribToday = E[1][6].t;
const isDayNow = E[1][1].t <= now && now < E[1][5].t;

// Non-overlapping base periods; anything not covered is "No Waqt".
const base = [];
E.forEach((d, k) => {
  base.push({ n: "fajr",    s: d[0].t, e: d[1].t });
  base.push({ n: "nowaqt",  s: d[1].t, e: d[3].t });
  base.push({ n: "dhuhr",   s: d[3].t, e: d[4].t });
  base.push({ n: "asr",     s: d[4].t, e: d[6].t });
  base.push({ n: "maghrib", s: d[6].t, e: d[7].t });
  if (k < 2) {
    const fj = E[k + 1][0].t;
    const nightMs = fj - d[6].t;
    const tj = new Date(d[6].t.getTime() + (nightMs * 2) / 3);
    const ieRaw = d[6].t.getTime() + nightMs * ISHA_FRAC;
    const ie = new Date(Math.min(tj.getTime(), Math.max(d[7].t.getTime() + 60000, ieRaw)));
    base.push({ n: "isha",     s: d[7].t, e: ie });
    base.push({ n: "tahajjud", s: tj,      e: fj });
  } else {
    base.push({ n: "isha", s: d[7].t, e: addMin(d[7].t, 600) });
  }
});

const forb = [];
E.forEach(d => {
  forb.push({ n: "sunrise", s: addMin(d[1].t, FB.sunriseFrom), e: addMin(d[1].t, FB.sunriseTo) });
  forb.push({ n: "noon",    s: addMin(d[2].t, FB.noonFrom),    e: addMin(d[2].t, FB.noonTo) });
  forb.push({ n: "sunset",  s: addMin(d[5].t, FB.sunsetFrom),  e: d[6].t });
});

function naflOf(d) {
  const sr = d[1].t, ss = d[5].t;
  const ishS = addMin(sr, Math.max(FB.sunriseTo, nv(NT.ishraqAfter, 15)));
  const chS = new Date(Math.max(ishS.getTime(), sr.getTime() + (ss - sr) * nv(NT.chashtAt, 0.25)));
  const noonS = addMin(d[2].t, FB.noonFrom);
  return {
    ishraq:  { s: ishS, e: chS },
    chasht:  { s: chS,  e: noonS },
    awwabin: { s: addMin(d[6].t, nv(NT.awwabinAfter, 15)), e: d[7].t }
  };
}
const naflWins = [];
E.forEach(d => {
  const w = naflOf(d);
  if (NF.ishraq)  naflWins.push({ n: "ishraq",  s: w.ishraq.s,  e: w.ishraq.e });
  if (NF.chasht)  naflWins.push({ n: "chasht",  s: w.chasht.s,  e: w.chasht.e });
  if (NF.awwabin) naflWins.push({ n: "awwabin", s: w.awwabin.s, e: w.awwabin.e });
});

// ── HIJRI ──────────────────────────────────────────────────
const jdnOf = c => Math.round(Date.UTC(c.getFullYear(), c.getMonth(), c.getDate()) / 86400000) + 2440588;
const tabStart = (y, m) => Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948440;
function tabFrom(j) {
  const y = Math.floor((30 * (j - 1948440) + 10646) / 10631);
  const m = Math.min(12, Math.ceil((j - (29 + tabStart(y, 1))) / 29.5) + 1);
  return { y: y, m: m };
}
let ovrBad = 0;
function parseStarts(src) {
  const out = {};
  Object.keys(src || {}).forEach(k => {
    const km = /^(\d{4})-(\d{1,2})$/.exec(k);
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(src[k]));
    if (km && dm && +km[2] >= 1 && +km[2] <= 12) {
      out[`${+km[1]}-${+km[2]}`] = Math.round(Date.UTC(+dm[1], +dm[2] - 1, +dm[3]) / 86400000) + 2440588;
    } else ovrBad++;
  });
  return out;
}
function loadHijriFile() {
  const out = {};
  try {
    if (hfm.fileExists(hijriPath)) {
      const o = JSON.parse(hfm.readString(hijriPath));
      if (o && o.starts && typeof o.starts === "object") {
        Object.keys(o.starts).forEach(k => {
          if (/^\d{4}-\d{1,2}$/.test(k) && /^\d{4}-\d{2}-\d{2}$/.test(String(o.starts[k]))) out[k] = o.starts[k];
        });
      }
    }
  } catch (e) { /* unreadable file → ignored */ }
  return out;
}
function saveHijriStart(key, iso) {
  try {
    let o = { v: 1, starts: {} };
    if (hfm.fileExists(hijriPath)) {
      o = JSON.parse(hfm.readString(hijriPath));
      if (!o || !o.starts || typeof o.starts !== "object") return false;
    }
    o.starts[key] = iso;
    if (!hfm.fileExists(CONFIG_DIR)) hfm.createDirectory(CONFIG_DIR, true);
    hfm.writeString(hijriPath, JSON.stringify(o));
    return true;
  } catch (e) { return false; }
}
// Priority is Settings entry, then moon-sighting answer, then built-in date.
const OVR = parseStarts(setDefaults.hijriStarts);
Object.keys(OVR).forEach(k => { OVR[k] -= HIJRI_OFFSET; });
const manualStarts = {};
Object.keys(SAVED).filter(p => p.startsWith("hijriStarts."))
  .forEach(p => { manualStarts[p.slice("hijriStarts.".length)] = SAVED[p]; });
Object.assign(OVR, parseStarts(loadHijriFile()), parseStarts(manualStarts));
const PLN_RAW = parseStarts(CONFIG.hijriPlanned);
const PLN = {};
{
  const kn = k => { const q = k.split("-"); return +q[0] * 12 + +q[1]; };
  let shift = -HIJRI_OFFSET;
  Object.keys(PLN_RAW).sort((a, b) => kn(a) - kn(b)).forEach(k => {
    if (OVR[k] != null) shift = OVR[k] - PLN_RAW[k];
    else PLN[k] = PLN_RAW[k] + shift;
  });
}
const hNext = (y, m) => m === 12 ? { y: y + 1, m: 1 } : { y: y, m: m + 1 };
const hPrev = (y, m) => m === 1 ? { y: y - 1, m: 12 } : { y: y, m: m - 1 };
const hStart = (y, m) => OVR[`${y}-${m}`] != null ? OVR[`${y}-${m}`]
                       : PLN[`${y}-${m}`] != null ? PLN[`${y}-${m}`]
                       : tabStart(y, m) - HIJRI_OFFSET;
function hijriFromJdn(j) {
  const b = tabFrom(j + HIJRI_OFFSET);
  const cands = [b, hPrev(b.y, b.m), hNext(b.y, b.m)];
  for (let i = 0; i < cands.length; i++) {
    const c = cands[i], n = hNext(c.y, c.m);
    const s = hStart(c.y, c.m), e = hStart(n.y, n.m);
    if (s <= j && j < e) return { d: j - s + 1, m: c.m, y: c.y };
  }
  return { d: j - hStart(b.y, b.m) + 1, m: b.m, y: b.y };
}
function hijriOf(civil, extraDays) {
  try {
    const r = hijriFromJdn(jdnOf(civil) + (extraDays || 0));
    return (isFinite(r.d) && isFinite(r.m) && isFinite(r.y) && r.m >= 1 && r.m <= 12 && r.d >= 1 && r.d <= 31) ? r : null;
  } catch (e) { return null; }
}
const hijriShown = hijriOf(today0, now >= maghribToday ? 1 : 0);
let HIJRI_STATE = "error";
if (hijriShown && ovrBad === 0) {
  const hn = hNext(hijriShown.y, hijriShown.m);
  const known = OVR[`${hijriShown.y}-${hijriShown.m}`] != null;
  const endKnown = OVR[`${hn.y}-${hn.m}`] != null;
  HIJRI_STATE = (known && (hijriShown.d < 29 || endKnown)) ? "announced" : "predicted";
}
const HIJRI_BAD = !!CONFIG.showHijri && HIJRI_STATE !== "announced";
function hijriStr(h, short, withYear) {
  return `${num(h.d)} ${(short ? L.hijriS : L.hijri)[h.m - 1]}${withYear ? " " + num(h.y) : ""}`;
}

// ── FASTING DAYS ───────────────────────────────────────────
const civilDay = t => new Date(t.getFullYear(), t.getMonth(), t.getDate());
const dayKey = c => `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, "0")}-${String(c.getDate()).padStart(2, "0")}`;
const EXTRA_FAST = Array.isArray(CONFIG.extraFastDates) ? CONFIG.extraFastDates : [];

function fastKind(civil) {
  const h = hijriOf(civil);
  const dow = civil.getDay();
  if (h) {
    if (h.m === 10 && h.d === 1) return null;
    if (h.m === 12 && h.d >= 10 && h.d <= 13) return null;
  }
  if (FORCE_FAST) return "custom";
  if (EXTRA_FAST.indexOf(dayKey(civil)) >= 0) return "custom";
  if (h) {
    if (FASTCFG.ramadan && h.m === 9) return "ramadan";
    if (FASTCFG.arafah && h.m === 12 && h.d === 9) return "arafah";
    if (FASTCFG.ashura && h.m === 1 && (h.d === 9 || h.d === 10)) return "ashura";
    if (FASTCFG.ayyamBid && h.d >= 13 && h.d <= 15) return "bid";
    if (FASTCFG.shawwalSix && h.m === 10 && h.d >= 2 && h.d <= 7) return "shawwal";
  }
  if (FASTCFG.monThu && (dow === 1 || dow === 4)) return "monthu";
  return null;
}
const fastOn = civil => !!CONFIG.showFastTimes && !!fastKind(civil);

function sunnahKind(civil) {
  const h = hijriOf(civil);
  const dow = civil.getDay();
  if (h) {
    if (h.m === 10 && h.d === 1) return null;
    if (h.m === 12 && h.d >= 10 && h.d <= 13) return null;
    if (h.m === 9) return null;
  }
  if (EXTRA_FAST.indexOf(dayKey(civil)) >= 0) return "custom";
  if (h) {
    if (REMCFG.arafah && h.m === 12 && h.d === 9) return "arafah";
    if (REMCFG.ashura && h.m === 1 && h.d === 9) return "tasua";
    if (REMCFG.ashura && h.m === 1 && h.d === 10) return "ashura";
    if (REMCFG.ayyamBid && h.d >= 13 && h.d <= 15) return "bid";
    if (REMCFG.shawwalSix && h.m === 10 && h.d >= 2 && h.d <= 7) return "shawwal";
  }
  if (REMCFG.monThu && dow === 1) return "mon";
  if (REMCFG.monThu && dow === 4) return "thu";
  return null;
}

const ramadanDays = [];
const specialDays = [];
if (CONFIG.showRamadanHeat || CONFIG.showSpecialDots) {
  const HD = CONFIG.heatDots || {};
  const j0 = jdnOf(startOfYear);
  for (let i = 0; i < totalDays; i++) {
    const h = hijriFromJdn(j0 + i);
    ramadanDays.push(!!CONFIG.showRamadanHeat && h.m === 9);
    specialDays.push(!!CONFIG.showSpecialDots && (
      (!!HD.eid && ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d === 10))) ||
      (!!HD.arafah && h.m === 12 && h.d === 9) ||
      (!!HD.ashura && h.m === 1 && h.d === 10)
    ));
  }
}

let fastTag = null;
if (CONFIG.showFastTimes) {
  const fajrToday = E[1][0].t, fajrTmrw = E[2][0].t;
  if (now < fajrToday && fastKind(today0)) fastTag = { type: "sehri", t: fajrToday };
  else if (now >= E[1][3].t && now < maghribToday && fastKind(today0)) fastTag = { type: "iftar", t: maghribToday };
  else if (now >= E[1][7].t && fastKind(tmrw0)) fastTag = { type: "sehri", t: fajrTmrw };
}

// Moon sighting: 29th of a Hijri month, Asr → Tahajjud, hidden once the next start is known.
let moonTag = null;
if (CONFIG.showMoonSight) {
  [0, 1].forEach(k => {
    if (moonTag) return;
    const h = hijriOf(k === 0 ? yday0 : today0);
    if (!h || h.d !== 29) return;
    const nx = hNext(h.y, h.m);
    if (OVR[`${nx.y}-${nx.m}`] != null) return;
    const tj = base.find(b => b.n === "tahajjud" && b.s > E[k][6].t);
    if (!tj) return;
    if (E[k][4].t <= now && now < tj.s) moonTag = { special: h.m === 8 || h.m === 9 };
  });
}

let remTag = null;
if (CONFIG.showFastReminder) {
  let rc = null;
  if (now < E[1][0].t) { if (now >= E[0][4].t) rc = today0; }
  else if (now >= E[1][4].t) rc = tmrw0;
  const rk = rc ? sunnahKind(rc) : null;
  if (rk) remTag = { when: rc === today0 ? L.remToday : L.remTmrw, name: L.rem[rk], weekly: rk === "mon" || rk === "thu" };
}

const RAM_DAYS = 30;
let ramInfo = null;
if (CONFIG.showRamadanInfo) {
  const hNow = hijriOf(today0, now >= maghribToday ? 1 : 0);
  if (hNow && hNow.m === 9) {
    const dd = Math.min(hNow.d, RAM_DAYS);
    const nightNow = now >= maghribToday || now < E[1][0].t;
    ramInfo = { day: dd, left: RAM_DAYS - dd,
                qadr: !!CONFIG.showLaylatMark && nightNow && dd >= 21 && dd <= 29 && dd % 2 === 1 };
  }
}

// Special-day countdown: the nearest enabled event within its window; night events begin at the previous Maghrib.
const EVT = [
  { k: "eidFitr",   m: 10, d: 1,  p: 0 },
  { k: "eidAdha",   m: 12, d: 10, p: 1 },
  { k: "shabBarat", m: 8,  d: 15, p: 2, night: true },
  { k: "shabMeraj", m: 7,  d: 27, p: 3, night: true },
  { k: "arafah",    m: 12, d: 9,  p: 4 },
  { k: "ashura",    m: 1,  d: 10, p: 5 },
  { k: "ramadan",   m: 9,  d: 1,  p: 6 }
];
let spTag = null;
if (CONFIG.showEventCountdown) {
  const EV = CONFIG.events || {};
  const limRam = nv(CONFIG.ramadanCountDays, 15), limEv = nv(CONFIG.countdownDays, 3);
  const span = Math.max(limRam, limEv) + 1;
  let best = null;
  for (let i = -1; i <= span; i++) {
    const D = new Date(year, now.getMonth(), now.getDate() + i);
    const h = hijriOf(D);
    if (!h) continue;
    EVT.forEach(ev => {
      if (!EV[ev.k] || h.m !== ev.m || h.d !== ev.d) return;
      let n = ev.night ? i - 1 : i;
      if (n < 0) {
        if (ev.night && n === -1 && now < E[1][0].t) n = 0; else return;
      }
      if (n === 0 && !ev.night && now >= maghribToday) return;
      if (n > (ev.k === "ramadan" ? limRam : limEv)) return;
      if (!best || n < best.n || (n === best.n && ev.p < best.p)) best = { k: ev.k, n: n, p: ev.p, night: !!ev.night };
    });
  }
  if (best) spTag = L.evLine(L.ev[best.k], best.n, best.night);
}

// Tag slot priority: Iftar → moon sighting (29 Shaban / Ramadan) → Sehri → moon sighting → reminder → special day → Ramadan days left.
let slot = null;
const fastCount = () => {
  const lbl = fastTag.type === "sehri" ? (LIVE ? L.sehriIn : L.sehriAt) : (LIVE ? L.iftarIn : L.iftarAt);
  return { kind: "count", label: lbl, target: fastTag.t };
};
if (fastTag && fastTag.type === "iftar") {
  slot = fastCount();
} else if (moonTag && moonTag.special) {
  slot = { kind: "text", when: "", name: L.moonSight };
} else if (fastTag) {
  slot = fastCount();
} else if (moonTag) {
  slot = { kind: "text", when: "", name: L.moonSight };
} else if (remTag && (!remTag.weekly || !spTag)) {
  slot = { kind: "text", when: remTag.when, name: remTag.name };
} else if (spTag) {
  slot = { kind: "text", when: "", name: spTag };
} else if (ramInfo && ramInfo.left > 0 && ramInfo.day >= RAM_LEFT_FROM) {
  slot = { kind: "text", when: "", name: L.ramLeft(ramInfo.left) };
}

// ── THEME ──────────────────────────────────────────────────
const isDark = THEME === "dark" ? true : THEME === "light" ? false : Device.isUsingDarkAppearance();
const accentHex = isDark ? ACCENT_HEX : (ACCENT_LIGHT || shade(ACCENT_HEX, 0.7));
const warnBase  = okHex(CONFIG.warnColor)  ? CONFIG.warnColor  : "#ff9f0a";
const alertBase = okHex(CONFIG.alertColor) ? CONFIG.alertColor : "#ff453a";
const ramBase   = okHex(CONFIG.ramadanColor) ? CONFIG.ramadanColor : "#30d158";
const warnHex   = isDark ? warnBase  : shade(warnBase, 0.93);
const alertHex  = isDark ? alertBase : shade(alertBase, 0.93);
const ramHex    = isDark ? ramBase   : shade(ramBase, 0.8);
const bgHex = isDark ? (okHex(CONFIG.bgDark) ? CONFIG.bgDark : "#1c1c1e")
                     : (okHex(CONFIG.bgLight) ? CONFIG.bgLight : "#ffffff");

const bg      = new Color(bgHex);
const txt1    = isDark ? new Color("#ffffff") : new Color("#000000");
const txt2    = isDark ? new Color("#98989f") : new Color("#6c6c70");
const txt3    = isDark ? new Color("#98989f", 0.55) : new Color("#6c6c70", 0.55);
const accent  = new Color(accentHex);
const accent2 = new Color(accentHex, 0.6);
const glow    = new Color(accentHex, 0.3);
const pastC   = isDark ? new Color("#ffffff", 0.16) : new Color("#000000", 0.12);
const RED     = new Color(alertHex);
const redSoft = new Color(alertHex, 0.55);
const ORANGE  = new Color(warnHex);
const ramFut  = new Color(ramHex, 0.85);
const ramPast = new Color(ramHex, 0.28);
const dotFut  = new Color("#ffffff", 0.95);
const dotPast = isDark ? new Color("#ffffff", 0.6) : new Color("#000000", 0.5);

// ── CURRENT STATE ──────────────────────────────────────────
const inF = forb.find(f => f.s <= now && now < f.e);
let curBase = base.find(b => b.s <= now && now < b.e);
let nextBase;
if (curBase) {
  nextBase = base[base.indexOf(curBase) + 1] || curBase;
} else {
  const ended = base.filter(b => b.e <= now).sort((a, b) => b.e - a.e)[0];
  const upcoming = base.filter(b => b.s > now).sort((a, b) => a.s - b.s)[0] || base[base.length - 1];
  curBase = { n: "nowaqt", s: ended ? ended.e : addMin(now, -1), e: upcoming.s };
  nextBase = upcoming;
}
const noWaqt = curBase.n === "nowaqt";
function waqtName(n, t) {
  return (CONFIG.showJumuahName && n === "dhuhr" && civilDay(t).getDay() === 5) ? L.jumuah : L[n];
}
function nextLabel(nb) {
  if (nb.n === "fajr" && fastOn(civilDay(nb.s))) return L.sehriEnd;
  if (nb.n === "maghrib" && fastOn(civilDay(nb.s))) return L.iftar;
  return waqtName(nb.n, nb.s);
}
function nightNextLabel() {
  const fj = base.find(b => b.n === "fajr" && b.s > now);
  if (!fj) return nextLabel(nextBase);
  const fjName = fastOn(civilDay(fj.s)) ? L.sehriEnd : L.fajr;
  const fjTxt = `${fjName} ${fmtTime(fj.s)}`;
  if (curBase.n === "tahajjud") return fjTxt;
  const tj = base.find(b => b.n === "tahajjud" && b.s > now);
  const tjTxt = (NF.tahajjud && tj) ? `${L.tahajjud} ${fmtTime(tj.s)}` : nextLabel(nextBase);
  return `${tjTxt} · ${fjTxt}`;
}
const nextF = forb.filter(f => f.s > now).sort((a, b) => a.s - b.s)[0];
const nf = naflWins.find(w => w.s <= now && now < w.e);
let state, changeAt;
if (inF) {
  const iftarNow = inF.n === "sunset" && !noWaqt && fastOn(civilDay(inF.e));
  state = { kind: "now", name: L.forbidNow, sub: `· ${noWaqt ? L.nowaqt : (iftarNow ? L.iftar : L[inF.n])}`,
            target: inF.e, suffix: L.left, tSuffix: L.until };
  changeAt = inF.e;
} else {
  let target = curBase.e, forbidNext = false;
  if (nextF && nextF.s <= target) { target = nextF.s; forbidNext = true; }
  if (forbidNext && target - now <= WARN * 60000) {
    state = { kind: "soon", name: L.forbidSoon, sub: `· ${noWaqt ? L.nowaqt : L[nextF.n]}`, target: target,
              suffix: L.toStart, tSuffix: L.from };
    changeAt = target;
  } else {
    const inNightGap = curBase.n === "nowaqt" && nextBase.n === "tahajjud";
    const night = CONFIG.showNextFajr && (curBase.n === "isha" || curBase.n === "tahajjud" || inNightGap);
    const dayNf = (nf && nf.n !== "awwabin" && curBase.n === "nowaqt") ? nf : null;
    if (dayNf && dayNf.e < target) { target = dayNf.e; forbidNext = false; }
    const nextTxt = forbidNext ? L.forbidden : (night ? nightNextLabel() : nextLabel(nextBase));
    let sub;
    if (dayNf) sub = `· ${L[dayNf.n]}`;
    else if (nf && nf.n === "awwabin" && curBase.n === "maghrib") sub = `→ ${nextTxt} · ${L.awwabin}`;
    else sub = `→ ${nextTxt}`;
    state = { kind: "waqt", name: waqtName(curBase.n, curBase.s), sub: sub,
              target: target, suffix: L.left, tSuffix: L.until, start: dayNf ? dayNf.s : null };
    changeAt = forbidNext ? addMin(target, -WARN) : target;
  }
}
const stateColor = state.kind === "now" ? RED : state.kind === "soon" ? ORANGE : accent;

// ── SIZES ──────────────────────────────────────────────────
const sz = Device.screenSize();
const sw = Math.min(sz.width, sz.height), sh = Math.max(sz.width, sz.height);
// [width (medium = large), medium height, large height, small side]
const SIZES = {
  "320x568": [292, 141, 311, 141], "375x667": [321, 148, 324, 148], "414x736": [348, 157, 357, 159],
  "360x780": [329, 155, 345, 155], "375x812": [329, 155, 345, 155], "390x844": [338, 158, 354, 158],
  "393x852": [338, 158, 354, 158], "402x874": [338, 158, 354, 158], "414x896": [360, 169, 379, 169],
  "428x926": [364, 170, 382, 170], "430x932": [364, 170, 382, 170], "440x956": [364, 170, 382, 170]
};
const SZ = SIZES[`${sw}x${sh}`] || (() => {
  const w0 = Math.round(sw * 0.86);
  return [w0, Math.round(w0 * 0.468), Math.round(w0 * 1.01), Math.round(w0 * 0.46)];
})();
const PAD = 14;

const HERO_H = 27, PILL_H = 16, BAR_ROW_H = 12, FOOT_H = 12;
const LABEL_H = 10;
const BAR_H = 5, BAR_IMG_H = 9;
const DAY_F = 10;
const MIN_GAP = 3;

const hrsLeft = Math.floor((tmrw0 - now) / 3600000);
const minsLeft = Math.floor(((tmrw0 - now) % 3600000) / 60000);
const tChars = LIVE ? (hrsLeft >= 10 ? 8 : 7) : (hrsLeft >= 10 ? 5 : 4);
const TIMER_W = Math.ceil(DAY_F * 0.6 * tChars) + 1;
const pctStr = " \u00B7 " + num(dayLeftPct) + "%";
const PCT_W = Math.ceil(String(dayLeftPct).length * (LANG === "bn" ? 7.6 : 6.4) + (LANG === "bn" ? 24 : 20));

// ── SMALL HELPERS ──────────────────────────────────────────
function txt(parent, s, font, color, minScale) {
  const t = parent.addText(s);
  t.font = font;
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = minScale || 0.7;
  return t;
}
function star(parent) { return txt(parent, "*", Font.boldSystemFont(11), accent, 1); }
function liveTimer(parent, target, size, color, boxW, alignLeft) {
  const box = parent.addStack();
  box.size = new Size(boxW, 0);
  box.layoutHorizontally();
  if (!alignLeft) box.addSpacer();
  const t = box.addDate(target);
  t.applyTimerStyle();
  t.font = Font.semiboldMonospacedSystemFont(size);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  if (alignLeft) { t.leftAlignText(); box.addSpacer(); } else t.rightAlignText();
}
function icon(parent, name, size, color) {
  const sym = SFSymbol.named(name);
  if (!sym) return;
  sym.applyFont(Font.mediumSystemFont(size));
  const im = parent.addImage(sym.image);
  im.imageSize = new Size(size + 2, size + 2);
  im.tintColor = color;
  parent.addSpacer(3);
}
function mkRow(parent, cw, h) {
  const r = parent.addStack();
  r.size = new Size(cw, h);
  r.layoutHorizontally();
  r.centerAlignContent();
  return r;
}

// ── SHARED BLOCKS ──────────────────────────────────────────
// The clock is an iOS timer. During the first hour it starts 12 hours early, so it reads 12:mm:ss.
function buildClock(clockBox, F) {
  const elapsed = (now.getHours() % 12 || 12) * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const clock = clockBox.addDate(new Date(now.getTime() - elapsed * 1000));
  clock.applyTimerStyle();
  clock.font = Font.semiboldMonospacedSystemFont(F);
  clock.textColor = txt1;
  clock.lineLimit = 1;
  clock.minimumScaleFactor = 0.7;
  clock.leftAlignText();
}

function buildHero(hero) {
  const CLOCK_F = 22;
  const clockBox = hero.addStack();
  clockBox.size = new Size(Math.ceil(CLOCK_F * 0.66 * 8) + 8, HERO_H);
  clockBox.layoutHorizontally();
  clockBox.centerAlignContent();
  buildClock(clockBox, CLOCK_F);
  clockBox.addSpacer();
  hero.addSpacer();

  if (wx || wxFail || place || CONFIG.showMoon || slot) {
    const wc = hero.addStack();
    wc.layoutVertically();
    wc.spacing = 1;
    wc.centerAlignContent();

    const w1 = wc.addStack();
    w1.layoutHorizontally();
    w1.centerAlignContent();
    w1.addSpacer();
    if (place) {
      const pin = SFSymbol.named("mappin.and.ellipse");
      if (pin) {
        pin.applyFont(Font.mediumSystemFont(11));
        const im = w1.addImage(pin.image);
        im.imageSize = new Size(12, 12);
        im.tintColor = accent;
        w1.addSpacer(2);
      }
      txt(w1, place, Font.mediumSystemFont(11), txt2, 0.6);
      if (starLoc) star(w1);
      if (wx || wxFail) w1.addSpacer(6);
    } else if (starLoc) {
      star(w1);
      w1.addSpacer(4);
    }
    if (wx) {
      icon(w1, wxSymbol(wx.code, isDayNow), 12, accent);
      txt(w1, `${num(wx.t)}°`, Font.mediumSystemFont(11), txt2, 0.6);
      if (wxStale) star(w1);
    } else if (wxFail) {
      icon(w1, "icloud.slash", 12, accent);
      txt(w1, "–°", Font.mediumSystemFont(11), txt2, 0.6);
      star(w1);
    }

    const w2 = wc.addStack();
    w2.layoutHorizontally();
    w2.centerAlignContent();
    w2.addSpacer();
    if (slot) {
      if (slot.kind === "count") {
        txt(w2, slot.label, Font.mediumSystemFont(10.5), txt2, 0.6);
        if (LIVE) {
          const hh = Math.floor(Math.max(0, slot.target - now) / 3600000);
          liveTimer(w2, slot.target, 10.5, accent, Math.ceil(10.5 * 0.62 * (hh >= 10 ? 8 : 7)) + 1, true);
        } else {
          txt(w2, fmtTime(slot.target), Font.semiboldSystemFont(10.5), accent, 0.6);
        }
      } else {
        if (slot.when) txt(w2, slot.when, Font.mediumSystemFont(10.5), txt2, 0.6);
        txt(w2, slot.name, Font.semiboldSystemFont(10.5), accent, 0.5);
      }
      if (wx) w2.addSpacer(6);
    } else if (CONFIG.showMoon) {
      const mi = moonInfo(now);
      const sym = moonSym();
      if (sym) {
        sym.applyFont(Font.mediumSystemFont(11));
        const im = w2.addImage(sym.image);
        im.imageSize = new Size(12, 12);
        im.tintColor = accent;
        w2.addSpacer(2);
      }
      const moonTxt = L.moon[mi.idx] + (CONFIG.showMoonPct ? ` · ${num(mi.illum)}%` : "");
      txt(w2, moonTxt, Font.mediumSystemFont(11), txt2, 0.6);
      if (wx) w2.addSpacer(6);
    }
    if (wx) {
      const hiSym = SFSymbol.named("arrow.up");
      if (hiSym) {
        hiSym.applyFont(Font.mediumSystemFont(10));
        const im = w2.addImage(hiSym.image);
        im.imageSize = new Size(10, 10);
        im.tintColor = accent;
        w2.addSpacer(1);
      }
      txt(w2, `${num(wx.hi)}°`, Font.mediumSystemFont(11), txt2, 0.6);
      w2.addSpacer(4);
      const loSym = SFSymbol.named("arrow.down");
      if (loSym) {
        loSym.applyFont(Font.mediumSystemFont(10));
        const im = w2.addImage(loSym.image);
        im.imageSize = new Size(10, 10);
        im.tintColor = accent;
        w2.addSpacer(1);
      }
      txt(w2, `${num(wx.lo)}°`, Font.mediumSystemFont(11), txt2, 0.6);
    }
  }
}

function buildPill(pill, cw) {
  pill.setPadding(0, 8, 0, 8);
  pill.backgroundImage = renderPill(cw, PILL_H);
  txt(pill, "●", Font.systemFont(6), stateColor);
  pill.addSpacer(5);
  txt(pill, state.name, Font.boldRoundedSystemFont(11.5), state.kind === "waqt" ? txt1 : stateColor, 0.6);
  txt(pill, `  ${state.sub}`, Font.mediumRoundedSystemFont(10.5), txt2, 0.6);
  pill.addSpacer();
  if (LIVE) {
    liveTimer(pill, state.target, 11.5, stateColor, 54);
    txt(pill, state.suffix, Font.mediumRoundedSystemFont(10), txt2, 0.8);
  } else {
    txt(pill, fmtTime(state.target), Font.semiboldRoundedSystemFont(11.5), stateColor, 0.7);
    txt(pill, state.tSuffix, Font.mediumRoundedSystemFont(10), txt2, 0.8);
  }
}

function buildBarRow(br, cw) {
  const barW = cw - MIN_GAP - TIMER_W - PCT_W;
  const bar = br.addImage(renderBar(barW));
  bar.imageSize = new Size(barW, BAR_IMG_H);
  br.addSpacer();

  const tb = br.addStack();
  tb.size = new Size(TIMER_W, BAR_ROW_H);
  tb.layoutHorizontally();
  tb.centerAlignContent();
  if (LIVE) {
    const t = tb.addDate(tmrw0);
    t.applyTimerStyle();
    t.font = Font.semiboldMonospacedSystemFont(DAY_F);
    t.textColor = accent;
    t.lineLimit = 1;
    t.minimumScaleFactor = 0.7;
    t.rightAlignText();
  } else {
    const hmTxt = num(hrsLeft + ":" + String(minsLeft).padStart(2, "0"));
    const s = txt(tb, hmTxt, Font.semiboldMonospacedSystemFont(DAY_F), accent, 0.7);
    s.rightAlignText();
  }
  txt(br, pctStr, Font.mediumSystemFont(DAY_F), txt2, 0.8);
}

// Footer: Gregorian · Hijri (longest version that fits) | days left · %.
function buildFooter(ftr, cw) {
  const SEP = "  ·  ";
  const hNowF = CONFIG.showHijri ? hijriOf(today0, now >= maghribToday ? 1 : 0) : null;
  const rightStr = `${L.daysLeft(daysLeft)} · ${num(yearLeftPct)}%`;
  const rightW = Math.ceil(rightStr.length * (LANG === "bn" ? 5.2 : 5.6)) + 4;
  const leftAvail = cw - rightW - 6 - (ramInfo && ramInfo.qadr ? 12 : 0) - (HIJRI_BAD ? 8 : 0) - (UPDATE ? 9 : 0);
  const leftCands = hNowF
    ? [dateText(false) + SEP + hijriStr(hNowF, false, true),
       dateText(true)  + SEP + hijriStr(hNowF, true, true),
       dateText(true)  + SEP + hijriStr(hNowF, true, false)]
    : [dateText(false)];
  const perCh = LANG === "bn" ? 5.0 : 5.3;
  const leftStr = leftCands.find(s => s.length * perCh <= leftAvail) || leftCands[leftCands.length - 1];
  const fl = ftr.addStack();
  fl.size = new Size(cw - rightW - 6, FOOT_H);
  fl.layoutHorizontally();
  fl.centerAlignContent();
  txt(fl, leftStr, Font.mediumSystemFont(10), txt2, 0.5);
  if (ramInfo && ramInfo.qadr) txt(fl, " ✦", Font.semiboldSystemFont(10), accent, 0.6);
  if (HIJRI_BAD) star(fl);
  if (UPDATE) txt(fl, " ↑", Font.semiboldSystemFont(10), accent, 0.6);
  fl.addSpacer();
  ftr.addSpacer();
  const fr = ftr.addStack();
  fr.size = new Size(rightW, FOOT_H);
  fr.layoutHorizontally();
  fr.centerAlignContent();
  fr.addSpacer();
  txt(fr, rightStr, Font.semiboldSystemFont(10), accent, 0.8);
}

// ── SMALL WIDGET ───────────────────────────────────────────
function buildSmall() {
  const S = CONFIG.small || {};
  const side = SZ[3];
  const SP = nv(S.pad, 10);
  const SCW = side - 2 * SP, SIH = side - 2 * SP;
  const showPlace = S.place !== false && !!place;
  const hdrOn = showPlace || !!wx || wxFail || starLoc;
  const tagOn = S.tag !== false && !!slot;
  const yearOn = S.yearLeft !== false;
  const dayOn = S.dayLeft !== false;
  const hiLoOn = S.hiLo !== false && !!wx;
  const useHijri = S.hijri !== false && !!CONFIG.showHijri;
  const HDR_H = 12, CLK_H = 22, CAP_H = 32, TAG_H = 11, DL_H = 11, SBAR_H = BAR_IMG_H, SF = 9.5;
  const DAY_BLOCK_H = (dayOn ? DL_H + 2 : 0) + SBAR_H;
  const MING = 2, MAXG = 8;
  const wTxt = s => Math.ceil(String(s).length * 6 + 4);

  let hdrRightW = 0;
  if (wx) {
    hdrRightW = 14 + wTxt(num(wx.t) + "°") + (wxStale ? 8 : 0);
    if (hiLoOn) hdrRightW += 4 + wTxt(num(wx.hi) + "/" + num(wx.lo) + "°");
  } else if (wxFail) hdrRightW = 46;

  function makeParts(showYear, showHdr) {
    const parts = [];

    if (showHdr) parts.push({ h: HDR_H, fn: parent => {
      const r = mkRow(parent, SCW, HDR_H);
      const left = r.addStack();
      left.size = new Size(SCW - hdrRightW - 2, HDR_H);
      left.layoutHorizontally();
      left.centerAlignContent();
      if (showPlace) {
        const pin = SFSymbol.named("mappin.and.ellipse");
        if (pin) {
          pin.applyFont(Font.mediumSystemFont(10));
          const im = left.addImage(pin.image);
          im.imageSize = new Size(10, 10);
          im.tintColor = accent;
          left.addSpacer(2);
        }
        txt(left, place, Font.mediumSystemFont(10.5), txt2, 0.5);
      }
      if (starLoc) star(left);
      left.addSpacer();
      r.addSpacer();
      if (wx || wxFail) {
        const right = r.addStack();
        right.layoutHorizontally();
        right.centerAlignContent();
        if (wx) {
          icon(right, wxSymbol(wx.code, isDayNow), 11, accent);
          txt(right, `${num(wx.t)}°`, Font.mediumSystemFont(10.5), txt2, 0.6);
          if (wxStale) star(right);
          if (hiLoOn) {
            right.addSpacer(4);
            txt(right, `${num(wx.hi)}/${num(wx.lo)}°`, Font.mediumSystemFont(10), txt2, 0.6);
          }
        } else {
          icon(right, "icloud.slash", 11, accent);
          txt(right, "–°", Font.mediumSystemFont(10.5), txt2, 0.6);
          star(right);
        }
      }
    } });

    parts.push({ h: CLK_H, fn: parent => {
      const r = mkRow(parent, SCW, CLK_H);
      const cb = r.addStack();
      cb.size = new Size(Math.ceil(20 * 0.66 * 8) + 8, CLK_H);
      cb.layoutHorizontally();
      cb.centerAlignContent();
      buildClock(cb, 20);
      cb.addSpacer();
      r.addSpacer();
    } });

    parts.push({ h: CAP_H, fn: parent => {
      const IW = SCW - 14;
      const cap = parent.addStack();
      cap.size = new Size(SCW, CAP_H);
      cap.layoutVertically();
      cap.setPadding(3, 7, 3, 7);
      cap.spacing = 1;
      cap.backgroundImage = renderPill(SCW, CAP_H, 9);

      const l1 = mkRow(cap, IW, 14);
      txt(l1, "●", Font.systemFont(6), stateColor);
      l1.addSpacer(4);
      const nm = state.kind === "waqt" ? state.name : L.forbidden;
      txt(l1, nm, Font.boldRoundedSystemFont(12), state.kind === "waqt" ? txt1 : stateColor, 0.5);
      l1.addSpacer();
      if (LIVE) {
        const hh = Math.floor(Math.max(0, state.target - now) / 3600000);
        liveTimer(l1, state.target, 11, stateColor, Math.ceil(11 * 0.62 * (hh >= 10 ? 8 : 7)) + 1);
      } else {
        txt(l1, fmtTime(state.target), Font.semiboldRoundedSystemFont(11), stateColor, 0.7);
        txt(l1, " " + state.tSuffix.trim(), Font.mediumRoundedSystemFont(9), txt2, 0.7);
      }

      const l2 = mkRow(cap, IW, 12);
      const subTxt = state.kind === "soon" ? `${L.soon} ${state.sub}` : state.sub;
      txt(l2, subTxt, Font.mediumRoundedSystemFont(9.5), txt2, 0.5);
      l2.addSpacer();
    } });

    if (tagOn) parts.push({ h: TAG_H, fn: parent => {
      const r = mkRow(parent, SCW, TAG_H);
      r.addSpacer();
      if (slot.kind === "count") {
        txt(r, slot.label, Font.mediumSystemFont(SF), txt2, 0.6);
        if (LIVE) {
          const hh = Math.floor(Math.max(0, slot.target - now) / 3600000);
          liveTimer(r, slot.target, SF, accent, Math.ceil(SF * 0.62 * (hh >= 10 ? 8 : 7)) + 1, true);
        } else {
          txt(r, fmtTime(slot.target), Font.semiboldSystemFont(SF), accent, 0.6);
        }
      } else {
        if (slot.when) txt(r, slot.when, Font.mediumSystemFont(SF), txt2, 0.6);
        txt(r, slot.name, Font.semiboldSystemFont(SF), accent, 0.5);
      }
      r.addSpacer();
    } });

    parts.push({ h: DAY_BLOCK_H, fn: parent => {
      const blk = parent.addStack();
      blk.size = new Size(SCW, DAY_BLOCK_H);
      blk.layoutVertically();
      blk.spacing = 2;
      if (dayOn) {
        const r = mkRow(blk, SCW, DL_H);
        txt(r, L.dayLeft, Font.mediumSystemFont(SF), txt2, 0.6);
        r.addSpacer();
        if (LIVE) {
          const tw = Math.ceil(SF * 0.62 * tChars) + 1;
          liveTimer(r, tmrw0, SF, accent, tw, false);
        } else {
          txt(r, num(hrsLeft + ":" + String(minsLeft).padStart(2, "0")), Font.semiboldMonospacedSystemFont(SF), accent, 0.7);
        }
        txt(r, pctStr, Font.mediumSystemFont(SF), txt2, 0.8);
      }
      const im = blk.addImage(renderBar(SCW));
      im.imageSize = new Size(SCW, SBAR_H);
    } });

    const FH = showYear ? 22 : 11;
    parts.push({ h: FH, fn: parent => {
      const blk = parent.addStack();
      blk.size = new Size(SCW, FH);
      blk.layoutVertically();
      const hN = useHijri ? hijriOf(today0, now >= maghribToday ? 1 : 0) : null;
      const dm = `${num(now.getDate())} ${L.monShort[curMonth]}`;
      const SEP3 = " · ";
      const cands = hN
        ? [dateText(false) + SEP3 + hijriStr(hN, false, true),
           dateText(true)  + SEP3 + hijriStr(hN, true, true),
           dm              + SEP3 + hijriStr(hN, true, true),
           dm              + SEP3 + hijriStr(hN, true, false)]
        : [dateText(false), dateText(true), dm];
      const avail = SCW - (ramInfo && ramInfo.qadr ? 10 : 0) - (HIJRI_BAD ? 7 : 0) - (UPDATE ? 8 : 0);
      const perCh = LANG === "bn" ? 4.8 : 5.0;
      const ls = cands.find(s => s.length * perCh <= avail) || cands[cands.length - 1];
      const f1 = mkRow(blk, SCW, 11);
      txt(f1, ls, Font.mediumSystemFont(SF), txt2, 0.5);
      if (ramInfo && ramInfo.qadr) txt(f1, " ✦", Font.semiboldSystemFont(SF), accent, 0.6);
      if (HIJRI_BAD) star(f1);
      if (UPDATE) txt(f1, " ↑", Font.semiboldSystemFont(SF), accent, 0.6);
      f1.addSpacer();
      if (showYear) {
        const f2 = mkRow(blk, SCW, 11);
        txt(f2, `${L.daysLeft(daysLeft)} · ${num(yearLeftPct)}%`, Font.semiboldSystemFont(SF), accent, 0.7);
        f2.addSpacer();
      }
    } });
    return parts;
  }

  const sumH = ps => ps.reduce((a, p) => a + p.h, 0);
  const need = ps => sumH(ps) + MING * (ps.length - 1);
  let showYear = yearOn, showHdr = hdrOn;
  let parts = makeParts(showYear, showHdr);
  if (need(parts) > SIH && showYear) { showYear = false; parts = makeParts(showYear, showHdr); }
  if (need(parts) > SIH && showHdr)  { showHdr = false;  parts = makeParts(showYear, showHdr); }

  const totalH = sumH(parts);
  const n = parts.length;
  const gap = n > 1 ? Math.max(1, Math.min(MAXG, (SIH - totalH) / (n - 1))) : 0;
  const extra = Math.max(0, SIH - totalH - gap * (n - 1));

  const w = new ListWidget();
  w.backgroundColor = bg;
  w.setPadding(0, 0, 0, 0);
  const root = w.addStack();
  root.size = new Size(SCW, SIH);
  root.layoutVertically();
  if (extra > 0) root.addSpacer(extra / 2);
  parts.forEach((p, i) => {
    if (i > 0) root.addSpacer(gap);
    p.fn(root);
  });
  if (extra > 0) root.addSpacer(extra / 2);
  return w;
}

// ── LARGE WIDGET ───────────────────────────────────────────
function prayerRows() {
  const d = E[1];
  const ni = now < d[0].t ? 0 : 1;
  const dorm = now < d[0].t;
  const ishas = base.filter(b => b.n === "isha"), tjs = base.filter(b => b.n === "tahajjud");
  const fast = fastOn(today0);
  return [
    { k: "waqt", n: L.fajr,    tag: fast ? L.sehri : "", s: d[0].t, e: d[1].t, dorm: dorm },
    { k: "waqt", n: waqtName("dhuhr", d[3].t), tag: "", s: d[3].t, e: d[4].t, dorm: dorm },
    { k: "waqt", n: L.asr,     tag: "", s: d[4].t, e: d[6].t, dorm: dorm },
    { k: "waqt", n: L.maghrib, tag: fast ? L.iftar : "", s: d[6].t, e: d[7].t, dorm: dorm },
    { k: "waqt", n: L.isha,    tag: "", s: ishas[ni].s, e: ishas[ni].e, dorm: false },
    { k: "waqt", n: L.tahajjud, tag: "", s: tjs[ni].s, e: tjs[ni].e, dorm: false }
  ];
}
function extraRows() {
  const d = E[1], nw = naflOf(d), R = [];
  const dorm = now < d[0].t;
  R.push({ k: "forb", n: L.sunrise, tag: "", s: addMin(d[1].t, FB.sunriseFrom), e: addMin(d[1].t, FB.sunriseTo), dorm: dorm });
  if (NF.ishraq)  R.push({ k: "nafl", n: L.ishraq,  tag: "", s: nw.ishraq.s,  e: nw.ishraq.e, dorm: dorm });
  if (NF.chasht)  R.push({ k: "nafl", n: L.chasht,  tag: "", s: nw.chasht.s,  e: nw.chasht.e, dorm: dorm });
  R.push({ k: "forb", n: L.noon,    tag: "", s: addMin(d[2].t, FB.noonFrom),   e: addMin(d[2].t, FB.noonTo), dorm: dorm });
  R.push({ k: "forb", n: L.sunset,  tag: "", s: addMin(d[5].t, FB.sunsetFrom), e: d[6].t, dorm: dorm });
  if (NF.awwabin) R.push({ k: "nafl", n: L.awwabin, tag: "", s: nw.awwabin.s, e: nw.awwabin.e, dorm: dorm });
  return R;
}
function gridRow(parent, w, h, r) {
  const cur = !r.dorm && r.s <= now && now < r.e, past = r.dorm || r.e <= now;
  const isForb = r.k === "forb";
  const hue = isForb ? RED : accent;
  const st = parent.addStack();
  st.size = new Size(w, h);
  st.layoutHorizontally();
  st.centerAlignContent();
  st.setPadding(0, 3, 0, 3);
  if (cur) {
    st.backgroundColor = new Color(isForb ? alertHex : accentHex, isDark ? 0.18 : 0.12);
    st.cornerRadius = 6;
  }
  const mb = st.addStack();
  mb.size = new Size(11, 0);
  mb.layoutHorizontally();
  mb.centerAlignContent();
  const msym = isForb ? "nosign" : (r.k === "nafl" ? "sparkles" : null);
  const sym = msym ? SFSymbol.named(msym) : null;
  if (sym) {
    sym.applyFont(Font.mediumSystemFont(8));
    const im = mb.addImage(sym.image);
    im.imageSize = new Size(8, 8);
    im.tintColor = past ? txt3 : hue;
  } else if (cur) {
    txt(mb, "●", Font.systemFont(6), hue, 1);
  }
  const nameC = past ? txt3 : cur ? hue : (isForb ? RED : txt1);
  txt(st, r.n, cur ? Font.boldRoundedSystemFont(11.5) : Font.mediumRoundedSystemFont(11.5), nameC, 0.6);
  if (r.tag) txt(st, " · " + r.tag, Font.mediumRoundedSystemFont(9.5), past ? txt3 : txt2, 0.6);
  st.addSpacer();
  txt(st, `${fmtTime(r.s)}–${fmtTime(r.e)}`, Font.semiboldMonospacedSystemFont(10), past ? txt3 : hue, 0.6);
}

// ── LAYOUT ─────────────────────────────────────────────────
const NEW_SIZES = { "420x912": [364, 170, 382, 170], "466x678": [364, 170, 382, 170], "669x951": [364, 170, 382, 170] }; // estimated sizes
if (NEW_SIZES[`${sw}x${sh}`]) NEW_SIZES[`${sw}x${sh}`].forEach((v, i) => { SZ[i] = v; });
SZ[0] += CONFIG.sizeAdj.width;
SZ[1] += CONFIG.sizeAdj.height;
SZ[2] += CONFIG.sizeAdj.height;

/** Stacks the parts vertically and distributes the remaining space between them. */
function compose(cw, ih, parts) {
  const w = new ListWidget();
  w.backgroundColor = bg;
  w.setPadding(0, 0, 0, 0);
  const root = w.addStack();
  root.size = new Size(cw, ih);
  root.layoutVertically();
  const used = parts.reduce((a, p) => a + p.h, 0);
  const gap = parts.length > 1 ? Math.max(1, Math.min(9, (ih - used) / (parts.length - 1))) : 0;
  const extra = Math.max(0, ih - used - gap * (parts.length - 1));
  if (extra > 0) root.addSpacer(extra / 2);
  parts.forEach((p, i) => { if (i) root.addSpacer(gap); p.fn(root); });
  if (extra > 0) root.addSpacer(extra / 2);
  return w;
}
const rowPart = (cw, h, build) => ({ h: h, fn: root => build(mkRow(root, cw, h), cw) });
function heatPart(cw, cell, labels) {
  const h = (labels ? LABEL_H : 0) + 7 * cell;
  return { h: h, fn: root => { root.addImage(renderHeatmap(cw, cell, labels)).imageSize = new Size(cw, h); } };
}
/** Returns a heatmap part sized to the remaining room, or null if it cannot fit. */
function fitHeat(cw, room, wantLabels) {
  const full = cw / numWeeks;
  const labels = wantLabels && room >= LABEL_H + 7 * full * 0.8;
  const cell = Math.min(full, (room - (labels ? LABEL_H : 0)) / 7);
  return cell >= 3 ? heatPart(cw, cell, labels) : null;
}

function buildMedium() {
  const S = CONFIG.show.medium, CW = SZ[0] - 2 * PAD, IH = SZ[1] - 2 * PAD;
  const top = [], end = [];
  if (S.hero) top.push(rowPart(CW, HERO_H, buildHero));
  if (S.pill) top.push(rowPart(CW, PILL_H, buildPill));
  if (S.bar) top.push(rowPart(CW, BAR_ROW_H, buildBarRow));
  if (S.footer) end.push(rowPart(CW, FOOT_H, buildFooter));
  if (S.heatmap) {
    const used = top.concat(end).reduce((a, p) => a + p.h + MIN_GAP, 0);
    const hm = fitHeat(CW, IH - used, S.months);
    if (hm) top.push(hm);
  }
  const parts = top.concat(end);
  return compose(CW, IH, parts.length ? parts : [rowPart(CW, HERO_H, buildHero)]);
}

function buildLarge() {
  const S = CONFIG.show.large, CW = SZ[0] - 2 * PAD, IH = SZ[2] - 2 * PAD;
  const top = [], end = [];
  if (S.hero) top.push(rowPart(CW, HERO_H, buildHero));
  if (S.pill) top.push(rowPart(CW, PILL_H, buildPill));
  if (S.bar) top.push(rowPart(CW, BAR_ROW_H, buildBarRow));
  if (S.footer) end.push(rowPart(CW, FOOT_H, buildFooter));
  const cols = [];
  if (S.prayers) cols.push(prayerRows());
  if (S.extras) cols.push(extraRows());
  const used = () => top.concat(end).reduce((a, p) => a + p.h + 4, 0);
  const n = cols.length ? Math.max(...cols.map(c => c.length)) : 0;
  const cell = CW / numWeeks;
  if (n) {
    const keep = S.heatmap ? 7 * cell + (S.months ? LABEL_H : 0) + 4 : 0;
    const rowH = Math.max(14, Math.min(S.heatmap ? 24 : 32, Math.floor((IH - used() - keep) / n)));
    const GH = rowH * n;
    top.push({ h: GH, fn: root => {
      const grid = root.addStack();
      grid.size = new Size(CW, GH);
      grid.layoutHorizontally();
      const first = cols.length === 1 ? CW : Math.floor((CW - 10) * (cols[0].some(r => r.tag) ? 0.55 : 0.5));
      cols.forEach((rows, i) => {
        if (i) grid.addSpacer(10);
        const width = i ? CW - 10 - first : first;
        const col = grid.addStack();
        col.size = new Size(width, GH);
        col.layoutVertically();
        rows.forEach(r => gridRow(col, width, rowH, r));
      });
    } });
  }
  if (S.heatmap) {
    const hm = fitHeat(CW, IH - used(), S.months);
    if (hm) top.push(hm);
  }
  const parts = top.concat(end);
  return compose(CW, IH, parts.length ? parts : [rowPart(CW, HERO_H, buildHero)]);
}

// ── RENDER ─────────────────────────────────────────────────
function rr(ctx, rect, r, color) {
  if (rect.width < 0.2 || rect.height < 0.2) return;
  const rad = Math.max(0, Math.min(r, rect.width / 2, rect.height / 2));
  const p = new Path();
  p.addRoundedRect(rect, rad, rad);
  ctx.addPath(p);
  ctx.setFillColor(color);
  ctx.fillPath();
}

function renderPill(w, h, rad) {
  let start;
  if (state.kind === "now") start = inF.s;
  else if (state.kind === "soon") start = addMin(state.target, -WARN);
  else start = state.start || curBase.s;
  const total = Math.max(1, state.target - start);
  const rem = Math.max(0, Math.min(1, (state.target - now) / total));
  const hex = state.kind === "now" ? alertHex : state.kind === "soon" ? warnHex : accentHex;
  const ctx = new DrawContext();
  ctx.size = new Size(w, h);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const r = rad != null ? rad : h / 2;
  rr(ctx, new Rect(0, 0, w, h), r, new Color(hex, isDark ? 0.10 : 0.09));
  const fw = w * rem;
  if (fw > 1) {
    const p = new Path();
    p.addRoundedRect(new Rect(w - fw, 0, fw, h), Math.min(r, fw / 2, h / 2), Math.min(r, fw / 2, h / 2));
    ctx.addPath(p);
    ctx.setFillColor(new Color(hex, isDark ? 0.24 : 0.2));
    ctx.fillPath();
  }
  return ctx.getImage();
}

// 24h bar: elapsed dim, current period brightest, upcoming soft accent, forbidden red, glowing dot at now.
function renderBar(w) {
  const ctx = new DrawContext();
  ctx.size = new Size(w, BAR_IMG_H);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const h = BAR_H, y0 = (BAR_IMG_H - h) / 2, r = h / 2, g = 1.5;
  const X = t => Math.max(0, Math.min(w, ((t - today0) / DAY_MS) * w));
  const nx = X(now);

  const drawList = base.slice();
  const ordered = base.slice().sort((a, b) => a.s - b.s);
  for (let i = 0; i < ordered.length - 1; i++) {
    if (ordered[i + 1].s - ordered[i].e > 60000) {
      drawList.push({ n: "nowaqt", s: ordered[i].e, e: ordered[i + 1].s });
    }
  }

  drawList.forEach(b => {
    const s = X(b.s), e = X(b.e);
    if (e - s < 1.5) return;
    const s0 = s <= 0.01 ? 0 : s + g / 2;
    const e0 = e >= w - 0.01 ? w : e - g / 2;
    if (e <= nx) {
      rr(ctx, new Rect(s0, y0, e0 - s0, h), r, pastC);
    } else if (s >= nx) {
      rr(ctx, new Rect(s0, y0, e0 - s0, h), r, accent2);
    } else {
      if (nx - s0 > 0.5) rr(ctx, new Rect(s0, y0, nx - s0, h), r, pastC);
      rr(ctx, new Rect(nx, y0, e0 - nx, h), r, accent);
    }
  });

  forb.forEach(f => {
    const s = X(f.s), e = X(f.e);
    if (e - s < 0.8) return;
    if (e <= nx) {
      rr(ctx, new Rect(s, y0, e - s, h), 1, pastC);
    } else if (s >= nx) {
      rr(ctx, new Rect(s, y0, e - s, h), 1, redSoft);
    } else {
      if (nx - s > 0.5) rr(ctx, new Rect(s, y0, nx - s, h), 1, pastC);
      rr(ctx, new Rect(nx, y0, e - nx, h), 1, RED);
    }
  });

  const cx = Math.max(4.5, Math.min(w - 4.5, nx)), cy = BAR_IMG_H / 2;
  ctx.setFillColor(glow);
  ctx.fillEllipse(new Rect(cx - 4.5, cy - 4.5, 9, 9));
  ctx.setFillColor(txt1);
  ctx.fillEllipse(new Rect(cx - 2, cy - 2, 4, 4));
  return ctx.getImage();
}

function renderHeatmap(w, rowH, showLabels) {
  const gap = 1.2;
  const EDGE = 1; // room for the ring around today
  const s = rowH - (2 * EDGE) / 7;
  const colW = (w - 2 * EDGE) / numWeeks;
  const top = showLabels ? LABEL_H : 0;
  const lblSize = LANG === "bn" ? 7.5 : 8;
  const ctx = new DrawContext();
  ctx.size = new Size(w, top + rowH * 7);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  for (let m = 0; m < 12 && showLabels; m++) {
    const idx = Math.round((new Date(year, m, 1) - startOfYear) / MS);
    const col = Math.floor((idx + startDOW) / 7);
    const cur = m === curMonth;
    ctx.setFont(cur ? Font.boldSystemFont(lblSize) : Font.mediumSystemFont(lblSize));
    ctx.setTextColor(cur ? accent : (m < curMonth ? txt3 : txt2));
    ctx.drawText(L.monShort[m], new Point(Math.min(col * colW, w - 18), 0));
  }

  for (let i = 0; i < totalDays; i++) {
    const vd = i + startDOW;
    const col = Math.floor(vd / 7), row = vd % 7;
    const x = EDGE + col * colW + (colW - s) / 2 + gap / 2, yy = top + EDGE + row * s + gap / 2, c = s - gap;
    const rect = new Rect(x, yy, c, c);
    const isRam = ramadanDays[i] === true;

    if (i < dayOfYear - 1) {
      rr(ctx, rect, 1.2, pastC);
      if (isRam) rr(ctx, rect, 1.2, ramPast);
    } else if (i === dayOfYear - 1) {
      rr(ctx, rect, 1.2, pastC);
      const fh = Math.max(c * (1 - dayProgress), 1);
      rr(ctx, new Rect(x, yy + c - fh, c, fh), 1.2, isRam ? ramFut : accent);
      const ring = new Path();
      ring.addRoundedRect(new Rect(x - 0.8, yy - 0.8, c + 1.6, c + 1.6), 1.8, 1.8);
      ctx.addPath(ring);
      ctx.setStrokeColor(txt1);
      ctx.setLineWidth(0.8);
      ctx.strokePath();
    } else if (isRam) {
      rr(ctx, rect, 1.2, ramFut);
    } else {
      rr(ctx, rect, 1.2, (CONFIG.weekendHighlight && ({ friSat: [5, 6], satSun: [6, 0], fri: [5] }[CONFIG.weekendDays] || [5, 6]).includes(row)) ? accent : accent2);
    }

    if (specialDays[i] === true) {
      const dd = Math.min(2.2, Math.max(1.3, c * 0.36));
      ctx.setFillColor(i < dayOfYear - 1 ? dotPast : dotFut);
      ctx.fillEllipse(new Rect(x + (c - dd) / 2, yy + (c - dd) / 2, dd, dd));
    }
  }
  return ctx.getImage();
}

// ── HELPERS ────────────────────────────────────────────────
function fmtDate(D, short) {
  return `${L.wd[D.getDay()]} ${num(D.getDate())} ${(short ? L.monShort : L.monLong)[D.getMonth()]}`;
}
function dateText(short) { return fmtDate(now, short); }

// ── TIMETABLE + STATUS (tapAction = "table") ───────────────
function apTime(d) { return fmtTime(d) + " " + (d.getHours() < 12 ? L.ampm[0] : L.ampm[1]); }

function ttRows() {
  const d = E[1], nextFajr = E[2][0].t;
  const nw = naflOf(d);
  const fast = fastOn(today0);
  const tj = base.find(b => b.n === "tahajjud" && b.s > d[7].t);
  const ish = base.find(b => b.n === "isha" && b.s.getTime() === d[7].t.getTime());
  const R = [];
  R.push({ n: fast ? `${L.fajr} (${L.sehriEnd})` : L.fajr, s: d[0].t, e: d[1].t, k: "waqt" });
  R.push({ n: `${L.forbidden} · ${L.sunrise}`, s: addMin(d[1].t, FB.sunriseFrom), e: addMin(d[1].t, FB.sunriseTo), k: "forb" });
  if (NF.ishraq) R.push({ n: L.ishraq, s: nw.ishraq.s, e: nw.ishraq.e, k: "nafl" });
  if (NF.chasht) R.push({ n: L.chasht, s: nw.chasht.s, e: nw.chasht.e, k: "nafl" });
  R.push({ n: `${L.forbidden} · ${L.noon}`, s: addMin(d[2].t, FB.noonFrom), e: addMin(d[2].t, FB.noonTo), k: "forb" });
  R.push({ n: waqtName("dhuhr", d[3].t), s: d[3].t, e: d[4].t, k: "waqt" });
  R.push({ n: L.asr, s: d[4].t, e: d[6].t, k: "waqt" });
  R.push({ n: `${L.forbidden} · ${L.sunset}`, s: addMin(d[5].t, FB.sunsetFrom), e: d[6].t, k: "forb" });
  R.push({ n: fast ? `${L.maghrib} (${L.iftar})` : L.maghrib, s: d[6].t, e: d[7].t, k: "waqt" });
  if (NF.awwabin) R.push({ n: L.awwabin, s: nw.awwabin.s, e: nw.awwabin.e, k: "nafl" });
  R.push({ n: L.isha, s: d[7].t, e: ish ? ish.e : (tj ? tj.s : addMin(d[7].t, 600)), k: "waqt" });
  if (tj) R.push({ n: L.tahajjud, s: tj.s, e: nextFajr, k: "waqt" });
  if (now < d[0].t) {
    base.filter(b => (b.n === "isha" || b.n === "tahajjud") && b.s <= now && now < b.e)
      .forEach(b => R.push({ n: L[b.n], s: b.s, e: b.e, k: "waqt" }));
  }
  return R.sort((a, b) => a.s - b.s);
}

async function presentTimetable() {
  const SEP = "  ·  ";
  const t = new UITable();
  t.showSeparators = true;

  const hd = new UITableRow();
  hd.height = 56;
  const hNow = hijriOf(today0, now >= maghribToday ? 1 : 0);
  const hc = hd.addText(dateText(false) + (hNow ? SEP + hijriStr(hNow, false, true) + (HIJRI_BAD ? " *" : "") : ""),
                        place ? place + (starLoc ? " *" : "") : "");
  hc.titleFont = Font.semiboldSystemFont(16);
  hc.subtitleColor = Color.gray();
  t.addRow(hd);

  ttRows().forEach(r => {
    const tr = new UITableRow();
    tr.height = 42;
    const cur = r.s <= now && now < r.e;
    if (cur) tr.backgroundColor = new Color(accentHex, 0.2);
    const c1 = tr.addText(r.n);
    c1.widthWeight = 50;
    c1.titleFont = (r.k === "waqt" || cur) ? Font.semiboldSystemFont(15) : Font.systemFont(15);
    const c2 = tr.addText(`${apTime(r.s)} – ${apTime(r.e)}`);
    c2.widthWeight = 50;
    c2.rightAligned();
    c2.titleFont = Font.systemFont(14);
    if (r.k === "forb") { c1.titleColor = new Color(alertHex); c2.titleColor = new Color(alertHex); }
    else if (r.k === "nafl") { c1.titleColor = txt2; c2.titleColor = txt2; }
    t.addRow(tr);
  });

  const say = (en, bn) => (LANG === "bn" ? bn : en);
  const sh0 = new UITableRow();
  sh0.height = 34;
  sh0.isHeader = true;
  sh0.addText(say("Status", "অবস্থা")).titleFont = Font.semiboldSystemFont(13);
  t.addRow(sh0);
  const ok = say("ok", "ঠিক আছে"), off = say("off", "বন্ধ");
  const ago = m => !isFinite(m) ? say("never", "কখনো না") : m < 1 ? say("just now", "এইমাত্র")
    : say(`${Math.round(m)} min ago`, `${num(Math.round(m))} মিনিট আগে`);
  const wxAge = C.wxTs ? (nowMs - C.wxTs) / 60000 : Infinity;
  const cycAge = okTs(C.cycTs) ? (nowMs - C.cycTs) / 60000 : Infinity;
  const accTxt = C.locAcc != null ? say(`${Math.round(C.locAcc)} m`, `${num(Math.round(C.locAcc))} মিটার`) : "–";
  const hijriTxt = HIJRI_STATE === "announced" ? say("ok · month start announced", "ঠিক আছে · মাস শুরু নিশ্চিত")
    : HIJRI_STATE === "predicted" ? say("* not announced yet · planned date", "* এখনো ঘোষণা হয়নি · সম্ভাব্য তারিখ")
    : say("* error · check month start dates", "* ত্রুটি · মাস শুরুর তারিখ দেখুন");
  const S = [
    [say("Location", "লোকেশন"), `${place || "–"} (${LAT.toFixed(3)}, ${LON.toFixed(3)})` +
      (polarFallback ? say(" · default used", " · ডিফল্ট ব্যবহৃত") : "") + (highLat ? say(" · high-latitude estimate", " · উচ্চ অক্ষাংশের অনুমান") : "")],
    [say("Location fix", "শেষ লোকেশন"), starLoc ? `* ${ago(locAgeMin)}${C.locErr ? " · " + C.locErr : ""}` : `${ok} · ${ago(locAgeMin)}`],
    [say("Accuracy", "নির্ভুলতা"), accTxt + (C.locAcc > 1000 ? say(" · turn on Precise Location", " · Precise Location চালু করুন") : "")],
    [say("Place name", "জায়গার নাম"), C.placeErr ? say("last lookup failed", "শেষ চেষ্টা ব্যর্থ") + " · " + C.placeErr : ok],
    [say("Weather", "আবহাওয়া"), !CONFIG.showWeather ? off : wx ? `${wxStale ? "* " : ok + " · "}${ago(wxAge)} · °${UNIT}`
      : say("* none", "* নেই") + (C.wxErr ? " · " + C.wxErr : "")],
    [say("Cycle", "আপডেট"), say("last ", "সর্বশেষ ") + ago(cycAge)],
    [say("Refresh", "রিফ্রেশ"), say(`every ${Math.round(REFRESH_MS / 60000)} min · move > ${MOVE_KM} km`,
      `প্রতি ${num(Math.round(REFRESH_MS / 60000))} মিনিট · ${num(MOVE_KM)} কিমি সরলে`)],
    [say("Hijri", "হিজরি"), hijriTxt + (ovrBad ? say(` · ${ovrBad} invalid`, ` · ${num(ovrBad)}টি ভুল`) : "") +
      (HIJRI_OFFSET ? say(` · offset ${HIJRI_OFFSET}`, ` · অফসেট ${num(HIJRI_OFFSET)}`) : "")],
    [say("Sehri / Iftar", "সেহরি / ইফতার"), say("Fajr start / Maghrib start", "ফজর শুরু / মাগরিব শুরু") +
      ((DIST_SEHRI || DIST_IFTAR) ? ` · ${num(DIST_SEHRI)} / ${num(DIST_IFTAR)}` : "")],
    [say("Asr", "আসর"), ASR_METHOD === "hanafi" ? say("Hanafi", "হানাফি") : say("Standard", "সাধারণ")],
    [say("Isha ends", "এশা শেষ"), say(`${Math.round(ISHA_FRAC * 100)}% of the night`, `রাতের ${num(Math.round(ISHA_FRAC * 100))}%`)],
    [say("Config", "কনফিগ"), ICLOUD ? "iCloud Drive › Scriptable › config.ayyam" : say("this device", "এই ডিভাইস")],
    [say("Cache", "ক্যাশ"), cacheFail ? say("write failed", "সেভ ব্যর্থ") : ok],
    [say("Update", "আপডেট চেক"), !CONFIG.checkUpdates ? off : UPDATE ? say(`* v${UPDATE.v} available`, `* v${UPDATE.v} পাওয়া যাচ্ছে`)
      : C.updTs ? `${ok} · ${ago((nowMs - C.updTs) / 60000)}` : say("not checked yet", "এখনো দেখা হয়নি")],
    [say("Notifications", "নোটিফিকেশন"), !CONFIG.notify.enabled ? off : C.nUntil
      ? say("scheduled until ", "শিডিউল আছে ") + `${fmtDate(new Date(C.nUntil), true)} ${apTime(new Date(C.nUntil))}`
      : say("nothing scheduled", "কোনো শিডিউল নেই")],
    [say("Version", "ভার্সন"), VERSION]
  ];
  S.forEach(p => {
    const sr = new UITableRow();
    sr.height = 34;
    const a = sr.addText(p[0]); a.widthWeight = 30; a.titleFont = Font.systemFont(13); a.titleColor = Color.gray();
    const b = sr.addText(p[1]); b.widthWeight = 70; b.titleFont = Font.systemFont(13);
    if (p[1].indexOf("*") === 0) b.titleColor = new Color(accentHex);
    t.addRow(sr);
  });
  await t.present(false);
}

// ── MOON-SIGHTING PROMPT (app run only, e.g. a tap on the widget) ──
const civilOfJdn = j => { const d = new Date((j - 2440588) * 86400000); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
// The 29th whose next month start is still unconfirmed, from its Asr until two days later.
function pendingMoon() {
  if (!CONFIG.showMoonSight) return null;
  for (let i = 0; i <= 2; i++) {
    const D = new Date(year, now.getMonth(), now.getDate() - i);
    const h = hijriOf(D);
    if (!h || h.d !== 29) continue;
    const nx = hNext(h.y, h.m);
    if (OVR[`${nx.y}-${nx.m}`] != null || now < dayEvents(D)[6].t) continue;
    return { D: D, nx: nx };
  }
  return null;
}
// Returns true when a new start was saved (the script then restarts to show it).
async function askMoonSighting() {
  const p = pendingMoon();
  if (!p) return false;
  const plan = civilOfJdn(hStart(p.nx.y, p.nx.m));
  const d1 = new Date(p.D.getFullYear(), p.D.getMonth(), p.D.getDate() + 1);
  const d2 = new Date(p.D.getFullYear(), p.D.getMonth(), p.D.getDate() + 2);
  const a = new Alert();
  a.title = L.mq.title;
  a.message = L.mq.ask(L.hijri[p.nx.m - 1], fmtDate(plan, true));
  a.addAction(L.mq.yes(fmtDate(d1, true)));
  a.addAction(L.mq.no(fmtDate(d2, true)));
  a.addCancelAction(L.mq.later);
  const i = await a.presentAlert();
  if (i !== 0 && i !== 1) return false;
  return saveHijriStart(`${p.nx.y}-${p.nx.m}`, dayKey(i === 0 ? d1 : d2));
}

// Shown once per new version when the widget is tapped; it never downloads anything.
async function notifyUpdate() {
  if (!UPDATE || C.updSeen === UPDATE.v) return;
  const a = new Alert();
  a.title = L.upd.title;
  a.message = L.upd.msg(UPDATE.v, VERSION);
  if (UPDATE.url) a.addAction(L.upd.open);
  a.addCancelAction(L.upd.later);
  const i = await a.presentAlert();
  updateCache(d => { d.updSeen = UPDATE.v; });
  if (i === 0 && UPDATE.url) await Safari.open(UPDATE.url);
}

// ── FINISH ─────────────────────────────────────────────────
await syncNotifications(); // AYYAM-NOTIFY

function errorWidget(e) {
  const w = new ListWidget();
  w.backgroundColor = new Color("#1c1c1e");
  w.setPadding(12, 12, 12, 12);
  const a = w.addText("Ayyam v" + VERSION + " · error");
  a.font = Font.boldSystemFont(12);
  a.textColor = new Color("#ff453a");
  w.addSpacer(4);
  const b = w.addText(String(e && e.message ? e.message : e).slice(0, 160));
  b.font = Font.systemFont(10);
  b.textColor = new Color("#98989f");
  w.refreshAfterDate = new Date(Date.now() + 60000);
  return w;
}
function applyRefresh(w) {
  let nextRefresh = Math.min(Date.now() + 60000, changeAt.getTime() + 1000);
  nextRefresh = Math.min(nextRefresh, tmrw0.getTime() + 1000);
  const clockEdge = [10 * 60000, 3600000, 36000000, 13 * 3600000, 22 * 3600000].map(x => today0.getTime() + x).find(t => t > now.getTime());
  if (clockEdge) nextRefresh = Math.min(nextRefresh, clockEdge + 1000);
  w.refreshAfterDate = new Date(nextRefresh);
}

if (config.runsInWidget) {
  let w;
  try {
    const fam = config.widgetFamily;
    w = fam === "large" ? buildLarge() : fam === "small" ? buildSmall() : buildMedium();
    applyRefresh(w);
  } catch (e) {
    w = errorWidget(e);
  }
  Script.setWidget(w);
} else {
  let rerun = false;
  try { rerun = await askMoonSighting(); } catch (e) { rerun = false; }
  if (rerun) {
    await Safari.open(URLScheme.forRunningScript());
  } else {
    try { await notifyUpdate(); } catch (e) { /* ignore */ }
    try {
      if (CONFIG.tapAction === "none") { /* Settings was just closed */ }
      else if (CONFIG.tapAction === "table") await presentTimetable();
      else if (CONFIG.tapAction === "widget") await buildMedium().presentMedium();
      else if (CONFIG.tapAction === "small") await buildSmall().presentSmall();
      else await buildLarge().presentLarge();
    } catch (e) {
      await errorWidget(e).presentMedium();
    }
  }
}
Script.complete();


async function migrate(fm, cloud, name) {
  const base = fm.documentsDirectory();
  const from = fm.joinPath(base, "config/" + name);
  const dir = fm.joinPath(base, "config.ayyam");
  const to = fm.joinPath(dir, name);
  if (fm.fileExists(to) || !fm.fileExists(from)) return;
  if (cloud && !fm.isFileDownloaded(from)) await withTimeout(fm.downloadFileFromiCloud(from), 8000, "iCloud");
  if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
  fm.copy(from, to);
}

async function backupMenu() {
  const say = async m => { const a = new Alert(); a.title = m; a.addAction("OK"); await a.presentAlert(); };
  const pick = await setPick(tr("Backup|ব্যাকআপ"), [tr("Save backup|ব্যাকআপ নিন"), tr("Restore backup|ব্যাকআপ থেকে ফেরান")]);
  if (pick === -1) return;
  const hPath = setFm.joinPath(setDir, "hijri.json");
  const readHijri = async () => {
    if (!setFm.fileExists(hPath)) return null;
    if (setCloud && !setFm.isFileDownloaded(hPath)) await withTimeout(setFm.downloadFileFromiCloud(hPath), 8000, "iCloud");
    return JSON.parse(setFm.readString(hPath));
  };
  const pack = async () => JSON.stringify({ app: "Ayyam", v: 1, settings: SAVED, hijri: await readHijri() }, null, 2);
  try {
    if (pick === 0) {
      if (!SET_OK) return await say(tr("Settings could not be read|সেটিংস পড়া যায়নি"));
      const day = new Date().toISOString().slice(0, 10);
      await DocumentPicker.exportString(await pack(), "ayyam-backup-" + day + ".json");
      return await say(tr("Backup saved|ব্যাকআপ সেভ হয়েছে"));
    }
    const d = JSON.parse(FileManager.local().readString(await DocumentPicker.openFile()));
    const s = d && d.app === "Ayyam" ? d.settings : d;
    const valid = s && typeof s === "object" && !Array.isArray(s) &&
      (d.app === "Ayyam" || Object.keys(s).length > 0) &&
      Object.keys(s).every(k => k.startsWith("hijriStarts.") || k === "accentLight" || setDefaultOf(k) !== null);
    if (!valid) return await say(tr("Not an Ayyam backup|এটা Ayyam-এর ব্যাকআপ নয়"));
    const a = new Alert();
    a.title = tr("Replace current settings?|বর্তমান সেটিংস বদলাবেন?");
    a.addDestructiveAction(tr("Restore|ফেরান"));
    a.addCancelAction(tr("Cancel|বাতিল"));
    if (await a.presentAlert() !== 0) return;
    if (!setFm.fileExists(setDir)) setFm.createDirectory(setDir, true);
    if (SET_OK) setFm.writeString(setFm.joinPath(setDir, "before-restore.json"), await pack());
    SAVED = s;
    SET_OK = true;
    setApplyAll();
    setWrite();
    if (d.hijri && d.hijri.starts) setFm.writeString(hPath, JSON.stringify(d.hijri));
    await say(tr("Restored|ফেরানো হয়েছে"));
  } catch (e) {
    await say(tr("Not completed|সম্পন্ন হয়নি") + ": " + e);
  }
}

function navExtras() {
  const app = document.getElementById("app");
  const nav = document.createElement("div");
  nav.id = "nav";
  document.body.insertBefore(nav, document.body.firstChild);
  const back = () => app.querySelector(".back");
  nav.addEventListener("click", e => { if (e.target.closest("button") && back()) back().click(); });
  const sync = () => {
    const b = back();
    nav.innerHTML = b ? "<button><i></i>" + b.textContent + "</button>" : "";
    nav.style.display = b ? "block" : "none";
    document.body.classList.toggle("sub", !!b);
    const bk = document.getElementById("bk");
    if (bk) bk.parentNode.style.display = "none";
  };
  new MutationObserver(sync).observe(app, { childList: true });
  sync();
  document.addEventListener("click", e => {
    const dir = e.target.closest(".link") ? "fwd" : e.target.closest(".back") ? "bwd" : "";
    if (!dir) return;
    setTimeout(() => { app.className = ""; void app.offsetWidth; app.className = dir; }, 0);
  }, true);
  let start = null;
  document.addEventListener("touchstart", e => {
    const t = e.touches[0];
    start = e.target.closest("input,textarea,select,.seg,.dots,#pv") ? null : [t.clientX, t.clientY];
  }, { passive: true });
  document.addEventListener("touchend", e => {
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start[0], dy = Math.abs(t.clientY - start[1]);
    if (dx > 70 && dy < 45 && back()) back().click();
    start = null;
  }, { passive: true });
}