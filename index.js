const { Client, LocalAuth } = require('whatsapp-web.js');
const express = require('express');
const qrcode = require('qrcode');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// إعداد عميل الواتساب
const client = new Client({
    authStrategy: new LocalAuth({ clientId: "easytasky-session" }),
    puppeteer: { 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

let qrCodeData = null;
let isReady = false;

client.on('qr', (qr) => { qrCodeData = qr; isReady = false; });
client.on('ready', () => { qrCodeData = null; isReady = true; });
client.initialize();

// جعل الكود يرد على المسار الرئيسي / والمسا /status
const handleStatus = async (req, res) => {
    if (isReady) return res.json({ status: 'connected', message: 'متصل ✅' });
    if (qrCodeData) {
        const qrImage = await qrcode.toDataURL(qrCodeData);
        return res.json({ status: 'scan_needed', qr: qrImage });
    }
    return res.json({ status: 'loading', message: 'جاري تشغيل الواتساب...' });
};

app.get('/status', handleStatus);
app.get('/', handleStatus); // لإصلاح مشكلة Cannot GET

app.listen(process.env.PORT || 3000, () => {
    console.log('Server is running');
});