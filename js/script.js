// ---------- Modal ----------
function openModal(id)  { document.getElementById(id).classList.add("show"); }
function closeModal(id) { document.getElementById(id).classList.remove("show"); }

document.addEventListener("click", function (e) {
  if (e.target.classList.contains("modal")) e.target.classList.remove("show");
  if (e.target.matches("[data-close-modal]")) closeModal(e.target.getAttribute("data-close-modal"));
});

// ---------- Sesi Pengguna ----------
function setUser(u)   { sessionStorage.setItem("sitta_user", JSON.stringify(u)); }
function getUser()    { return JSON.parse(sessionStorage.getItem("sitta_user") || "null"); }
function clearUser()  { sessionStorage.removeItem("sitta_user"); }

function requireLogin() {
  const u = getUser();
  if (!u) { window.location.href = "index.html"; return null; }
  return u;
}

// ---------- Init Navbar ----------
function initNavbar() {
  const user = getUser();
  const nameEl = document.getElementById("nav-username");
  if (nameEl && user) nameEl.textContent = user.nama;

  const logoutBtn = document.getElementById("nav-logout");
  if (logoutBtn) logoutBtn.addEventListener("click", function () {
    clearUser();
    window.location.href = "index.html";
  });

  // Dropdown Laporan: tertutup default, buka via klik
  document.querySelectorAll(".dropdown-toggle").forEach(function (t) {
    t.addEventListener("click", function (e) {
      e.preventDefault();
      t.parentElement.classList.toggle("open");
    });
  });
  // Klik di luar -> tutup
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".dropdown")) {
      document.querySelectorAll(".dropdown.open").forEach(d => d.classList.remove("open"));
    }
  });
}

// =====================================================================
// LOGIN
// =====================================================================
function initLoginPage() {
  if (getUser()) { window.location.href = "dashboard.html"; return; }

  document.getElementById("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const pw    = document.getElementById("login-password").value;
    const errEm = document.getElementById("err-email");
    const errPw = document.getElementById("err-password");
    errEm.textContent = "";
    errPw.textContent = "";

    if (!email)                                       { errEm.textContent = "Email wajib diisi."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))    { errEm.textContent = "Format email tidak valid."; return; }
    if (!pw)                                          { errPw.textContent = "Password wajib diisi."; return; }

    const user = dataPengguna.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pw);
    if (!user) {
      alert("email/password yang anda masukkan salah");
      return;
    }
    setUser({ nama: user.nama, email: user.email, role: user.role });
    window.location.href = "dashboard.html";
  });

  // tombol Lupa Password & Daftar -> modal
  document.getElementById("link-lupa").addEventListener("click", function (e) { e.preventDefault(); openModal("modal-lupa"); });
  document.getElementById("link-daftar").addEventListener("click", function (e) { e.preventDefault(); openModal("modal-daftar"); });

  document.getElementById("form-lupa").addEventListener("submit", function (e) {
    e.preventDefault();
    const em = document.getElementById("lupa-email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { alert("Mohon masukkan email yang valid."); return; }
    closeModal("modal-lupa");
    alert("Tautan reset password telah dikirim ke " + em);
    e.target.reset();
  });

  document.getElementById("form-daftar").addEventListener("submit", function (e) {
    e.preventDefault();
    const nama = document.getElementById("daftar-nama").value.trim();
    const em   = document.getElementById("daftar-email").value.trim();
    const pw   = document.getElementById("daftar-password").value;
    const pw2  = document.getElementById("daftar-password2").value;
    if (!nama || !em || !pw || !pw2)                { alert("Semua field wajib diisi."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))     { alert("Format email tidak valid."); return; }
    if (pw !== pw2)                                 { alert("Konfirmasi password tidak cocok."); return; }
    closeModal("modal-daftar");
    alert("Pendaftaran berhasil untuk " + nama + " (simulasi).");
    e.target.reset();
  });
}

