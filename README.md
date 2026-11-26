# 👑 Grandmaster Suite - Shaxmat va Shashka Platformasi

Zamonaviy, toza, yuqori sifatli SVG figuralariga ega shaxmat va shashka o'yini platformasi. AI Botga qarshi yoki do'stingiz bilan 2 kishilik rejimda o'ynashingiz mumkin.

---

## 🌟 Asosiy Xususiyatlar

### ♟️ 1. Shaxmat (Chess)
- **To'liq xalqaro shaxmat qoidalari**:
  - Piyodaning birinchi yurishida 2 qadam yurishi
  - O'tib ketayotganda urish (**En Passant**)
  - Qisqa va uzun rokirovka (**Castling: O-O, O-O-O**)
  - Piyoda oxirgi qatorga borganda yangi figurani tanlash dialogi (**Pawn Promotion: Farzin, Rux, Fil, Ot**)
  - Shox (**Check**), Mot (**Checkmate**) va Durang (**Stalemate / 50 yurish qoidasi**)
  - Shox xavfi ostidagi shoh katagi qizil nur bilan ko'rsatiladi.

### 🔴 2. Shashka (Checkers / Dama)
- **Xalqaro va rus shashkasi standartlari**:
  - 8x8 qora kataklarda o'ynaladi, har bir tomonda 12 tadan tosh
  - **Urish majburiydir!** (Agar raqib toshini urish imkoniyati bo'lsa, urish shart)
  - Oddiy toshlar oldinga yuradi, lekin **oldinga ham, orqaga ham urishi mumkin**
  - Ketma-ket urish zanjiri (**Multi-jump / Chain capture**)
  - Oxirgi qatorga yetganda **Dama (King)** ga aylanadi va barcha 4 diagonal bo'ylab uchib yuradi hamda uzoqdan uradi.

### 🤖 3. Aqlli AI Bot (Sun'iy intellekt)
- **Minimax algoritmi va Alpha-Beta qirqish** bilan jihozlangan.
- 3 xil qiyinlik darajasi:
  1. **Oson (Easy)**: Yangi boshlovchilar uchun, oddiy yurishlar va tasodifiy harakatlar.
  2. **O'rtacha (Medium)**: Havaskor o'yinchilar uchun, 2-3 yurish oldindan hisoblash.
  3. **Qiyin (Hard)**: Grandmaster darajasi, chuqur tahlil va pozitsion nazorat.
- O'yinchi istagan rangni (Oqlar yoki Qoralar) tanlashi mumkin.

### 🎨 4. Dizayn va Grafika
- **Eng toza va sifatli vektorli SVG figuralar** (shaffof, tiniq, har qanday ekranda buzilmaydi).
- **Shashka toshlari**: Oltin tojli 3D Dama effekti, yaltiroq soyalar.
- **Doska mavzulari**:
  - Zumrad (Emerald - Lichess uslubi)
  - Klassik Yog'och (Walnut)
  - Moviy (Ocean Blue)
  - Tungi (Cyber Dark)
- Yurish mumkin bo'lgan kataklar yoqimli nuqtalar bilan, urish mumkin bo'lgan kataklar qizil doira bilan ko'rsatiladi.
- Oxirgi harakat sariq rang bilan yoritiladi.

### 🔊 5. Ovoz effektlari (Web Audio API)
- Haqiqiy yog'och taxta urilish tovushi
- Figurani urish ovozi
- Shox e'lon qilish ogohlantirish ovozi
- Dama yoki rokirovka bo'lgandagi akkord
- G'alaba va mag'lubiyat musiqalari
- Istalgan vaqtda tovushni o'chirish/yoqish (Mute) tugmasi.

### ⚡ 6. Qo'shimcha qulayliklar
- **Yurishni bekor qilish (Undo)**: adashib yurganda qaytarish imkoniyati.
- **AI Maslahati (Hint)**: Botdan qaysi yurish eng yaxshiligini so'rash.
- **Taxtani aylantirish (Flip board)**.
- **Harakatlar tarixi jadvali** (Algebraik notatsiya bilan).
- **Urilgan figuralar paneli**.
- Telefon, planshet va kompyuter ekranlariga to'liq mos (Responsive).

---

## 🚀 Qanday ishga tushiriladi?

Hech qanday o'rnatish talab etilmaydi! 

1. `index.html` faylini kompyuteringizdagi istalgan brauzerda (Chrome, Edge, Firefox, Safari) oching.
2. Yoki terminal orqali local serverda ishga tushiring:
```bash
npx serve
# yoki
python -m http.server 3000
```
3. Brauzerda ochib o'yindan zavqlaning!
