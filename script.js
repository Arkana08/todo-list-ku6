// ==========================================
// PENGATURAN AWAL & VARIABEL GLOBAL
// ==========================================
let filterSaatIni = 'aktif'; // Tab status default (aktif/selesai)
let filterKategoriSaatIni = 'semua'; // Tab kategori default

// ==========================================
// FITUR: SAPAAN, SUARA, DAN STATISTIK
// ==========================================
function updateSapaan() {
    let subjudul = document.getElementById('subjudul');
    if (!subjudul) return;

    let jam = new Date().getHours();
    if (jam >= 5 && jam < 12) {
        subjudul.textContent = "Selamat Pagi! Mari mulai harimu yang produktif. 🌅";
    } else if (jam >= 12 && jam < 15) {
        subjudul.textContent = "Selamat Siang! Tetap semangat selesaikan tugasmu. ☀️";
    } else if (jam >= 15 && jam < 18) {
        subjudul.textContent = "Selamat Sore! Sedikit lagi, ayo selesaikan. 🌇";
    } else {
        subjudul.textContent = "Selamat Malam! Waktunya istirahat atau selesaikan sisanya. 🌙";
    }
}

// ==========================================
// FITUR: JAM DIGITAL WAKTU NYATA
// ==========================================
function updateJam() {
    let elemenJam = document.getElementById("waktuSekarang");
    if (!elemenJam) return;

    let waktu = new Date();
    let jam = waktu.getHours().toString().padStart(2, '0');
    let menit = waktu.getMinutes().toString().padStart(2, '0');
    let detik = waktu.getSeconds().toString().padStart(2, '0');

    elemenJam.textContent = `🕒 ${jam}:${menit}:${detik}`;
}

function mainkanSuaraSelesai() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
}

function cekTugasTerlewat() {
    let banner = document.getElementById('bannerPeringatan');
    if (!banner) return;

    let listItems = document.querySelectorAll('#daftarTugas li');
    let adaYangTerlewat = false;
    let hariIni = new Date().toISOString().split('T')[0];

    listItems.forEach(function(li) {
        let checkbox = li.querySelector('input[type="checkbox"]');
        let badgeDeadline = li.querySelector('.badge-deadline');

        if (checkbox && !checkbox.checked && badgeDeadline) {
            let tanggalDeadline = badgeDeadline.getAttribute('data-tanggal');
            if (tanggalDeadline) {
                let tglFormatIso = tanggalDeadline;
                if (tanggalDeadline.includes('/')) {
                    let parts = tanggalDeadline.split('/');
                    if (parts.length === 3) {
                        tglFormatIso = `${parts[2]}-${parts[1]}-${parts[0]}`;
                    }
                }

                if (tglFormatIso < hariIni) {
                    adaYangTerlewat = true;
                }
            }
        }
    });

    if (adaYangTerlewat) {
        banner.style.display = 'block';
    } else {
        banner.style.display = 'none';
    }
}

function updateStatistikDanEmptyState() {
    let listItems = document.querySelectorAll('#daftarTugas li');
    let totalTugas = listItems.length;
    let tugasSelesai = 0;

    listItems.forEach(function(li) {
        if (li.querySelector('.selesai-coret')) {
            tugasSelesai++;
        }
    });

    let emptyState = document.getElementById('emptyState');
    let teksProgres = document.getElementById('teksProgres');
    let progressBar = document.getElementById('progressBar');

    if (emptyState) {
        emptyState.style.display = totalTugas === 0 ? 'block' : 'none';
    }

    if (teksProgres && progressBar) {
        let persentase = totalTugas === 0 ? 0 : Math.round((tugasSelesai / totalTugas) * 100);
        teksProgres.textContent = `${tugasSelesai} dari ${totalTugas} (${persentase}%)`;
        progressBar.style.width = persentase + '%';
    }

    cekTugasTerlewat();
}

// ==========================================
// FITUR: MANAJEMEN TUGAS (CRUD & ELEMEN)
// ==========================================
function muatTugas() {
    let daftarTugasSimpanan = localStorage.getItem("dataTugas");
    let semuaDetail = JSON.parse(localStorage.getItem('kumpulanDetailTugas')) || {};
    
    if (daftarTugasSimpanan !== null) {
        let tugasArray = JSON.parse(daftarTugasSimpanan);
        
        tugasArray.forEach(function(item) {
            let namaTugas = typeof item === "string" ? item : item.teks;
            let statusSelesai = typeof item === "string" ? false : item.selesai;
            let kategoriTugas = item.kategori || ""; // Ambil kategori
            
            let detailTugas = semuaDetail[namaTugas];
            let deadlineTugas = "";
            
            if (detailTugas && detailTugas.deadline) {
                deadlineTugas = detailTugas.deadline;
            } else if (item.deadline) {
                deadlineTugas = item.deadline;
            }

            buatElemenTugas(namaTugas, statusSelesai, deadlineTugas, kategoriTugas);
        });
    }
    updateStatistikDanEmptyState();
}

