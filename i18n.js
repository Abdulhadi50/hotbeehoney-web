// Hot Bee Honey user app: ar / en / tr. Every visible string lives here. Proper names (Hot Bee Honey, Telegram, Binance, GRAM, TON, Pay ID, usernames) are not translated.
export const LANGS = { en: 'English', ar: 'العربية', tr: 'Türkçe' };
export const PROPER_NAMES = ['Hot Bee Honey', 'Telegram', 'Binance', 'GRAM', 'TON', 'Pay ID'];
const D = {
en: { lbRef:'Referrals', lbTasks:'Tasks', pWeek:'Last 7 days', pMonth:'Last 30 days', pAll:'All time', lbSubRef:'Friends who joined through each person\'s link.', lbSubTasks:'Tasks completed in the selected period.', lbPrizes:'Prizes', lbPrizesTitle:'Leaderboard prizes', lbPrizesNote:'Prizes are not set yet. When the admin sets them they appear here.', lbPlace:'Your place', lbUnit_ref:'friends', lbUnit_tasks:'tasks', gotIt:'Got it', place:'No. {n}', memberSince:'Member since', starsBalance:'Stars balance', noRank:'No rank yet', podiumReward:'Not set yet',
 balance:'Balance', available:'Available to withdraw', honey:'Honey', withdraw:'Withdraw', history:'History',
 jarTitle:'Honey jars', jarSub:'Coming soon', adsTitle:'Watch an ad', adsSub:'Not available yet', tasks:'Tasks',
 nav_draw:'Draw', nav_leaders:'Leaders', nav_home:'Home', nav_friends:'Friends', nav_profile:'Profile',
 t_join_channel:'Join a channel', t_open_link:'Open a link', t_start_bot:'Start a bot', t_partner:'Partner task', t_custom:'Task',
 go:'Go', verify:'Verify', done:'Done', verifying:'Checking…', notJoined:'We could not find you in the channel yet.',
 noTasks:'No tasks right now. Check back later.', 
 leaders:'Leaders', lbNone:'No one is on the board yet. Complete tasks or invite friends to appear here.', leadersEmpty:'The leaderboard is not available yet.', you:'You', rank:'Rank',
 friends:'Friends', inviteTitle:'Invite your friends', inviteSub:'Earn Stars for each friend who completes tasks', copy:'Copy', copied:'Copied', invite:'Invite friends',
 invited:'Invited', earnings:'Earnings', whatYouGet:'What you get', perFriend:'For each friend', perFriendSub:'Amount is set by the admin', notSet:'Not set yet',
 shareText:'Join me in Hot Bee Honey and earn Stars!',
 profile:'Profile', promo:'Promo code', historyRow:'History', advertising:'Advertising', language:'Language', notifications:'Notifications',
 promoTitle:'Enter a promo code', promoPlaceholder:'CODE', redeem:'Redeem', promoOk:'Code redeemed. Stars added: {n}', 
 notifOn:'Notifications are on', notifOff:'Notifications are off', notifHint:'Updates about your withdrawals and tasks come from the bot.',
 adTitle:'Advertise your task', adIntro:'Send a task for review. An admin sets the reward when approving.', adName:'Title', adDesc:'Description', adKind:'Task type', adUrl:'Link', adChat:'Channel or bot username', adImage:'Image link (https)', adSubmit:'Send for review', adSent:'Sent. An admin will review it.',
 mySubs:'My submissions', s_pending:'Pending', s_approved:'Approved', s_rejected:'Rejected', s_paid:'Paid',
 wTitle:'Withdraw', wGram:'GRAM', wBinance:'Binance', wStars:'Stars',
 wAmount:'Amount', wStarsNote:'Whole Stars only. Minimum {min}. Sent to your own Telegram account after admin review.', wMinUnset:'Minimum: not set yet',
 wAddr:'TON address', wPayId:'Pay ID', wQuote:'Get a quote', wUnavailable:'Unavailable until the admin sets a rate.', wSubmit:'Request withdrawal',
 wReview:'Withdrawals are reviewed by an admin and paid manually. "Paid" only shows after an admin records it.', wSent:'Withdrawal requested.',
 hEmpty:'No history yet.', hPoints:'Honey', hStars:'Stars',
 k_task:'Task reward', k_partner_task:'Partner task', k_ad:'Ad', k_promo:'Promo code', k_ticket_purchase:'Ticket', k_admin_adjust:'Adjustment',
 k_referral_reward:'Friend reward', k_draw_prize:'Prize', k_withdrawal_hold:'Withdrawal hold', k_withdrawal_refund:'Withdrawal refund',
 loading:'Loading…', retry:'Retry', close:'Close', cancel:'Cancel', save:'Save', unavailable:'Unavailable', preview:'Preview data, not real',
 openInTelegram:'Open this app inside Telegram.',
 draw:'Draw', drawOff:'The draw is not active right now.', drawTitle:'Honey draw', drawTicketPrice:'Ticket price', drawPrize:'Prize', drawMyTickets:'Your tickets', drawBuy:'Buy tickets', drawQty:'Number of tickets', drawCloses:'Closes', drawWinners:'Winners', drawPick:'Not announced yet', drawBought:'Tickets bought.', drawNone:'No draw is open.',
 e_draw:'The draw is not open or the limit was reached.', e_points:'Not enough Honey.',
 lang_en:'English', lang_ar:'Arabic', lang_tr:'Turkish', adDraftNote:'This task type cannot be verified yet. It is saved as a draft and will not be published as a payable task.', adTitleLang:'Title ({lang})', adDescLang:'Description ({lang})', adAllLangs:'Text is required in all three languages.', taskDefault:'Task',
 e_generic:'Something went wrong. Try again.', e_auth:'Sign-in failed. Reopen the app from Telegram.', e_network:'No connection. Check your internet.',
 e_rejected:'The request was rejected.', e_code:'This code is not available.', e_min:'Amount is below the minimum.', e_unavailable:'Not available right now.', e_notjoined:'Not completed yet.', e_unsupported:'This task type cannot be verified yet.', e_idem:'Request could not be completed. Try again.', e_funds:'Not enough balance.'
},
ar: { lbRef:'الإحالات', lbTasks:'المهام', pWeek:'آخر 7 أيام', pMonth:'آخر 30 يوماً', pAll:'كل الأوقات', lbSubRef:'الأصدقاء الذين انضموا عبر رابط كل شخص.', lbSubTasks:'المهام المنجزة في الفترة المختارة.', lbPrizes:'الجوائز', lbPrizesTitle:'جوائز المتصدرين', lbPrizesNote:'لم تُحدد الجوائز بعد. تظهر هنا عندما تحددها الإدارة.', lbPlace:'مركزك', lbUnit_ref:'أصدقاء', lbUnit_tasks:'مهام', gotIt:'حسناً', place:'المركز {n}', memberSince:'عضو منذ', starsBalance:'رصيد النجوم', noRank:'بلا ترتيب بعد', podiumReward:'لم تُحدد بعد',
 balance:'الرصيد', available:'المتاح للسحب', honey:'العسل', withdraw:'سحب الرصيد', history:'السجل',
 jarTitle:'جرار العسل', jarSub:'قريباً', adsTitle:'شاهد إعلاناً', adsSub:'غير متاح بعد', tasks:'المهام',
 nav_draw:'سحب الجوائز', nav_leaders:'المتصدرون', nav_home:'الرئيسية', nav_friends:'الأصدقاء', nav_profile:'الملف الشخصي',
 t_join_channel:'انضم إلى قناة', t_open_link:'افتح رابطاً', t_start_bot:'ابدأ بوتاً', t_partner:'مهمة شريك', t_custom:'مهمة',
 go:'انتقال', verify:'تحقق', done:'تم', verifying:'جارٍ التحقق…', notJoined:'لم نجدك في القناة بعد.',
 noTasks:'لا توجد مهام الآن. عد لاحقاً.',
 leaders:'المتصدرون', lbNone:'لا أحد في اللوحة بعد. أكمل المهام أو ادعُ أصدقاءك لتظهر هنا.', leadersEmpty:'لوحة المتصدرين غير متاحة بعد.', you:'أنت', rank:'الترتيب',
 friends:'الأصدقاء', inviteTitle:'ادعُ أصدقاءك', inviteSub:'اربح نجوماً عن كل صديق يُكمل المهام', copy:'نسخ', copied:'تم النسخ', invite:'دعوة الأصدقاء',
 invited:'المدعوون', earnings:'الأرباح', whatYouGet:'ما ستحصل عليه', perFriend:'مقابل كل صديق', perFriendSub:'المبلغ تحدده الإدارة', notSet:'لم يُحدد بعد',
 shareText:'انضم إليّ في Hot Bee Honey واربح النجوم!',
 profile:'الملف الشخصي', promo:'رمز ترويجي', historyRow:'السجل', advertising:'الإعلان', language:'اللغة', notifications:'الإشعارات',
 promoTitle:'أدخل رمزاً ترويجياً', promoPlaceholder:'الرمز', redeem:'استخدام', promoOk:'تم استخدام الرمز. النجوم المضافة: {n}',
 notifOn:'الإشعارات مفعّلة', notifOff:'الإشعارات متوقفة', notifHint:'تصلك تحديثات السحب والمهام من البوت.',
 adTitle:'أعلن عن مهمتك', adIntro:'أرسل مهمة للمراجعة. تحدد الإدارة المكافأة عند الموافقة.', adName:'العنوان', adDesc:'الوصف', adKind:'نوع المهمة', adUrl:'الرابط', adChat:'معرّف القناة أو البوت', adImage:'رابط الصورة (https)', adSubmit:'إرسال للمراجعة', adSent:'تم الإرسال. ستراجعه الإدارة.',
 mySubs:'طلباتي', s_pending:'قيد المراجعة', s_approved:'مقبول', s_rejected:'مرفوض', s_paid:'مدفوع',
 wTitle:'سحب', wGram:'GRAM', wBinance:'Binance', wStars:'النجوم',
 wAmount:'المبلغ', wStarsNote:'نجوم كاملة فقط. الحد الأدنى {min}. تُرسل إلى حسابك على Telegram بعد مراجعة الإدارة.', wMinUnset:'الحد الأدنى: لم يُحدد بعد',
 wAddr:'عنوان TON', wPayId:'Pay ID', wQuote:'احصل على عرض سعر', wUnavailable:'غير متاح حتى تحدد الإدارة السعر.', wSubmit:'طلب السحب',
 wReview:'تراجع الإدارة طلبات السحب وتدفعها يدوياً. لا تظهر حالة «مدفوع» إلا بعد تسجيلها من الإدارة.', wSent:'تم إرسال طلب السحب.',
 hEmpty:'لا يوجد سجل بعد.', hPoints:'العسل', hStars:'النجوم',
 k_task:'مكافأة مهمة', k_partner_task:'مهمة شريك', k_ad:'إعلان', k_promo:'رمز ترويجي', k_ticket_purchase:'تذكرة', k_admin_adjust:'تعديل',
 k_referral_reward:'مكافأة صديق', k_draw_prize:'جائزة', k_withdrawal_hold:'حجز سحب', k_withdrawal_refund:'استرداد سحب',
 loading:'جارٍ التحميل…', retry:'إعادة المحاولة', close:'إغلاق', cancel:'إلغاء', save:'حفظ', unavailable:'غير متاح', preview:'بيانات تجريبية وليست حقيقية',
 openInTelegram:'افتح هذا التطبيق داخل Telegram.',
 draw:'سحب الجوائز', drawOff:'سحب الجوائز غير مفعّل حالياً.', drawTitle:'سحب جوائز العسل', drawTicketPrice:'سعر التذكرة', drawPrize:'الجائزة', drawMyTickets:'تذاكرك', drawBuy:'شراء تذاكر', drawQty:'عدد التذاكر', drawCloses:'ينتهي', drawWinners:'الفائزون', drawPick:'لم يُعلن بعد', drawBought:'تم شراء التذاكر.', drawNone:'لا يوجد سحب جوائز مفتوح.',
 e_draw:'سحب الجوائز غير مفتوح أو تم بلوغ الحد.', e_points:'رصيد العسل غير كافٍ.',
 lang_en:'الإنجليزية', lang_ar:'العربية', lang_tr:'التركية', adDraftNote:'لا يمكن التحقق من هذا النوع من المهام بعد. يُحفظ كمسودة ولا يُنشر كمهمة مدفوعة.', adTitleLang:'العنوان ({lang})', adDescLang:'الوصف ({lang})', adAllLangs:'النص مطلوب باللغات الثلاث.', taskDefault:'مهمة',
 e_generic:'حدث خطأ. حاول مرة أخرى.', e_auth:'فشل تسجيل الدخول. أعد فتح التطبيق من Telegram.', e_network:'لا يوجد اتصال. تحقق من الإنترنت.',
 e_rejected:'تم رفض الطلب.', e_code:'هذا الرمز غير متاح.', e_min:'المبلغ أقل من الحد الأدنى.', e_unavailable:'غير متاح حالياً.', e_notjoined:'لم تكتمل بعد.', e_unsupported:'لا يمكن التحقق من هذا النوع من المهام بعد.', e_idem:'تعذر إكمال الطلب. حاول مرة أخرى.', e_funds:'الرصيد غير كافٍ.'
},
tr: { lbRef:'Davetler', lbTasks:'Görevler', pWeek:'Son 7 gün', pMonth:'Son 30 gün', pAll:'Tüm zamanlar', lbSubRef:'Her kişinin bağlantısıyla katılan arkadaşlar.', lbSubTasks:'Seçilen dönemde tamamlanan görevler.', lbPrizes:'Ödüller', lbPrizesTitle:'Liderlik ödülleri', lbPrizesNote:'Ödüller henüz belirlenmedi. Yönetici belirleyince burada görünür.', lbPlace:'Sıran', lbUnit_ref:'arkadaş', lbUnit_tasks:'görev', gotIt:'Anladım', place:'{n}. sıra', memberSince:'Üyelik tarihi', starsBalance:'Stars bakiyesi', noRank:'Henüz sıra yok', podiumReward:'Henüz belirlenmedi',
 balance:'Bakiye', available:'Çekilebilir', honey:'Bal', withdraw:'Çek', history:'Geçmiş',
 jarTitle:'Bal kavanozları', jarSub:'Yakında', adsTitle:'Reklam izle', adsSub:'Henüz kullanılamıyor', tasks:'Görevler',
 nav_draw:'Çekiliş', nav_leaders:'Liderler', nav_home:'Ana sayfa', nav_friends:'Arkadaşlar', nav_profile:'Profil',
 t_join_channel:'Kanala katıl', t_open_link:'Bağlantıyı aç', t_start_bot:'Botu başlat', t_partner:'Ortak görevi', t_custom:'Görev',
 go:'Git', verify:'Doğrula', done:'Tamam', verifying:'Kontrol ediliyor…', notJoined:'Seni henüz kanalda bulamadık.',
 noTasks:'Şu an görev yok. Daha sonra tekrar bak.',
 leaders:'Liderler', lbNone:'Henüz tabloda kimse yok. Görevleri tamamla veya arkadaşlarını davet et.', leadersEmpty:'Lider tablosu henüz kullanılamıyor.', you:'Sen', rank:'Sıra',
 friends:'Arkadaşlar', inviteTitle:'Arkadaşlarını davet et', inviteSub:'Görevleri tamamlayan her arkadaş için Stars kazan', copy:'Kopyala', copied:'Kopyalandı', invite:'Arkadaşları davet et',
 invited:'Davet edilen', earnings:'Kazanç', whatYouGet:'Neler kazanırsın', perFriend:'Her arkadaş için', perFriendSub:'Tutarı yönetici belirler', notSet:'Henüz belirlenmedi',
 shareText:'Hot Bee Honey\'de bana katıl ve Stars kazan!',
 profile:'Profil', promo:'Promosyon kodu', historyRow:'Geçmiş', advertising:'Reklam', language:'Dil', notifications:'Bildirimler',
 promoTitle:'Promosyon kodu gir', promoPlaceholder:'KOD', redeem:'Kullan', promoOk:'Kod kullanıldı. Eklenen Stars: {n}',
 notifOn:'Bildirimler açık', notifOff:'Bildirimler kapalı', notifHint:'Çekim ve görev güncellemeleri bottan gelir.',
 adTitle:'Görevini tanıt', adIntro:'İnceleme için bir görev gönder. Ödülü onay sırasında yönetici belirler.', adName:'Başlık', adDesc:'Açıklama', adKind:'Görev türü', adUrl:'Bağlantı', adChat:'Kanal veya bot kullanıcı adı', adImage:'Görsel bağlantısı (https)', adSubmit:'İncelemeye gönder', adSent:'Gönderildi. Bir yönetici inceleyecek.',
 mySubs:'Gönderilerim', s_pending:'Beklemede', s_approved:'Onaylandı', s_rejected:'Reddedildi', s_paid:'Ödendi',
 wTitle:'Çek', wGram:'GRAM', wBinance:'Binance', wStars:'Stars',
 wAmount:'Tutar', wStarsNote:'Yalnızca tam Stars. Asgari {min}. Yönetici incelemesinden sonra kendi Telegram hesabına gönderilir.', wMinUnset:'Asgari tutar: henüz belirlenmedi',
 wAddr:'TON adresi', wPayId:'Pay ID', wQuote:'Teklif al', wUnavailable:'Yönetici bir oran belirleyene kadar kullanılamaz.', wSubmit:'Çekim talep et',
 wReview:'Çekimleri bir yönetici inceler ve elle öder. "Ödendi" yalnızca yönetici kaydettikten sonra görünür.', wSent:'Çekim talebi gönderildi.',
 hEmpty:'Henüz geçmiş yok.', hPoints:'Bal', hStars:'Stars',
 k_task:'Görev ödülü', k_partner_task:'Ortak görevi', k_ad:'Reklam', k_promo:'Promosyon kodu', k_ticket_purchase:'Bilet', k_admin_adjust:'Düzeltme',
 k_referral_reward:'Arkadaş ödülü', k_draw_prize:'Ödül', k_withdrawal_hold:'Çekim bloke', k_withdrawal_refund:'Çekim iadesi',
 loading:'Yükleniyor…', retry:'Tekrar dene', close:'Kapat', cancel:'İptal', save:'Kaydet', unavailable:'Kullanılamıyor', preview:'Önizleme verisi, gerçek değil',
 openInTelegram:'Bu uygulamayı Telegram içinde aç.',
 draw:'Çekiliş', drawOff:'Çekiliş şu an etkin değil.', drawTitle:'Bal çekilişi', drawTicketPrice:'Bilet fiyatı', drawPrize:'Ödül', drawMyTickets:'Biletlerin', drawBuy:'Bilet al', drawQty:'Bilet sayısı', drawCloses:'Bitiş', drawWinners:'Kazananlar', drawPick:'Henüz açıklanmadı', drawBought:'Biletler alındı.', drawNone:'Açık çekiliş yok.',
 e_draw:'Çekiliş açık değil veya sınıra ulaşıldı.', e_points:'Yeterli Bal yok.',
 lang_en:'İngilizce', lang_ar:'Arapça', lang_tr:'Türkçe', adDraftNote:'Bu görev türü henüz doğrulanamıyor. Taslak olarak kaydedilir ve ödüllü görev olarak yayınlanmaz.', adTitleLang:'Başlık ({lang})', adDescLang:'Açıklama ({lang})', adAllLangs:'Metin üç dilde de zorunludur.', taskDefault:'Görev',
 e_generic:'Bir şeyler ters gitti. Tekrar dene.', e_auth:'Giriş başarısız. Uygulamayı Telegram\'dan yeniden aç.', e_network:'Bağlantı yok. İnterneti kontrol et.',
 e_rejected:'İstek reddedildi.', e_code:'Bu kod kullanılamıyor.', e_min:'Tutar asgari tutarın altında.', e_unavailable:'Şu an kullanılamıyor.', e_notjoined:'Henüz tamamlanmadı.', e_unsupported:'Bu görev türü henüz doğrulanamıyor.', e_idem:'İstek tamamlanamadı. Tekrar dene.', e_funds:'Bakiye yetersiz.'
}};
let lang = 'en';
export function detectLang(tgCode) { const s = localStorage.getItem('hbh_lang'); if (D[s]) return s; const c = (tgCode || '').slice(0, 2); return D[c] ? c : 'en'; }
export function setLang(l) { if (!D[l]) return; lang = l; localStorage.setItem('hbh_lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; }
export const getLang = () => lang;
export function t(k, vars) { let s = D[lang][k]; if (s === undefined) { s = D.en[k]; console.warn('missing i18n key', lang, k); } if (s === undefined) return k; return vars ? s.replace(/\{(\w+)\}/g, (_, v) => vars[v]) : s; }
// Worker/server messages are mapped to keys here, so no raw English text reaches the screen.
export function errKey(msg) { const m = String(msg || '').toLowerCase();
  if (m.includes('draw not open') || m.includes('outside window') || m.includes('ticket limit')) return 'e_draw'; if (m.includes('insufficient points')) return 'e_points'; if (m.includes('code unavailable')) return 'e_code'; if (m.includes('minimum')) return 'e_min'; if (m.includes('not joined')) return 'e_notjoined';
  if (m.includes('not implemented')) return 'e_unsupported'; if (m.includes('unavailable') || m.includes('until rates')) return 'e_unavailable';
  if (m.includes('idempotency')) return 'e_idem'; if (m.includes('rejected')) return 'e_rejected'; return 'e_generic'; }
export const fmtNum = (n, max = 6) => new Intl.NumberFormat(lang === 'ar' ? 'en-US' : lang, { maximumFractionDigits: max }).format(n);   // Latin digits for amounts in every language
export const fmtDate = d => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(d));
export const keysOf = l => Object.keys(D[l]);
export const dict = D;
