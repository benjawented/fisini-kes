FİŞİNİ KES! — Serdar Alp Sancak

Merhaba Nehir Hocam. Bu TXT dosyasında projemden, nasıl çalıştığından ve teknik olarak neler kullandığımdan bahsedeceğim.

Projenin temelinde basit ama işlevsel bir fikir var: Bir şey satın almadan önce gerçekten almaya değer olup olmadığını hesaplamak. Fişini Kes!, bir ürünün fiyatını, ne sıklıkla kullanacağımı ve tahmini ömrünü girerek bana gerçek maliyetini gösteren dört sayfalık bir web sitesi.

Sadece ürünün fiyatını göstermekle kalmıyor. Kullanım başına ne kadara geldiğini, o parayı kazanmak için kaç saat çalışmam gerektiğini hesaplıyor ve sonunda bir karar veriyor: AL, BEKLE ya da FİŞİNİ KES!

Projede HTML, CSS ve saf JavaScript kullandım. Herhangi bir kütüphane kullanmadım. Sunucu, veritabanı veya giriş sistemi de yok. Kullanıcı tarafından girilen bilgiler tarayıcının localStorage alanında saklanıyor. Yani internet bağlantısına ihtiyaç duymadan, index.html dosyasına çift tıklayarak siteyi açmak mümkün. Ayrıca yapay zeka kullanımını olabildiğince minimal tuttuğumu belirtmek isterim: Ses-video-ikon üretimi gibi işimi uzatacak kısımlarda ve kafamdaki düşünceyi nasıl koda dökeceğimi bilemediğim kısımlarda Claude'a danıştım. Agent kullanmadım.

---

 DOSYA YAPISI


index.html            Ana sayfa
hesapla.html          Hesaplama formu ve fiş sonucu
istek-listesi.html    Kaydettiğim ürünlerin tablosu
rehber.html           Hesaplama mantığı, terimler, örnek fiş, sesler, yapım günlüğü
ornek-fis.html        Rehber'deki iframe'de görünen örnek fiş
css/style.css         Bütün sayfaların ortak stil dosyası
css/fontlar.css       Yazı tiplerinin @font-face tanımları
js/ortak.js           Her sayfada çalışan ortak fonksiyonlar
js/hesapla.js         Hesapla sayfasının mantığı
js/liste.js           İstek Listesi sayfasının mantığı
img/                  Logo, kategori ikonları, örnek fiş, el çizimi (SVG), video posteri (PNG)
media/                fis-video.mp4 ve üç ses efekti (.wav)
fonts/                Archivo, IBM Plex Mono ve Caveat (.woff2), fontları Google Fonts'dan edindim.


 ŞARTLARI NASIL KARŞILADIM?

-Tutarlılık: Dört sayfanın tamamında aynı üst menüyü, alt bilgiyi, renkleri ve fontları kullandım. Hangi sayfada olduğum menüden anlaşılabiliyor. Aktif sayfa koyu renkle işaretleniyor (aria-current="page").
-Görsel kullanımı: <img> etiketiyle SVG formatındaki logoyu, kategori ikonlarını, örnek fişi ve yapımcı notunda kullandığım el çizimini ekledim.
-Video: Ana sayfada yazıcıdan fiş çıkmasını gösteren kısa bir döngü videosu var. Bunu <video autoplay muted loop> ile çalıştırdım.
-Ses: Üç farklı ses efekti ekledim. Fiş basılırken yazıcı, listeye ürün eklerken kasa, fişi keserken makas sesi geliyor. Rehber sayfasında <audio controls> ile ayrı ayrı dinlenebiliyorlar. Ayrıca üst menüden sesleri tamamen kapatmak mümkün.
-Tablo: İstek Listesi sayfasında <table>, <thead>, <tbody> ve <caption> kullanarak ana tabloyu oluşturdum. Rehber sayfasında da terimler ve kararlar için tablolar bulunuyor.
-Çerçeve: Rehber sayfasında ornek-fis.html dosyasını göstermek için <iframe> kullandım. Hesaplama formundaki alanları gruplandırmak için de <fieldset> ve <legend> etiketlerinden yararlandım.
-Form: Hesapla sayfasında metin, sayı, select, range ve area alanlarından oluşan bir form var. Alanların doğrulamasını JavaScript ile yapıyorum.

 CSS

