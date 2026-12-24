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
  ['Düz toprağa bir sepet bile dökmüşsem ve sürdürüyorsam, ilerliyorum demektir.', 'Konfüçyüs, Konuşmalar IX']
];
const sira = () => Math.floor(tarih(gunu()).getTime() / 864e5);
export const bugunku = () => DUSUNCE[sira() % DUSUNCE.length];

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
