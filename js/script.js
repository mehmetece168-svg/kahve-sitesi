// === SAYFA YÜKLENDİĞİNDE BAŞLAT ===
document.addEventListener("DOMContentLoaded", () => {
    const kayitliTema = localStorage.getItem("maviDalgaTema") || "acik";
    temaUygula(kayitliTema);

    aktifMenuyuIsaretle();
    arayuzuGuncelle();
    abonelikDurumunuGuncelle();
    favoriArayuzunuSenkronizeEt();
    sepetiGuncelle();
    siparisGecmisiniGuncelle();
    setInterval(siparisGecmisiniGuncelle, 3000);
});

// === AKTİF MENÜ LİNKİNİ OTOMATİK İŞARETLE ===
function aktifMenuyuIsaretle() {
    const yol = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-menu a").forEach(link => {
        const href = link.getAttribute("href");
        link.classList.toggle("aktif", href === yol);
    });
}

// === MOBİL HAMBURGER MENÜ ===
function mobilMenuToggle() {
    const nav = document.getElementById("anaNavMenu");
    if (nav) nav.classList.toggle("mobil-acik");
}

// === KARANLIK / AYDINLIK TEMA ===
function temaUygula(tema) {
    const btn = document.getElementById("temaDegistirBtn");
    if (tema === "koyu") {
        document.body.classList.add("dark-mode");
        if (btn) btn.innerText = "☀️";
    } else {
        document.body.classList.remove("dark-mode");
        if (btn) btn.innerText = "🌙";
    }
}

function temaDegistir() {
    const koyuMu = document.body.classList.contains("dark-mode");
    const yeniTema = koyuMu ? "acik" : "koyu";
    localStorage.setItem("maviDalgaTema", yeniTema);
    temaUygula(yeniTema);
}

// === MASA REZERVASYON MODALI & FORM DOĞRULAMA ===
function rezervasyonModalAc() {
    const modal = document.getElementById("rezervasyonModal");
    if (!modal) return;

    const tarihInput = document.getElementById("rezTarih");
    if (tarihInput && !tarihInput.value) {
        const bugun = new Date().toISOString().split("T")[0];
        tarihInput.min = bugun;
        tarihInput.value = bugun;
    }

    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    if (kullanici && document.getElementById("rezAdSoyad") && !document.getElementById("rezAdSoyad").value) {
        document.getElementById("rezAdSoyad").value = kullanici.ad || "";
    }

    modal.style.display = "flex";
}

function rezervasyonModalKapat() {
    const modal = document.getElementById("rezervasyonModal");
    if (modal) modal.style.display = "none";
}

function rezervasyonKaydet(e) {
    e.preventDefault();
    const ad = document.getElementById("rezAdSoyad").value.trim();
    const tarih = document.getElementById("rezTarih").value;
    const saat = document.getElementById("rezSaat").value;
    const kisi = document.getElementById("rezKisi").value;
    const konum = document.getElementById("rezKonum").value;
    const tel = document.getElementById("rezTelefon").value.trim();
    const hataEl = document.getElementById("rezHataMesaj");

    if (ad.length < 3) {
        if (hataEl) hataEl.innerText = "Lütfen geçerli bir Ad Soyad giriniz (en az 3 karakter).";
        return;
    }
    if (tel.replace(/\D/g, "").length < 10) {
        if (hataEl) hataEl.innerText = "Lütfen 10 veya 11 haneli geçerli bir telefon numarası giriniz.";
        return;
    }
    if (hataEl) hataEl.innerText = "";

    const rezervasyonlar = JSON.parse(localStorage.getItem("maviDalgaRezervasyonlar") || "[]");
    rezervasyonlar.unshift({ ad, tarih, saat, kisi, konum, tel, olusturma: Date.now() });
    localStorage.setItem("maviDalgaRezervasyonlar", JSON.stringify(rezervasyonlar));

    document.getElementById("rezervasyonForm").reset();
    rezervasyonModalKapat();
    alert(`Rezervasyonunuz Onaylandı!\n\nSayın ${ad}, ${tarih} tarihinde saat ${saat} için ${kisi} (${konum}) masanız ayrılmıştır.`);
}

const rezTelInput = document.getElementById("rezTelefon");
if (rezTelInput) {
    rezTelInput.addEventListener("input", (e) => {
        let val = e.target.value.replace(/\D/g, "").substring(0, 11);
        let formatli = "";
        if (val.length > 0) formatli = val.substring(0, 4);
        if (val.length >= 5) formatli += " " + val.substring(4, 7);
        if (val.length >= 8) formatli += " " + val.substring(7, 9);
        if (val.length >= 10) formatli += " " + val.substring(9, 11);
        e.target.value = formatli;
    });
}

// === YUKARI ÇIK BUTONU ===
const yukariBtn = document.getElementById("yukariCikBtn");
if (yukariBtn) {
    window.addEventListener("scroll", () => {
        yukariBtn.classList.toggle("goster", window.scrollY > 300);
    });
    yukariBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// === KAYDIRMA ANİMASYONU ===
const animasyonKutulari = document.querySelectorAll(".animasyon-kutu");
if (animasyonKutulari.length > 0) {
    const animasyonGozlemcisi = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle("gorundu", entry.isIntersecting);
        });
    }, { threshold: 0.1 });
    animasyonKutulari.forEach(kutu => animasyonGozlemcisi.observe(kutu));
}

// === MENÜ FİLTRELEME (SADECE MENU.HTML'DE ÇALIŞIR) ===
const filtreButonlari = document.querySelectorAll(".filtre-btn");
const urunKartlari = document.querySelectorAll(".urun-kart");

filtreButonlari.forEach(buton => {
    buton.addEventListener("click", () => {
        filtreButonlari.forEach(b => b.classList.remove("aktif"));
        buton.classList.add("aktif");

        const secilenFiltre = buton.getAttribute("data-filtre");
        const favoriler = favorileriGetir();

        urunKartlari.forEach(kart => {
            kart.classList.remove("kart-gelisi");
            const kartKategori = kart.getAttribute("data-kategori");
            const urunAd = kart.querySelector(".urun-bilgi h3").innerText.trim();

            const gosterilsinMi =
                secilenFiltre === "hepsi" ||
                (secilenFiltre === "favori" && favoriler.some(f => f.ad === urunAd)) ||
                kartKategori === secilenFiltre;

            if (gosterilsinMi) {
                kart.classList.remove("gizle");
                void kart.offsetWidth;
                kart.classList.add("kart-gelisi");
            } else {
                kart.classList.add("gizle");
            }
        });
    });
});

