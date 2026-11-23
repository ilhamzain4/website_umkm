(function () {
  const formNewsletter = document.querySelector("#form-newsletter");
  const emailInput = document.querySelector("#newsletter-email");
  const emailError = document.querySelector("#newsletter-email-error");
  const statusEl = document.querySelector("#newsletter-status");
  const KEY = "kopi-inz-newsletter";

  if (!formNewsletter || !emailInput || !emailError || !statusEl) return;

  function validasiEmail() {
    emailInput.setCustomValidity(""); 
    let pesan = "";

    if (emailInput.validity.valueMissing) {
      pesan = "Email wajib diisi.";
    } else if (emailInput.validity.typeMismatch) {
      pesan = "Format email belum benar, contoh: nama@email.com.";
    }

    if (pesan) emailInput.setCustomValidity(pesan);
    emailError.textContent = pesan;
    if (pesan) {
      emailInput.setAttribute("aria-invalid", "true");
    } else {
      emailInput.removeAttribute("aria-invalid");
    }
    return emailInput.checkValidity();
  }

  formNewsletter.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validasiEmail()) {
      statusEl.textContent = "Email belum bisa disimpan.";
      statusEl.classList.remove("success");
      emailInput.focus();
      return;
    }

    try {
      localStorage.setItem(KEY, JSON.stringify({ email: emailInput.value.trim() }));
      statusEl.textContent = "Terima kasih, email tersimpan di browser ini.";
      statusEl.classList.add("success");
    } catch (error) {
      console.warn("Email newsletter tidak bisa disimpan.", error);
      statusEl.textContent = "Email gagal disimpan.";
      statusEl.classList.remove("success");
    }
  });

  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") validasiEmail();
  });

  try {
    const tersimpan = localStorage.getItem(KEY);
    if (tersimpan) {
      const data = JSON.parse(tersimpan);
      if (data && typeof data.email === "string") emailInput.value = data.email;
    }
  } catch (error) {
    console.warn("Data newsletter rusak, dihapus.", error);
    localStorage.removeItem(KEY);
  }
})();