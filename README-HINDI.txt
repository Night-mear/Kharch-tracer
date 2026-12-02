NIGHT KHARCHA — आसान हिंदी सेटअप

जरूरी बात:
यह ZIP एक वेबसाइट प्रोजेक्ट है, तैयार APK नहीं। Google लॉगिन और अलग-अलग यूज़र का क्लाउड डेटा चलाने के लिए Supabase प्रोजेक्ट बनाना होगा। Supabase का Free plan शुरुआत के लिए पर्याप्त हो सकता है; सीमाएँ बदल सकती हैं।

1) Supabase पर प्रोजेक्ट
- https://supabase.com/dashboard खोलें और Google खाते से साइन इन करें।
- New project चुनें, नाम night-kharcha रखें, मजबूत database password बनाएं और सुरक्षित जगह लिख लें।
- प्रोजेक्ट बनने के बाद Project Settings > API खोलें।
- Project URL और anon/public key कॉपी करें। इन्हें सार्वजनिक वेबसाइट में इस्तेमाल किया जा सकता है; service_role key कभी भी वेबसाइट में न डालें।

2) डेटाबेस बनाएं
- Supabase में SQL Editor खोलें।
- इस ZIP की schema.sql फाइल का पूरा SQL कॉपी करके चलाएं।

3) Google लॉगिन चालू करें
- Supabase Dashboard > Authentication > Providers > Google खोलें।
- Google provider enable करें।
- Google Cloud Console में OAuth Client बनाकर Client ID और Client Secret लें।
- Supabase स्क्रीन पर दिखाए गए Callback URL को Google Cloud के Authorized redirect URI में डालें।
- Supabase Authentication > URL Configuration में अपनी GitHub Pages वेबसाइट का URL Site URL और Redirect URL में जोड़ें।
- Google OAuth consent screen configure करें। Google के नियमों के अनुसार कुछ खातों/ऐप्स के लिए testing या verification की जरूरत हो सकती है।

4) वेबसाइट में Supabase जानकारी जोड़ें
- app.js खोलें।
- SUPABASE_URL में अपना Project URL डालें।
- SUPABASE_ANON_KEY में anon/public key डालें।
- service_role key कभी न डालें।

5) एडमिन बनाएं (पहला अकाउंट)
- वेबसाइट पर पहले अपने Google खाते से साइन अप करें।
- Supabase Dashboard > SQL Editor खोलें।
- नीचे दिए SQL में अपना वही Google ईमेल डालकर चलाएं:
  update public.user_roles
  set role='admin'
  where user_id=(select id from auth.users where email='YOUR_GOOGLE_EMAIL');
- YOUR_GOOGLE_EMAIL की जगह अपना असली ईमेल लिखें। यह काम केवल अपने अकाउंट के लिए करें।
- इसके बाद वेबसाइट से logout करके दोबारा login करें। Admin Panel दिखना चाहिए।

6) GitHub Pages पर प्रकाशित करें
- इस ZIP की सभी फाइलें (index.html, style.css, app.js, manifest.json, icon.svg, sw.js, schema.sql, README-HINDI.txt) अपनी repository के root में upload करें।
- GitHub Pages चालू रखें। बदलाव publish होने में कुछ मिनट लग सकते हैं।

सुरक्षा:
- हर यूज़र केवल अपनी transactions पढ़/जोड़/देख सकता है।
- एडमिन यूज़र की प्रोफाइल देख और अकाउंट बंद/चालू कर सकता है।
- एडमिन भी किसी दूसरे यूज़र की निजी खर्च/कमाई entries नहीं देख सकता। यही privacy सुरक्षित रखता है।
- किसी से भी अपना Google password, Supabase database password या secret key साझा न करें।
- Admin role केवल SQL Editor से बदलें; वेबसाइट से कोई यूज़र खुद को admin नहीं बना सकता।

सीमाएँ/अभी बाकी:
- यह शुरुआती संस्करण है। यूज़र बंद करने का विकल्प वेबसाइट पर ऐप में रोकता है; अतिरिक्त server-side account ban के लिए Supabase Auth Admin API/Edge Function की जरूरत होगी।
- CSV export उपलब्ध है। Edit/delete transaction, budget categories, charts और native APK अभी शामिल नहीं हैं।
