// Kaynağı belli, telif süresi dolmuş metinlerden kısa çeviriler.
import { gunu, tarih } from './util.js';
export const DUSUNCE = [
  ['Bulanık suyu kim durultabilir? Bırak dursun, yavaş yavaş berraklaşır.', 'Laozi, Tao Te Ching 15'],
  ['Zamanımız az değil. Çoğunu yitiriyoruz.', 'Seneca, Yaşamın Kısalığı Üzerine 1'],
  ['Sabah kalkmakta zorlandığında şunu düşün: İnsan olmanın işine kalkıyorum.', 'Marcus Aurelius, Düşünceler V.1'],
  ['Büyük hiçbir şey birdenbire oluşmaz. Bir incir bile zaman ister.', 'Epiktetos, Söylevler I.15'],
  ['En yüksek iyilik su gibidir. Su her şeye yarar, kimseyle çekişmez.', 'Laozi, Tao Te Ching 8'],
  ['İçini kaz. İyiliğin kaynağı oradadır, kazdıkça akar.', 'Marcus Aurelius, Düşünceler VII.59'],
  ['Bir kırlangıçla yaz gelmez, bir günle de.', 'Aristoteles, Nikomakhos’a Etik I.7'],
  ['İlim ilim bilmektir, ilim kendin bilmektir.', 'Yunus Emre'],
  ['Her şey bize yabancıdır, yalnız zaman bizimdir.', 'Seneca, Ahlak Mektupları 1'],
  ['Bin fersahlık yol, ayağının altında başlar.', 'Laozi, Tao Te Ching 64'],
  ['Ruh, düşüncelerinin rengine boyanır.', 'Marcus Aurelius, Düşünceler V.16'],
  ['Bazı şeyler elimizdedir, bazıları değildir.', 'Epiktetos, El Kitabı 1'],
  ['Dünyada sudan yumuşağı yoktur. Sertin üstesinden gelmekte de ondan iyisi yoktur.', 'Laozi, Tao Te Ching 78'],
  ['Aynı ırmaklara girenlerin üzerinden hep başka sular akar.', 'Herakleitos, B12'],
  ['Eylemin önüne çıkan engel, eyleme yol olur.', 'Marcus Aurelius, Düşünceler V.20'],
  ['Her alışkanlık, ona uyan eylemlerle beslenir ve büyür.', 'Epiktetos, Söylevler II.18'],
  ['Başkasını yenen güçlüdür. Kendini yenen kudretlidir.', 'Laozi, Tao Te Ching 33'],
  ['İnsan, kendi ruhundan daha sessiz bir sığınak bulamaz.', 'Marcus Aurelius, Düşünceler IV.3'],
  ['Âdil işler yapa yapa âdil oluruz.', 'Aristoteles, Nikomakhos’a Etik II.1'],
  ['Düz toprağa bir sepet bile dökmüşsem ve sürdürüyorsam, ilerliyorum demektir.', 'Konfüçyüs, Konuşmalar IX'],
  // Tasavvuf
  ['Umutsuzluk semtine gitme, umutlar var. Karanlığa doğru yürüme, güneşler var.', 'Mevlânâ, Mesnevi I, 724'],
  ['Suyu az ara, susuzluğu ele geçir ki sular yukarıdan da aşağıdan da fışkırsın.', 'Mevlânâ, Mesnevi III, 3212'],
  ['Susuzlar dünyada suyu arar. Su da dünyada susuzları arar.', 'Mevlânâ, Mesnevi I, 1741'],
  ['Kardeşim, sen o düşüncenden ibaretsin. Düşüncen gülse, gül bahçesisin.', 'Mevlânâ, Mesnevi II, 277-278'],
  ['Bu beden bir misafirhanedir. Her sabah yeni bir konuk koşarak gelir.', 'Mevlânâ, Mesnevi V, 3644'],
  ['Gönlüne her ne gelirse konuğundur, onu hoş tut.', 'Mevlânâ, Mesnevi V, 3646'],
  ['Biz sevdik âşık olduk, sevildik mâşuk olduk. Her dem yeni dirlikte, bizden kim usanası.', 'Yunus Emre'],
  ['Taştın yine deli gönül, sular gibi çağlar mısın?', 'Yunus Emre'],
  ['Ben gelmedim dâvi için, benim işim sevi için.', 'Yunus Emre'],
  ['Bir ben vardır bende, benden içeri.', 'Yunus Emre'],
  ['Gelin tanış olalım, işin kolayın tutalım. Sevelim, sevilelim, dünya kimseye kalmaz.', 'Yunus Emre'],
  ['Derman arardım derdime, derdim bana derman imiş.', 'Niyâzî-i Mısrî'],
  ['Ben taşrada arar idim, ol cân içinde cân imiş.', 'Niyâzî-i Mısrî (taşra: dışarı)'],
  ['Mevlâ görelim neyler, neylerse güzel eyler.', 'Erzurumlu İbrahim Hakkı, Tefvîznâme'],
  ['Hoşça bak zâtına kim zübde-i âlemsin sen.', 'Şeyh Galib (zübde-i âlem: âlemin özü)'],
  ['Aşk imiş her ne var âlemde, ilm bir kîl ü kâl imiş ancak.', 'Fuzûlî (kîl ü kâl: laf, dedikodu)'],
  ['Yitik Yusuf Kenan’a döner, üzülme. Hüzünler kulübesi bir gün gül bahçesi olur, üzülme.', 'Hâfız, Gazel 255'],
  ['İnsanoğlu birbirinin uzvudur, aynı cevherden yaratılmıştır.', 'Sâdî, Gülistan I.10'],
  // Stoa
  ['Dalgaların durmadan çarptığı kaya gibi ol. O dimdik durur, çevresinde kaynayan su diner.', 'Marcus Aurelius, Düşünceler IV.49'],
  ['Her şeyi doğru yapmayı her zaman başaramazsan yılma. Düştüysen yeniden dön.', 'Marcus Aurelius, Düşünceler V.9'],
  ['Bir şey sana güç geliyor diye onu insan için olanaksız sanma.', 'Marcus Aurelius, Düşünceler VI.19'],
  ['Gelecek seni kaygılandırmasın. Gerekirse oraya, bugün kullandığın akılla varırsın.', 'Marcus Aurelius, Düşünceler VII.8'],
  ['Bütün hayatını bir anda düşünüp kendini bunaltma.', 'Marcus Aurelius, Düşünceler VIII.36'],
  ['Seni üzen o şey değil, onun hakkındaki yargın. Onu silmek ise şu an elinde.', 'Marcus Aurelius, Düşünceler VIII.47'],
  ['İyi insanın nasıl olması gerektiğini konuşmayı bırak, öyle ol.', 'Marcus Aurelius, Düşünceler X.16'],
  ['En iyi öç, sana kötülük edene benzememektir.', 'Marcus Aurelius, Düşünceler VI.6'],
  ['Yargıyı kaldır, “incindim” sözü de kalkar.', 'Marcus Aurelius, Düşünceler IV.7'],
  ['Her işi, hayatının son işiymiş gibi yap.', 'Marcus Aurelius, Düşünceler II.5'],
  ['İnsanları sarsan olaylar değil, olaylar hakkındaki yargılarıdır.', 'Epiktetos, El Kitabı 5'],
  ['Olanlar istediğin gibi olsun deme. Oldukları gibi olmalarını iste, hayatın akıp gider.', 'Epiktetos, El Kitabı 8'],
  ['Kendini en iyisine layık görmeyi daha ne kadar erteleyeceksin?', 'Epiktetos, El Kitabı'],
  ['Her şeyin iki kulpu vardır. Birinden tutulur, ötekinden tutulmaz.', 'Epiktetos, El Kitabı 43'],
  ['Her yerde olan, hiçbir yerdedir.', 'Seneca, Ahlak Mektupları 2'],
  ['Gerçekte çektiğimizden çoğunu hayalimizde çekeriz.', 'Seneca, Ahlak Mektupları 13'],
  ['Hangi limana gittiğini bilmeyene hiçbir rüzgâr uygun esmez.', 'Seneca, Ahlak Mektupları 71'],
  ['Bazen yaşamak bile yiğitliktir.', 'Seneca, Ahlak Mektupları 78'],
  ['Zor olduğu için göze alamıyor değiliz. Göze alamadığımız için zor.', 'Seneca, Ahlak Mektupları 104'],
  ['Her günü ayrı bir hayat say.', 'Seneca, Ahlak Mektupları 101'],
  // Varoluş
  ['Hayat geriye doğru anlaşılır, ama ileriye doğru yaşanır.', 'Kierkegaard, Günlükler (1843)'],
  ['Kaygı, özgürlüğün baş dönmesidir.', 'Kierkegaard, Kaygı Kavramı'],
  ['En büyük tehlike, insanın kendini yitirmesi, hiçbir şey olmamış gibi sessizce geçip gidebilir.', 'Kierkegaard, Ölümcül Hastalık'],
  ['Dans eden bir yıldız doğurabilmek için insanın içinde hâlâ kaos olmalı.', 'Nietzsche, Böyle Söyledi Zerdüşt, Önsöz'],
  ['Yaşamak için bir nedeni olan, hemen her nasıla katlanır.', 'Nietzsche, Putların Alacakaranlığı'],
  ['Fırtınayı en sessiz sözler getirir. Güvercin adımlarıyla gelen düşünceler dünyayı yönetir.', 'Nietzsche, Böyle Söyledi Zerdüşt II'],
  ['Hayatı, anlamından daha çok sevmeli.', 'Dostoyevski, Karamazov Kardeşler V.3'],
  ['Şimdi soruları yaşayın. Belki bir gün, farkına varmadan, cevabın içine doğru yaşarsınız.', 'Rilke, Genç Bir Şaire Mektuplar 4'],
  // Başka kıyılar
  ['İnsan akan suda değil, durgun suda görür kendini.', 'Zhuangzi 5'],
  ['Fırtına bütün sabah sürmez, sağanak bütün gün sürmez.', 'Laozi, Tao Te Ching 23'],
  ['Testi damla damla dolar. Bilge de azar azar toplayıp iyilikle dolar.', 'Dhammapada 122'],
  ['Çabayı gösterecek olan sizsiniz. Uyanmış olanlar yalnızca yolu gösterir.', 'Dhammapada 276'],
  ['Umulmayanı ummazsan, onu bulamazsın.', 'Herakleitos, B18'],
  ['Sorgulanmamış hayat, yaşanmaya değmez.', 'Platon, Sokrates’in Savunması'],
  ['Ruhun sağlığı için hiçbir yaş ne erken ne de geçtir.', 'Epikuros, Menoikeus’a Mektup'],
  ['Dans ederken dans ederim, uyurken uyurum.', 'Montaigne, Denemeler III.13'],
  ['İnsanların bütün mutsuzluğu tek bir şeyden gelir: odalarında sakince oturamamaktan.', 'Pascal, Düşünceler 139'],
  ['İnsan bir kamıştır, doğanın en zayıfı. Ama düşünen bir kamış.', 'Pascal, Düşünceler 347'],
  ['Değerli olan her şey, nadir olduğu kadar güçtür de.', 'Spinoza, Etika V.42'],
  ['Yalnızca uyanık olduğumuz gün doğar. Daha doğacak çok gün var.', 'Thoreau, Walden']
];
const sira = () => Math.floor(tarih(gunu()).getTime() / 864e5);
// Adım, listenin yaklaşık yarısı: art arda gelen günlerde başka bir gelenek konuşur. Bütün sözler dönmeden tekrar etmez.
const ADIM = 37;
export const bugunku = () => DUSUNCE[sira() * ADIM % DUSUNCE.length];

export const SORU = [
  'Bugün hangi an sana iyi geldi?',
  'Bugün neye direndin, neye bıraktın kendini?',
  'Bugünü bir kez daha yaşasan neyi aynı yapardın?',
  'Şu an içinde en çok ne dolaşıyor?',
  'Bugün kime ya da neye teşekkür edersin?',
  'Yarına götürmek istemediğin şey ne?',
  'Bugün kendine nasıl davrandın?'
];
export const soru = () => SORU[sira() % SORU.length];

export const DALGA = [
  'Bu istek bir dalga. Yükselir, kırılır, geçer.',
  'Onunla savaşman gerekmiyor. Sadece izle.',
  'Bedeninde nerede hissediyorsun? Oraya nefes ver.',
  'Hiçbir dalga tepede kalmaz.',
  'Birazdan yine kendi kararın olacak.'
];
