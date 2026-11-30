// Sahne planı: elle yazılmış plan (data/plans/<id>_<kind>.json) varsa onu,
// yoksa otomatik planı kullanır. Kullanılan Tabler ikonlarının çizim verisini
// zaman çizelgesine gömer. Tekrar hafızası: data/icon-history.json
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const OUTLINE = require("@tabler/icons/tabler-nodes-outline.json");
const FILLED = require("@tabler/icons/tabler-nodes-filled.json");

// Kavram -> aday ikonlar (aynı kavram her seferinde farklı ikonla gösterilir)
const CONCEPTS = [
  ["phone", /^(e-devlet|edevlet|uygulama|ekran|telefon|internet|online|mobil)/, ["device-mobile", "device-mobile-message", "apps", "world-www", "device-mobile-check"], "E-DEVLET"],
  ["fraud", /^(sahte|doland|sızd|hacker|çalın|kandır)/, ["spy", "mask", "user-x", "fingerprint-off", "shield-x"], "DOLANDIRICILIK"],
  ["time", /^(zamanaşım|süre|zamanında|vade|gecik)/, ["hourglass", "hourglass-low", "clock-exclamation", "calendar-time", "alarm"], "SÜRE SINIRI"],
  ["saving", /^(emekli|bes$|birikim|tasarruf|kumbara)/, ["pig-money", "moneybag", "building-bank", "chart-arrows-vertical", "coins"], "BİRİKİM"],
  ["refund", /^(iade|geri)/, ["receipt-refund", "cash-banknote", "arrow-back-up", "rotate-clockwise", "wallet"], "İADE"],
  ["claim", /^(tazminat|kıdem|alacak|harç)/, ["coins", "report-money", "file-dollar", "cash", "zoom-money"], "ALACAK"],
  ["money", /^(para|nakit|lira|kuruş|maaş|ücret|bedel|masraf|ödeme|ödem|öde)/, ["cash-banknote", "currency-lira", "wallet", "cash", "coin", "businessplan", "moneybag"], "PARA"],
  ["court", /^(mahkeme|dava|karar|hakim|savcı|icra|haciz|avukat)/, ["gavel", "building-community", "file-certificate", "scale"], "MAHKEME"],
  ["law", /^(hak|hakkı|hakkın|kanun|yasa|yasal|hukuk|madde|yönetmelik|tüketici)/, ["scale", "book-2", "license", "file-certificate", "gavel"], "YASAL HAK"],
  ["objection", /^(itiraz|durdur|engelle|dur$)/, ["hand-stop", "ban", "shield-x", "alert-octagon"], "İTİRAZ"],
  ["apply", /^(imza|başvur|dilekç|onayla)/, ["signature", "writing-sign", "file-pencil", "forms", "clipboard-check"], "BAŞVURU"],
  ["doc", /^(belge|evrak|rapor|tutanak|sözleşme|poliçe|rehber|liste)/, ["file-text", "files", "clipboard-list", "notes", "file-description"], "BELGE"],
  ["bill", /^(fatura|fiş|makbuz|borç|vergi)/, ["receipt", "file-invoice", "receipt-tax", "report-money"], "FATURA"],
  ["state", /^(devlet|bakanlık|sgk|belediye|kurum|resmi)/, ["building-bank", "building-community", "flag", "building-government", "id-badge-2"], "DEVLET"],
  ["bank", /^(banka|hesab|hesap|iban|kredi)/, ["building-bank", "credit-card", "wallet", "transfer", "cash-register"], "BANKA"],
  ["card", /^(kart|ekstre|aidat)/, ["credit-card", "credit-card-pay", "credit-card-refund"], "KART"],
  ["rate", /^(faiz|yüzde|oran|tüfe|enflasyon)/, ["percentage", "chart-line", "receipt-tax"], "ORAN"],
  ["up", /^(zam|art|yüksel|fazla)/, ["trending-up", "chart-arrows-vertical", "arrow-big-up-lines"], "ARTIŞ"],
  ["loss", /^(düş|kayb|kaybed|zarar)/, ["trending-down", "chart-arrows", "arrow-big-down-lines"], "KAYIP"],
  ["insurance", /^(sigorta|koru|güvence|güvenl)/, ["shield-check", "umbrella", "shield-heart", "heart-handshake"], "SİGORTA"],
  ["lock", /^(kilit|şifre|gizli)/, ["lock", "lock-password", "shield-lock", "key"], "GÜVENLİK"],
  ["ban", /^(yasak|zorunda|mecbur|cayma)/, ["ban", "circle-off", "hand-off", "x"], "YASAK"],
  ["cancel", /^(iptal|yanlış|hata|ret$|red$|reddet)/, ["x", "circle-x", "file-x", "trash-x"], "İPTAL"],
  ["ok", /^(ücretsiz|bedava|kabul|mümkün|alabilir|kazan)/, ["circle-check", "rosette-discount-check", "thumb-up", "gift"], "MÜMKÜN"],
  ["warn", /^(dikkat|tehlike|risk|uyarı|sakın|ağır|ceza)/, ["alert-triangle", "urgent", "alert-octagon", "bell-ringing"], "DİKKAT"],
  ["hospital", /^(hastane|acil|doktor|muayene)/, ["building-hospital", "ambulance", "stethoscope", "first-aid-kit"], "HASTANE"],
  ["health", /^(sağlık|tedavi|ilaç|serum|tahlil)/, ["heart-rate-monitor", "first-aid-kit", "pill", "vaccine", "stethoscope"], "SAĞLIK"],
  ["home", /^(ev$|evin|evde|kira|kiracı|konut|daire|tapu|arsa|mülk|depozito)/, ["home", "building-estate", "key", "home-dollar", "building"], "KONUT"],
  ["car", /^(araç|araba|trafik|kaza|plaka|otoyol|ehliyet|hgs|ogs|köprü|otopark)/, ["car", "car-crash", "road", "steering-wheel", "license"], "ARAÇ"],
  ["work", /^(işçi|işveren|patron|işyeri|çalış|mesai|istifa|işten)/, ["briefcase", "building-factory-2", "user-cog", "id-badge"], "İŞ HAYATI"],
  ["energy", /^(elektrik|enerji|doğalgaz|abonelik|abone)/, ["bolt", "plug", "flame", "bulb"], "ENERJİ"],
  ["cargo", /^(kargo|paket|ürün|sipariş)/, ["package", "truck-delivery", "box", "packages"], "KARGO"],
  ["shop", /^(market|alışveriş|satıcı|mağaza|kasa|etiket|fiyat)/, ["shopping-cart", "building-store", "tag", "receipt"], "ALIŞVERİŞ"],
  ["chat", /^(yorum|şikayet)/, ["message-circle", "messages", "message-report"], "YORUM"],
  ["mail", /^(mesaj|sms|bildirim|tebligat|posta|mail|gönder)/, ["mail", "send", "message-2", "bell"], "BİLDİRİM"],
  ["family", /^(aile|çocuk|eşin|boşan|nafaka|anne|baba)/, ["users-group", "friends", "baby-carriage", "heart-handshake"], "AİLE"],
  ["school", /^(okul|öğrenci|üniversite|burs|kyk)/, ["school", "books", "certificate"], "EĞİTİM"],
  ["travel", /^(bilet|uçuş|tatil|otel)/, ["ticket", "plane", "luggage"], "BİLET"],
  ["search", /^(sorgula|kontrol|incele|araştır)/, ["search", "zoom-check", "file-search", "list-search"], "SORGULAMA"],
  ["delete", /^(sil|sildir|kaldır|kapat)/, ["trash", "eraser", "file-x"], "SİLME"],
  ["fast", /^(saat|dakika|saniye|anında|hemen)/, ["bolt", "clock-bolt", "stopwatch", "rocket"], "HEMEN"],
  ["date", /^(gün$|günü|günde|günlük|hafta|aylık|ayda|yıl|yıllık|tarih)/, ["calendar-event", "calendar-month", "calendar-due"], "TARİH"],
  ["unknown", /^(haber|bilmi|farkında|bilmez|biliyor)/, ["eye-off", "user-question", "help-circle", "zoom-question"], "HABERİN YOK"],
  ["you", /^(adına|adın|kimlik|kişisel)/, ["user", "id", "fingerprint", "user-circle"], "SENİN ADINA"],
  ["idea", /^(fikir|ipucu|bilgi|öğren)/, ["bulb", "sparkles", "info-circle"], "İPUCU"],
];
const TRANSFER = /^(geç|aktar|çek|yatır|gönder|devred|devir)/;

