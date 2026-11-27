const form = document.getElementById("hesap-formu");
const sonucAlani = document.getElementById("sonuc");
const IHTIYAC_YAZI = ["", "hiç yok", "biraz", "emin değilim", "var", "şart"];

let urlId = null;
let duzenlenenId = null;
let sonFis = null;
let sonFisKaydedildi = false;

const ayar = ayarlariOku();
if (ayar.ucret) form.ucret.value = ayar.ucret;

const ihtiyacDeger = document.getElementById("ihtiyac-deger");
function ihtiyacGuncelle() { ihtiyacDeger.textContent = "· " + IHTIYAC_YAZI[form.ihtiyac.value]; }
form.ihtiyac.addEventListener("input", ihtiyacGuncelle);
ihtiyacGuncelle();

const parametre = new URLSearchParams(location.search).get("id");
if (parametre) {
  const urun = listeyiOku().find(u => u.id === parametre);
  if (urun) {
    urlId = duzenlenenId = urun.id;
    ["ad", "fiyat", "kategori", "haftalik", "omur", "ihtiyac", "neden"].forEach(k => { form[k].value = urun[k] ?? ""; });
    form.tek.checked = !!urun.tekSeferlik;
    if (urun.tekSeferlik) { form.haftalik.value = ""; form.omur.value = ""; }
    form.ucret.value = urun.ucret;
    ihtiyacGuncelle();
    const bilgi = document.getElementById("duzenleme-bilgi");
    bilgi.textContent = `Düzenleniyor: "${urun.ad}". Kaydedince listendeki kayıt güncellenecek.`;
    bilgi.hidden = false;
  }
}

const kullanimAlanlari = document.getElementById("kullanim-alanlari");
function tekGuncelle() {
  kullanimAlanlari.hidden = form.tek.checked;
  if (form.tek.checked) ["haftalik", "omur"].forEach(a => {
    form[a].classList.remove("gecersiz");
    document.getElementById(a + "-hata").textContent = "";
  });
}
form.tek.addEventListener("change", tekGuncelle);
tekGuncelle();

const KURALLAR = {
  ad: v => v.trim().length >= 2 || "Ürüne en az iki harflik bir ad ver.",
  fiyat: v => Number(v) > 0 || "Fiyat sıfırdan büyük olmalı.",
  haftalik: v => Number(v) > 0 || "Haftalık kullanım sıfırdan büyük olmalı (ayda bir = 0.25).",
  omur: v => Number(v) > 0 || "Ömür sıfırdan büyük olmalı.",
  ucret: v => Number(v) > 0 || "Saatlik kazancını yaz; iş saati buna göre hesaplanıyor.",
};

function alaniDogrula(ad) {
  const sonuc = KURALLAR[ad](form[ad].value);
  const hata = document.getElementById(ad + "-hata");
  const gecerli = sonuc === true;
  hata.textContent = gecerli ? "" : sonuc;
  form[ad].classList.toggle("gecersiz", !gecerli);
  return gecerli;
}
Object.keys(KURALLAR).forEach(ad => form[ad].addEventListener("input", () => {
  if (form[ad].classList.contains("gecersiz")) alaniDogrula(ad);
}));

form.addEventListener("submit", e => {
  e.preventDefault();
  const tek = form.tek.checked;
  const hepsi = Object.keys(KURALLAR).filter(a => !(tek && (a === "haftalik" || a === "omur"))).map(alaniDogrula);
  if (hepsi.includes(false)) {
    form.querySelector(".gecersiz").focus();
    return;
  }

  const girdi = {
    ad: form.ad.value.trim(),
    fiyat: Number(form.fiyat.value),
    kategori: form.kategori.value,
    tekSeferlik: tek,
    haftalik: tek ? 0 : Number(form.haftalik.value),
    omur: tek ? 0 : Number(form.omur.value),
    ihtiyac: Number(form.ihtiyac.value),
    ucret: Number(form.ucret.value),
    neden: form.neden.value.trim(),
  };
  ayarlariYaz({ ucret: girdi.ucret });

  sonFis = { ...girdi, ...hesapla(girdi), basildi: Date.now() };
  sonFisKaydedildi = false;
  duzenlenenId = urlId;
  fisiBas(sonFis);
  sesCal("ses-yazici");
});