// === FAVORİ KAHVELER SİSTEMİ ===
function favorileriGetir() {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    if (kullanici && Array.isArray(kullanici.favoriler)) return kullanici.favoriler;
    return JSON.parse(localStorage.getItem("maviDalgaFavoriler") || "[]");
}

function favorileriKaydet(liste) {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    if (kullanici) {
        kullanici.favoriler = liste;
        localStorage.setItem("maviDalgaUye", JSON.stringify(kullanici));
    }
    localStorage.setItem("maviDalgaFavoriler", JSON.stringify(liste));
    favoriArayuzunuSenkronizeEt();
}

function favoriDegistir(event, btn) {
    event.stopPropagation();
    const kart = btn.closest(".urun-kart");
    if (!kart) return;

    const ad = kart.querySelector(".urun-bilgi h3").innerText.trim();
    const fiyat = parseInt(kart.querySelector(".urun-fiyat").innerText.replace(/[^0-9]/g, "")) || 0;
    const gorsel = kart.querySelector(".urun-gorsel img").getAttribute("src");
    const kategori = kart.getAttribute("data-kategori");

    let favoriler = favorileriGetir();
    const mevcutIndex = favoriler.findIndex(f => f.ad === ad);

    if (mevcutIndex > -1) {
        favoriler.splice(mevcutIndex, 1);
    } else {
        favoriler.push({ ad, fiyat, gorsel, kategori });
    }
    favorileriKaydet(favoriler);
}

function favoriArayuzunuSenkronizeEt() {
    const favoriler = favorileriGetir();

    document.querySelectorAll(".urun-kart").forEach(kart => {
        const ad = kart.querySelector(".urun-bilgi h3").innerText.trim();
        const kalpBtn = kart.querySelector(".favori-kalp-btn");
        if (!kalpBtn) return;

        const favoriMi = favoriler.some(f => f.ad === ad);
        kalpBtn.innerText = favoriMi ? "♥" : "♡";
        kalpBtn.classList.toggle("aktif", favoriMi);
    });

    const profilFavListe = document.getElementById("profilFavoriListesi");
    const favSayacRozet = document.getElementById("favoriSayisiRozet");
    if (favSayacRozet) favSayacRozet.innerText = `${favoriler.length} Favori`;

    if (profilFavListe) {
        if (favoriler.length === 0) {
            profilFavListe.innerHTML = `<p class="bos-siparis-mesaj">Henüz favori ürün eklemediniz.</p>`;
        } else {
            profilFavListe.innerHTML = favoriler.map(f => `
                <div class="profil-favori-kart">
                    <img src="${f.gorsel}" alt="${f.ad}">
                    <div class="profil-favori-bilgi">
                        <strong>${f.ad}</strong>
                        <span>${f.fiyat} ₺</span>
                    </div>
                    <button type="button" class="hizli-sepet-btn" onclick="favoridenSepeteEkle('${f.ad.replace(/'/g, "\\'")}')">
                        + Sepete At
                    </button>
                </div>
            `).join("");
        }
    }
}

function favoridenSepeteEkle(urunAdi) {
    const favoriler = favorileriGetir();
    const urun = favoriler.find(f => f.ad === urunAdi);
    if (!urun) return;

    const isKahve = urun.kategori === "sicak" || urun.kategori === "soguk";
    const tercihMetni = isKahve ? "Gel-Al • Küçük • Normal Süt" : "Gel-Al";

    const mevcutIndex = sepet.findIndex(item => item.ad === urun.ad && item.tercih === tercihMetni && !item.not);
    if (mevcutIndex > -1) {
        sepet[mevcutIndex].adet += 1;
    } else {
        sepet.push({ ad: urun.ad, gorsel: urun.gorsel, fiyat: urun.fiyat, tercih: tercihMetni, not: "", adet: 1 });
    }

    uyelikModalKapat();
    sepetiGuncelle();
    sepetiAc();
}

// === ÜRÜN DETAY & KİŞİSELLEŞTİRME MODALI (MENU.HTML) ===
const siparisModal = document.getElementById("siparisModal");
const modalKapatBtn = document.getElementById("modalKapatBtn");
const modalUrunGorsel = document.getElementById("modalUrunGorsel");
const modalUrunBaslik = document.getElementById("modalUrunBaslik");
const modalUrunAciklama = document.getElementById("modalUrunAciklama");
const modalUrunFiyat = document.getElementById("modalUrunFiyat");
const modalKategoriRozet = document.getElementById("modalKategoriRozet");
const secimButonlari = document.querySelectorAll(".secim-btn");
const boyutButonlari = document.querySelectorAll(".boyut-btn");
const sutButonlari = document.querySelectorAll(".sut-btn");
const kahveOzellestirmeAlani = document.getElementById("kahveOzellestirmeAlani");
const siparisTamamlaBtn = document.getElementById("siparisTamamlaBtn");
const siparisNotu = document.getElementById("siparisNotu");

let secilenTeslimatTipi = "gel-al";
let aktifUrunTabanFiyat = 0;
let aktifUrunKategori = "sicak";
let secilenBoyut = { ad: "Küçük", ek: 0 };
let secilenSut = { ad: "Normal Süt", ek: 0 };

function modalFiyatiGuncelle() {
    if (!modalUrunFiyat) return;
    modalUrunFiyat.innerText = `${aktifUrunTabanFiyat + secilenBoyut.ek + secilenSut.ek} ₺`;
}

