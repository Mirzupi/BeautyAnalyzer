Kosmetiikkaseula v3 — INCI-analyysi, OCR, viivakoodiskanneri & Smart Search

Käynnistys:
1. navigoi 
cd beauty-ingredient-scan
2.komento 
npm run dev

1. Ominaisuudet
INCI-analyysi
•	Ainesosien tunnistus ja luokittelu
•	Riskipisteytys
•	Profiilikohtaiset varoitukset
•	Selkeät värikoodit
Smart Search v3
•	Attribuuttien tunnistus (vegan, fragrance free, acne, pregnancy safe…)
•	UI-sirut
•	Profiiliehdotukset
•	Fuzzy search (Fuse.js)
•	Hakuhistoria (IndexedDB)
•	OBF-suodatus profiilien mukaan
OCR-kamera
•	Capacitor Camera (natiivi)
•	File upload fallback (web)
•	Tesseract.js OCR
•	Muokattava tekstialue
•	Analysoi-painike
Viivakoodiskanneri
•	@capacitor-community/barcode-scanner
•	Natiivi + web fallback
•	OBF-haku
•	OCR-fallback jos INCI puuttuu
Profiilit
•	Herkkä iho
•	Vegaani
•	Raskaus
•	Akne
•	Custom (omat säännöt)

2. Asennus
Aja seuraavat komennot projektin juuressa:
npm install
npm run dev

3. Natiivibuild (iOS & Android)
1. Asenna riippuvuudet:
npm install
2. Lisää natiivialustat:
npx cap add ios
npx cap add android
3. Synkronoi Capacitor:
npx cap sync

4. Avaa projektit:
npx cap open ios
npx cap open android
1. Rakenna ja aja:
•	iOS: Xcode → Run
•	Android: Android Studio → Run
2. Web build
Rakenna web-versio seuraavasti:
npm run build
npx cap sync

5. Teknologia stack
•	React 18
•	Vite
•	TypeScript
•	Tailwind CSS
•	Zustand
•	Capacitor 6
•	IndexedDB
•	Tesseract.js
•	Fuse.js

6. Lisenssi
MIT (tai lisää oma lisenssi)

