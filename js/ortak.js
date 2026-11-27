const ANAHTAR_LISTE = "fisiniKes.liste";
const ANAHTAR_AYAR = "fisiniKes.ayarlar";
const SOGUMA_SAAT = 24;

const VARSAYILAN_BIRIMLER = [
  { ad: "bardak çay", fiyat: 25 },
  { ad: "simit", fiyat: 30 },
  { ad: "fincan kahve", fiyat: 150 },
  { ad: "sinema bileti", fiyat: 300 },
];

function oku(anahtar, varsayilan) {
  try {
    const ham = localStorage.getItem(anahtar);
    return ham ? JSON.parse(ham) : varsayilan;
  } catch (e) {
    return varsayilan;
  }
}
function yaz(anahtar, deger) {
  try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch (e) { }
}

function ayarlariOku() {
  const a = oku(ANAHTAR_AYAR, {});
  return {
    ucret: a.ucret || "",
    ses: a.ses !== false,
    birimler: Array.isArray(a.birimler) && a.birimler.length ? a.birimler : VARSAYILAN_BIRIMLER.map(b => ({ ...b })),
  };
}
function ayarlariYaz(degisiklik) {
  yaz(ANAHTAR_AYAR, { ...ayarlariOku(), ...degisiklik });
}

function listeyiOku() { return oku(ANAHTAR_LISTE, []); }
function listeyiYaz(liste) { yaz(ANAHTAR_LISTE, liste); }

const paraBicim = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 });
const sayiBicim = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
function para(n) { return paraBicim.format(Math.round(n * 100) / 100); }
function sayi(n) { return sayiBicim.format(n); }
function tarih(ms) {
  return new Date(ms).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
}
function saatYazi(saat) {
  if (saat < 1) return Math.max(1, Math.round(saat * 60)) + " dk";
  if (saat < 10) return sayi(saat) + " sa";
  return Math.round(saat) + " sa";
}
function kacis(metin) {
  return String(metin).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function sinirla(x, alt, ust) { return Math.min(ust, Math.max(alt, x)); }

function logPuan(deger, iyi, kotu) {
  if (deger <= iyi) return 100;
  if (deger >= kotu) return 0;
  const oran = (Math.log10(deger) - Math.log10(iyi)) / (Math.log10(kotu) - Math.log10(iyi));
  return 100 * (1 - oran);
}

function hesapla(girdi) {
  const fiyat = Number(girdi.fiyat);
  const ucret = Number(girdi.ucret);
  const haftalik = Math.max(Number(girdi.haftalik), 0.1);
  const omur = Math.max(Number(girdi.omur), 0.1);
  const ihtiyac = Number(girdi.ihtiyac);
  const tekSeferlik = !!girdi.tekSeferlik;

  const toplamKullanim = tekSeferlik ? 1 : haftalik * 52 * omur;
  const kullanimBasi = fiyat / toplamKullanim;
  const isSaati = fiyat / ucret;
  const kullanimBasiSaat = kullanimBasi / ucret;

  const kullanimPuani = logPuan(kullanimBasiSaat, 0.05, 1);
  const yukPuani = logPuan(isSaati, 4, 160);
  const ihtiyacPuani = (ihtiyac - 1) * 25;

  const puan = tekSeferlik
    ? Math.round(0.55 * ihtiyacPuani + 0.45 * yukPuani)
    : Math.round(0.45 * kullanimPuani + 0.35 * ihtiyacPuani + 0.2 * yukPuani);

  let karar = puan >= 65 ? "al" : puan >= 40 ? "bekle" : "kes";
  if (ihtiyac === 1 && karar === "al") karar = "bekle";

  return {
    tekSeferlik,
    toplamKullanim: Math.round(toplamKullanim),
    kullanimBasi,
    isSaati,
    isGunu: isSaati / 8,
    puan: sinirla(puan, 0, 100),
    karar,
  };
}

const KARAR_YAZI = { al: "AL", bekle: "BEKLE", kes: "FİŞİNİ KES" };
const DURUM_YAZI = { dusunuyorum: "Düşünüyorum", aldim: "Aldım", kesildi: "Fişi kesildi" };

function sesCal(id) {
  if (!ayarlariOku().ses) return;
  const ses = document.getElementById(id);
  if (!ses) return;
  try {
    ses.currentTime = 0;
    const p = ses.play();
    if (p && p.catch) p.catch(() => {});
  } catch (e) { }
}

function bildir(metin) {
  let kutu = document.querySelector(".bildirim");
  if (!kutu) {
    kutu = document.createElement("div");
    kutu.className = "bildirim";
    kutu.setAttribute("role", "status");
    document.body.appendChild(kutu);
  }
  kutu.textContent = metin;
  kutu.hidden = false;
  clearTimeout(bildir.zaman);
  bildir.zaman = setTimeout(() => { kutu.hidden = true; }, 2600);
}

document.addEventListener("DOMContentLoaded", () => {
  const dugme = document.querySelector(".ses-dugme");
  if (dugme) {
    const guncelle = () => {
      const acik = ayarlariOku().ses;
      dugme.textContent = acik ? "♪ ses: açık" : "♪ ses: kapalı";
      dugme.setAttribute("aria-pressed", String(acik));
    };
    dugme.addEventListener("click", () => { ayarlariYaz({ ses: !ayarlariOku().ses }); guncelle(); });
    guncelle();
  }

  altSayacGuncelle();
});

function altSayacGuncelle() {
  const sayac = document.getElementById("alt-sayac");
  if (!sayac) return;
  const kesilen = listeyiOku().filter(u => u.durum === "kesildi");
  const toplam = kesilen.reduce((t, u) => t + u.fiyat, 0);
  sayac.textContent = kesilen.length
    ? `Bu tarayıcıda şimdiye kadar ${kesilen.length} fiş kesildi, ${para(toplam)} cepte kaldı.`
    : "Henüz fiş kesilmedi. İlki senden olsun.";
}