if (siparisModal) {
    document.querySelectorAll(".urun-kart").forEach(kart => {
        kart.addEventListener("click", () => {
            const gorsel = kart.querySelector(".urun-gorsel img").getAttribute("src");
            const baslik = kart.querySelector(".urun-bilgi h3").innerText;
            const aciklama = kart.querySelector(".urun-bilgi p").innerText;
            const fiyatMetin = kart.querySelector(".urun-fiyat").innerText;
            const kategori = kart.getAttribute("data-kategori");

            aktifUrunTabanFiyat = parseInt(fiyatMetin.replace(/[^0-9]/g, "")) || 0;
            aktifUrunKategori = kategori;

            secilenBoyut = { ad: "Küçük", ek: 0 };
            secilenSut = { ad: "Normal Süt", ek: 0 };
            boyutButonlari.forEach((b, idx) => b.classList.toggle("aktif", idx === 0));
            sutButonlari.forEach((b, idx) => b.classList.toggle("aktif", idx === 0));

            if (kahveOzellestirmeAlani) {
                kahveOzellestirmeAlani.style.display = (kategori === "sicak" || kategori === "soguk") ? "block" : "none";
            }

            modalUrunGorsel.src = gorsel;
            modalUrunBaslik.innerText = baslik;
            modalUrunAciklama.innerText = aciklama;
            modalKategoriRozet.innerText = kategori === "sicak" ? "Sıcak Kahve" : (kategori === "soguk" ? "Soğuk Kahve" : "Fırından Taze");

            modalFiyatiGuncelle();
            siparisNotu.value = "";
            siparisModal.classList.add("acik");
        });
    });

    boyutButonlari.forEach(btn => {
        btn.addEventListener("click", () => {
            boyutButonlari.forEach(b => b.classList.remove("aktif"));
            btn.classList.add("aktif");
            secilenBoyut = { ad: btn.getAttribute("data-boyut"), ek: parseInt(btn.getAttribute("data-ek")) || 0 };
            modalFiyatiGuncelle();
        });
    });

    sutButonlari.forEach(btn => {
        btn.addEventListener("click", () => {
            sutButonlari.forEach(b => b.classList.remove("aktif"));
            btn.classList.add("aktif");
            secilenSut = { ad: btn.getAttribute("data-sut"), ek: parseInt(btn.getAttribute("data-ek")) || 0 };
            modalFiyatiGuncelle();
        });
    });

    if (modalKapatBtn) modalKapatBtn.addEventListener("click", () => siparisModal.classList.remove("acik"));
    siparisModal.addEventListener("click", (e) => {
        if (e.target === siparisModal) siparisModal.classList.remove("acik");
    });

    secimButonlari.forEach(btn => {
        btn.addEventListener("click", () => {
            secimButonlari.forEach(b => b.classList.remove("aktif"));
            btn.classList.add("aktif");
            secilenTeslimatTipi = btn.getAttribute("data-tip");
        });
    });
}

// === CANLI ARAMA PANELİ (TÜM SAYFALARDA ÇALIŞIR) ===
const TUM_URUNLER_KATALOG = [
    { ad: "Kadife Flat White", fiyat: "120 ₺", gorsel: "images/8.avif", aciklama: "Çift shot ristretto ve mikro köpüklü sütün ipeksi dengesi." },
    { ad: "18 Saat Cold Brew", fiyat: "140 ₺", gorsel: "images/7.avif", aciklama: "Yavaş damlatma yöntemiyle asiditesi kırılmış, çikolata notalı ferahlık." },
    { ad: "Tuzlu Karamel Latte", fiyat: "130 ₺", gorsel: "images/10.avif", aciklama: "Deniz tuzu esintisi ve ev yapımı karamel sosuyla tatlandırılmış yumuşak içim." },
    { ad: "Fransız Kruvasanı", fiyat: "95 ₺", gorsel: "images/9.avif", aciklama: "Hakiki tereyağı ile kat kat açılmış, dışı çıtır içi yumuşacık lezzet." },
    { ad: "Buzlu Deniz Americano", fiyat: "110 ₺", gorsel: "images/6.avif", aciklama: "Taze çekilmiş espresso ve buz gibi kaynak suyuyla saf kahve tutkusu." },
    { ad: "San Sebastian", fiyat: "160 ₺", gorsel: "images/11.avif", aciklama: "Karamelize edilmiş üst katman ve akışkan kremsi doku." },
    { ad: "V60 El Demleme", fiyat: "115 ₺", gorsel: "images/12.avif", aciklama: "Etiyopya Yirgacheffe çekirdeklerinden çiçeksi ve narenciye notalı deneyim." },
    { ad: "İspanyol Cortado", fiyat: "105 ₺", gorsel: "images/13.avif", aciklama: "Eşit oranda yoğun espresso ve sıcak süt." },
    { ad: "Buzlu Vanilya Latte", fiyat: "135 ₺", gorsel: "images/14.avif", aciklama: "Gerçek Madagaskar vanilyası, taze espresso ve bol buzlu süt." },
    { ad: "Klasik Affogato", fiyat: "145 ₺", gorsel: "images/15.avif", aciklama: "Bir top dondurma üzerine dökülen taze sıcak duble espresso." },
    { ad: "Ekşi Mayalı Avokado Tost", fiyat: "175 ₺", gorsel: "images/16.avif", aciklama: "Ekşi mayalı ekmek üzerinde ezilmiş avokado ve zeytinyağı." },
    { ad: "Belçika Çikolatalı Cookie", fiyat: "85 ₺", gorsel: "images/17.avif", aciklama: "İri Belçika çikolatası parçacıklı fırın lezzeti." }
];

const aramaAcBtn = document.getElementById("aramaAcBtn");
const aramaKapatBtn = document.getElementById("aramaKapatBtn");
const yanAramaPaneli = document.getElementById("yanAramaPaneli");
const yanAramaOverlay = document.getElementById("yanAramaOverlay");
const yanAramaInput = document.getElementById("yanAramaInput");
const aramaOnerilerKutusu = document.getElementById("aramaOnerilerKutusu");
const canliAramaSonuclari = document.getElementById("canliAramaSonuclari");

function aramaPaneliniAc() {
    if (!yanAramaPaneli) return;
    yanAramaPaneli.classList.add("aktif");
    yanAramaOverlay.classList.add("aktif");
    setTimeout(() => yanAramaInput && yanAramaInput.focus(), 300);
}

function aramaPaneliniKapat() {
    if (!yanAramaPaneli) return;
    yanAramaPaneli.classList.remove("aktif");
    yanAramaOverlay.classList.remove("aktif");
    if (yanAramaInput) yanAramaInput.value = "";
    if (canliAramaSonuclari) canliAramaSonuclari.style.display = "none";
    if (aramaOnerilerKutusu) aramaOnerilerKutusu.style.display = "block";
}

if (aramaAcBtn) aramaAcBtn.addEventListener("click", aramaPaneliniAc);
if (aramaKapatBtn) aramaKapatBtn.addEventListener("click", aramaPaneliniKapat);
if (yanAramaOverlay) yanAramaOverlay.addEventListener("click", aramaPaneliniKapat);

