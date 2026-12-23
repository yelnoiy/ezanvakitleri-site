/* Zikirler: sabah ve akşam zikirleri okuyucusu.
   Zamanlar (a: Arapça okuyuşun, t: Türkçe anlamın başladığı saniye) zikir.m4a kaydına göredir.
   Türkçe metinler kayıttaki anlatımın kendisidir; dört Kur'an metni tevhid_meali.js'den gelir. */
(function () {
  'use strict';
  var END = 827.5;
  var Z = [
    { ad: 'Giriş duası', a: 0, t: 7, ar: 'الْحَمْدُ لِلَّهِ وَحْدَهُ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى مَنْ لَا نَبِيَّ بَعْدَهُ', tr: 'Hamd, tümüyle bir ve tek olan Allah\'a mahsustur. Salât ve selam, kendisinden sonra peygamber olmayan Muhammed\'in üzerine olsun.' },
    { ad: 'Âyete\'l-Kürsî', a: 16.3, t: 64.2, k: [2, 255] },
    { ad: 'İhlâs sûresi', kez: 3, a: 118.3, t: 141.3, k: [112] },
    { ad: 'Felak sûresi', kez: 3, a: 165, t: 188, k: [113] },
    { ad: 'Nâs sûresi', kez: 3, a: 207.5, t: 235.9, k: [114] },
    { ad: 'Mülk Allah\'ındır', a: 257.5, t: 292.8, ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ', tr: 'Mülk, Allah\'a ait olduğu hâlde sabahladık. Hamd Allah\'adır. Allah\'tan başka hak ilah yoktur. O tektir ve ortağı yoktur. Mülk O\'nundur. Hamd O\'nadır ve O, her şeye gücü yetendir. Rabbim! Senden bugünde olan ve bugünden sonraki hayrı ister, bugünün şerrinden ve bugünden sonraki şerden de sana sığınırım. Rabbim! Tembellikten ve ihtiyarlığın kötülüğünden sana sığınırım. Rabbim! Cehennemdeki ve kabirdeki azaptan sana sığınırım.' },
    { ad: 'Seninle sabahlarız', a: 331, t: 339, ar: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', tr: 'Allah\'ım! Senin yardımınla sabahlar ve yine senin yardımınla akşamlarız. Senin yardımınla yaşar ve yine senin yardımınla ölürüz. Ve dönüş sanadır.' },
    { ad: 'Seyyidü\'l-istiğfâr', a: 351, t: 374.2, ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', tr: 'Allah\'ım! Sen benim Rabbimsin. Senden başka hak ilah yok. Beni sen yarattın ve ben senin kulunum. Gücüm yettiğince sana verdiğim ahit ve vaat üzereyim. Yaptıklarımın şerrinden sana sığınırım. Üzerime olan nimetini ve günahlarımı kabul ve itiraf ediyorum. Beni bağışla. Şüphesiz, günahları ancak sen bağışlarsın.' },
    { ad: 'Şahit tutma duası', kez: 4, a: 401, t: 419.6, ar: 'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ', tr: 'Allah\'ım! Senden başka hak ilah olmayan Allah olduğuna ve Muhammed\'in de kulun ve resûlün olduğuna seni, arşını taşıyanları, meleklerini ve bütün yarattıklarını şahit tutarak sabahladım.' },
    { ad: 'Şükür duası', a: 433.6, t: 444.2, ar: 'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ، فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ', tr: 'Allah\'ım! Benim veya kullarından birinin yanında sabaha çıkan her nimet ancak sendendir. Ortağın yoktur. Hamd sanadır, şükür sanadır.' },
    { ad: 'Âfiyet duası', kez: 3, a: 455.4, t: 477.3, ar: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ', tr: 'Allah\'ım! Bedenime âfiyet ver. Allah\'ım! Kulağıma âfiyet ver. Allah\'ım! Gözüme âfiyet ver. Senden başka hak ilah yok. Allah\'ım! Küfürden ve fakirlikten sana sığınırım. Kabir azabından sana sığınırım. Senden başka hak ilah yok.' },
    { ad: 'Allah bana yeter', kez: 7, a: 494, t: 500.2, ar: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', tr: 'Allah bana yeter. O\'ndan başka hak ilah yok. O\'na tevekkül ettim. O, yüce arşın Rabbidir.' },
    { ad: 'Af ve âfiyet duası', a: 509.8, t: 541.6, ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي، وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي', tr: 'Allah\'ım! Dünya ve ahirette senden af ve âfiyet dilerim. Allah\'ım! Dinim, dünyam, ailem ve malım hakkında senden af ve âfiyet dilerim. Allah\'ım! Kusurlarımı gizle ve korkularımdan emin kıl. Allah\'ım! Beni önümden, arkamdan, sağımdan, solumdan, üstümden koru. Yere batırılarak ayağımın altından helak edilmekten azametine sığınırım.' },
    { ad: 'Gaybı bilen Rabbim', a: 571.3, t: 594.2, ar: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ', tr: 'Gizliyi ve aşikârı bilen, göklerin ve yerin yaratıcısı Allah\'ım! Her şeyin Rabbi ve sahibi! Senden başka hak ilah olmadığına şehadet ederim. Nefsimin şerrinden sana sığınırım. Şeytanın ve şirkinin şerrinden, nefsime kötülük etmekten veya o kötülüğü bir Müslüman\'a götürmekten sana sığınırım.' },
    { ad: 'Hiçbir şey zarar veremez', kez: 3, a: 618, t: 626, ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', tr: 'İsmiyle yerde ve gökte hiçbir şeyin zarar veremeyeceği Allah\'ın adıyla. O, hakkıyla işiten ve her şeyi bilendir.' },
    { ad: 'Rıza duası', kez: 3, a: 635.8, t: 644.2, ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا', tr: 'Rab olarak Allah\'tan, din olarak İslam\'dan, nebi olarak Muhammed\'den (sallallahu aleyhi ve sellem) razı oldum.' },
    { ad: 'Yâ Hayy, yâ Kayyûm', a: 653, t: 664.7, ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ', tr: 'Yâ Hayy, yâ Kayyûm! Rahmetinle yardım dilerim. Tüm işlerimi ıslah et ve beni göz açıp kapayıncaya kadar bile nefsime bırakma.' },
    { ad: 'Günün hayrı', a: 672.8, t: 691.5, ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ: فَتْحَهُ، وَنَصْرَهُ، وَنُورَهُ، وَبَرَكَتَهُ، وَهُدَاهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهِ وَشَرِّ مَا بَعْدَهُ', tr: 'Mülk, âlemlerin Rabbi olan Allah\'ın olduğu hâlde sabahladık. Allah\'ım! Senden bugünün hayrını, fethini, zaferini, nurunu, bereketini ve hidayetini dilerim. Ondaki ve sonrasındaki şerden sana sığınırım.' },
    { ad: 'İslam fıtratı', a: 706, t: 723.6, ar: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ', tr: 'İslam fıtratı, ihlas kelimesi ve nebimiz Muhammed\'in (sallallahu aleyhi ve sellem) dini üzere; müşriklerden olmayan, müslim ve hanif olan babamız İbrahim\'in milleti üzere sabaha eriştik.' },
    { ad: 'Sübhânallâhi ve bihamdihî', kez: 100, a: 739.6, t: 742.6, ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Allah\'ı, kendisine hamd ederek tüm noksanlıklardan tenzih ederim.' },
    { ad: 'Tevhid zikri', kez: 100, a: 747.2, t: 755.8, ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', tr: 'Allah\'tan başka hak ilah yoktur. O tektir ve ortağı yoktur. Mülk O\'nun ve hamd O\'nadır. Ve O, her şeye gücü yetendir.' },
    { ad: 'Yarattıkları sayısınca', kez: 3, a: 767.6, t: 774.6, ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', tr: 'Yarattıklarının sayısınca, kendisinin razı olacağı kadar, arşının ağırlığı ve kelimelerinin çokluğunca hamd ederek Allah\'ı tüm noksanlıklardan tenzih ederim.' },
    { ad: 'Faydalı ilim duası', a: 787.3, t: 793.3, ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', tr: 'Allah\'ım! Senden faydalı bir ilim, temiz bir rızık ve makbul bir amel dilerim.' },
    { ad: 'İstiğfar', kez: 100, a: 801.4, t: 804, ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', tr: 'Allah\'tan mağfiret diler ve O\'na tevbe ederim.' },
    { ad: 'Allah\'ın kelimelerine sığınma', kez: 3, a: 808, t: 812.6, ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', tr: 'Yarattıklarının şerrinden Allah\'ın eksiksiz kelimelerine sığınırım.' },
    { ad: 'Salât ve selam', kez: 10, a: 818, t: 820.6, ar: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', tr: 'Allah\'ım! Nebimiz Muhammed\'e salât ve selam eyle.' }
  ];
  Z.forEach(function (z, i) {
    z.son = Z[i + 1] ? Z[i + 1].a : END;
    if (!z.k) return;
    var s = window.TEVHID_MEAL.sureler.filter(function (x) { return +x.sure_no === z.k[0]; })[0];
    var v = z.k[1] ? s.ayetler.filter(function (a, n) { return +(a.no || n + 1) === z.k[1]; }) : s.ayetler;
    z.ar = v.map(function (a) { return a.arapca; }).join(' ۝ '); z.tr = v.map(function (a) { return a.turkce; }).join(' ');
  });

  var $ = function (id) { return document.getElementById(id); };
  var ic = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var PLAY = ic('<path class="dolu" d="M8 5.200v13.600a1 1 0 0 0 1.5.85l11-6.800a1 1 0 0 0 0-1.700l-11-6.800A1 1 0 0 0 8 5.200z"/>'), PAUSE = ic('<path class="dolu" d="M7 4.500h3.200v15H7zM13.8 4.500H17v15h-3.200z"/>');
  var clock = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  var mem = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var today = function () { return new Date().toLocaleDateString('sv'); };

  $('zikirler').innerHTML = '<div class="zk">' +
    '<header><h2>Zikirler</h2><button class="hdr-btn" id="zk-dua" aria-label="Hısnü\'l Müslim duaları">' + ic('<path d="M12 6.500C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.500V5c-3-.5-6 0-8 1.500zm0 0V19"/>') + '</button><button class="hdr-btn" id="zk-ac" aria-label="Bütün zikirler">' + ic('<path d="M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01"/>') + '</button></header>' +
    '<article class="glass-card zk-kart" id="zk-kart"><div class="zk-ust"><div><h3 id="zk-ad"></h3><p id="zk-no"></p></div><button id="zk-say"></button></div>' +
    '<div class="zk-metin" id="zk-metin" tabindex="0"><p class="zk-ar" id="zk-ar" lang="ar" dir="rtl"></p><p class="zk-tr" id="zk-tr"></p></div></article>' +
    '<div class="zk-cal"><div class="zk-iz"><span id="zk-su">0:00</span><input type="range" id="zk-git" min="0" max="1000" value="0" aria-label="Zikrin içinde ilerle"><span id="zk-kalan">0:00</span></div>' +
    '<div class="zk-tus"><button id="zk-tek" aria-pressed="false" aria-label="Bu zikri tekrarla">' + ic('<path d="M5 12V9.500A3.5 3.5 0 0 1 8.5 6H19m-3-3 3 3-3 3M19 12v2.500a3.5 3.5 0 0 1-3.5 3.500H5m3 3-3-3 3-3"/>') + '</button>' +
    '<button id="zk-geri" aria-label="Önceki zikir">' + ic('<path class="dolu" d="M18 6.200v11.600a.8.8 0 0 1-1.2.700L8 12.700a.8.8 0 0 1 0-1.400l8.8-5.800a.8.8 0 0 1 1.2.700z"/><path d="M6 5.500v13"/>') + '</button>' +
    '<button id="zk-oynat" aria-label="Dinle">' + PLAY + '</button>' +
    '<button id="zk-ileri" aria-label="Sonraki zikir">' + ic('<path class="dolu" d="M6 6.200v11.600a.8.8 0 0 0 1.2.700l8.8-5.800a.8.8 0 0 0 0-1.400L7.2 5.500a.8.8 0 0 0-1.2.700z"/><path d="M18 5.500v13"/>') + '</button>' +
    '<button id="zk-hiz" aria-label="Okuma hızı">1×</button></div></div></div>' +
    '<div class="kur-perde" id="zk-perde"><div class="kur zk-liste" tabindex="-1" role="dialog" aria-modal="true" aria-label="Bütün zikirler"><header><h2>Sabah ve akşam zikirleri</h2><button class="hdr-btn" id="zk-kapat" aria-label="Kapat">' + ic('<path d="m6 6 12 12M18 6 6 18"/>') + '</button></header><button id="zk-indir"></button><ol id="zk-ol"></ol></div></div>';
  document.body.appendChild($('zk-perde')); /* sayfa geçiş animasyonundan bağımsız dursun */

  var au = new Audio(); au.preload = 'metadata'; au.setAttribute('playsinline', '');
  var at = Math.min(Z.length - 1, Math.max(0, parseInt(mem('zikirNo'), 10) || 0)), tek = false, hiz = 1, sliding = false, half = '', want = null;

  /* ---------- Günlük tekrar sayacı ---------- */
  var say = {}; try { say = JSON.parse(mem('zikirSay')) || {}; } catch (e) {}
  if (say.gun !== today()) say = { gun: today() };
  function count() {
    var z = Z[at], n = say[at] || 0, b = $('zk-say');
    b.hidden = !z.kez; if (!z.kez) return;
    b.innerHTML = '<b>' + n + '</b> / ' + z.kez;
    b.style.setProperty('--dolu', Math.min(1, n / z.kez) * 100 + '%');
    b.classList.toggle('tamam', n >= z.kez);
    b.setAttribute('aria-label', z.kez + ' tekrardan ' + n + ' tanesi okundu, saymak için dokun');
  }
  $('zk-say').onclick = function () {
    if (say.gun !== today()) say = { gun: today() };
    var z = Z[at], n = say[at] || 0; say[at] = n >= z.kez ? 0 : n + 1;
    mem('zikirSay', JSON.stringify(say)); count(); mark();
    if (typeof hapticTick === 'function') hapticTick(); else if (navigator.vibrate) navigator.vibrate(12);
  };

  /* ---------- Metin ---------- */
  function show(i, dir) {
    at = i; half = ''; mem('zikirNo', i);
    var z = Z[i];
    $('zk-ad').textContent = z.ad; $('zk-no').textContent = (i + 1) + ' / ' + Z.length;
    $('zk-ar').textContent = z.ar; $('zk-tr').textContent = z.tr;
    $('zk-metin').scrollTop = 0; $('zk-ar').classList.remove('sonuk'); $('zk-tr').classList.remove('sonuk');
    count(); mark(); media();
    $('zk-geri').disabled = i === 0; $('zk-ileri').disabled = i === Z.length - 1;
    if (dir && $('zk-kart').animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('zk-metin').animate([{ opacity: 0, transform: 'translateX(' + dir * 26 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
  /* Okunan dil parlak, diğeri sönük; Türkçesi başlayınca metin oraya kayar */
  function follow(t) {
    var h = t >= Z[at].t ? 'tr' : 'ar'; if (h === half) return; half = h;
    $('zk-ar').classList.toggle('sonuk', h === 'tr'); $('zk-tr').classList.toggle('sonuk', h === 'ar');
    var m = $('zk-metin'); m.scrollTo({ top: h === 'tr' ? $('zk-tr').offsetTop - m.offsetTop - 12 : 0, behavior: 'smooth' });
  }

  /* ---------- Oynatma ---------- */
  var now = function () { return want !== null ? want : au.currentTime; };
  function seek(t) { want = t; if (au.readyState > 0) { au.currentTime = t; want = null; } paint(); }
  au.addEventListener('loadedmetadata', function () { if (want !== null) { au.currentTime = want; want = null; } });
  function paint() {
    var z = Z[at], len = z.son - z.a, t = Math.min(len, Math.max(0, now() - z.a));
    if (!sliding) { $('zk-git').value = t / len * 1000; $('zk-git').style.setProperty('--p', t / len * 100 + '%'); }
    $('zk-su').textContent = clock(t); $('zk-kalan').textContent = clock(len);
  }
  au.addEventListener('timeupdate', function () {
    if (want !== null || au.seeking) return;
    var t = au.currentTime, z = Z[at];
    if (t >= z.son - .08) {
      if (tek) return seek(z.a);
      if (at === Z.length - 1) { au.pause(); seek(z.a); return; }
      show(at + 1, 1);
    } else if (t < z.a - 1) { for (var i = Z.length - 1; i > 0 && Z[i].a > t; i--); show(i, -1); }
    if (!au.paused) follow(t);
    paint();
  });
  function state() {
    var on = !au.paused; $('zk-oynat').innerHTML = on ? PAUSE : PLAY; $('zk-oynat').setAttribute('aria-label', on ? 'Duraklat' : 'Dinle');
    document.body.classList.toggle('zikir-calar', on);
    if (!on) { half = ''; $('zk-ar').classList.remove('sonuk'); $('zk-tr').classList.remove('sonuk'); }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
  }
  ['play', 'pause', 'ended'].forEach(function (e) { au.addEventListener(e, state); });
  au.addEventListener('waiting', function () { $('zk-oynat').classList.add('bekle'); });
  ['playing', 'pause', 'error'].forEach(function (e) { au.addEventListener(e, function () { $('zk-oynat').classList.remove('bekle'); }); });
  function fail() { au.removeAttribute('src'); au.load(); if (typeof toast === 'function') toast('Ses açılamadı. İnternetini kontrol edip tekrar dene.', 'fa-triangle-exclamation'); }
  /* APK dosyaları parça parça veremediği için orada kayıt önce belleğe alınır, yoksa sarma çalışmaz */
  var blob = null;
  function play() {
    if (window.AuraNative && !blob) {
      $('zk-oynat').classList.add('bekle');
      return fetch('zikir.m4a').then(function (r) { if (!r.ok) throw r; return r.blob(); }).then(function (b) { blob = URL.createObjectURL(b); play(); })
        .catch(function () { $('zk-oynat').classList.remove('bekle'); fail(); });
    }
    try { if (quranAudio && !quranAudio.paused) stopAudio(); } catch (e) {}
    if (!au.getAttribute('src')) { want = now() >= Z[at].a && now() < Z[at].son ? now() : Z[at].a; au.src = blob || 'zikir.m4a'; }
    au.playbackRate = hiz; media();
    var p = au.play(); if (p && p.catch) p.catch(function (e) { if (e.name !== 'AbortError') fail(); });
  }
  function go(i, start) {
    i = Math.max(0, Math.min(Z.length - 1, i)); var dir = Math.sign(i - at);
    show(i, dir); seek(Z[i].a); if (start || !au.paused) play();
  }
  $('zk-oynat').onclick = function () { if (au.paused) play(); else au.pause(); };
  /* Zikrin ortasındayken "önceki" önce başa sarar */
  var back = function () { if (now() - Z[at].a > 4 && !au.paused) seek(Z[at].a); else go(at - 1); };
  $('zk-geri').onclick = back; $('zk-ileri').onclick = function () { go(at + 1); };
  $('zk-tek').onclick = function () { tek = !tek; this.setAttribute('aria-pressed', tek); if (typeof toast === 'function') toast(tek ? 'Bu zikir tekrarlanacak' : 'Tekrar kapandı', 'fa-repeat'); };
  $('zk-hiz').onclick = function () { hiz = { 1: 1.25, 1.25: 1.5, 1.5: .75, .75: 1 }[hiz]; au.playbackRate = hiz; this.textContent = String(hiz).replace('.', ',') + '×'; };
  $('zk-git').addEventListener('input', function () { sliding = true; var z = Z[at], t = this.value / 1000 * (z.son - z.a); this.style.setProperty('--p', this.value / 10 + '%'); $('zk-su').textContent = clock(t); });
  $('zk-git').addEventListener('change', function () { sliding = false; var z = Z[at]; seek(z.a + Math.min(.995, this.value / 1000) * (z.son - z.a)); half = ''; });

  var sx = null, sy;
  $('zk-kart').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('zk-kart').addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) go(at + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Kilit ekranı ve kulaklık tuşları */
  function media() {
    if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: Z[at].ad, artist: 'Sabah ve akşam zikirleri', album: 'Ezan Vakitleri', artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] });
    var h = { play: play, pause: function () { au.pause(); }, previoustrack: back, nexttrack: function () { go(at + 1); } };
    Object.keys(h).forEach(function (k) { try { navigator.mediaSession.setActionHandler(k, h[k]); } catch (e) {} });
  }
  /* Ezan ya da Kur'an başlayınca zikir sussun */
  ['playAdhan', 'playAyah'].forEach(function (f) { var old = window[f]; if (old) window[f] = function () { au.pause(); return old.apply(this, arguments); }; });

  /* ---------- Liste ---------- */
  $('zk-ol').innerHTML = Z.map(function (z, i) { return '<li><button data-i="' + i + '"><i>' + (i + 1) + '</i><span>' + z.ad + '<small></small></span><em>' + clock(z.son - z.a) + '</em></button></li>'; }).join('');
  function mark() {
    [].forEach.call($('zk-ol').querySelectorAll('button'), function (b, i) {
      if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      var n = say[i] || 0; b.querySelector('small').textContent = Z[i].kez ? (n >= Z[i].kez ? 'Tamamlandı' : Z[i].kez + ' kez' + (n ? ', ' + n + ' okundu' : '')) : '';
    });
  }
  var veil = $('zk-perde'); veil.inert = true;
  function sheet(on) {
    veil.classList.toggle('acik', on); veil.inert = !on;
    if (on) { veil.firstChild.focus({ preventScroll: true }); var c = veil.querySelector('[aria-current]'); if (c) c.scrollIntoView({ block: 'center' }); }
  }
  /* Android geri tuşu önce listeyi kapatsın */
  var geri = window.auraHandleBack;
  window.auraHandleBack = function () { if (veil.classList.contains('acik')) { sheet(false); return true; } return geri ? geri() : false; };
  $('zk-ac').onclick = function () { sheet(true); }; $('zk-kapat').onclick = function () { sheet(false); };
  veil.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) { go(+b.dataset.i, true); sheet(false); } else if (e.target === veil) sheet(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && veil.classList.contains('acik')) sheet(false); });
  $('zk-dua').onclick = function () { toggleHisnul(); };

  /* ---------- Kaydı telefona indirme ---------- */
  var ind = $('zk-indir'), here = false;
  function label() { ind.textContent = here ? 'Ses telefonda, internetsiz çalar. Silmek için dokun' : 'Sesi telefona indir (6,6 MB)'; ind.classList.toggle('var', here); }
  if (!('caches' in window) || !('serviceWorker' in navigator) || (window.AuraNative)) ind.hidden = true;
  else { caches.open('ses-1').then(function (c) { return c.match('zikir.m4a'); }).then(function (r) { here = !!r; label(); }).catch(function () { ind.hidden = true; }); label(); }
  ind.onclick = function () {
    ind.disabled = true;
    caches.open('ses-1').then(function (c) { if (here) return c.delete('zikir.m4a').then(function () { here = false; }); ind.textContent = 'İndiriliyor…'; return c.add('zikir.m4a').then(function () { here = true; }); })
      .catch(function () { if (typeof toast === 'function') toast('İndirilemedi, tekrar dene', 'fa-triangle-exclamation'); }).then(function () { ind.disabled = false; label(); });
  };

  show(at); want = Z[at].a; paint();
})();