function simpanTugasKeStorage() {
    let semuaTugas = [];
    let barisTugasList = document.querySelectorAll("#daftarTugas li"); 
    
    barisTugasList.forEach(function(baris) {
        let spanTeks = baris.querySelector(".teks-tugas");
        let checkbox = baris.querySelector("input[type='checkbox']");
        let badgeDeadline = baris.querySelector(".badge-deadline");
        let badgeKategori = baris.querySelector(".badge-kategori");
        
        if (spanTeks) {
            semuaTugas.push({
                teks: spanTeks.textContent,
                selesai: checkbox.checked,
                deadline: badgeDeadline ? badgeDeadline.getAttribute("data-tanggal") : "",
                kategori: badgeKategori ? badgeKategori.getAttribute("data-kategori") : "" // Simpan kategori
            });
        }
    });
    
    localStorage.setItem("dataTugas", JSON.stringify(semuaTugas));
}

function buatElemenTugas(teksTugas, sudahSelesai = false, deadlineTugas = "", kategoriTugas = "") {
    let barisBaru = document.createElement("li");

    let labelTugas = document.createElement("div");
    labelTugas.className = "item-label";

    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = sudahSelesai;

    let spanTeks = document.createElement("span");
    spanTeks.textContent = teksTugas;
    spanTeks.className = "teks-tugas";
    
    if (sudahSelesai) {
        spanTeks.classList.add("selesai-coret");
    }

    let spanDeadline = null;
    if (deadlineTugas) {
        spanDeadline = document.createElement("span");
        spanDeadline.className = "badge-deadline";
        spanDeadline.setAttribute("data-tanggal", deadlineTugas);
        spanDeadline.textContent = "📅 " + deadlineTugas;

        let tglFormatIso = deadlineTugas;
        if (deadlineTugas.includes('/')) {
            let parts = deadlineTugas.split('/');
            if (parts.length === 3) {
                tglFormatIso = `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
        }

        let hariIni = new Date().toISOString().split('T')[0];
        if (tglFormatIso < hariIni && !sudahSelesai) {
            spanDeadline.classList.add("terlewat");
            spanDeadline.textContent = "⚠️ Terlewat: " + deadlineTugas;
        }
    }

    let semuaDetail = JSON.parse(localStorage.getItem('kumpulanDetailTugas')) || {};
    let detailTugas = semuaDetail[teksTugas];
    let spanPrioritas = null;
    
    if (detailTugas && detailTugas.prioritas) {
        spanPrioritas = document.createElement("span");
        spanPrioritas.className = "badge-prioritas " + detailTugas.prioritas;
        
        if (detailTugas.prioritas === "tinggi") spanPrioritas.textContent = "🔴 Tinggi";
        if (detailTugas.prioritas === "sedang") spanPrioritas.textContent = "🟡 Sedang";
        if (detailTugas.prioritas === "rendah") spanPrioritas.textContent = "🟢 Rendah";
    }

    // Badge Kategori
    let spanKategori = null;
    if (kategoriTugas) {
        spanKategori = document.createElement("span");
        spanKategori.className = "badge-kategori " + kategoriTugas;
        spanKategori.setAttribute("data-kategori", kategoriTugas);
        
        if (kategoriTugas === "pekerjaan") spanKategori.textContent = "💼 Pekerjaan";
        else if (kategoriTugas === "pribadi") spanKategori.textContent = "👤 Pribadi";
        else if (kategoriTugas === "rumah") spanKategori.textContent = "🏠 Rumah";
        else if (kategoriTugas === "belanja") spanKategori.textContent = "🛒 Belanja";
    }

    let btnDetail = document.createElement("a");
    btnDetail.textContent = "🔍 Detail";
    btnDetail.href = "detail.html?nama=" + encodeURIComponent(teksTugas);
    btnDetail.className = "btn-ke-detail";

    let tombolHapus = document.createElement("button");
    tombolHapus.textContent = "Hapus";
    tombolHapus.className = "btn-hapus";
    tombolHapus.onclick = function() {
        barisBaru.remove(); 
        simpanTugasKeStorage(); 
        updateStatistikDanEmptyState();
    };

    checkbox.addEventListener("change", function() {
        if (checkbox.checked) {
            spanTeks.classList.add("selesai-coret");
            if (spanPrioritas) spanPrioritas.style.display = "none";
            if (spanDeadline) spanDeadline.style.display = "none";
            if (spanKategori) spanKategori.style.display = "none";
            mainkanSuaraSelesai();
        } else {
            spanTeks.classList.remove("selesai-coret");
            if (spanPrioritas) spanPrioritas.style.display = "inline-block";
            if (spanDeadline) spanDeadline.style.display = "inline-flex";
            if (spanKategori) spanKategori.style.display = "inline-block";
        }
        
        barisBaru.classList.add("sembunyi-animasi");
        setTimeout(function() {
            barisBaru.classList.remove("sembunyi-animasi");
            jalankanFilter();
        }, 400);

        simpanTugasKeStorage();
        updateStatistikDanEmptyState();
    });

    // FITUR EDIT CEPAT
    spanTeks.addEventListener("dblclick", function() {
        if (checkbox.checked) return;

        spanTeks.setAttribute("contenteditable", "true");
        spanTeks.classList.add("sedang-diedit");
        spanTeks.focus(); 

        let teksLama = spanTeks.textContent;

        function simpanHasilEdit() {
            spanTeks.removeAttribute("contenteditable");
            spanTeks.classList.remove("sedang-diedit");
            
            let teksBaru = spanTeks.textContent.trim();
            if (teksBaru === "") {
                spanTeks.textContent = teksLama; 
            } else {
                btnDetail.href = "detail.html?nama=" + encodeURIComponent(teksBaru);
            }
            simpanTugasKeStorage(); 
        }

        spanTeks.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                e.preventDefault(); 
                spanTeks.blur(); 
            }
        }, { once: true });

        spanTeks.addEventListener("blur", function() {
            simpanHasilEdit();
        }, { once: true });
    });

    let wadahAksi = document.createElement("div");
    wadahAksi.className = "wadah-aksi";
    wadahAksi.appendChild(btnDetail);
    wadahAksi.appendChild(tombolHapus);

    labelTugas.appendChild(checkbox);
    labelTugas.appendChild(spanTeks);

    let wadahBadge = document.createElement("div");
    wadahBadge.className = "wadah-badge";
    if (spanDeadline) wadahBadge.appendChild(spanDeadline);
    if (spanPrioritas) wadahBadge.appendChild(spanPrioritas);
    if (spanKategori) wadahBadge.appendChild(spanKategori);

    barisBaru.appendChild(labelTugas);
    if (wadahBadge.children.length > 0) {
        barisBaru.appendChild(wadahBadge);
    }
    barisBaru.appendChild(wadahAksi);
    
    // DRAG AND DROP
    barisBaru.setAttribute('draggable', 'true');
    barisBaru.addEventListener('dragstart', function() {
        barisBaru.classList.add('sedang-ditarik');
    });
    barisBaru.addEventListener('dragend', function() {
        barisBaru.classList.remove('sedang-ditarik');
        simpanTugasKeStorage(); 
    });

    document.getElementById("daftarTugas").appendChild(barisBaru);
}

function tambahTugas() {
    let kolomInput = document.getElementById("inputTugas");
    let dropdownKategori = document.getElementById("inputKategori");
    let teksTugas = kolomInput.value.trim();
    let kategoriTugas = dropdownKategori ? dropdownKategori.value : "";

    if (teksTugas === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }

    buatElemenTugas(teksTugas, false, "", kategoriTugas); 
    simpanTugasKeStorage();    
    updateStatistikDanEmptyState(); 
    jalankanFilter();

    kolomInput.value = "";
    if (dropdownKategori) dropdownKategori.value = "";
}

let inputForm = document.getElementById("inputTugas");
if (inputForm) {
    inputForm.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            tambahTugas();
        }
    });
}

// ==========================================
// FITUR: TEMA GELAP (DARK MODE)
// ==========================================
const btnDarkMode = document.getElementById('btn-dark-mode');
if (btnDarkMode) {
    if (localStorage.getItem('temaGelap') === 'aktif') {
        document.body.classList.add('mode-gelap');
        btnDarkMode.textContent = '☀️ Ubah Tema';
    }

    btnDarkMode.addEventListener('click', function() {
        document.body.classList.toggle('mode-gelap');
        
        if(document.body.classList.contains('mode-gelap')) {
            btnDarkMode.textContent = '☀️ Ubah Tema';
            localStorage.setItem('temaGelap', 'aktif');
        } else {
            btnDarkMode.textContent = '🌙 Ubah Tema';
            localStorage.setItem('temaGelap', 'nonaktif');
        }
    });
}

const btnClearAll = document.getElementById('btn-clear-all');
if (btnClearAll) {
    btnClearAll.addEventListener('click', function() {
        let konfirmasi = confirm("Apakah kamu yakin ingin menghapus SEMUA tugas?");
        if (konfirmasi) {
            localStorage.removeItem('dataTugas'); 
            document.getElementById('daftarTugas').innerHTML = ''; 
            updateStatistikDanEmptyState();
        }
    });
}

// ==========================================
// FITUR: FILTER & PENCARIAN TERPADU
// ==========================================
function jalankanFilter() {
    let listItems = document.querySelectorAll('#daftarTugas li');
    let inputPencarian = document.getElementById('inputPencarian');
    let kataKunci = inputPencarian ? inputPencarian.value.toLowerCase() : "";
    
    listItems.forEach(function(li) {
        let checkbox = li.querySelector('input[type="checkbox"]');
        let teksElemen = li.querySelector('.teks-tugas');
        let badgeKategori = li.querySelector('.badge-kategori');
        
        if (!checkbox || !teksElemen) return;

        let isSelesai = checkbox.checked;
        let teksTugas = teksElemen.textContent.toLowerCase();
        let kategoriTugasItem = badgeKategori ? badgeKategori.getAttribute("data-kategori") : "";
        
        let cocokPencarian = teksTugas.includes(kataKunci);
        let tampilBerdasarkanTabStatus = false;
        
        switch(filterSaatIni) {
            case 'semua':
                tampilBerdasarkanTabStatus = true;
                break;
            case 'aktif':
                tampilBerdasarkanTabStatus = !isSelesai;
                break;
            case 'selesai':
                tampilBerdasarkanTabStatus = isSelesai;
                break;
        }

        let cocokKategori = false;
        if (filterKategoriSaatIni === 'semua' || kategoriTugasItem === filterKategoriSaatIni) {
            cocokKategori = true;
        }
        
        if (tampilBerdasarkanTabStatus && cocokPencarian && cocokKategori) {
            li.style.display = 'flex';
        } else {
            li.style.display = 'none';
        }
    });
}

// MENGAKTIFKAN EVENT UNTUK PENCARIAN & TAB
function aktifkanEventPencarianDanTab() {
    let tombolFilters = document.querySelectorAll('.btn-filter');
    if (tombolFilters.length > 0) {
        tombolFilters.forEach(function(tombol) {
            tombol.addEventListener('click', function() {
                tombolFilters.forEach(btn => btn.classList.remove('aktif'));
                this.classList.add('aktif');
                
                filterSaatIni = this.getAttribute('data-filter');
                jalankanFilter();
            });
        });
    }

    let tombolKategori = document.querySelectorAll('.btn-filter-kategori');
    if (tombolKategori.length > 0) {
        tombolKategori.forEach(function(tombol) {
            tombol.addEventListener('click', function() {
                tombolKategori.forEach(btn => btn.classList.remove('aktif'));
                this.classList.add('aktif');
                
                filterKategoriSaatIni = this.getAttribute('data-kategori');
                jalankanFilter();
            });
        });
    }

    let kolomPencarian = document.getElementById('inputPencarian');
    if (kolomPencarian) {
        kolomPencarian.addEventListener('input', function() {
            jalankanFilter();
        });
    }
}

// ==========================================
// FITUR: LOGIKA MENGGESER TUGAS (DRAG & DROP)
// ==========================================
const wadahDaftarTugas = document.getElementById('daftarTugas');

if (wadahDaftarTugas) {
    wadahDaftarTugas.addEventListener('dragover', function(e) {
        e.preventDefault(); 
        const elemenYangDitarik = document.querySelector('.sedang-ditarik');
        const elemenDibawah = dapatkanElemenSetelah(wadahDaftarTugas, e.clientY);
        
        if (elemenDibawah == null) {
            wadahDaftarTugas.appendChild(elemenYangDitarik);
        } else {
            wadahDaftarTugas.insertBefore(elemenYangDitarik, elemenDibawah);
        }
    });
}

function dapatkanElemenSetelah(wadah, yMouse) {
    const elemenBisaDigeser = [...wadah.querySelectorAll('li:not(.sedang-ditarik)')];
    
    return elemenBisaDigeser.reduce((terdekat, anak) => {
        const kotak = anak.getBoundingClientRect();
        const jarak = yMouse - kotak.top - kotak.height / 2;
        
        if (jarak < 0 && jarak > terdekat.jarak) {
            return { jarak: jarak, elemen: anak };
        } else {
            return terdekat;
        }
    }, { jarak: Number.NEGATIVE_INFINITY }).elemen;
}

// ==========================================
// FITUR: PENGURUTAN OTOMATIS (SORTING)
// ==========================================
function urutkanBerdasarkanDeadline() {
    let wadah = document.getElementById("daftarTugas");
    let items = Array.from(wadah.querySelectorAll("li"));

    items.sort((a, b) => {
        let badgeA = a.querySelector(".badge-deadline");
        let badgeB = b.querySelector(".badge-deadline");

        let tglA = badgeA ? badgeA.getAttribute("data-tanggal") : "9999-12-31";
        let tglB = badgeB ? badgeB.getAttribute("data-tanggal") : "9999-12-31";

        return tglA.localeCompare(tglB);
    });

    items.forEach(item => wadah.appendChild(item));
    simpanTugasKeStorage();
}

function urutkanBerdasarkanPrioritas() {
    let wadah = document.getElementById("daftarTugas");
    let items = Array.from(wadah.querySelectorAll("li"));

    items.sort((a, b) => {
        let badgeA = a.querySelector(".badge-prioritas");
        let badgeB = b.querySelector(".badge-prioritas");

        let prioritasA = 4;
        let prioritasB = 4;

        if (badgeA) {
            if (badgeA.classList.contains("tinggi")) prioritasA = 1;
            else if (badgeA.classList.contains("sedang")) prioritasA = 2;
            else if (badgeA.classList.contains("rendah")) prioritasA = 3;
        }

        if (badgeB) {
            if (badgeB.classList.contains("tinggi")) prioritasB = 1;
            else if (badgeB.classList.contains("sedang")) prioritasB = 2;
            else if (badgeB.classList.contains("rendah")) prioritasB = 3;
        }

        return prioritasA - prioritasB;
    });

    items.forEach(item => wadah.appendChild(item));
    simpanTugasKeStorage();
}

function aktifkanEventSorting() {
    let btnDeadline = document.getElementById("btnUrutDeadline");
    let btnPrioritas = document.getElementById("btnUrutPrioritas");

    if (btnDeadline) {
        btnDeadline.addEventListener("click", function() {
            urutkanBerdasarkanDeadline();
            jalankanFilter(); 
        });
    }
    if (btnPrioritas) {
        btnPrioritas.addEventListener("click", function() {
            urutkanBerdasarkanPrioritas();
            jalankanFilter(); 
        });
    }
}

// ==========================================
// FITUR: EKSPOR & IMPOR DATA (BACKUP)
// ==========================================
function exportData() {
    let dataTugas = localStorage.getItem("dataTugas") || "[]";
    let detailTugas = localStorage.getItem("kumpulanDetailTugas") || "{}";

    let dataBackup = {
        tugas: JSON.parse(dataTugas),
        detail: JSON.parse(detailTugas)
    };

    let dataString = JSON.stringify(dataBackup, null, 2);
    let blob = new Blob([dataString], { type: "application/json" });
    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "Backup-ToDoList.json";
    document.body.appendChild(a);
    a.click();
    
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importData(event) {
    let file = event.target.files[0];
    if (!file) return;

    let reader = new FileReader();
    reader.onload = function(e) {
        try {
            let isiData = JSON.parse(e.target.result);
            
            if (isiData.tugas !== undefined) {
                localStorage.setItem("dataTugas", JSON.stringify(isiData.tugas));
            }
            if (isiData.detail !== undefined) {
                localStorage.setItem("kumpulanDetailTugas", JSON.stringify(isiData.detail));
            }

            document.getElementById("daftarTugas").innerHTML = "";
            muatTugas();
            jalankanFilter();
            
            alert("Yey! Data tugas kamu berhasil dipulihkan! 🎉");
        } catch (error) {
            alert("Ups! Format file tidak valid atau rusak.");
        }
        event.target.value = "";
    };
    reader.readAsText(file);
}

function aktifkanEventBackup() {
    let btnExport = document.getElementById("btnExport");
    let btnImportFake = document.getElementById("btnImportFake");
    let inputImport = document.getElementById("inputImport");

    if (btnExport) {
        btnExport.addEventListener("click", exportData);
    }

    if (btnImportFake && inputImport) {
        btnImportFake.addEventListener("click", function() {
            inputImport.click();
        });
        inputImport.addEventListener("change", importData);
    }
}

// ==========================================
// JALANKAN SAAT HALAMAN PERTAMA KALI DIMUAT
// ==========================================
window.onload = function() {
    updateSapaan(); 
    muatTugas(); 
    aktifkanEventPencarianDanTab(); 
    aktifkanEventSorting(); 
    jalankanFilter(); 
    aktifkanEventBackup(); 
    
    updateJam(); 
    setInterval(updateJam, 1000); 
};