const govde = document.getElementById("liste-govde");
const bosListe = document.getElementById("bos-liste");
const tablo = govde.closest("table");
let filtre = "hepsi";
let siralama = "yeni";

function kilitliMi(u) { return u.durum === "dusunuyorum" && u.kilitBitis && u.kilitBitis > Date.now(); }

function kalanSure(ms) {
  const dk = Math.ceil((ms - Date.now()) / 60000);
  if (dk >= 60) return `${Math.floor(dk / 60)} sa ${dk % 60} dk`;
  return `${dk} dk`;
}

function satirIslemleri(u) {
  const sil = `<button type="button" class="btn kucuk-btn" data-islem="sil" data-id="${u.id}" aria-label="${kacis(u.ad)} kaydını sil">×</button>`;
  if (u.durum === "dusunuyorum") {
    const kilit = kilitliMi(u);
    return `
      <div class="islemler">
        <button type="button" class="btn kucuk-btn" data-islem="aldim" data-id="${u.id}" ${kilit ? "disabled title=\"Soğuma süresi bitmedi\"" : ""}>Aldım</button>
        <button type="button" class="btn kucuk-btn kes" data-islem="kes" data-id="${u.id}">✂ Kes</button>
        <a class="btn kucuk-btn" href="hesapla.html?id=${u.id}" title="Yeniden hesapla" aria-label="${kacis(u.ad)} için yeniden hesapla">↻</a>
        ${sil}
      </div>
      ${kilit ? `<span class="kilit">⏳ ${kalanSure(u.kilitBitis)} sonra açılır</span>` : ""}`;
  }
  return `<div class="islemler"><button type="button" class="btn kucuk-btn" data-islem="geri" data-id="${u.id}">Geri al</button>${sil}</div>`;
}

function ciz() {
  const tum = listeyiOku();

  const kesilen = tum.filter(u => u.durum === "kesildi");
  const alinan = tum.filter(u => u.durum === "aldim");
  document.getElementById("s-dusunuyorum").textContent = tum.filter(u => u.durum === "dusunuyorum").length;
  document.getElementById("s-harcanan").textContent = para(alinan.reduce((t, u) => t + u.fiyat, 0));
  document.getElementById("s-kurtarilan").textContent = para(kesilen.reduce((t, u) => t + u.fiyat, 0));
  document.getElementById("s-saat").textContent = Math.round(kesilen.reduce((t, u) => t + u.isSaati, 0)) + " sa";

  let gorunen = filtre === "hepsi" ? [...tum] : tum.filter(u => u.durum === filtre);
  const sirala = {
    yeni: (a, b) => b.eklendi - a.eklendi,
    puan: (a, b) => b.puan - a.puan,
    fiyat: (a, b) => b.fiyat - a.fiyat,
    saat: (a, b) => b.isSaati - a.isSaati,
  };
  gorunen.sort(sirala[siralama]);

  const bos = tum.length === 0;
  bosListe.hidden = !bos;
  tablo.hidden = bos;
  document.getElementById("hepsini-sil").hidden = bos;

  govde.innerHTML = gorunen.length
    ? gorunen.map(u => `
      <tr class="${u.durum}">
        <td>
          <div class="urun-hucre">
            <img src="img/kategori-${u.kategori}.svg" alt="${u.kategori}">
            <div>
              <div class="ad">${kacis(u.ad)}</div>
              <div class="neden">${u.neden ? "“" + kacis(u.neden) + "”" : tarih(u.eklendi)}</div>
            </div>
          </div>
        </td>
        <td class="sayi">${para(u.fiyat)}</td>
        <td class="sayi">${para(u.kullanimBasi)}</td>
        <td class="sayi">${saatYazi(u.isSaati)}</td>
        <td class="sayi">${u.puan}</td>
        <td><span class="rozet ${u.karar}">${KARAR_YAZI[u.karar]}</span></td>
        <td><span class="rozet ${u.durum}">${DURUM_YAZI[u.durum]}</span></td>
        <td>${satirIslemleri(u)}</td>
      </tr>`).join("")
    : `<tr><td colspan="8" class="soluk" style="text-align:center;padding:28px">Bu filtrede kayıt yok.</td></tr>`;

  altSayacGuncelle();
  document.getElementById("tablo-not").textContent =
    `${tum.length} kayıt · ${gorunen.length} gösteriliyor · Veriler sadece bu tarayıcıda saklanır.`;
}

