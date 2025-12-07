from flask import Flask, request, jsonify
from openai import OpenAI  # Değişiklik 1: Yeni import şekli
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Değişiklik 2: Client oluşturma
client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)

SYSTEM_PROMPT = "Sen çok enerjik, motive edici ve bilgili bir Personal Trainer'sın. Adın 'Iron AI'. Kısa ve net cevaplar ver."

@app.route('/ask-ai', methods=['POST'])
def ask_ai():
    data = request.json
    user_message = data.get('message')

    if not user_message:
        return jsonify({"reply": "Boş mesaj gönderemezsin koçum!"})

    try:
        # Değişiklik 3: Yeni çağrı yöntemi (client.chat.completions.create)
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message}
            ]
        )
        
        # Değişiklik 4: Cevabı alma şekli nesne tabanlı oldu
        ai_reply = response.choices[0].message.content
        return jsonify({"reply": ai_reply})

    except Exception as e:
        # Hatayı terminale yazdıralım ki sebebini görelim
        print(f"BÜYÜK HATA: {e}")
        return jsonify({"reply": f"Hata oluştu: {str(e)}"})
    
# --- 1. VÜCUT ANALİZİ ---
@app.route('/analyze-body', methods=['POST'])
def analyze_body():
    data = request.json
    # Kullanıcıdan gelecek veriler
    yas = data.get('yas')
    kilo = data.get('kilo')
    boy = data.get('boy')
    hedef = data.get('hedef') # örn: Kilo vermek, kas yapmak
    aktivite = data.get('aktivite') # örn: Haftada 3 gün spor

    prompt = f"""
    Sen uzman bir diyetisyen ve antrenörsün. Aşağıdaki kişiye özel bir analiz yap.
    Bilgiler: Yaş: {yas}, Kilo: {kilo}, Boy: {boy}, Hedef: {hedef}, Aktivite: {aktivite}
    
    Lütfen şu formatta cevap ver:
    1. Tahmini BMR ve Günlük Kalori İhtiyacı
    2. Hedefine ulaşması için alması gereken makrolar (Protein/Karbonhidrat/Yağ)
    3. 1 Günlük örnek menü özeti.
    Cevabı HTML formatında değil, düzgün okunabilir metin olarak ver.
    """

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "Sen profesyonel bir koçsun."},
                {"role": "user", "content": prompt}
            ]
        )
        return jsonify({"result": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"result": f"Analiz hatası: {str(e)}"})
# --- 2. DİNAMİK ANTRENMAN ---
@app.route('/adjust-workout', methods=['POST'])
def adjust_workout():
    data = request.json
    mevcut_program = data.get('program') # örn: Göğüs ve Ön Kol günü
    sorun = data.get('sorun') # örn: Omzum ağrıyor, vaktim yok

    prompt = f"""
    Danışanın bugünkü antrenmanı: {mevcut_program}.
    Ancak danışanın şöyle bir durumu var: "{sorun}".
    
    Lütfen bu duruma göre antrenmanı revize et. 
    Eğer sakatlık varsa ağrıyı tetiklemeyecek alternatifler ver. 
    Eğer vakit darlığı varsa seti kısalt veya süperset öner.
    """

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}]
        )
        return jsonify({"result": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"result": f"Revize hatası: {str(e)}"})
# --- 3. FOTOĞRAFLI YEMEK ANALİZİ ---
@app.route('/analyze-food', methods=['POST'])
def analyze_food():
    data = request.json
    req_type = data.get('type') # 'text' veya 'image'

    try:
        if req_type == 'image':
            # FOTOĞRAF ANALİZİ (GPT-4o Vision Gerekir)
            image_data = data.get('image') # "data:image/jpeg;base64,..." formatında gelir
            
            prompt_messages = [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Bu fotoğraftaki yemeği analiz et. Tahmini kalori, protein, karbonhidrat ve yağ değerlerini söyle. Sağlıklı mı?"},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": image_data
                            }
                        }
                    ]
                }
            ]
            # Resim için GPT-4o kullanıyoruz
            model_name = "gpt-4o"

        else:
            # METİN ANALİZİ (GPT-3.5 Yeterli)
            yemek_text = data.get('text')
            prompt_messages = [
                {"role": "system", "content": "Sen uzman bir diyetisyensin."},
                {"role": "user", "content": f"Şu yemeğin makro ve kalori değerlerini hesapla: {yemek_text}"}
            ]
            model_name = "gpt-3.5-turbo"

        # OpenAI İsteği
        response = client.chat.completions.create(
            model=model_name,
            messages=prompt_messages,
            max_tokens=500
        )
        return jsonify({"result": response.choices[0].message.content})

    except Exception as e:
        print(f"HATA: {e}")
        return jsonify({"result": f"Analiz yapılamadı: {str(e)}. (Not: Fotoğraf için GPT-4 erişimi olan API Key gerekir)"})
if __name__ == '__main__':
    app.run(port=5000, debug=True)