if (yanAramaInput) {
    yanAramaInput.addEventListener("input", () => {
        const aranan = yanAramaInput.value.trim().toLowerCase();
        if (aranan.length === 0) {
            aramaOnerilerKutusu.style.display = "block";
            canliAramaSonuclari.style.display = "none";
            return;
        }

        aramaOnerilerKutusu.style.display = "none";
        canliAramaSonuclari.style.display = "flex";
        canliAramaSonuclari.innerHTML = "";

        const eslesenler = TUM_URUNLER_KATALOG.filter(u =>
            u.ad.toLowerCase().includes(aranan) || u.aciklama.toLowerCase().includes(aranan)
        );

        if (eslesenler.length === 0) {
            canliAramaSonuclari.innerHTML = '<p style="color:#627d98; font-size:0.9rem; padding:10px;">Aradığınız lezzet bulunamadı.</p>';
            return;
        }

        eslesenler.forEach(urun => {
            const item = document.createElement("div");
            item.className = "sonuc-ogesi";
            item.innerHTML = `
                <img src="${urun.gorsel}" alt="${urun.ad}">
                <div class="sonuc-ogesi-bilgi">
                    <h5>${urun.ad}</h5>
                    <span>${urun.fiyat}</span>
                </div>
            `;
            item.addEventListener("click", () => {
                aramaPaneliniKapat();
                const mevcutKart = Array.from(document.querySelectorAll(".urun-kart")).find(
                    k => k.querySelector(".urun-bilgi h3").innerText.trim() === urun.ad
                );
                if (mevcutKart) {
                    mevcutKart.click();
                } else {
                    window.location.href = "menu.html";
                }
            });
            canliAramaSonuclari.appendChild(item);
        });
    });
}

document.querySelectorAll(".oneri-etiket").forEach(etiket => {
    etiket.addEventListener("click", () => {
        if (!yanAramaInput) return;
        yanAramaInput.value = etiket.innerText;
        yanAramaInput.dispatchEvent(new Event("input"));
    });
});

// === KALICI SEPET YÖNETİMİ (SAYFALAR ARASI KORUNUR) ===
let sepet = JSON.parse(localStorage.getItem("maviDalgaSepet") || "[]");

const sepetAcBtn = document.getElementById("sepetAcBtn");
const sepetKapatBtn = document.getElementById("sepetKapatBtn");
const sepetPaneli = document.getElementById("sepetPaneli");
const sepetOverlay = document.getElementById("sepetOverlay");
const sepetSayac = document.getElementById("sepetSayac");
const sepetOzetSayi = document.getElementById("sepetOzetSayi");
const sepetBosMesaj = document.getElementById("sepetBosMesaj");
const sepetUrunListesi = document.getElementById("sepetUrunListesi");
const sepetAltAlani = document.getElementById("sepetAltAlani");
const sepetToplamTutar = document.getElementById("sepetToplamTutar");
const sepetSiparisiTamamlaBtn = document.getElementById("sepetSiparisiTamamlaBtn");

function sepetiAc() {
    if (!sepetPaneli) return;
    sepetPaneli.classList.add("aktif");
    sepetOverlay.classList.add("aktif");
}

function sepetiKapat() {
    if (!sepetPaneli) return;
    sepetPaneli.classList.remove("aktif");
    sepetOverlay.classList.remove("aktif");
}

if (sepetAcBtn) sepetAcBtn.addEventListener("click", sepetiAc);
if (sepetKapatBtn) sepetKapatBtn.addEventListener("click", sepetiKapat);
if (sepetOverlay) sepetOverlay.addEventListener("click", sepetiKapat);

function sepetiGuncelle() {
    localStorage.setItem("maviDalgaSepet", JSON.stringify(sepet));
    if (!sepetSayac) return;

    const toplamAdet = sepet.reduce((sum, item) => sum + item.adet, 0);
    sepetSayac.innerText = toplamAdet;
    if (sepetOzetSayi) sepetOzetSayi.innerText = `${toplamAdet} Ürün`;

    if (sepet.length === 0) {
        if (sepetBosMesaj) sepetBosMesaj.style.display = "block";
        if (sepetUrunListesi) sepetUrunListesi.innerHTML = "";
        if (sepetAltAlani) sepetAltAlani.style.display = "none";
        return;
    }

    if (sepetBosMesaj) sepetBosMesaj.style.display = "none";
    if (sepetAltAlani) sepetAltAlani.style.display = "block";
    if (sepetUrunListesi) sepetUrunListesi.innerHTML = "";

    let toplamTutar = 0;

    sepet.forEach((urun, index) => {
        toplamTutar += urun.fiyat * urun.adet;

        const oge = document.createElement("div");
        oge.className = "sepet-oge";
        oge.innerHTML = `
            <div class="sepet-oge-sol">
                <img src="${urun.gorsel}" alt="${urun.ad}">
                <div class="sepet-oge-bilgi">
                    <h5>${urun.ad}</h5>
                    <small>${urun.tercih} ${urun.not ? "| " + urun.not : ""}</small>
                    <div class="sepet-oge-fiyat">${urun.fiyat * urun.adet} ₺</div>
                </div>
            </div>
            <div class="sepet-oge-sayac">
                <button class="adet-btn" onclick="adetDegistir(${index}, -1)">-</button>
                <span class="adet-sayi">${urun.adet}</span>
                <button class="adet-btn" onclick="adetDegistir(${index}, 1)">+</button>
            </div>
        `;
        sepetUrunListesi.appendChild(oge);
    });

    if (sepetToplamTutar) sepetToplamTutar.innerText = `${toplamTutar} ₺`;
}

window.adetDegistir = function(index, degisim) {
    sepet[index].adet += degisim;
    if (sepet[index].adet <= 0) sepet.splice(index, 1);
    sepetiGuncelle();
};

if (siparisTamamlaBtn) {
    siparisTamamlaBtn.onclick = function() {
        const baslik = modalUrunBaslik.innerText;
        const gorsel = modalUrunGorsel.src;
        const fiyatSayi = parseInt(modalUrunFiyat.innerText.replace(/[^0-9]/g, "")) || 0;
        const teslimat = secilenTeslimatTipi === "gel-al" ? "Gel-Al" : "Adrese Teslimat";
        const notMetni = siparisNotu.value.trim();

        let tercihDetay = teslimat;
        if (aktifUrunKategori === "sicak" || aktifUrunKategori === "soguk") {
            tercihDetay = `${teslimat} • ${secilenBoyut.ad} • ${secilenSut.ad}`;
        }

        const mevcutIndex = sepet.findIndex(item => item.ad === baslik && item.tercih === tercihDetay && item.not === notMetni);
        if (mevcutIndex > -1) {
            sepet[mevcutIndex].adet += 1;
        } else {
            sepet.push({ ad: baslik, gorsel, fiyat: fiyatSayi, tercih: tercihDetay, not: notMetni, adet: 1 });
        }

        siparisModal.classList.remove("acik");
        sepetiGuncelle();
        sepetiAc();
    };
}