govde.addEventListener("click", e => {
  const dugme = e.target.closest("button[data-islem]");
  if (!dugme) return;
  const liste = listeyiOku();
  const i = liste.findIndex(u => u.id === dugme.dataset.id);
  if (i < 0) return;
  const u = liste[i];

  switch (dugme.dataset.islem) {
    case "aldim":
      if (kilitliMi(u)) return;
      u.durum = "aldim";
      sesCal("ses-kasa");
      bildir(`"${u.ad}" alındı olarak işaretlendi.`);
      break;
    case "kes":
      u.durum = "kesildi";
      sesCal("ses-kes");
      bildir(`Fişi kesildi: ${para(u.fiyat)} cebinde.`);
      break;
    case "geri":
      u.durum = "dusunuyorum";
      u.kilitBitis = null;
      break;
    case "sil":
      liste.splice(i, 1);
      bildir("Kayıt silindi.");
      break;
  }
  listeyiYaz(liste);
  ciz();
});

document.querySelectorAll("[data-filtre]").forEach(b => b.addEventListener("click", () => {
  filtre = b.dataset.filtre;
  document.querySelectorAll("[data-filtre]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  ciz();
}));
document.getElementById("sirala").addEventListener("change", e => { siralama = e.target.value; ciz(); });

const temizle = document.getElementById("hepsini-sil");
temizle.addEventListener("click", () => {
  if (temizle.dataset.onay !== "1") {
    temizle.dataset.onay = "1";
    temizle.textContent = "Emin misin? Tekrar bas";
    setTimeout(() => { temizle.dataset.onay = ""; temizle.textContent = "Listeyi temizle"; }, 3000);
    return;
  }
  listeyiYaz([]);
  temizle.dataset.onay = "";
  temizle.textContent = "Listeyi temizle";
  ciz();
});

document.getElementById("ornek-ekle").addEventListener("click", () => {
  const ucret = Number(ayarlariOku().ucret) || 200;
  const simdi = Date.now();
  const ornekler = [
    { ad: "Kablosuz kulaklık", fiyat: 3200, kategori: "elektronik", haftalik: 5, omur: 3, ihtiyac: 4, neden: "Eskisinin sol tarafı cızırdıyor", durum: "aldim" },
    { ad: "Mekanik klavye", fiyat: 4800, kategori: "elektronik", haftalik: 7, omur: 5, ihtiyac: 3, neden: "", durum: "dusunuyorum" },
    { ad: "Deri ceket", fiyat: 9500, kategori: "giyim", haftalik: 0.5, omur: 4, ihtiyac: 2, neden: "Vitrinde gördüm", durum: "kesildi" },
    { ad: "Konser bileti", fiyat: 1800, kategori: "deneyim", tekSeferlik: true, haftalik: 0, omur: 0, ihtiyac: 4, neden: "Yıllardır bekliyordum", durum: "dusunuyorum" },
    { ad: "Ekmek makinesi", fiyat: 2600, kategori: "ev", haftalik: 0.25, omur: 3, ihtiyac: 1, neden: "", durum: "kesildi" },
  ];
  const liste = ornekler.map((o, k) => {
    const h = hesapla({ ...o, ucret });
    return {
      id: "o" + simdi + k, ...o, ucret,
      kullanimBasi: h.kullanimBasi, isSaati: h.isSaati, puan: h.puan, karar: h.karar,
      eklendi: simdi - k * 86400000,
      kilitBitis: o.durum === "dusunuyorum" && h.karar === "bekle" ? simdi + SOGUMA_SAAT * 3600000 : null,
    };
  });
  listeyiYaz(liste);
  ciz();
});

setInterval(ciz, 60000);
ciz();
