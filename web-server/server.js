require('dotenv').config();
const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const session = require('express-session'); // YENİ: Oturum yönetimi
const bcrypt = require('bcryptjs'); // YENİ: Şifreleme

const Blog = require('./models/Blog');
const Message = require('./models/Message');
const User = require('./models/User'); // YENİ: User Modeli

const app = express();

// --- AYARLAR ---
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Oturum (Session) Ayarı
app.use(session({
    secret: 'iron-ai-gizli-anahtar', // Güvenlik anahtarı
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 saat oturum açık kalsın
}));
// ... session ayarları bittikten hemen sonra ...

// MİSAFİR KREDİSİ TANIMLAMA (Middleware)
app.use((req, res, next) => {
    // Eğer kullanıcı giriş yapmamışsa ve session'da henüz kredi tanımlanmamışsa
    if (!req.session.user && typeof req.session.guestCredits === 'undefined') {
        req.session.guestCredits = 1; // Misafire 1 kredi ver
    }
    
    // Kullanıcı bilgisini view'lara gönder
    res.locals.user = req.session.user || null;
    
    // Kredi bilgisini de gönder (Navbar'da göstermek istersek diye)
    if (req.session.user) {
        res.locals.credits = req.session.user.credits;
    } else {
        res.locals.credits = req.session.guestCredits;
    }
    
    next();
});
// Her sayfaya kullanıcı bilgisini gönder (Middleware)
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// --- MONGODB BAĞLANTISI ---
// (Buraya kendi linkini koy, şimdilik .env olmadan çalışsın diye elle yazıyorum)
const dbURI = "mongodb+srv://sametarslan:sampersie29@cluster0.s4tgb0o.mongodb.net/ironai?retryWrites=true&w=majority";
mongoose.connect(dbURI)
    .then(() => console.log("✅ MongoDB Bağlantısı Başarılı"))
    .catch((err) => console.error("❌ Veritabanı Hatası:", err));


// --- SAYFA ROTALARI ---

app.get('/', async (req, res) => {
    const latestBlogs = await Blog.find().sort({ _id: -1 }).limit(3);
    res.render('index', { featuredBlogs: latestBlogs });
});

app.get('/blog', async (req, res) => {
    const allBlogs = await Blog.find().sort({ _id: -1 });
    res.render('blog-list', { blogs: allBlogs });
});

app.get('/blog/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (blog) {
            const relatedBlogs = await Blog.find({ _id: { $ne: blog._id } }).limit(5);
            res.render('blog-detail', { blog: blog, relatedBlogs: relatedBlogs });
        } else res.send("Blog bulunamadı.");
    } catch (e) { res.send("Hata."); }
});

app.get('/hakkimda', (req, res) => res.render('about'));
app.get('/iletisim', (req, res) => res.render('contact'));
app.get('/araclar/vucut-analizi', (req, res) => res.render('tools/body'));
app.get('/araclar/yemek-analizi', (req, res) => res.render('tools/food'));
app.get('/araclar/antrenman-revize', (req, res) => res.render('tools/workout'));


// --- AUTH (ÜYELİK) İŞLEMLERİ ---

// 1. Giriş Sayfası
app.get('/login', (req, res) => res.render('login'));

// 2. Kayıt Sayfası
app.get('/register', (req, res) => res.render('register'));

// 3. Kayıt Olma İşlemi
app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        // E-posta var mı kontrol et
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render('register', { error: 'Bu e-posta zaten kayıtlı.' });
        }
        // Şifreyi gizle (Hashle)
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Kullanıcıyı oluştur
        const user = new User({ username, email, password: hashedPassword });
        await user.save();

        res.redirect('/login');
    } catch (err) {
        res.render('register', { error: 'Kayıt sırasında hata oluştu.' });
    }
});

// 4. Giriş Yapma İşlemi
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.render('login', { error: 'Kullanıcı bulunamadı.' });
        }
        // Şifreyi kontrol et
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('login', { error: 'Şifre hatalı.' });
        }
        // Oturumu başlat
        req.session.user = user;
        res.redirect('/');
    } catch (err) {
        res.render('login', { error: 'Giriş hatası.' });
    }
});

// 5. Çıkış Yapma
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});


// --- DİĞER API İŞLEMLERİ ---

// İletişim Formu (JSON Döner)
app.post('/contact-submit', async (req, res) => {
    try {
        const newMessage = new Message({
            name: req.body.name, email: req.body.email, message: req.body.message
        });
        await newMessage.save();
        res.json({ success: true }); // Sayfayı yenilemeden cevap ver
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// AI Servisleri
// --- KREDİLİ API SERVİSLERİ ---

// 1. CHATBOT
app.post('/api/chat', async (req, res) => {
    // Önce kredi var mı bak
    const hasCredit = await checkAndDeductCredit(req);
    if (!hasCredit) {
        return res.json({ error: 'NO_CREDIT', reply: "Krediniz bitti! Devam etmek için lütfen giriş yapın veya kayıt olun." });
    }

    try { const r = await axios.post('http://127.0.0.1:5000/ask-ai', req.body); res.json({ reply: r.data.reply }); } 
    catch (e) { res.json({ reply: "Bağlantı hatası." }); }
});

// 2. VÜCUT ANALİZİ
app.post('/api/analyze-body', async (req, res) => {
    const hasCredit = await checkAndDeductCredit(req);
    if (!hasCredit) return res.json({ error: 'NO_CREDIT', result: "Ücretsiz kullanım hakkınız doldu. Detaylı analiz için lütfen Kayıt Olun." });

    try { const r = await axios.post('http://127.0.0.1:5000/analyze-body', req.body); res.json(r.data); } 
    catch (e) { res.json({ result: "Hata." }); }
});

// 3. ANTRENMAN REVİZE
app.post('/api/adjust-workout', async (req, res) => {
    const hasCredit = await checkAndDeductCredit(req);
    if (!hasCredit) return res.json({ error: 'NO_CREDIT', result: "Hakkınız doldu. Lütfen Kayıt Olun." });

    try { const r = await axios.post('http://127.0.0.1:5000/adjust-workout', req.body); res.json(r.data); } 
    catch (e) { res.json({ result: "Hata." }); }
});

// 4. YEMEK ANALİZİ
app.post('/api/analyze-food', async (req, res) => {
    const hasCredit = await checkAndDeductCredit(req);
    if (!hasCredit) return res.json({ error: 'NO_CREDIT', result: "Hakkınız doldu. Lütfen Kayıt Olun." });

    try { const r = await axios.post('http://127.0.0.1:5000/analyze-food', req.body); res.json(r.data); } 
    catch (e) { res.json({ result: "Hata." }); }
});

app.listen(3000, () => {
    console.log('Site yayında: http://localhost:3000');
});
// --- KREDİ KONTROL VE DÜŞME FONKSİYONU ---
async function checkAndDeductCredit(req) {
    // DURUM 1: Üye Girişi Yapılmışsa
    if (req.session.user) {
        // Veritabanından güncel kullanıcıyı bul
        const user = await User.findById(req.session.user._id);
        if (user && user.credits > 0) {
            user.credits -= 1; // Krediyi düş
            await user.save();
            req.session.user = user; // Session'ı güncelle
            return true; // İşleme izin ver
        }
        return false; // Kredi yok
    } 
    
    // DURUM 2: Misafir Kullanıcıysa
    else {
        if (req.session.guestCredits > 0) {
            req.session.guestCredits -= 1; // Session'dan düş
            return true; // İşleme izin ver
        }
        return false; // Kredi bitti
    }
}