// === CHECKOUT, KUPON KODU & SADAKAT ===
const checkoutModalOverlay = document.getElementById("checkoutModalOverlay");
const checkoutKapatBtn = document.getElementById("checkoutKapatBtn");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutToplamGosterim = document.getElementById("checkoutToplamGosterim");
const siparisOnayOverlay = document.getElementById("siparisOnayOverlay");
const siparisBasariKapatBtn = document.getElementById("siparisBasariKapatBtn");

let hamSepetTutari = 0;
let aktifKupon = null;
let puanKullanilacakMi = false;
let bedavaKahveKullanilacakMi = false;

const GECERLI_KUPONLAR = {
    "DALGA10": { tip: "yuzde", deger: 10, aciklama: "%10 indirim uygulandı!" },
    "HOSGELDIN20": { tip: "yuzde", deger: 20, aciklama: "%20 hoş geldin indirimi uygulandı!" },
    "KAHVE50": { tip: "sabit", deger: 50, aciklama: "50 ₺ kupon indirimi uygulandı!" }
};

function kuponUygula() {
    const input = document.getElementById("kuponInput");
    const mesajEl = document.getElementById("kuponMesajText");
    if (!input || !mesajEl) return;

    const kod = input.value.trim().toUpperCase();
    if (!kod) {
        aktifKupon = null;
        mesajEl.innerText = "Lütfen bir kupon kodu giriniz.";
        mesajEl.style.color = "#dc2626";
        checkoutToplamHesapla();
        return;
    }

    if (GECERLI_KUPONLAR[kod]) {
        aktifKupon = { kod, ...GECERLI_KUPONLAR[kod] };
        mesajEl.innerText = `✓ ${kod}: ${aktifKupon.aciklama}`;
        mesajEl.style.color = "#16a34a";
    } else {
        aktifKupon = null;
        mesajEl.innerText = "✕ Geçersiz veya süresi dolmuş kupon kodu.";
        mesajEl.style.color = "#dc2626";
    }
    checkoutToplamHesapla();
}

function checkoutToplamHesapla() {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    if (!checkoutToplamGosterim) return 0;

    let tutar = hamSepetTutari;
    const abonelikSatir = document.getElementById("abonelikIndirimBilgiSatir");

    if (kullanici && kullanici.abonelik && kullanici.abonelik.indirim > 0 && tutar > 0) {
        const aboneIndirim = Math.round(tutar * (kullanici.abonelik.indirim / 100));
        tutar -= aboneIndirim;
        if (abonelikSatir) {
            abonelikSatir.style.display = "block";
            abonelikSatir.innerText = `★ ${kullanici.abonelik.ad} (%${kullanici.abonelik.indirim} indirim): -${aboneIndirim} ₺`;
        }
    } else if (abonelikSatir) {
        abonelikSatir.style.display = "none";
    }

    if (aktifKupon && tutar > 0) {
        tutar -= aktifKupon.tip === "yuzde" ? Math.round(tutar * (aktifKupon.deger / 100)) : aktifKupon.deger;
    }

    bedavaKahveKullanilacakMi = document.getElementById("bedavaKahveKullanCheck")?.checked || false;
    if (bedavaKahveKullanilacakMi) tutar -= 85;

    puanKullanilacakMi = document.getElementById("puanKullanCheck")?.checked || false;
    if (puanKullanilacakMi && kullanici) tutar -= (kullanici.puan || 0);

    if (tutar < 0) tutar = 0;
    checkoutToplamGosterim.innerText = `${tutar} ₺`;
    return tutar;
}

function sadakatSecenekleriniGoster() {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    const kutu = document.getElementById("sadakatKullanimAlani");
    const hediyeDiv = document.getElementById("hediyeKahveSecenek");
    const puanDiv = document.getElementById("puanKullanSecenek");

    const bedavaCheck = document.getElementById("bedavaKahveKullanCheck");
    const puanCheck = document.getElementById("puanKullanCheck");
    if (bedavaCheck) bedavaCheck.checked = false;
    if (puanCheck) puanCheck.checked = false;

    puanKullanilacakMi = false;
    bedavaKahveKullanilacakMi = false;

    if (!kullanici || !kutu) {
        if (kutu) kutu.style.display = "none";
        checkoutToplamHesapla();
        return;
    }

    let goster = false;
    if (kullanici.kahveSayisi >= 5) {
        hediyeDiv.style.display = "block";
        goster = true;
    } else {
        hediyeDiv.style.display = "none";
    }

    if (kullanici.puan > 0) {
        puanDiv.style.display = "block";
        document.getElementById("puanKullanLabel").innerHTML = `🪙 <strong>${kullanici.puan} Çekirdek Puan</strong> kullan (-${kullanici.puan} ₺)`;
        goster = true;
    } else {
        puanDiv.style.display = "none";
    }

    kutu.style.display = goster ? "block" : "none";
    checkoutToplamHesapla();
}

if (sepetSiparisiTamamlaBtn) {
    sepetSiparisiTamamlaBtn.addEventListener("click", () => {
        if (sepet.length === 0) return;

        hamSepetTutari = sepet.reduce((sum, u) => sum + (u.fiyat * u.adet), 0);
        aktifKupon = null;
        const kuponInput = document.getElementById("kuponInput");
        const kuponMesaj = document.getElementById("kuponMesajText");
        if (kuponInput) kuponInput.value = "";
        if (kuponMesaj) kuponMesaj.innerText = "";

        const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
        if (kullanici && document.getElementById("musteriAd") && !document.getElementById("musteriAd").value) {
            document.getElementById("musteriAd").value = kullanici.ad || "";
        }

        sepetiKapat();
        checkoutModalOverlay.classList.add("aktif");
        sadakatSecenekleriniGoster();
    });
}

if (checkoutKapatBtn) checkoutKapatBtn.addEventListener("click", () => checkoutModalOverlay.classList.remove("aktif"));