Bütün sayfalarda aynı görünümü koruyabilmek için tek bir style.css dosyası kullandım. Renkleri, fontları ve ölçüleri :root içerisinde değişken olarak tanımladım (--kagit, --murekkep, --muhur gibi). Böylece bir rengi değiştirdiğimde bütün siteye aynı anda uygulanıyor.

- Görsel tasarımın çıkış noktası klasik kasa fişleri. Krem zemin, mürekkep siyahı, mühür kırmızısı ve kesik çizgili ayraçlar kullandım. Fiş görünümünü her yere uygulamak yerine sadece sonuç kartında kullandım. Böylece konseptin arayüzü boğmasını engelledim.
- Menü ve butonların yerleşiminde Flexbox, sayfa düzenlerinde ve form sütunlarında CSS Grid kullandım.
- Fişin altındaki tırtıklı kenarı CSS mask ve conic-gradient ile oluşturdum.
- Medya sorguları sayesinde mobil ekranda sütunlar alt alta geçiyor.
- @media print ile yazdırma sırasında yalnızca fişin çıkmasını sağladım.
- Animasyonları minimumda tuttum. Sadece mühür inerken kısa bir @keyframes animasyonu var. Kullanıcı prefers-reduced-motion ayarını açmışsa bu animasyon da devre dışı kalıyor.
- Fontları fonts/ klasöründe sakladım. Bu sayede internet bağlantısı olmasa da yazı tipleri aynı şekilde görüntüleniyor.

 JAVASCRIPT

# ortak.js

Her sayfada tekrar tekrar aynı kodları yazmamak için ortak fonksiyonları bu dosyada topladım.

- localStorage üzerinden veri okuma ve yazma fonksiyonları bulunuyor. Verileri JSON.stringify ve JSON.parse ile saklıyorum. Gizli mod gibi durumlarda hata oluşmaması için işlemleri try/catch içerisinde yaptım.
- Intl.NumberFormat("tr-TR") kullanarak fiyatları ₺ simgesiyle ve sayıları Türkçe sayı formatında gösteriyorum.
- hesapla(): Projenin asıl hesaplama fonksiyonu. Hem Hesapla sayfasında hem de İstek Listesi'ndeki örnek verilerde aynı fonksiyon kullanılıyor.
- sesCal(): İlgili <audio> öğesini baştan oynatıyor. Sesler kapalıysa çalışmıyor.
- bildir(): Ekranın altında kısa süre görünen bilgilendirme kutusunu oluşturuyor.
- kacis(): Kullanıcının girdiği metni HTML'e aktarmadan önce özel karakterleri temizliyor. Böylece XSS saldırılarına karşı önlem almış oluyorum.
- Ayrıca ses açma/kapatma düğmesi ve alt bilgide görünen toplam fiş sayacı da burada yönetiliyor.

Hesaplama mantığı şu şekilde:


toplam kullanım = haftalık kullanım × 52 × ömür
kullanım başı   = fiyat ÷ toplam kullanım
iş saati        = fiyat ÷ saatlik kazanç

değer puanı = %45 kullanım puanı
            + %35 ihtiyaç puanı
            + %20 yük puanı


Kullanım ve yük puanlarını logaritmik ölçek kullanarak 0–100 aralığına dönüştürüyorum.

Sonuçlar şu şekilde sınıflandırılıyor:

- 65 ve üzeri: AL
- 40–64 arası: BEKLE
- 40'ın altı: FİŞİNİ KES!

Burada önemli bir istisna var: Kullanıcı ihtiyaç seviyesini "hiç yok" olarak seçerse puanı ne olursa olsun site AL kararı vermiyor.

# hesapla.js

Bu dosya Hesapla sayfasındaki formun ve hesaplama sonucunun yönetiminden sorumlu.

