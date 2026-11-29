import type { PictoId } from "./pictos";

// Kelime kökü -> piktogram. Sıra önceliktir (üstteki kazanır).
// 200 kısa senaryonun sık kelimelerine göre hazırlandı.
const RULES: [RegExp, PictoId][] = [
  [/^(e-devlet|edevlet|uygulama|ekran|telefon|internet|online|mobil)/, "phone"],
  [/^(sahte|doland|sızd|hacker|çalın|kandır)/, "fraud"],
  [/^(zamanaşım|süre|zamanında|vade|gecik)/, "hourglass"],
  [/^(emekli|bes$|birikim|tasarruf|kumbara)/, "piggy"],
  [/^(iade|geri)/, "refund"],
  [/^(tazminat|kıdem|alacak|harç)/, "coins"],
  [/^(para|nakit|lira|kuruş|maaş|ücret|bedel|masraf|ödeme|ödem|öde)/, "money"],
  [/^(mahkeme|dava|karar|hakim|savcı|icra|haciz|avukat)/, "gavel"],
  [/^(hak|hakkı|hakkın|kanun|yasa|yasal|hukuk|madde|yönetmelik|tüketici)/, "scale"],
  [/^(itiraz|durdur|engelle|dur$)/, "stop"],
  [/^(imza|başvur|dilekç|onayla)/, "sign"],
  [/^(belge|evrak|rapor|tutanak|sözleşme|poliçe|rehber|liste)/, "doc"],
  [/^(fatura|fiş|makbuz|borç|vergi)/, "receipt"],
  [/^(devlet|bakanlık|sgk|belediye|kurum|resmi)/, "gov"],
  [/^(banka|hesab|hesap|iban|kredi)/, "bank"],
  [/^(kart|ekstre|aidat)/, "card"],
  [/^(faiz|yüzde|oran|tüfe|enflasyon)/, "percent"],
  [/^(zam|art|yüksel|fazla)/, "up"],
  [/^(düş|kayb|kaybed|zarar)/, "down"],
  [/^(sigorta|koru|güvence|güvenl)/, "shield"],
  [/^(kilit|şifre|gizli)/, "lock"],
  [/^(yasak|zorunda|mecbur|cayma)/, "ban"],
  [/^(iptal|yanlış|hata|ret$|red$|reddet)/, "cross"],
  [/^(ücretsiz|bedava|kabul|mümkün|alabilir|kazan)/, "check"],
  [/^(dikkat|tehlike|risk|uyarı|sakın|ağır|ceza)/, "warning"],
  [/^(hastane|acil|doktor|muayene)/, "hospital"],
  [/^(sağlık|tedavi|ilaç|serum|tahlil)/, "health"],
  [/^(ev$|evin|evde|kira|kiracı|konut|daire|tapu|arsa|mülk|depozito)/, "house"],
  [/^(anahtar)/, "key"],
  [/^(araç|araba|trafik|kaza|plaka|otoyol|ehliyet|hgs|ogs|köprü|otopark)/, "car"],
  [/^(işçi|işveren|patron|işyeri|çalış|mesai|istifa|işten)/, "work"],
  [/^(elektrik|enerji|doğalgaz|abonelik|abone)/, "bolt"],
  [/^(kargo|paket|ürün|sipariş)/, "box"],
  [/^(market|alışveriş|satıcı|mağaza|kasa|etiket|fiyat)/, "cart"],
  [/^(yorum|şikayet)/, "chat"],
  [/^(mesaj|sms|bildirim|tebligat|posta|mail|gönder)/, "mail"],
  [/^(aile|çocuk|eşin|boşan|nafaka|anne|baba)/, "family"],
  [/^(okul|öğrenci|üniversite|burs|kyk)/, "school"],
  [/^(bilet|uçuş|tatil|otel)/, "ticket"],
  [/^(sorgula|kontrol|incele|araştır)/, "search"],
  [/^(sil|sildir|kaldır|kapat)/, "trash"],
  [/^(saat|dakika|saniye|anında|hemen)/, "clock"],
  [/^(gün$|günü|günde|günlük|hafta|aylık|ayda|yıl|yıllık|tarih)/, "calendar"],
  [/^(haber|bilmi|farkında|bilmez|biliyor)/, "question"],
  [/^(adına|adın|kimlik|kişisel)/, "you"],
];

