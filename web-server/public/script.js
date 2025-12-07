// ==========================================
// YARDIMCI FONKSİYONLAR
// ==========================================

// Kredi Bittiğinde Çıkacak Olan Kırmızı Uyarı Kutusu
function showNoCreditUI(targetElementId) {
    const box = document.getElementById(targetElementId);
    
    // Kutuyu görünür yap ve stillendir
    box.style.display = 'block';
    box.style.backgroundColor = '#fff1f2'; 
    box.style.border = '1px solid #fda4af';
    box.style.color = '#be123c';
    box.style.padding = '20px';
    box.style.borderRadius = '15px';
    box.style.textAlign = 'center';
    box.style.marginTop = '20px';
    
    // Eski classları temizle (yeşil kutu olmasın)
    box.className = ''; 

    // İçeriği doldur
    box.innerHTML = `
        <div style="font-size: 1.5rem; margin-bottom: 10px;">🔒</div>
        <h3 style="margin: 0 0px 5px 0; font-size: 1.1rem; color: #9f1239;">Ücretsiz Hakkınız Doldu</h3>
        <p style="font-size: 0.9rem; margin-bottom: 15px; color: #881337;">
            Analize devam etmek için üyeliğinizi oluşturun.
        </p>
        <a href="/register" class="btn-main" style="display: inline-block; text-decoration: none; font-size: 0.9rem; background: #e11d48; color: white; border: none; padding: 10px 20px;">
            🎁 Kayıt Ol (+2 Kredi Kazan)
        </a>
    `;
}

// Dosyayı Base64'e çeviren yardımcı fonksiyon
const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

// ==========================================
// CHATBOT FONKSİYONLARI
// ==========================================

function toggleChat() {
    const chat = document.getElementById('chatWidget');
    chat.classList.toggle('active');
    if (chat.classList.contains('active')) {
        setTimeout(() => {
            const input = document.getElementById('userInput');
            if(input) input.focus();
        }, 300);
    }
}

async function sendMessage() {
    const input = document.getElementById('userInput');
    const messagesDiv = document.getElementById('messages');
    const text = input.value.trim();
    if (!text) return;

    // KREDİ KONTROLÜ (İstemci Tarafı)
    // Eğer kredi yoksa sunucuya hiç gitme, direkt sohbet balonunda uyarı ver
    if (window.userCredits <= 0) {
        messagesDiv.innerHTML += `<div class="msg user">${text}</div>`;
        input.value = '';
        
        messagesDiv.innerHTML += `
            <div class="msg ai" style="background: #fff1f2; border: 1px solid #fda4af; color: #9f1239;">
                <b>🔒 Hakkınız Doldu</b><br>
                Devam etmek için <a href="/register" style="color:#e11d48; font-weight:bold;">Kayıt Olun (+2 Kredi)</a>
            </div>`;
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
        return; 
    }

    // Mesajı ekle
    messagesDiv.innerHTML += `<div class="msg user">${text}</div>`;
    input.value = '';
    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });
        const data = await res.json();

        // Sunucudan hata dönerse (Güvenlik önlemi)
        if (data.error === 'NO_CREDIT') {
             messagesDiv.innerHTML += `
                <div class="msg ai" style="background: #fff1f2; border: 1px solid #fda4af; color: #9f1239;">
                    <b>🔒 Hakkınız Doldu</b><br>
                    <a href="/register">Kayıt Olun (+2 Kredi)</a>
                </div>`;
             window.userCredits = 0; // JS tarafını güncelle
        } else {
            messagesDiv.innerHTML += `<div class="msg ai">${data.reply}</div>`;
            window.userCredits -= 1; // Başarılıysa krediyi düş
        }
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    } catch (err) {
        messagesDiv.innerHTML += `<div class="msg ai">Hata oluştu.</div>`;
    }
}

function handleEnter(e) { if (e.key === 'Enter') sendMessage(); }


// ==========================================
// AI ANALİZ FONKSİYONLARI
// ==========================================