- Sunucu kullanmadığım için formun normal gönderimini preventDefault() ile durduruyorum. Bütün işlemleri JavaScript tarafında gerçekleştiriyorum.
- Her form alanının kendine ait bir doğrulama kuralı var. Hatalı giriş yapıldığında alanın altında açıklama çıkıyor ve alan kırmızıya dönüyor. Kullanıcı hatayı düzelttiğinde uyarı da kayboluyor.
- Hesaplama sonucundaki fişi template literal kullanarak HTML olarak oluşturuyor ve innerHTML ile sayfaya ekliyorum.
- "Bu parayla ne olurdu?" bölümündeki birimleri kullanıcı değiştirebiliyor. Bu değerleri localStorage'da saklıyorum çünkü fiyatlar sürekli değişebiliyor.
- Saatlik kazanç bilgisi bir kez girildikten sonra hatırlanıyor.
- URLSearchParams ile URL'deki ?id= parametresini okuyorum. Böylece İstek Listesi'nden "Yeniden hesapla" seçildiğinde form ilgili ürünün bilgileriyle otomatik dolduruluyor.
- "İstek listesine ekle" ve "Fişini kes" işlemleri ürün kaydı oluşturuyor. Sonucu BEKLE olan ürünlere 24 saatlik bir kilit ekledim.
- Yazdırma işlemi için window.print() kullanıyorum.

# liste.js

İstek Listesi sayfasındaki tabloyu ve ürün kayıtlarını yönetiyor.

- Kayıtları localStorage'dan okuyup map().join("") kullanarak tablo satırlarına dönüştürüyorum.
- Üst taraftaki sayaçları (düşünüyorum, harcanan, cepte kalan, kurtarılan iş saati) filter() ve reduce() fonksiyonlarıyla hesaplıyorum.
- Ürünleri durumlarına göre filtrelemek mümkün. Ayrıca sort() ile yeni eklenenlere, puana, fiyata ve iş saatine göre sıralama yapılabiliyor.
- Tablo satırlarındaki butonları yönetmek için event delegation kullandım. Her butona ayrı ayrı dinleyici eklemek yerine tbody üzerinde tek bir click dinleyicisi var. Hangi butona basıldığını data-islem ve data-id niteliklerinden anlıyorum.
- Kilitli ürünlerde "Aldım" butonu pasif durumda kalıyor ve kilidin bitmesine kalan süre gösteriliyor. Bu süre setInterval ile her dakika güncelleniyor.
- "Listeyi temizle" işlemi için doğrudan açılır pencere kullanmak yerine iki tıklamayla onay mekanizması oluşturdum.
- Liste boş olduğunda "Örnek verilerle dene" butonu çıkıyor. Buna basıldığında tablo hazır örnek ürünlerle dolduruluyor. Özellikle projeyi tanıtırken ve sunum sırasında işe yarıyor.

 MEDYA

- Görseller: Logo, kategori ikonları, örnek fiş ve el çizimi SVG formatında. Vektörel oldukları için farklı boyutlarda kalite kaybı yaşamıyorlar ve dosya boyutları oldukça küçük.
- Video: fis-video.mp4 ve video posteri Python (Pillow) ile kare kare çizildi. Daha sonra FFmpeg kullanarak H.264 formatında videoya dönüştürüldü.
- Sesler: Python (NumPy) ile sentezlendi. Yazıcı sesi için kısa gürültü darbeleri, kasa sesi için çekmece sesi ve zil tonları, makas içinse iki kısa şık-şık sesi oluşturdum. Üç ses de proje için özel olarak üretildi, dolayısıyla telif sorunu bulunmuyor.

 ERİŞİLEBİLİRLİK

- Sayfaların dilini lang="tr" olarak belirledim ve görsellerin tamamına alt metin ekledim.
- Form alanlarını <label for="..."> ile ilgili giriş alanlarına bağladım.
- Site klavyeyle gezilebiliyor. Bir alana odaklanıldığında bunu belli eden görünür bir çerçeve çıkıyor.
- Hesaplama sonucu aria-live="polite" kullanılarak ekran okuyuculara duyuruluyor.
- viewport meta etiketi ve medya sorguları sayesinde site mobil cihazlara da uyumlu.

 SÜRÜM GEÇMİŞİ (Bu kısmı sitenin içerisine de ekledim.)


23.11.2026   Değer Mi? v1.0: Site temel işlevini yerine getirebiliyor.
24.11.2026   Ana sayfaya döngü videosu eklendi.
26.11.2026   Ses efektleri eklendi.
27.11.2026   İsim "Değer Mi?" iken "Fişini Kes!" oldu; arayüz buna göre güncellendi.

Sırada       Belki karanlık mod?


Site hala geliştirme aşamasında. Eklemek istediğim ve üzerinde çalıştığım şeyler var. Ancak bu sürümü versiyon 1.0 için tam sürüm olarak nitelendirmekte sakınca görmüyorum.
Kolay gelsin hocam.

— Serdar Alp Sancak