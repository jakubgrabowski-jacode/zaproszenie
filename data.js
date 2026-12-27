// Lista reklam: nowa reklama = nowy film i wpis tutaj. Formularz i silnik wspólne.
// cue = sekundy filmu, w których wchodzą napisy i odblokowuje się przewijanie
const ADS = [
 { id: 'reklama1', theme: 'velvet', name: 'Reklama 1: ślub', film: 'a/film60.mp4', first: 'a/first.jpg', last: 'a/last.jpg', back: 'a/k3.jpg', color: '#14070a',
   cue: { pre: .5, n1: 1.4, amp: 2.8, n2: 3.2, sub: 4.8, date: 5.5, venue: 6.2, scroll: 6.6 },
   defaults: { bride: 'Zuzia', groom: 'Kacper', date: '2027-06-12', time: '15:00', venue: 0, plan: 0, rsvp: '2027-04-30', real: true, mode: 'tap' } },
 { id: 'reklama2', theme: 'stars', name: 'Reklama 2: ślub', film: 'a/g-film.mp4', first: 'a/g-first.jpg', last: 'a/g-last.jpg', back: 'a/g-bg.jpg', color: '#05060c',
   cue: { pre: .5, n1: .9, n2: 1.6, date: 2.6, scroll: 5.6, cone: 6.4 },
   defaults: { bride: 'Julia', groom: 'Michał', date: '2027-08-28', time: '16:00', venue: 9, plan: 0, rsvp: '2027-07-15', real: true, mode: 'tap' } },
 { id: 'reklama3', theme: 'garden', name: 'Reklama 3: ślub', film: 'a/o-film.mp4', first: 'a/o-first.jpg', last: 'a/o-last.jpg', back: 'a/o-bg.jpg', color: '#3d0308',
   cue: { card: 4.6, fly: 6.3, pre: 7.1, sub: 7.6, n1: 7.9, scroll: 8.4 },
   defaults: { bride: 'Ola', groom: 'Mateusz', date: '2027-05-22', time: '15:00', venue: 2, plan: 2, rsvp: '2027-04-10', real: true, mode: 'tap' } }
];
let adId; try { adId = localStorage.getItem('inviva-ad'); } catch (e) {}
const AD = ADS.find(a => a.id === adId) || ADS[0];
const BRIDES = ['Zuzia','Julia','Wiktoria','Natalia','Ola','Oliwia','Weronika','Martyna','Karolina','Paulina','Kasia','Magda','Ania','Monika','Asia','Alicja','Maja','Gabrysia','Dominika','Klaudia'];
const GROOMS = ['Kacper','Jakub','Mateusz','Michał','Szymon','Bartek','Kamil','Piotr','Dawid','Filip','Paweł','Adrian','Patryk','Maciek','Tomek','Krzysiek','Dominik','Wojtek','Damian','Marcin'];
// [nazwa, miejscowość, województwo, źródło]
const S1='https://www.blogslubny.pl/ceremonia-slubna/palace-dworki-wesele-polska.html',
S2='https://wedding.pl/lovestory/najlepsze-miejsca-na-wesele-w-polsce-ranking/',
S3='https://jagatowka.pl/najpiekniejsze-miejsca-na-wesele-w-polsce-ranking-2024-2/',
S4='https://www.planujemywesele.pl/sale/typ/palace-dworki-zamki',
S5='https://bridebook.com/pl-pl/wedding-venues/palac-mierzecin-wellness-wine-resort-mierzecin-lubuskie-plpo8aJGXy';
const VENUES = [
 ['Pałac Mierzęcin','Mierzęcin','lubuskie',S5],
 ['Zamek Joannitów','Łagów','lubuskie',S2],
 ['Pałac Mała Wieś','Belsk Duży','mazowieckie',S3],
 ['Reduta Banku Polskiego','Warszawa','mazowieckie',S3],
 ['Belvedere','Warszawa','mazowieckie',S3],
 ['Hotel Julinek','Julinek','mazowieckie',S2],
 ['Pałac Zdunowo','Zdunowo','mazowieckie',S2],
 ['Willa Kaprys','Grodzisk Mazowiecki','mazowieckie',S4],
 ['Villa Mamma','Nadarzyn','mazowieckie',S4],
 ['Hotel St. Bruno','Giżycko','warmińsko-mazurskie',S3],
 ['Hotel Quadrille','Gdynia','pomorskie',S2],
 ['Stary Maneż','Gdańsk','pomorskie',S4],
 ['Pałac Wojanów','Jelenia Góra','dolnośląskie',S1],
 ['Altus Palace','Wrocław','dolnośląskie',S4],
 ['Villa Love','Izdebnik','małopolskie',S3],
 ['Dwór w Tomaszowicach','Tomaszowice','małopolskie',S4],
 ['Dworek Nawojowa','Nawojowa','małopolskie',S1],
 ['Kocierz Hotel & SPA','Targanice','małopolskie',S2],
 ['ARIES Hotel & SPA','Zakopane','małopolskie',S2],
 ['Pałac Kawalera','Świerklaniec','śląskie',S4],
 ['Dworek New Restaurant','Bielsko-Biała','śląskie',S3],
 ['Pałac Mielżyńskich','Pawłowice','wielkopolskie',S1],
 ['Rezydencja Leśna Chata','Jastrowie','wielkopolskie',S3],
 ['Pałac Balcerowo','Gniezno','wielkopolskie',S4],
 ['Folwark Matecznik','Sędzinko','wielkopolskie',S4],
 ['Pałac w Sieniawie','Sieniawa','podkarpackie',S1],
 ['Dworek Krasiczyn','Krasiczyn','podkarpackie',S1],
 ['Zamek Janowiec','Janowiec nad Wisłą','lubelskie',S1],
 ['Dworek Nad Wieprzem','Lublin','lubelskie',S4],
 ['Zamek w Uniejowie','Uniejów','łódzkie',S4],
 ['Pałac Sulisław','Sulisław','opolskie',S4],
 ['Pałac Śliwice','Śliwice','kujawsko-pomorskie',S1],
 ['Pałac Manowce','Trzebieradz','zachodniopomorskie',S4]
];
const FAKE = [['Dwór pod Lipami','Żukowo','pomorskie'],['Pałac nad Stawem','Lipnik','mazowieckie'],['Folwark Różany','Brzozowo','wielkopolskie'],['Dworek Jaśminowy','Sosnowiec Dolny','małopolskie']];
const PLANS = [
 [['15:00','Ceremonia'],['16:30','Życzenia i toast'],['17:00','Obiad'],['19:00','Pierwszy taniec'],['00:00','Oczepiny']],
 [['14:00','Ceremonia'],['15:30','Życzenia i toast'],['16:00','Obiad'],['18:00','Pierwszy taniec'],['22:00','Tort'],['00:00','Oczepiny']],
 [['16:00','Ślub w plenerze'],['17:00','Toast w ogrodzie'],['18:00','Kolacja'],['20:00','Pierwszy taniec'],['00:00','Oczepiny']]
];