if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const ad = document.getElementById("musteriAd").value.trim();
        const tel = document.getElementById("musteriTel").value.trim();
        const adres = document.getElementById("musteriAdres").value.trim();

        if (ad.length < 3 || tel.replace(/\D/g, "").length < 10 || adres.length < 5) {
            alert("Lütfen Ad Soyad, geçerli Telefon Numarası ve Teslimat Adresi alanlarını eksiksiz doldurunuz.");
            return;
        }

        const secilenOdeme = document.querySelector('input[name="odemeTipi"]:checked').value;
        const netOdenenTutar = checkoutToplamHesapla();
        const siparisSepetKopyasi = JSON.parse(JSON.stringify(sepet));

        const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
        if (kullanici) {
            if (puanKullanilacakMi) kullanici.puan = 0;

            if (netOdenenTutar > 0) {
                const kazanilanPuan = Math.round(netOdenenTutar * 0.10);
                kullanici.puan = (kullanici.puan || 0) + kazanilanPuan;
            }

            if (bedavaKahveKullanilacakMi) {
                kullanici.kahveSayisi = 0;
            } else if (hamSepetTutari > 0) {
                kullanici.kahveSayisi = Math.min((kullanici.kahveSayisi || 0) + 1, 5);
            }

            const urunOzet = siparisSepetKopyasi.map(u => `${u.adet}x ${u.ad}`).join(", ");
            const simdi = new Date();
            const tarihStr = simdi.toLocaleDateString("tr-TR") + " " + simdi.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
            const siparisKodu = "MD-" + Math.floor(1000 + Math.random() * 9000);

            kullanici.siparisler = kullanici.siparisler || [];
            kullanici.siparisler.unshift({
                id: siparisKodu,
                tarih: tarihStr,
                urunler: urunOzet || "Mavi Dalga Kahve Siparişi",
                kalemler: siparisSepetKopyasi,
                tutar: netOdenenTutar,
                olusturmaZamani: Date.now()
            });

            localStorage.setItem("maviDalgaUye", JSON.stringify(kullanici));
            arayuzuGuncelle();
            siparisGecmisiniGuncelle();
        }

        document.getElementById("onayMusteriAd").innerText = ad;
        document.getElementById("onayOdeme").innerText = secilenOdeme;
        document.getElementById("onayTutar").innerText = `${netOdenenTutar} ₺`;

        checkoutModalOverlay.classList.remove("aktif");
        siparisOnayOverlay.classList.add("aktif");

        puanKullanilacakMi = false;
        bedavaKahveKullanilacakMi = false;
        aktifKupon = null;
        sepet = [];
        sepetiGuncelle();
        checkoutForm.reset();
        odemeKontrol();
    });
}

if (siparisBasariKapatBtn) siparisBasariKapatBtn.addEventListener("click", () => siparisOnayOverlay.classList.remove("aktif"));

const telInput = document.getElementById("musteriTel");
if (telInput) {
    telInput.addEventListener("input", (e) => {
        let val = e.target.value.replace(/\D/g, "").substring(0, 11);
        let formatli = "";
        if (val.length > 0) formatli = val.substring(0, 4);
        if (val.length >= 5) formatli += " " + val.substring(4, 7);
        if (val.length >= 8) formatli += " " + val.substring(7, 9);
        if (val.length >= 10) formatli += " " + val.substring(9, 11);
        e.target.value = formatli;
    });
}

function odemeKontrol() {
    const onlineRadio = document.getElementById("onlineKartRadio");
    const kartAlani = document.getElementById("krediKartiAlani");
    if (onlineRadio && kartAlani) {
        kartAlani.classList.toggle("aktif", onlineRadio.checked);
    }
}

const kartNoEl = document.getElementById("kartNo");
if (kartNoEl) {
    kartNoEl.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
    });
}

const sonKullanmaEl = document.getElementById("sonKullanma");
if (sonKullanmaEl) {
    sonKullanmaEl.addEventListener("input", (e) => {
        let deger = e.target.value.replace(/\D/g, "");
        if (deger.length >= 2) deger = deger.substring(0, 2) + "/" + deger.substring(2, 4);
        e.target.value = deger;
    });
}

// === ÜYELİK & PROFİL SİSTEMİ ===
let aktifMod = "giris";

function uyelikModalAc() {
    const modal = document.getElementById("clubModal");
    if (!modal) return;
    modal.classList.add("acik");
    arayuzuGuncelle();
    favoriArayuzunuSenkronizeEt();
    siparisGecmisiniGuncelle();
}

function uyelikModalKapat() {
    const modal = document.getElementById("clubModal");
    if (modal) modal.classList.remove("acik");
}

function sifreGosterGizle() {
    const sifreInput = document.getElementById("uyeSifre");
    const acikIcon = document.getElementById("gozAcikIcon");
    const kapaliIcon = document.getElementById("gozKapaliIcon");
    if (!sifreInput) return;

    if (sifreInput.type === "password") {
        sifreInput.type = "text";
        acikIcon.style.display = "none";
        kapaliIcon.style.display = "block";
    } else {
        sifreInput.type = "password";
        acikIcon.style.display = "block";
        kapaliIcon.style.display = "none";
    }
}

function sekmeDegistir(mod) {
    aktifMod = mod;
    const baslik = document.getElementById("authBaslik");
    const submitBtn = document.getElementById("authSubmitBtn");
    const gecisMetin = document.getElementById("authGecisMetin");
    const guvenlikAlani = document.getElementById("sifreGuvenlikAlani");

    document.getElementById("girisSekme").classList.toggle("aktif", mod === "giris");
    document.getElementById("kayitSekme").classList.toggle("aktif", mod === "kayit");

    if (mod === "kayit") {
        baslik.innerText = "Mavi Dalga Club'a Katıl";
        submitBtn.innerText = "Üye Ol ve 50 Puan Kazan";
        gecisMetin.innerHTML = `Hesabın var mı? <a href="javascript:void(0)" onclick="sekmeDegistir('giris')">Hemen giriş yap</a>`;
        guvenlikAlani.style.display = "block";
    } else {
        baslik.innerText = "Hoş Geldiniz";
        submitBtn.innerText = "Giriş Yap";
        gecisMetin.innerHTML = `Hesabın yok mu? <a href="javascript:void(0)" onclick="sekmeDegistir('kayit')">Hemen üye ol</a>`;
        guvenlikAlani.style.display = "none";
    }
}

const uyeSifreEl = document.getElementById("uyeSifre");
if (uyeSifreEl) {
    uyeSifreEl.addEventListener("input", function (e) {
        const sifre = e.target.value;
        const bar = document.getElementById("guvenlikBar");
        const durumText = document.getElementById("guvenlikDurumText");
        if (!bar || !durumText) return;

        if (sifre.length === 0) {
            bar.style.width = "0%";
            durumText.innerText = "Şifre gücü: Girilmedi";
            durumText.style.color = "#64748b";
            return;
        }

        let skor = 0;
        if (sifre.length >= 8) skor++;
        if (/[A-Z]/.test(sifre)) skor++;
        if (/[a-z]/.test(sifre)) skor++;
        if (/[0-9]/.test(sifre)) skor++;
        if (/[^A-Za-z0-9]/.test(sifre)) skor++;

        if (skor <= 2) {
            bar.style.width = "33%";
            bar.style.backgroundColor = "#ef4444";
            durumText.innerText = "Zayıf Şifre";
            durumText.style.color = "#ef4444";
        } else if (skor <= 4) {
            bar.style.width = "66%";
            bar.style.backgroundColor = "#eab308";
            durumText.innerText = "Orta Güvenlik";
            durumText.style.color = "#ca8a04";
        } else {
            bar.style.width = "100%";
            bar.style.backgroundColor = "#22c55e";
            durumText.innerText = "Güçlü Şifre";
            durumText.style.color = "#16a34a";
        }
    });
}

