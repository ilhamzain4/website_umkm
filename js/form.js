const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");

const PREVIEW_AWAL = "Data form akan muncul setelah tombol dikirim.";

const labelPaket = {
  rumahan: "Paket rumahan",
  kantor: "Paket kantor",
  reseller: "Paket reseller",
};

const labelTopik = {
  produk: "Informasi produk",
  pesanan: "Status pesanan",
  "kerja-sama": "Kerja sama",
};

if (form && preview && formFeedback) {
  const fields = {
    nama: document.querySelector("#nama"),
    email: document.querySelector("#email"),
    wa: document.querySelector("#wa"),
    paket: document.querySelector("#paket"),
    pesan: document.querySelector("#pesan"),
    setuju: document.querySelector("#setuju"),
  };
  const topikInputs = form.querySelectorAll('input[name="topik"]');
  const topikFieldset = document.querySelector("#topik-group");
  const topikError = document.querySelector("#topik-error");

  const channelInputs = document.querySelectorAll("[data-channel]");
  const tombolSimpan = document.querySelector("#simpan-preferensi");
  const tombolHapus = document.querySelector("#hapus-preferensi");
  const statusPreferensi = document.querySelector("#status-preferensi");
  const STORAGE_KEY = "kopi-inz-preferensi-kontak";

  console.log("Field validasi:", fields);

  function getFieldError(field) {
    const v = field.validity;

    if (v.valueMissing) {
      if (field.type === "checkbox") return "Centang persetujuan dulu ya.";
      if (field.tagName === "SELECT") return "Pilih salah satu paket.";
      return "Bagian ini wajib diisi.";
    }
    if (v.typeMismatch) return "Format email belum benar, contoh: nama@email.com.";
    if (v.tooShort) {
      return `Minimal ${field.minLength} karakter (sekarang ${field.value.length}).`;
    }
    if (v.patternMismatch) {
      return "Nomor WhatsApp harus diawali 08 dan berisi 10-13 angka, contoh: 081234567890.";
    }
    return "";
  }

  function tampilkanError(field, pesan) {
    const errorEl = document.querySelector(`#${field.id}-error`);
    if (errorEl) errorEl.textContent = pesan;

    if (pesan) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  }

  function validasiField(field) {
    field.setCustomValidity(""); 
    const pesan = field.checkValidity() ? "" : getFieldError(field);
    tampilkanError(field, pesan);
    return pesan === "";
  }

  function validasiTopik() {
    const adaYangDipilih = [...topikInputs].some((radio) => radio.checked);
    topikError.textContent = adaYangDipilih ? "" : "Pilih salah satu topik pertanyaan.";
    topikFieldset.classList.toggle("is-invalid", !adaYangDipilih);
    if (adaYangDipilih) {
      topikFieldset.removeAttribute("aria-invalid");
    } else {
      topikFieldset.setAttribute("aria-invalid", "true");
    }
    return adaYangDipilih;
  }

  function tampilkanStatus(pesan, sukses = false) {
    formFeedback.textContent = pesan;
    formFeedback.classList.toggle("success", sukses);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const hasil = Object.values(fields).map(validasiField);
    hasil.push(validasiTopik());
    const semuaValid = hasil.every(Boolean) && form.checkValidity();

    if (!semuaValid) {
      tampilkanStatus("Masih ada isian yang perlu diperbaiki.");
      preview.textContent = PREVIEW_AWAL;

      const pertama = form.querySelector("input:invalid, select:invalid, textarea:invalid");
      if (pertama) pertama.focus();
      return;
    }

    tampilkanStatus("Form valid. Data tampil di preview.", true);
    tampilkanPreview();
  });

  function tampilkanPreview() {
    const data = new FormData(form);
    const paket = data.get("paket");
    const topik = data.get("topik");

    preview.textContent = [
      `Nama: ${data.get("nama")}`,
      `Email: ${data.get("email")}`,
      `No. WhatsApp: ${data.get("wa")}`,
      `Paket: ${labelPaket[paket] ?? paket}`,
      `Topik: ${labelTopik[topik] ?? topik}`,
      `Pesan: ${data.get("pesan")}`,
    ].join("\n");
  }

  Object.values(fields).forEach((field) => {
    const eventName = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(eventName, () => {
      if (field.getAttribute("aria-invalid") === "true") validasiField(field);
    });
  });
  topikInputs.forEach((radio) => {
    radio.addEventListener("change", validasiTopik);
  });

  function simpanPreferensi() {
    const topikTerpilih = form.querySelector('input[name="topik"]:checked');
    const preferensi = {
      paket: fields.paket.value,
      topik: topikTerpilih ? topikTerpilih.value : "",
      channel: [...channelInputs].filter((c) => c.checked).map((c) => c.value),
    };

    if (!preferensi.paket && !preferensi.topik && preferensi.channel.length === 0) {
      statusPreferensi.textContent = "Belum ada pilihan untuk disimpan.";
      statusPreferensi.classList.remove("success");
      return;
    }

    console.log("Object preferensi:", preferensi);
    console.log("Setelah JSON.stringify:", JSON.stringify(preferensi));

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
      statusPreferensi.textContent = "Preferensi tersimpan di browser ini.";
      statusPreferensi.classList.add("success");
    } catch (error) {
      console.warn("Preferensi tidak bisa disimpan.", error);
      statusPreferensi.textContent = "Preferensi gagal disimpan.";
      statusPreferensi.classList.remove("success");
    }
  }

  function muatPreferensi() {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);
      if (!tersimpan) {
        statusPreferensi.textContent = "Belum ada preferensi tersimpan.";
        return;
      }

      const preferensi = JSON.parse(tersimpan); 

      if (labelPaket[preferensi.paket]) fields.paket.value = preferensi.paket;

      topikInputs.forEach((radio) => {
        radio.checked = radio.value === preferensi.topik;
      });

      const channelTersimpan = Array.isArray(preferensi.channel) ? preferensi.channel : [];
      channelInputs.forEach((c) => {
        c.checked = channelTersimpan.includes(c.value);
      });

      statusPreferensi.textContent = "Preferensi dimuat dari penyimpanan browser.";
      statusPreferensi.classList.add("success");
    } catch (error) {
      console.warn("Preferensi rusak, data dihapus.", error);
      localStorage.removeItem(STORAGE_KEY);
      statusPreferensi.textContent = "Preferensi tersimpan rusak, jadi dihapus.";
      statusPreferensi.classList.remove("success");
    }
  }

  function hapusPreferensi() {
    localStorage.removeItem(STORAGE_KEY);
    fields.paket.value = "";
    topikInputs.forEach((radio) => {
      radio.checked = false;
    });
    channelInputs.forEach((c) => {
      c.checked = false;
    });
    statusPreferensi.textContent = "Preferensi dihapus.";
    statusPreferensi.classList.remove("success");
  }

  if (tombolSimpan) tombolSimpan.addEventListener("click", simpanPreferensi);
  if (tombolHapus) tombolHapus.addEventListener("click", hapusPreferensi);
  muatPreferensi();
}