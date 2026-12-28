# Meydandaki askerlerin sözleri: ses > [tür, okunuş]. Köşeli ayraç sesin nasıl söyleneceğidir, yazıya girmez.
# Türler: aci son yardim kavga vurdu ok patlama yuru bekle kork kovala zafer yagmur kar gece emir · sonu "!" olan tür argodur (Ayarlar'dan kapanır)
# Kural: söz, komutanın verebileceği bir emre benzemesin (hoparlörden mikrofona kaçabilir).
SOZ={
'yasli':[
 ['aci','[screaming in pain] Aaah! Kolum! Kolum gitti!'],['aci','[groaning in pain] Ah... böğrüme girdi...'],['son','[weak, dying] Hanıma söyleyin... tarlayı satmasın...'],['son','[weak, gasping] Yetmiş yıl... yaşayacaktım hani...'],
 ['yardim','[shouting] Yaralı var burada! Yaralı var!'],['yardim','[desperate] Dayan aslanım, dayan! Gözünü kapama!'],['kavga','[shouting, furious] Gel bakalım! Gel, dişsiz kaldım ama ısırırım!'],['kavga','[shouting] Arkana bak evlat! Arkana!'],
 ['vurdu','[panting, grim] Bir tane daha... Belim koptu yahu.'],['ok','[shouting] Kafanı koru! Yağmur gibi yağıyor!'],['patlama','[shouting] Kulaklarım! Hiçbir şey duymuyorum!'],['yuru','[grumbling] Bu tepe geçen yıl bu kadar dik değildi.'],['yuru','[grumbling] Dizim ağrıyor. Ya yağmur gelecek, ya düşman.'],
 ['bekle','[quietly] Korkma evlat. Ben de her seferinde korkarım.'],['zafer','[laughing, crying with joy] Yaşıyoruz be! Yaşıyoruz!'],['gece','[whispering] Şşt. Horlayan kimse uyandırın şunu.'],['emir','[amused] Duydunuz, sesi gür çıktı bugün.']],
'genc':[
 ['aci','[screaming in agony] Aaaah! Bacağım! Bacağım!'],['aci','[crying in pain] Çıkarın şunu! Ne olur çıkarın!'],['son','[crying, dying] Anne... Anneciğim...'],['son','[whispering, dying] Üşüyorum... Neden bu kadar soğuk?'],
 ['yardim','[screaming, panicked] Hasan! Hasan kalk! Kalk ne olur!'],['kavga','[screaming] Çok yakınlar! Çok yakınlar!'],['vurdu','[shocked, shaking] Ben... ben mi yaptım bunu?'],['ok','[screaming] Nereden geliyor bunlar?'],['patlama','[screaming, terrified] Yer sallandı! Yer sallandı!'],
 ['yuru','[cheerful] Dönünce evleneceğim ben. Kız daha bilmiyor ama.'],['yuru','[complaining] Ayağım su topladı. Kimse söylemedi bu kadar yürüyeceğimizi.'],['bekle','[whispering, nervous] Ellerim titriyor. Seninkiler de titriyor mu?'],['bekle','[whispering, nervous] Ya dönemezsek?'],
 ['kork','[screaming, panicked] Ben ölmek istemiyorum! İstemiyorum!'],['kovala','[laughing, excited] Bakın, bakın! Bizden korktular!'],['zafer','[screaming with joy] Anne! Yaşıyorum! Yaşıyorum!'],['kar','[shivering] Parmaklarımı hissetmiyorum. Kaç taneydi bunlar?'],['gece','[whispering, scared] Şu çalı az önce orada mıydı?']],
'kaba':[
 ['aci','[roaring in pain] Aaargh! Omzum! Yandı omzum!'],['aci','[through gritted teeth, in pain] Bir şeyim yok... Bir şeyim yok...'],['son','[weak, bitter laugh] Demek... böyle oluyormuş...'],['yardim','[shouting] Tut elimi! Seni burada bırakmam!'],
 ['kavga','[roaring] Sıradaki kim? Kim lan sıradaki?'],['kavga','[roaring] Kılıcım kırıldı! Biri bana kılıç atsın!'],['kavga','[roaring with rage] Bu kardeşim içindi! Bu da benim için!'],['vurdu','[shouting, triumphant] Devrildi! Ağaç gibi devrildi!'],['ok','[shouting] Kalkanım kirpiye döndü be!'],['patlama','[shouting] O neydi öyle?'],
 ['yuru','[laughing] Horlayan sensin, bütün çadır şahit.'],['yuru','[deep, amused] Bana borcun var. Ödemeden ölme sakın.'],['bekle','[low, grim] Gelsinler. Kahvaltı da etmedim zaten.'],['kovala','[shouting, mocking] Nereye? Daha yeni tanışıyorduk!'],['zafer','[roaring with joy] Kazandık! Kazandık lan!'],['emir','[excited] Oh be, sonunda! Bunu bekliyordum!'],
 ['kavga!','[roaring] Vur amına koyayım, vur!'],['aci!','[screaming in pain] Hassiktir! Vuruldum lan!'],['ok!','[shouting] Hangi şerefsiz atıyor bunları?'],['kovala!','[shouting, mocking] Koş lan koş! Anana selam söyle!']],
'alayci':[
 ['aci','[yelping in pain] Ay ay ay! Kalçam! Gülmeyin, kalçam!'],['aci','[screaming in pain] Aaah! Yandım anam, yandım!'],['son','[weak, trying to joke] Çorbamı... kimse içmesin...'],['yardim','[shouting] Buraya! Adam kan kaybediyor!'],
 ['kavga','[shouting, out of breath] Bitmiyor bunlar! Üst üste mi doğurmuşlar?'],['kavga','[shouting] Solunda! Öbür solunda!'],['vurdu','[surprised, proud] Gördünüz mü? Gözüm kapalıydı!'],['ok','[nervous laugh] Iskaladı! Iska... Ah, bu ıskalamadı.'],['patlama','[coughing] Kaşlarım! Kaşlarım yerinde mi?'],
 ['yuru','[deadpan] Annem demişti, terzi ol demişti.'],['yuru','[chatty] Kaç kişiler, saydın mı? Ben otuzda bıraktım.'],['yuru','[chatty] Akşama yine mercimek varsa ben karşı tarafa geçiyorum.'],['bekle','[whispering] Hava da pek güzel. Ölmek için yazık.'],['kork','[screaming] Ben bugün izinliydim! İzinliydim!'],
 ['kovala','[laughing] Şapkanı unuttun! Şapkanı!'],['zafer','[laughing, exhausted] Bitti mi? Gerçekten bitti mi?'],['yagmur','[grumbling] Bir bu eksikti. Çizmemin içinde balık var.'],['kar','[shivering, grumbling] Burnum düştü galiba. Bulan versin.'],['gece','[whispering] Bastığım şey umarım çamurdur.'],['emir','[sighing, amused] Söylemesi kolay tabii.']],
'kadin':[
 ['aci','[screaming in pain] Aah! Elim! Yay tutan elim!'],['son','[weak, dying] Sadağımı... kardeşime verin...'],['yardim','[shouting urgently] Bastır yaraya! Bastır, bırakma!'],['kavga','[shouting] Üstümüze geliyorlar! Görüyorum!'],['vurdu','[calm, proud] Tam gözünden. Rüzgâra rağmen.'],['vurdu','[laughing] O benimdi! Sen kendine başkasını bul!'],
 ['ok','[shouting] Onların okları da bizimki gibi ses çıkarıyormuş!'],['yuru','[teasing] Yavaş yürüyen akşama çorba bulamaz.'],['bekle','[whispering, calm] Nefes al... Nefes ver... Geçecek.'],['kork','[screaming] Çok fazlalar! Oklarım bitti!'],['zafer','[laughing with joy] Başardık! İnanmıyorum, başardık!'],['yagmur','[annoyed] Kirişim ıslandı. Harika.'],['gece','[whispering] Orada biri var. Yemin ederim gördüm.']]}
if __name__=='__main__':
    for k,v in SOZ.items():print(k,len(v),sum(len(t)+1 for _,t in v))
    print(sum(len(t)+1 for v in SOZ.values() for _,t in v))
