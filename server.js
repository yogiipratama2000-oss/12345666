// server.js (di root folder)

// 1. **DEKLARASI WAJIB EXPRESS**
const express = require('express');
const app = express();
const path = require('path'); 
const PORT = 3000;

// 2. REQUIRE MODUL TUGAS (dari folder public)
const { loginUser } = require('./public/login'); 
const { generateKey } = require('./public/keyGenerator'); 
const { tampilkanLaporan } = require('./public/laporan'); 


// 3. MIDDLEWARE DAN SERVE STATIC FILES
// Middleware untuk mengurai body permintaan JSON (PENTING untuk POST)
app.use(express.json()); 
// Middleware untuk melayani file dari folder public (termasuk index.html dan app.js)
app.use(express.static(path.join(__dirname, 'public')));


// 4. ENDPOINT BARU UNTUK LOGIN (Menggunakan POST)
// Rute ini menerima username dan password dari formulir
app.post('/login', (req, res) => {
    // Ambil username dan password dari body permintaan
    const { username, password } = req.body;

    if (!username || !password) {
         return res.status(400).json({ status: 'failed', message: 'Username dan Password wajib diisi.' });
    }

    // ⭐ START LOGIKA GABUNGAN (Mirip test_tugas.js) ⭐
    // 1. Jalankan Fungsi Login (Callback)
    loginUser(username, password, (error, loggedInUsername) => {
        if (error) {
            // Login gagal
            console.error(error.message); // Log di terminal server
            return res.status(401).json({ 
                status: 'failed', 
                message: '❌ Login Gagal: Username atau Password salah.', 
                logs: [`Error: ${error.message}`] 
            });
        }
        
        // Login Sukses. Lanjutkan ke langkah tugas
        let logs = [`Login Sukses untuk ${loggedInUsername}`];
        
        // 2. Lanjutkan ke Promise (generateKey)
        generateKey(loggedInUsername)
            .then((key) => {
                logs.push("Laporan berhasil diakses dan ditampilkan di console server.");
                
                // 3. Jalankan Modul Laporan (tampilkanLaporan)
                tampilkanLaporan(key); // Mencetak di Terminal Server
                
                // Kirim hasil sukses ke frontend
                res.json({ status: 'success', message: 'Login berhasil, tugas dijalankan.', logs: logs, key: key });
            })
            .catch((err) => {
                // Tangani error dari generateKey
                logs.push(`Error Key: ${err.message}`);
                res.status(500).json({ status: 'failed', message: 'Error saat menjalankan tugas.', logs: logs });
            });
    });
});

// 5. LISTENER (Menjalankan Server)
app.listen(PORT, () => {
    console.log(`Server Express berjalan di http://localhost:${PORT}`);
    console.log("Buka browser Anda dan navigasi ke alamat tersebut.");
});