const norm = (w) => w.split(/['’]/)[0].toLocaleLowerCase("tr-TR").replace(/[^\p{L}\p{N}-]/gu, "");

function loadHistory(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return { videos: {} };
  }
}

export function buildScenes({ root, id, kind, words, phrases, ctaWord }) {
  const planPath = path.join(root, "data", "plans", `${id}_${kind}.json`);
  const histPath = path.join(root, "data", "icon-history.json");
  const hist = loadHistory(histPath);
  // son 15 videoda kullanılan ikonlar (bu video hariç) -> mümkünse kaçın
  const recent = new Set(
    Object.entries(hist.videos)
      .filter(([k]) => k !== `${id}_${kind}`)
      .slice(-15)
      .flatMap(([, v]) => v),
  );
  const used = new Set();
  const pick = (cands) => {
    const ok =
      cands.find((c) => OUTLINE[c] && !used.has(c) && !recent.has(c)) ??
      cands.find((c) => OUTLINE[c] && !used.has(c)) ??
      cands.find((c) => OUTLINE[c]) ??
      "point";
    used.add(ok);
    return ok;
  };

  let scenes;
  let source;
  let canvas = null;
  if (fs.existsSync(planPath)) {
    source = "plan";
    const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
    canvas = plan.canvas ?? null;
    scenes = plan.scenes.map((s) => ({ ...s, first: s.w[0], last: s.w[1] }));
  } else {
    source = "auto";
    scenes = phrases.map((p) => {
      const ws = words.slice(p.first, p.last + 1).map((w) => w.text);
      const base = { first: p.first, last: p.last };
      if (ctaWord && ws.some((w) => /^yorum/i.test(w))) return { ...base, template: "cta" };
      const num = ws.findIndex((w) => /\d/.test(w));
      const hits = [];
      ws.forEach((w) => {
        const c = CONCEPTS.find(([, re]) => re.test(norm(w)));
        if (c && !hits.some((h) => h[0] === c[0])) hits.push(c);
      });
      if (num >= 0) {
        return { ...base, template: "counter", value: ws[num].replace(/[^\d.,%]/g, ""), unit: (ws[num + 1] ?? "").replace(/[^\p{L}]/gu, ""), icons: [pick(hits[0]?.[2] ?? ["calendar-event"])] };
      }
      if (ws.some((w) => TRANSFER.test(norm(w))) && hits.length >= 1) {
        const b = hits[hits.length - 1];
        const a = hits.length >= 2 ? hits[0] : CONCEPTS.find((c) => c[0] === "money");
        if (a[0] !== b[0]) return { ...base, template: "pair", icons: [pick(a[2]), pick(b[2])], label: `${a[3]} → ${b[3]}` };
      }
      if (hits.length >= 3) return { ...base, template: "trio", icons: hits.slice(0, 3).map((h) => pick(h[2])), labels: hits.slice(0, 3).map((h) => h[3]) };
      if (hits.length) {
        const h = hits[0];
        const template = ["warn", "ban", "cancel", "fraud", "loss"].includes(h[0]) ? "alert" : "icon";
        return { ...base, template, icons: [pick(h[2])], label: h[3] };
      }
      return { ...base, template: "icon", icons: [pick(["info-circle", "bulb", "sparkles", "point"])], label: "" };
    });
  }
  scenes.forEach((s) => (s.icons ?? []).forEach((i) => used.add(i)));

  // zamanlar
  scenes.forEach((s, i) => {
    s.start = words[s.first].start;
    s.end = i < scenes.length - 1 ? words[scenes[i + 1].first].start : words[words.length - 1].end + 0.8;
  });

  // ikon çizim verisini göm
  const names = new Set(scenes.flatMap((s) => s.icons ?? []));
  // tuval öğelerinin ikonları + kelime indeksinden zaman
  if (canvas) {
    canvas.items.forEach((it) => {
      if (it.icon) names.add(it.icon);
      it.t = words[Math.min(it.k, words.length - 1)].start;
    });
  }
  names.add("message-circle");
  names.add("mail-opened");
  names.add("search");
  const icons = {};
  for (const n of names) {
    if (!OUTLINE[n]) {
      console.warn(`Uyarı: '${n}' ikonu yok`);
      continue;
    }
    icons[n] = { outline: OUTLINE[n], filled: FILLED[n] ?? null };
  }

  hist.videos[`${id}_${kind}`] = [...names];
  fs.writeFileSync(histPath, JSON.stringify(hist, null, 1));
  return { scenes, icons, source, canvas };
}