form.addEventListener("reset", () => {
  setTimeout(() => {
    form.ucret.value = ayarlariOku().ucret || "";
    ihtiyacGuncelle();
    tekGuncelle();
    form.querySelectorAll(".gecersiz").forEach(el => el.classList.remove("gecersiz"));
    form.querySelectorAll(".hata").forEach(el => (el.textContent = ""));
  });
});

function fisiBas(f) {
  const no = String(f.basildi).slice(-6);
  const zaman = new Date(f.basildi).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
  const birimler = ayarlariOku().birimler.filter(b => b.fiyat > 0);
  const karsilastirma = birimler.map(b => {
    const adet = Math.floor(f.fiyat / b.fiyat);
    return `<div class="satir karsilastirma"><span>${kacis(b.ad)}</span><span>× ${adet.toLocaleString("tr-TR")}</span></div>`;
  }).join("");

  sonucAlani.innerHTML = `
    <div class="fis" id="fis">
      <div class="fis-baslik">FİŞİNİ KES!</div>
      <div class="fis-alt-baslik">DEĞER ANALİZ FİŞİ · NO ${no}<br>${zaman}</div>
      <hr>
      <div class="satir toplam"><span>${kacis(f.ad)}</span><span>${para(f.fiyat)}</span></div>
      <hr>
      ${f.tekSeferlik
        ? `<div class="satir"><span>Kullanım</span><span>TEK SEFERLİK</span></div>`
        : `<div class="satir"><span>Toplam kullanım</span><span>${f.toplamKullanim.toLocaleString("tr-TR")} kez</span></div>`}
      <div class="satir"><span>Kullanım başı</span><span>${para(f.kullanimBasi)}</span></div>
      <div class="satir"><span>İş saati</span><span>${saatYazi(f.isSaati)}</span></div>
      <div class="satir soluk"><span>&nbsp;≈ iş günü</span><span>${sayi(f.isGunu)} gün</span></div>
      <div class="satir"><span>İhtiyaç</span><span>${f.ihtiyac}/5</span></div>
      <hr>
      <div class="satir toplam"><span>Değer puanı</span><span>${f.puan}/100</span></div>
      <div class="puan-cubuk" aria-hidden="true"><div style="width:${f.puan}%"></div></div>
      <span class="muhur ${f.karar} bas">${KARAR_YAZI[f.karar]}</span>
      ${karsilastirma ? `<hr><div class="soluk" style="font-size:.78rem">BU PARAYLA NE OLURDU?</div>${karsilastirma}` : ""}
      ${f.neden ? `<hr><div class="karsilastirma">NOT: "${kacis(f.neden)}"</div>` : ""}
      <hr>
      <div class="fis-alt-baslik">${f.karar === "bekle" ? "24 SAAT BEKLE · SONRA TEKRAR SOR" : "BİR DAHA DÜŞÜN · YİNE BEKLERİZ"}</div>
      <div class="barkod" aria-hidden="true">${barkod(no)}</div>
    </div>
    <div class="fis-eylemler">
      <button type="button" class="btn" id="listeye-ekle">${duzenlenenId ? "Listede güncelle" : "İstek listesine ekle"}</button>
      <button type="button" class="btn kes" id="fisini-kes">✂ Fişini kes</button>
      <button type="button" class="btn" id="yazdir">Yazdır</button>
    </div>
    <p class="kucuk soluk" id="kayit-bilgi" style="text-align:center;margin-top:12px"></p>
  `;

  document.getElementById("listeye-ekle").addEventListener("click", () => kaydet("dusunuyorum"));
  document.getElementById("fisini-kes").addEventListener("click", () => kaydet("kesildi"));
  document.getElementById("yazdir").addEventListener("click", () => window.print());
}

function barkod(no) {
  return no.split("").map(r => ["|", "||", "| |", "|||", "| ||"][Number(r) % 5]).join(" ") + " ||";
}

