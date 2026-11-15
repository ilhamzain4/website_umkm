"use strict";

console.log("P11 JavaScript aktif");

const produkUmkm = [
  { nama: "Latte Caramel", kategori: "Kopi", harga: 25000, stok: 12, unggulan: true },
  { nama: "Matcha Latte", kategori: "Non-kopi", harga: 24000, stok: 9, unggulan: false },
  { nama: "Cappuccino", kategori: "Kopi", harga: 22000, stok: 4, unggulan: false },
  { nama: "Cafe Latte", kategori: "Kopi", harga: 21000, stok: 15, unggulan: false },
  { nama: "Butterscotch", kategori: "Kopi", harga: 20000, stok: 3, unggulan: true },
  { nama: "Ice Americano", kategori: "Kopi", harga: 18000, stok: 0, unggulan: false },
];

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

console.log(formatRupiah(85000));

function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

console.log(statusStok(0));
console.log(statusStok(3));
console.log(statusStok(12));

function buatKartuProduk(produk) {
  const status = statusStok(produk.stok);

  return `
    <article class="js-product-card">
      <h3>${produk.nama}</h3>
      <p class="category-note">${produk.kategori}</p>
      <p class="price">${formatRupiah(produk.harga)}</p>
      <span class="stock-badge ${status.className}">${status.label}</span>
    </article>
  `;
}

const produkGrid = document.querySelector("#produk-grid");
const produkStatus = document.querySelector("#produk-status");
const unggulanTeks = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

console.log("Target grid:", produkGrid);
console.log("Target status:", produkStatus);
console.log("Jumlah tombol filter:", tombolFilter.length);

function buatElemenProduk(produk) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  const title = document.createElement("h3");
  title.textContent = produk.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = produk.kategori;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.harga);

  const stock = document.createElement("span");
  const status = statusStok(produk.stok);
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.classList.add("ghost-button");

  removeButton.addEventListener("click", () => {
    card.remove();
    console.log("Kartu dihapus dari tampilan:", produk.nama);
    console.log("Data produkUmkm masih utuh:", produkUmkm.length, "produk");

    if (produkGrid.children.length === 0) {
      produkGrid.append(
        buatEmptyState("", "Semua kartu disembunyikan. Klik tombol filter untuk menampilkannya lagi.")
      );
      produkStatus.textContent = "0 produk ditampilkan.";
      return;
    }

    produkStatus.textContent = "Satu kartu disembunyikan dari tampilan sementara.";
  });

  card.append(title, category, price, stock, removeButton);
  return card;
}

function buatEmptyState(kategori, pesan) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = pesan ?? `Belum ada produk pada kategori ${kategori}.`;
  return empty;
}

function renderProduk(kategoriAktif = "Semua") {
  if (!produkGrid || !produkStatus) {
    console.warn("Target render produk tidak ditemukan.");
    return;
  }

  console.log("Render kategori:", kategoriAktif);

  const produkTampil = kategoriAktif === "Semua"
    ? produkUmkm
    : produkUmkm.filter((produk) => produk.kategori === kategoriAktif);

  console.table(produkTampil);

  produkGrid.replaceChildren();

  if (produkTampil.length === 0) {
    produkGrid.append(buatEmptyState(kategoriAktif));
    produkStatus.textContent = "0 produk ditemukan.";
    return;
  }

  produkTampil.forEach((produk) => {
    produkGrid.append(buatElemenProduk(produk));
  });

  produkStatus.textContent = `${produkTampil.length} produk ditampilkan.`;
}

function renderUnggulan() {
  if (!unggulanTeks) {
    return;
  }

  const produkUnggulan = produkUmkm.filter((produk) => produk.unggulan === true);

  unggulanTeks.textContent = produkUnggulan.length > 0
    ? `Produk unggulan: ${produkUnggulan.map((produk) => produk.nama).join(", ")}`
    : "Belum ada produk unggulan.";
}

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", (event) => {
    const tombolAktif = event.currentTarget;
    const kategori = tombolAktif.dataset.filter;

    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    tombolAktif.classList.add("is-active");

    renderProduk(kategori);
  });
});

renderProduk();
renderUnggulan();