// Kavram etiketleri (ekranda görünen başlık)
export const LABELS: Record<PictoId, string> = {
  money: "PARA", coins: "ALACAK", refund: "İADE", doc: "BELGE", sign: "BAŞVURU", gavel: "MAHKEME",
  scale: "YASAL HAK", gov: "DEVLET", bank: "BANKA", card: "KART", phone: "E-DEVLET", you: "SENİN ADINA",
  question: "HABERİN YOK", clock: "HIZLI", hourglass: "SÜRE SINIRI", calendar: "TARİH", shield: "SİGORTA",
  lock: "GÜVENLİK", warning: "DİKKAT", ban: "YASAK", check: "MÜMKÜN", cross: "İPTAL", health: "SAĞLIK",
  hospital: "HASTANE", house: "KONUT", key: "ANAHTAR", car: "ARAÇ", work: "İŞ HAYATI", percent: "ORAN",
  receipt: "FATURA", bolt: "ENERJİ", box: "KARGO", cart: "ALIŞVERİŞ", chat: "ŞİKAYET", mail: "BİLDİRİM",
  fraud: "DOLANDIRICILIK", down: "KAYIP", up: "ARTIŞ", family: "AİLE", school: "EĞİTİM", ticket: "BİLET",
  stop: "İTİRAZ", search: "SORGULAMA", trash: "SİLME", piggy: "BİRİKİM",
};
// Bazı köklerde özel etiket
const LABEL_OVERRIDE: [RegExp, string][] = [
  [/^(zorunda|mecbur)/, "ZORUNLU DEĞİL"],
  [/^(ücretsiz|bedava)/, "ÜCRETSİZ"],
  [/^(tazminat)/, "TAZMİNAT"],
  [/^(kıdem)/, "KIDEM"],
  [/^(emekli)/, "EMEKLİLİK"],
  [/^(rehber)/, "REHBER"],
  [/^(kira)/, "KİRA"],
  [/^(tapu)/, "TAPU"],
  [/^(icra|haciz)/, "İCRA"],
  [/^(vergi)/, "VERGİ"],
  [/^(maaş)/, "MAAŞ"],
  [/^(kredi)/, "KREDİ"],
  [/^(sigorta)/, "SİGORTA"],
  [/^(cayma)/, "CAYMA HAKKI"],
  [/^(itiraz)/, "İTİRAZ"],
  [/^(hemen|anında|saniye|dakika)/, "HEMEN"],
];
const labelOf = (id: PictoId, w: string) => LABEL_OVERRIDE.find(([re]) => re.test(norm(w)))?.[1] ?? LABELS[id];

const TRANSFER = /^(geç|aktar|çek|yatır|gönder|devred|devir)/;

export const norm = (w: string) =>
  w
    .split(/['’]/)[0]
    .toLocaleLowerCase("tr-TR")
    .replace(/[^\p{L}\p{N}-]/gu, "");

export type Visual =
  | { kind: "picto"; id: PictoId; label: string }
  | { kind: "pair"; a: PictoId; b: PictoId; label: string }
  | { kind: "number"; value: string; unit: string; label: string }
  | { kind: "word"; label: string };

const title = (w: string) => w.split(/['’]/)[0].replace(/[^\p{L}\p{N}-]/gu, "").toLocaleUpperCase("tr-TR");

export function visualFor(words: string[]): Visual {
  // 1) rakam varsa sayaç
  const ni = words.findIndex((w) => /\d/.test(w));
  if (ni >= 0) {
    const value = words[ni].replace(/[^\d.,%]/g, "");
    const unit = (words[ni + 1] ?? "").replace(/[^\p{L}]/gu, "");
    return { kind: "number", value, unit, label: `${value} ${unit}`.trim().toLocaleUpperCase("tr-TR") };
  }
  const hits: { id: PictoId; w: string; i: number }[] = [];
  words.forEach((w, i) => {
    const n = norm(w);
    if (n.length < 2) return;
    const r = RULES.find(([re]) => re.test(n));
    if (r && !hits.some((h) => h.id === r[1])) hits.push({ id: r[1], w, i });
  });
  const transfer = words.some((w) => TRANSFER.test(norm(w)));
  // 2) aktarım: para -> hedef
  if (transfer && hits.length >= 1) {
    const target = hits[hits.length - 1];
    const src = hits.length >= 2 && hits[0].id !== target.id ? hits[0].id : "money";
    if (src !== target.id) return { kind: "pair", a: src, b: target.id, label: `${hits.length >= 2 && hits[0].id === src ? labelOf(src, hits[0].w) : LABELS[src]} → ${labelOf(target.id, target.w)}` };
  }
  // 3) en öncelikli eşleşme
  if (hits.length) {
    const best = [...hits].sort((x, y) => RULES.findIndex(([, id]) => id === x.id) - RULES.findIndex(([, id]) => id === y.id))[0];
    return { kind: "picto", id: best.id, label: labelOf(best.id, best.w) };
  }
  // 4) eşleşme yoksa: en uzun kelime tipografik kart
  const longest = [...words].sort((a, b) => norm(b).length - norm(a).length)[0] ?? "";
  return { kind: "word", label: title(longest) };
}