function uyelikIslem(e) {
    e.preventDefault();
    const eposta = document.getElementById("uyeEposta").value.trim();
    const adInput = document.getElementById("uyeAdSoyad").value.trim();

    let kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));

    if (aktifMod === "kayit" || !kullanici) {
        const isim = adInput || eposta.split("@")[0];
        kullanici = { ad: isim, eposta, puan: 50, kahveSayisi: 0, favoriler: favorileriGetir(), siparisler: [] };
    } else if (adInput) {
        kullanici.ad = adInput;
    }

    localStorage.setItem("maviDalgaUye", JSON.stringify(kullanici));
    arayuzuGuncelle();
    abonelikDurumunuGuncelle();
    favoriArayuzunuSenkronizeEt();
    siparisGecmisiniGuncelle();
}

function cikisYap() {
    localStorage.removeItem("maviDalgaUye");
    arayuzuGuncelle();
    abonelikDurumunuGuncelle();
}

function arayuzuGuncelle() {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    const uyeAlani = document.getElementById("uyeAlani");
    const authFormAlani = document.getElementById("authFormAlani");
    const profilAlani = document.getElementById("profilAlani");
    if (!uyeAlani) return;

    if (kullanici) {
        uyeAlani.innerHTML = `
            <button class="profil-rozet-btn" onclick="uyelikModalAc()">
                <span>👤 ${kullanici.ad}</span>
                <span class="profil-puan-pill">${kullanici.puan} Puan</span>
            </button>
        `;

        if (authFormAlani) authFormAlani.style.display = "none";
        if (profilAlani) profilAlani.style.display = "block";
        if (document.getElementById("profilAd")) document.getElementById("profilAd").innerText = kullanici.ad;
        if (document.getElementById("profilPuan")) document.getElementById("profilPuan").innerText = kullanici.puan + " Çekirdek Puan";

        const damgaAlani = document.getElementById("kahveDamgalari");
        if (damgaAlani) {
            damgaAlani.innerHTML = "";
            for (let i = 1; i <= 5; i++) {
                damgaAlani.innerHTML += `<div class="damga ${i <= kullanici.kahveSayisi ? "dolu" : ""}">☕</div>`;
            }
        }

        const hediyeText = document.getElementById("hediyeDurumText");
        if (hediyeText) {
            const kalan = 5 - kullanici.kahveSayisi;
            hediyeText.innerText = kalan === 0 ? "Tebrikler! Bir sonraki kahveniz ÜCRETSİZ!" : `6. hediye kahveye ${kalan} kahve kaldı`;
        }
    } else {
        uyeAlani.innerHTML = `<button class="giris-btn" onclick="uyelikModalAc()">Giriş / Üye Ol</button>`;
        if (authFormAlani) authFormAlani.style.display = "block";
        if (profilAlani) profilAlani.style.display = "none";
    }
}

// === PREMIUM ABONELİK & ONLINE ÖDEME ===
let bekleyenPaket = null;

function paketSec(paketAdi, ucret, indirimOrani) {
    let kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));

    if (!kullanici) {
        alert("Abonelik paketi seçmek için önce Mavi Dalga Club'a giriş yapmalı veya üye olmalısınız.");
        uyelikModalAc();
        return;
    }

    if (paketAdi === "standart" || ucret === 0) {
        kullanici.abonelik = null;
        localStorage.setItem("maviDalgaUye", JSON.stringify(kullanici));
        abonelikDurumunuGuncelle();
        arayuzuGuncelle();
        alert("Dalga Standart (Ücretsiz) üyeliğe geçiş yapıldı.");
        return;
    }

    bekleyenPaket = { ad: paketAdi, ucret, indirim: indirimOrani };
    document.getElementById("odemePaketBaslik").innerText = `${paketAdi} Aboneliği`;
    document.getElementById("odemePaketAdText").innerText = paketAdi;
    document.getElementById("odemePaketTutarText").innerText = `${ucret} ₺ / ay`;
    document.getElementById("abonelikOdemeSubmitBtn").innerText = `${ucret} ₺ Öde ve Başlat`;
    document.getElementById("aboneKartIsim").value = kullanici.ad || "";
    document.getElementById("abonelikOdemeModal").style.display = "flex";
}

function abonelikModalKapat() {
    const modal = document.getElementById("abonelikOdemeModal");
    if (modal) modal.style.display = "none";
    bekleyenPaket = null;
}

function abonelikOdemeTamamla(e) {
    e.preventDefault();
    if (!bekleyenPaket) return;

    const kartNo = document.getElementById("aboneKartNo").value.replace(/\s/g, "");
    if (kartNo.length < 16) {
        alert("Lütfen 16 haneli geçerli bir kart numarası giriniz.");
        return;
    }

    const btn = document.getElementById("abonelikOdemeSubmitBtn");
    btn.disabled = true;
    btn.innerText = "Ödeme İşleniyor...";

    setTimeout(() => {
        let kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
        if (kullanici) {
            kullanici.abonelik = { ad: bekleyenPaket.ad, ucret: bekleyenPaket.ucret, indirim: bekleyenPaket.indirim };
            kullanici.puan = (kullanici.puan || 0) + 50;
            localStorage.setItem("maviDalgaUye", JSON.stringify(kullanici));
        }

        const aktifAd = bekleyenPaket.ad;
        const aktifIndirim = bekleyenPaket.indirim;

        document.getElementById("abonelikKartForm").reset();
        btn.disabled = false;
        abonelikModalKapat();
        abonelikDurumunuGuncelle();
        arayuzuGuncelle();

        alert(`Ödeme Onaylandı! ${aktifAd} aktif edildi. Tüm siparişlerinizde %${aktifIndirim} indirim ve +50 bonus Çekirdek Puan hesabınıza tanımlandı.`);
    }, 900);
}