// 1. VÜCUT ANALİZİ
async function submitBodyAnalysis() {
    // 1. ADIM: İstemci tarafında kredi kontrolü
    if (window.userCredits <= 0) {
        showNoCreditUI('resultBody'); // Direkt uyarıyı göster
        return; // Fonksiyonu durdur
    }

    const yasInp = document.getElementById('yas');
    if (!yasInp) return; 

    const resultBox = document.getElementById('resultBody');
    // Kutuyu sıfırla ve loading moduna al
    resultBox.style = ""; 
    resultBox.className = "ai-result-box"; 
    resultBox.style.display = 'block';
    resultBox.innerText = "Yapay zeka verilerini işliyor...";

    const payload = {
        yas: yasInp.value,
        boy: document.getElementById('boy').value,
        kilo: document.getElementById('kilo').value,
        hedef: document.getElementById('hedef').value
    };

    try {
        const res = await fetch('/api/analyze-body', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.error === 'NO_CREDIT') {
            showNoCreditUI('resultBody');
            window.userCredits = 0;
        } else {
            resultBox.innerText = data.result;
            window.userCredits -= 1;
        }
    } catch (e) {
        resultBox.innerText = "Hata oluştu.";
    }
}

// 2. YEMEK ANALİZİ
async function submitFoodAnalysis() {
    // 1. ADIM: Kredi Kontrolü
    if (window.userCredits <= 0) {
        showNoCreditUI('resultFood');
        return;
    }

    const resultBox = document.getElementById('resultFood');
    resultBox.style = ""; 
    resultBox.className = "ai-result-box";
    resultBox.style.display = 'block';
    resultBox.innerText = "Analiz ediliyor... (Fotoğraflar biraz zaman alabilir)";

    let payload = {};

    // Modu kontrol et
    if (typeof currentMode !== 'undefined' && currentMode === 'image') {
        const fileInput = document.getElementById('fileInput');
        if (fileInput.files.length === 0) {
            resultBox.innerText = "Lütfen bir fotoğraf seçin.";
            return;
        }
        const file = fileInput.files[0];
        const base64Image = await toBase64(file);
        payload = { type: 'image', image: base64Image };
    } else {
        const text = document.getElementById('yemekText').value;
        if (!text) {
            resultBox.innerText = "Lütfen ne yediğinizi yazın.";
            return;
        }
        payload = { type: 'text', text: text };
    }

    try {
        const res = await fetch('/api/analyze-food', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.error === 'NO_CREDIT') {
            showNoCreditUI('resultFood');
            window.userCredits = 0;
        } else {
            resultBox.innerText = data.result;
            window.userCredits -= 1;
        }
    } catch (err) {
        resultBox.innerText = "Hata oluştu.";
    }
}

// 3. ANTRENMAN REVİZE
async function submitWorkout() {
    // 1. ADIM: Kredi Kontrolü
    if (window.userCredits <= 0) {
        showNoCreditUI('resultWorkout');
        return;
    }

    const programInp = document.getElementById('program');
    if (!programInp) return;

    const resultBox = document.getElementById('resultWorkout');
    resultBox.style = "";
    resultBox.className = "ai-result-box";
    resultBox.style.display = 'block';
    resultBox.innerText = "Program düzenleniyor...";

    try {
        const res = await fetch('/api/adjust-workout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                program: programInp.value, 
                sorun: document.getElementById('sorun').value 
            })
        });
        const data = await res.json();

        if (data.error === 'NO_CREDIT') {
            showNoCreditUI('resultWorkout');
            window.userCredits = 0;
        } else {
            resultBox.innerText = data.result;
            window.userCredits -= 1;
        }
    } catch (e) {
        resultBox.innerText = "Hata oluştu.";
    }
}


// ==========================================
// DİĞER FONKSİYONLAR (Slider, Contact)
// ==========================================

// HERO SLIDER OTOMATİK GEÇİŞ
document.addEventListener("DOMContentLoaded", function() {
    const slides = document.querySelectorAll('.hero-slide');
    let currentSlide = 0;
    const slideInterval = 5000; 

    function nextSlide() {
        if(!slides.length) return;
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }

    if(slides.length > 0) {
        setInterval(nextSlide, slideInterval);
    }
});

// İLETİŞİM FORMU GÖNDERME (AJAX)
async function submitContactForm(e) {
    e.preventDefault(); 
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const message = document.getElementById('contactMessage').value;
    const successBox = document.getElementById('contactSuccessMsg');

    try {
        const res = await fetch('/contact-submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message })
        });
        
        if(res.ok) {
            document.getElementById('contactName').value = '';
            document.getElementById('contactEmail').value = '';
            document.getElementById('contactMessage').value = '';
            
            successBox.style.display = 'block';
            setTimeout(() => { successBox.style.display = 'none'; }, 5000);
        }
    } catch (err) {
        alert("Bir hata oluştu.");
    }
}