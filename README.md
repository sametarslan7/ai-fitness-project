# 🏋️‍♂️ IRON AI - Yapay Zeka Destekli Kişisel Antrenör

**Iron AI**, geleneksel spor koçluğu anlayışını yapay zeka ile birleştiren, kullanıcılarına genetik analiz, beslenme takibi ve dinamik antrenman programları sunan yeni nesil bir web platformudur.

---

## 🚀 Proje Hakkında

Bu proje, **Microservices** mimarisine benzer bir yapıda geliştirilmiştir. Web sunucusu ve kullanıcı arayüzü **Node.js** üzerinde çalışırken, ağır yapay zeka işlemleri arka planda çalışan **Python (Flask)** servisi tarafından yönetilir.

Kullanıcılar; yemeklerinin fotoğrafını çekerek kalori hesabı yapabilir, sakatlık durumlarına göre antrenmanlarını anlık revize edebilir ve 7/24 AI koç ile sohbet edebilirler.

---

## 🌟 Temel Özellikler

### 🧠 Yapay Zeka Araçları
- **🥗 Vision AI (Yemek Analizi):** Tabağınızın fotoğrafını çekin veya içeriğini yazın; AI (GPT-4 Vision) makrolarınızı ve kalorilerinizi hesaplasın.
- **🧬 Genetik Vücut Analizi:** Yaş, boy, kilo ve hedeflerinize göre metabolizma hızınızı ve size özel beslenme stratejisini belirler.
- **💪 Adaptif Antrenman:** "Omzum ağrıyor" veya "Sadece 20 dakikam var" dediğinizde programınızı o güne özel revize eder.
- **💬 AI Chatbot:** Her sayfada size eşlik eden, spor ve sağlık konusundaki sorularınızı yanıtlayan akıllı asistan.

### 💎 Growth Hacking & Üyelik Sistemi
- **Kredi Sistemi:** Misafir kullanıcılar özellikleri 1 kez deneyimleyebilir.
- **Akıllı Dönüşüm:** Kredisi biten kullanıcılar, "+2 Kredi Hediyesi" ile kayıt olmaya yönlendirilir.
- **Güvenli Oturum:** MongoDB üzerinde şifreli (bcrypt) kullanıcı veritabanı ve session yönetimi.

### 📰 İçerik Yönetimi
- **Blog Sistemi:** Spor bilimi üzerine makalelerin yer aldığı, sidebar destekli blog yapısı.
- **Modern UI:** "Glassmorphism" ve "Clean UI" prensiplerine uygun, responsive tasarım.

---

## 🛠️ Teknolojiler ve Mimari

Bu proje iki ana parçadan oluşur:

| Alan | Teknolojiler |
|---|---|
| **Frontend & Web Server** | Node.js, Express, EJS (Template Engine), CSS3 (Custom Grid) |
| **AI Backend** | Python, Flask, OpenAI API (GPT-3.5 & GPT-4o) |
| **Veritabanı** | MongoDB Atlas (Mongoose ODM) |
| **Güvenlik & Auth** | Bcrypt.js, Express-Session, Dotenv |

---

## ⚙️ Kurulum ve Çalıştırma

Projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları izleyin.

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/sametarslan7/ai-fitness-project.git
cd ai-fitness-project
```

### 2. Web Sunucusu Kurulumu (Node.js)
```bash
cd web-server
npm install
```

### 3. AI Sunucusu Kurulumu (Python)
```bash
cd ../ai-server
python -m venv venv
# Windows için:
.\venv\Scripts\activate
# Mac/Linux için: source venv/bin/activate

pip install flask openai python-dotenv
```

### 4. Çevre Değişkenleri (.env)
Her iki klasör (web-server ve ai-server) içine .env dosyası oluşturun ve API anahtarlarınızı girin.

web-server/.env:
```env
MONGO_URI=mongodb+srv://kullanici:sifre@cluster...
```

ai-server/.env:
```env
OPENAI_API_KEY=sk-proj...
```
### 5. Başlatma

İki ayrı terminal açarak sunucuları başlatın.
Terminal 1 (AI Beyni):
```bash
cd ai-server
python app.py
```

Terminal 2 (Web Sitesi):
```bash
cd web-server
node server.js
```
Tarayıcınızda http://localhost:3000 adresine gidin. 🎉

👨‍💻 Geliştirici
Samet Arslan
GitHub: @sametarslan7

⚠️ Not: Bu proje eğitim ve portfolyo amaçlı geliştirilmiştir. Gerçek tıbbi tavsiye yerine geçmez.