function abonelikDurumunuGuncelle() {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    const btnStandart = document.getElementById("btnPaketStandart");
    const btnKaptan = document.getElementById("btnPaketKaptan");
    const btnGurme = document.getElementById("btnPaketGurme");

    if (btnStandart && btnKaptan && btnGurme) {
        btnStandart.innerText = "Standart Üyelik";
        btnStandart.classList.remove("aktif-paket-btn");
        btnKaptan.innerText = "Kaptan Paketine Geç";
        btnKaptan.classList.remove("aktif-paket-btn");
        btnGurme.innerText = "Gurme Paketine Geç";
        btnGurme.classList.remove("aktif-paket-btn");

        if (kullanici && kullanici.abonelik) {
            if (kullanici.abonelik.ad === "Kaptan Paketi") {
                btnKaptan.innerText = "✓ Aktif Paketiniz";
                btnKaptan.classList.add("aktif-paket-btn");
            } else if (kullanici.abonelik.ad === "Dalga Gurme") {
                btnGurme.innerText = "✓ Aktif Paketiniz";
                btnGurme.classList.add("aktif-paket-btn");
            }
        } else if (kullanici) {
            btnStandart.innerText = "✓ Mevcut Paketiniz";
            btnStandart.classList.add("aktif-paket-btn");
        }
    }

    const profilRozet = document.querySelector("#profilAlani .club-rozet");
    if (profilRozet) {
        if (kullanici && kullanici.abonelik) {
            profilRozet.innerText = `★ ${kullanici.abonelik.ad.toUpperCase()} (%${kullanici.abonelik.indirim} İNDİRİM)`;
            profilRozet.style.background = "#fef3c7";
            profilRozet.style.color = "#b45309";
        } else {
            profilRozet.innerText = "AKTİF ÜYE";
            profilRozet.style.background = "";
            profilRozet.style.color = "";
        }
    }
}

function kartNumarasiFormatla(input) {
    let deger = input.value.replace(/\D/g, "").substring(0, 16);
    input.value = deger.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function sktFormatla(input) {
    let deger = input.value.replace(/\D/g, "").substring(0, 4);
    input.value = deger.length >= 3 ? deger.substring(0, 2) + "/" + deger.substring(2) : deger;
}

// === SİPARİŞ GEÇMİŞİ, CANLI TAKİP & TEKRAR SİPARİŞ ===
function siparisGecmisiniGuncelle() {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    const listeEl = document.getElementById("siparisListesiKonteyner");
    const sayacEl = document.getElementById("aktifSiparisSayisi");
    const canliKutu = document.getElementById("canliTakipKutu");
    if (!listeEl || !sayacEl || !canliKutu) return;

    const siparisler = kullanici?.siparisler || [];
    sayacEl.innerText = `${siparisler.length} Sipariş`;

    if (siparisler.length === 0) {
        canliKutu.style.display = "none";
        listeEl.innerHTML = `<p class="bos-siparis-mesaj">Henüz verilmiş bir siparişiniz bulunmuyor.</p>`;
        return;
    }

    const sonSiparis = siparisler[0];
    const gecenSaniye = Math.floor((Date.now() - sonSiparis.olusturmaZamani) / 1000);

    canliKutu.style.display = "block";
    document.getElementById("canliSiparisNo").innerText = `Sipariş #${sonSiparis.id}`;

    const dolgu = document.getElementById("canliIlerlemeDolgu");
    const etiket = document.getElementById("canliDurumEtiket");
    const adim1 = document.getElementById("adim1");
    const adim2 = document.getElementById("adim2");
    const adim3 = document.getElementById("adim3");

    adim1.classList.remove("aktif-adim");
    adim2.classList.remove("aktif-adim");
    adim3.classList.remove("aktif-adim");

    if (gecenSaniye < 15) {
        dolgu.style.width = "33%";
        etiket.innerText = "Hazırlanıyor";
        etiket.style.background = "#fef3c7";
        etiket.style.color = "#b45309";
        adim1.classList.add("aktif-adim");
    } else if (gecenSaniye < 30) {
        dolgu.style.width = "68%";
        etiket.innerText = "Kuryede";
        etiket.style.background = "#dbeafe";
        etiket.style.color = "#1d4ed8";
        adim2.classList.add("aktif-adim");
    } else {
        dolgu.style.width = "100%";
        etiket.innerText = "Teslim Edildi";
        etiket.style.background = "#dcfce7";
        etiket.style.color = "#15803d";
        adim3.classList.add("aktif-adim");
    }

    listeEl.innerHTML = siparisler.map((s, idx) => `
        <div class="siparis-gecmis-kart">
            <div class="siparis-kart-ust">
                <span>#${s.id} • ${s.urunler}</span>
                <span>${s.tutar} ₺</span>
            </div>
            <div class="siparis-kart-detay">
                <span>${s.tarih}</span>
                ${s.kalemler && s.kalemler.length > 0
                    ? `<button type="button" class="tekrar-siparis-btn" onclick="siparisiTekrarla(${idx})">↻ Tekrar Sipariş Ver</button>`
                    : `<span>✓ Kayıtlı</span>`
                }
            </div>
        </div>
    `).join("");
}

function siparisiTekrarla(siparisIndex) {
    const kullanici = JSON.parse(localStorage.getItem("maviDalgaUye"));
    const hedefSiparis = kullanici?.siparisler?.[siparisIndex];
    if (!hedefSiparis || !hedefSiparis.kalemler) return;

    hedefSiparis.kalemler.forEach(kalem => {
        const mevcutIdx = sepet.findIndex(u => u.ad === kalem.ad && u.tercih === kalem.tercih && u.not === kalem.not);
        if (mevcutIdx > -1) {
            sepet[mevcutIdx].adet += kalem.adet;
        } else {
            sepet.push({ ...kalem });
        }
    });

    uyelikModalKapat();
    sepetiGuncelle();
    sepetiAc();
}

// === İLETİŞİM SAYFASI FORMU (ILETISIM.HTML) ===
function iletisimMesajGonder(e) {
    e.preventDefault();
    const ad = document.getElementById("iletisimAd")?.value.trim() || "";
    const email = document.getElementById("iletisimEmail")?.value.trim() || "";
    const mesaj = document.getElementById("iletisimMesaj")?.value.trim() || "";
    const durumEl = document.getElementById("iletisimFormDurum");

    if (ad.length < 3 || !email.includes("@") || mesaj.length < 10) {
        if (durumEl) {
            durumEl.innerText = "✕ Lütfen adınızı, geçerli e-posta adresinizi ve en az 10 karakterlik mesajınızı giriniz.";
            durumEl.style.color = "#dc2626";
        }
        return;
    }

    if (durumEl) {
        durumEl.innerText = "✓ Mesajınız başarıyla iletildi! En kısa sürede size dönüş yapacağız.";
        durumEl.style.color = "#16a34a";
    }
    e.target.reset();
}