function kaydet(durum) {
  if (!sonFis) return;
  const liste = listeyiOku();
  const kayit = {
    id: duzenlenenId || "u" + Date.now(),
    ad: sonFis.ad, fiyat: sonFis.fiyat, kategori: sonFis.kategori,
    tekSeferlik: sonFis.tekSeferlik,
    haftalik: sonFis.haftalik, omur: sonFis.omur, ihtiyac: sonFis.ihtiyac,
    ucret: sonFis.ucret, neden: sonFis.neden,
    kullanimBasi: sonFis.kullanimBasi, isSaati: sonFis.isSaati,
    puan: sonFis.puan, karar: sonFis.karar,
    durum,
    eklendi: Date.now(),
    kilitBitis: durum === "dusunuyorum" && sonFis.karar === "bekle" ? Date.now() + SOGUMA_SAAT * 3600 * 1000 : null,
  };

  const i = liste.findIndex(u => u.id === kayit.id);
  if (i >= 0) {
    kayit.eklendi = liste[i].eklendi;
    liste[i] = kayit;
  } else {
    liste.unshift(kayit);
  }
  listeyiYaz(liste);
  duzenlenenId = kayit.id;
  sonFisKaydedildi = true;

  const bilgi = document.getElementById("kayit-bilgi");
  if (durum === "kesildi") {
    document.getElementById("fis").classList.add("kesik");
    sesCal("ses-kes");
    bilgi.innerHTML = `Fiş kesildi. ${para(kayit.fiyat)} cebinde kaldı. <a href="istek-listesi.html">İstek listesine git →</a>`;
  } else {
    sesCal("ses-kasa");
    bilgi.innerHTML = (kayit.kilitBitis ? "Listeye eklendi, 24 saatlik soğuma süresi başladı. " : "Listeye eklendi. ")
      + `<a href="istek-listesi.html">İstek listesine git →</a>`;
  }
  document.getElementById("listeye-ekle").textContent = "Listede güncelle";
  altSayacGuncelle();
}

const birimListesi = document.getElementById("birim-listesi");

function birimleriCiz(birimler) {
  birimListesi.innerHTML = birimler.map((b, i) => `
    <div class="birim-satir">
      <input type="text" value="${kacis(b.ad)}" aria-label="Birim adı ${i + 1}" data-alan="ad">
      <input type="number" value="${b.fiyat}" min="0" step="0.5" aria-label="Birim fiyatı ${i + 1} (₺)" data-alan="fiyat">
      <button type="button" aria-label="Birimi sil" data-sil="${i}">×</button>
    </div>`).join("");
}
function birimleriTopla() {
  return [...birimListesi.querySelectorAll(".birim-satir")].map(s => ({
    ad: s.querySelector('[data-alan="ad"]').value.trim(),
    fiyat: Number(s.querySelector('[data-alan="fiyat"]').value),
  })).filter(b => b.ad && b.fiyat > 0);
}

birimleriCiz(ayarlariOku().birimler);
birimListesi.addEventListener("click", e => {
  if (e.target.dataset.sil === undefined) return;
  const b = birimleriTopla();
  b.splice(Number(e.target.dataset.sil), 1);
  birimleriCiz(b);
});
document.getElementById("birim-ekle").addEventListener("click", () => {
  birimleriCiz([...birimleriTopla(), { ad: "", fiyat: "" }]);
  birimListesi.querySelector(".birim-satir:last-child input").focus();
});
document.getElementById("birim-kaydet").addEventListener("click", () => {
  ayarlariYaz({ birimler: birimleriTopla() });
  birimleriCiz(ayarlariOku().birimler);
  if (sonFis) fisiBas(sonFis);
  bildir("Birimler kaydedildi.");
});
document.getElementById("birim-sifirla").addEventListener("click", () => {
  ayarlariYaz({ birimler: VARSAYILAN_BIRIMLER });
  birimleriCiz(VARSAYILAN_BIRIMLER);
  if (sonFis) fisiBas(sonFis);
  bildir("Varsayılan birimlere dönüldü.");
});
