const express = require('express');
const path = require('path');
const app = express();

// Middleware untuk membaca JSON dari body request
app.use(express.json());

// Menyajikan file statis (jika file HTML/CSS/JS Anda berada di folder public atau direktori yang sama)
app.use(express.static(path.join(__dirname, 'public'))); 
// Catatan: Jika file admin.html dan lainnya ada di root folder, ganti baris atas dengan: app.use(express.static(__dirname));

app.use('/image', express.static(path.join(__dirname, 'image')));

// Database sementara (In-memory storage) untuk menyimpan statistik klik map/server
let stats = {
    totalVisits: 0,
    totalClicks: 0,
    serversClicked: {
        "Server 01": 0,
        "Server 02": 0
    }
};

// 1. Endpoint untuk Menerima Tracker (Kunjungan & Klik Map) dari Website Utama
app.post('/api/tracker', (req, res) => {
    const { action, serverName } = req.body;

    if (action === 'visit') {
        stats.totalVisits++;
    } else if (action === 'click_join_server') {
        stats.totalClicks++;
        if (serverName && stats.serversClicked[serverName] !== undefined) {
            stats.serversClicked[serverName]++;
        } else if (serverName) {
            // Jika ada server baru di luar Server 01/02
            stats.serversClicked[serverName] = (stats.serversClicked[serverName] || 0) + 1;
        }
    }

    console.log('📊 Statistik Ter-update:', stats);
    res.json({ success: true, message: 'Tracker berhasil dicatat', stats });
});

// 2. Endpoint untuk Mengirim Data Statistik ke Web Control Panel (admin.html)
app.get('/api/stats', (req, res) => {
    res.json(stats);
});

// Jalankan Server pada Port 3000 (atau sesuaikan port Anda)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server pengendali aktif di http://localhost:${PORT}`);
});