// =====================================================================
// DASHBOARD
// =====================================================================
function initDashboardPage() {
  const user = requireLogin();
  if (!user) return;
  initNavbar();

  // Greeting berdasarkan waktu lokal (pagi / siang / sore / malam)
  const h = new Date().getHours();
  let sapaan = "Selamat Malam";
  if (h >= 4  && h < 11) sapaan = "Selamat Pagi";
  else if (h >= 11 && h < 15) sapaan = "Selamat Siang";
  else if (h >= 15 && h < 18) sapaan = "Selamat Sore";

  document.getElementById("greeting-text").textContent = sapaan;
  document.getElementById("greeting-name").textContent = user.nama;
  document.getElementById("greeting-date").textContent = new Date().toLocaleDateString("id-ID", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  // Render tabel Monitoring DO
  const tbMon = document.getElementById("tbody-monitoring");
  dataMonitoringDO.forEach(d => {
    const persen = d.total ? Math.round((d.diterima / d.total) * 100) : 0;
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + d.nomorDO + "</td>" +
      "<td>" + d.upbjj + "</td>" +
      "<td>" + d.total + "</td>" +
      "<td>" + d.dikirim + "</td>" +
      "<td>" + d.diterima + "</td>" +
      '<td><div class="progress"><div class="progress-fill" style="width:' + persen + '%">' + persen + '%</div></div></td>' +
      '<td><span class="badge">' + d.status + '</span></td>';
    tbMon.appendChild(tr);
  });

  // Render Rekap Bahan Ajar
  const tbRekap = document.getElementById("tbody-rekap");
  dataRekapBahanAjar.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = "<td>" + r.kode + "</td><td>" + r.nama + "</td><td>" + r.terjual + "</td><td>" + r.sisa + "</td>";
    tbRekap.appendChild(tr);
  });

  // Render Histori Transaksi
  const tbHist = document.getElementById("tbody-histori");
  dataHistori.forEach(h => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + h.tanggal + "</td>" +
      "<td>" + h.nomorDO + "</td>" +
      "<td>" + h.upbjj + "</td>" +
      "<td>" + h.jumlah + "</td>" +
      "<td>" + h.total + "</td>" +
      '<td><span class="badge">' + h.status + '</span></td>';
    tbHist.appendChild(tr);
  });
}

// =====================================================================
// TRACKING
// =====================================================================
function initTrackingPage() {
  if (!requireLogin()) return;
  initNavbar();

  document.getElementById("form-tracking").addEventListener("submit", function (e) {
    e.preventDefault();
    const no = document.getElementById("input-do").value.trim();
    const errEl = document.getElementById("err-do");
    errEl.textContent = "";

    if (!no) { errEl.textContent = "Nomor Delivery Order wajib diisi."; return; }

    const data = dataTracking[no];
    if (!data) {
      alert("Data tidak ditemukan untuk Nomor DO: " + no);
      document.getElementById("tracking-result").classList.remove("show");
      return;
    }
    renderTracking(data);
  });
}

function renderTracking(d) {
  document.getElementById("tracking-result").classList.add("show");
  document.getElementById("trk-nama").textContent  = "Sdr. " + d.nama;
  document.getElementById("trk-do").textContent    = "No. DO: " + d.nomorDO;
  document.getElementById("trk-when").textContent  = "Tanggal Kirim: " + d.tanggalKirim;
  document.getElementById("trk-eks").textContent   = d.ekspedisi;
  document.getElementById("trk-paket").textContent = d.paket;
  document.getElementById("trk-total").textContent = d.total;
  document.getElementById("trk-status-badge").textContent = d.status;

  // Progress bar berdasarkan status
  const map = { "Diproses": 25, "Dikirim": 60, "Dalam Perjalanan": 75, "Selesai": 100 };
  const persen = map[d.status] != null ? map[d.status] : 50;
  const fill = document.getElementById("trk-progress");
  fill.style.width = persen + "%";
  fill.textContent = persen + "%";

  // Timeline perjalanan
  const tl = document.getElementById("trk-timeline");
  tl.innerHTML = "";
  d.perjalanan.slice().reverse().forEach(p => {
    const li = document.createElement("li");
    li.innerHTML = '<div class="tl-time">' + p.waktu + '</div><div class="tl-msg">' + p.keterangan + '</div>';
    tl.appendChild(li);
  });
}

// =====================================================================
// STOK BAHAN AJAR
// =====================================================================
function initStokPage() {
  if (!requireLogin()) return;
  initNavbar();

  // Render data awal dari dataBahanAjar
  dataBahanAjar.forEach(addStokRow);

  // Buka modal tambah
  document.getElementById("btn-buka-tambah").addEventListener("click", function () {
    openModal("modal-tambah-stok");
  });

  // Submit form tambah baris baru
  document.getElementById("form-tambah-stok").addEventListener("submit", function (e) {
    e.preventDefault();

    const obj = {
      kodeLokasi:  document.getElementById("in-kode-lokasi").value.trim().toUpperCase(),
      kodeBarang:  document.getElementById("in-kode-barang").value.trim().toUpperCase(),
      namaBarang:  document.getElementById("in-nama-barang").value.trim(),
      jenisBarang: document.getElementById("in-jenis").value,
      edisi:       document.getElementById("in-edisi").value.trim(),
      stok:        Number(document.getElementById("in-stok").value)
    };

    // Validasi sederhana
    if (!obj.kodeLokasi || !obj.kodeBarang || !obj.namaBarang || !obj.jenisBarang || !obj.edisi) {
      alert("Semua field wajib diisi.");
      return;
    }
    if (!Number.isFinite(obj.stok) || obj.stok < 0) {
      alert("Jumlah stok harus berupa angka >= 0.");
      return;
    }

    addStokRow(obj);
    alert("Bahan ajar \"" + obj.namaBarang + "\" berhasil ditambahkan.");
    e.target.reset();
    closeModal("modal-tambah-stok");
  });
}

// Tambah satu baris di tabel + satu kartu di grid (DOM manipulation)
function addStokRow(s) {
  // baris tabel
  const tr = document.createElement("tr");
  tr.innerHTML =
    "<td>" + s.kodeLokasi + "</td>" +
    "<td>" + s.kodeBarang + "</td>" +
    "<td>" + s.namaBarang + "</td>" +
    '<td><span class="badge">' + s.jenisBarang + '</span></td>' +
    "<td>" + s.edisi + "</td>" +
    "<td>" + s.stok + "</td>";
  document.getElementById("tbody-stok").appendChild(tr);

  // kartu peragaan
  const card = document.createElement("div");
  card.className = "book-card";
  card.innerHTML =
    '<div class="book-cover">' +
      (s.cover
        ? '<img src="' + s.cover + '" alt="' + s.namaBarang + '">'
        : '<div class="placeholder-text">' + s.namaBarang + '</div>') +
    '</div>' +
    '<div class="book-info">' +
      '<div class="kode">' + s.kodeBarang + ' &middot; ' + s.kodeLokasi + '</div>' +
      '<div class="nama">' + s.namaBarang + '</div>' +
      '<div class="meta">Edisi ' + s.edisi + ' &middot; ' + s.jenisBarang + '</div>' +
      '<div class="stok-line"><span class="text-muted">Stok</span><span class="stok-num">' + s.stok + '</span></div>' +
    '</div>';
  document.getElementById("book-grid").appendChild(card);
}

// =====================================================================
// Bootstrap per halaman
// =====================================================================
document.addEventListener("DOMContentLoaded", function () {
  switch (document.body.getAttribute("data-page")) {
    case "login":     initLoginPage();     break;
    case "dashboard": initDashboardPage(); break;
    case "tracking":  initTrackingPage();  break;
    case "stok":      initStokPage();      break;
  }
});
