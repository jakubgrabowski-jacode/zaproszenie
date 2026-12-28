// Lista reklam: nowa reklama = nowy film i wpis tutaj. Formularz i silnik wspólne.
// cue = sekundy filmu, w których wchodzą napisy i odblokowuje się przewijanie
const ADS = [
 { id: 'reklama1', theme: 'velvet', name: 'Reklama 1: ślub', film: 'a/film60.mp4', first: 'a/first.jpg', last: 'a/last.jpg', back: 'a/k3.jpg', color: '#14070a',
   cue: { pre: .5, n1: 1.4, amp: 2.8, n2: 3.2, sub: 4.8, date: 5.5, venue: 6.2, scroll: 6.6 },
   defaults: { bride: 'Zuzia', groom: 'Kacper', date: '2027-06-12', time: '15:00', venue: 0, plan: 0, rsvp: '2027-04-30', real: true, mode: 'tap' } },
 { id: 'reklama2', theme: 'stars', name: 'Reklama 2: ślub', film: 'a/g-film.mp4', first: 'a/g-first.jpg', last: 'a/g-last.jpg', back: 'a/g-bg.jpg', color: '#05060c',
   cue: { pre: .8, n1: 1.4, n2: 2.3, date: 3.4, scroll: 7, cone: 8 },
   defaults: { bride: 'Julia', groom: 'Michał', date: '2027-08-28', time: '16:00', venue: 9, plan: 0, rsvp: '2027-07-15', real: true, mode: 'tap' } },
 { id: 'reklama3', theme: 'garden', name: 'Reklama 3: ślub', film: 'a/o-film.mp4', first: 'a/o-first.jpg', last: 'a/o-last.jpg', back: 'a/o-bg.jpg', color: '#3d0308',
   cue: { card: 7.4, pre: 13, n1: 13.8, amp: 15, n2: 15.4, scroll: 16.4 },
   defaults: { bride: 'Ola', groom: 'Mateusz', date: '2027-05-22', time: '15:00', venue: 2, plan: 2, rsvp: '2027-04-10', real: true, mode: 'tap' } },
 { id: 'reklama4', theme: 'env', skin: 'gift', type: 'party', name: 'Reklama 4: urodziny', film: 'a/u-film.mp4', first: 'a/u-first.jpg', last: 'a/u-last.jpg', back: '', color: '#171032',
   cue: { pre: 5.6, n1: 6.3, sub: 7.4, flame: 7.8, date: 8.4, venue: 8.8, scroll: 9.4 },
   defaults: { name: 'Kasia', age: 30, date: '2027-06-05', time: '18:00', venue: 0, plan: 0, rsvp: '2027-05-20', real: true, mode: 'tap' } },
 { id: 'reklama5', theme: 'env', skin: 'palace', type: 'wedding', name: 'Reklama 5: ślub', film: 'a/p-film.mp4', first: 'a/p-first.jpg', last: 'a/p-last.jpg', back: 'a/p-bg.jpg', color: '#4a3a63',
   cue: { pre: 9.3, n1: 9.7, date: 10.9, venue: 11.3, scroll: 11.9 },
   defaults: { bride: 'Ola', groom: 'Michał', date: '2027-05-22', time: '16:00', venue: 2, plan: 0, rsvp: '2027-04-10', real: true, mode: 'tap' } },
 { id: 'reklama6', theme: 'env', skin: 'butter', type: 'wedding', name: 'Reklama 6: ślub', film: 'a/m-film.mp4', first: 'a/m-first.jpg', last: 'a/m-last.jpg', back: 'a/m-bg.jpg', color: '#8d9a78',
   cue: { pre: 8.8, n1: 9.4, date: 10.8, venue: 11.2, scroll: 11.6 },
   defaults: { bride: 'Zosia', groom: 'Kuba', date: '2027-06-19', time: '15:00', venue: 6, plan: 2, rsvp: '2027-05-05', real: true, mode: 'tap' } },
 { id: 'reklama7', theme: 'env', skin: 'neon', type: 'party', name: 'Reklama 7: 18-tka', film: 'a/n-film.mp4', first: 'a/n-first.jpg', last: 'a/n-last.jpg', back: 'a/n-bg.jpg', color: '#150a2c',
   cue: { pre: 7.6, n1: 8.3, date: 9.8, venue: 10.3, scroll: 10.8 },
   defaults: { name: 'Maja', age: 18, date: '2027-08-14', time: '20:00', venue: 3, plan: 1, rsvp: '2027-07-31', real: true, mode: 'tap' } }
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
// lokale zmyślone, miejscowości prawdziwe
const FAKE = [['Dwór pod Lipami','Żukowo','pomorskie'],['Pałac nad Stawem','Konstancin-Jeziorna','mazowieckie'],['Folwark Różany','Kórnik','wielkopolskie'],['Dworek Jaśminowy','Niepołomice','małopolskie'],['Willa Bursztyn','Sopot','pomorskie'],['Pałac Magnolia','Trzebnica','dolnośląskie'],['Stodoła Lawendowa','Łańcut','podkarpackie'],['Dwór Wierzbowy','Nałęczów','lubelskie'],['Oranżeria Biała Róża','Pszczyna','śląskie'],['Zajazd pod Dębem','Łowicz','łódzkie'],['Rezydencja Słoneczna','Mikołajki','warmińsko-mazurskie'],['Folwark Srebrny Potok','Ciechocinek','kujawsko-pomorskie']];
const PLANS = [
 [['15:00','Ceremonia'],['16:30','Życzenia i toast'],['17:00','Obiad'],['19:00','Pierwszy taniec'],['00:00','Oczepiny']],
 [['14:00','Ceremonia'],['15:30','Życzenia i toast'],['16:00','Obiad'],['18:00','Pierwszy taniec'],['22:00','Tort'],['00:00','Oczepiny']],
 [['16:00','Ślub w plenerze'],['17:00','Toast w ogrodzie'],['18:00','Kolacja'],['20:00','Pierwszy taniec'],['00:00','Oczepiny']]
];

// imprezy (reklamy 4 i 7): [nazwa, miejscowość, województwo, źródło]
const PW1='https://gdziejubileusz.pl/tag/sale-lokale-kluby-na-18-urodziny-warszawa', PW2='https://gdziejubileusz.pl/tag/sale-lokale-kluby-na-18-urodziny-wroclaw';
const PARTY_VENUES = [
 ['Studio Rzeka','Warszawa','mazowieckie',PW1],['XOXO Party','Warszawa','mazowieckie',PW1],['Forteca Kręgliccy','Warszawa','mazowieckie',PW1],
 ['Club Fair Play','Warszawa','mazowieckie',PW1],['Skyfall Warsaw','Warszawa','mazowieckie',PW1],['Czarny Kot Klub','Wrocław','dolnośląskie',PW2],
 ['Czeski Film','Wrocław','dolnośląskie',PW2],['Stara Stolarnia','Długołęka','dolnośląskie',PW2],['Browar Prost','Wrocław','dolnośląskie',PW2]
];
const PARTY_FAKE = [['Loft Pod Gwiazdami','Sopot','pomorskie'],['Klub Kometa','Piaseczno','mazowieckie'],['Ogród Świateł','Kórnik','wielkopolskie'],['Klub Neonowa 7','Wrocław','dolnośląskie'],['Studio Pulsar','Kraków','małopolskie'],['Klub Orbita','Łódź','łódzkie'],['Hala Iskra','Gliwice','śląskie'],['Loft Magma','Lublin','lubelskie'],['Klub Fala','Gdynia','pomorskie'],['Piwnica Echo','Toruń','kujawsko-pomorskie']];
const PARTY_PLANS = [
 [['18:00','Powitanie'],['19:00','Kolacja'],['20:30','Tort i życzenia'],['21:00','Parkiet']],
 [['20:00','Wejście'],['21:00','Toast'],['22:00','Tort'],['22:30','DJ i parkiet'],['02:00','Ostatni taniec']]
];
const DESC = {'Ceremonia':'Spotykamy się wszyscy, żeby usłyszeć nasze „tak”.','Ślub w plenerze':'Pod gołym niebem, wśród kwiatów.','Życzenia i toast':'Uściski, życzenia i pierwsze bąbelki.','Toast w ogrodzie':'Lemoniada, bąbelki i zdjęcia.','Obiad':'Siadamy do wspólnego stołu.','Kolacja':'Siadamy do wspólnego stołu.','Pierwszy taniec':'A potem parkiet jest Wasz.','Tort':'Świeczki, życzenie i coś słodkiego.','Oczepiny':'Welon, mucha i dużo śmiechu.','Powitanie':'Drinki na wejściu i dobre rozmowy.','Tort i życzenia':'Zdmuchujemy świeczki razem.','Parkiet':'Muzyka do ostatniego gościa.','Wejście':'Opaska na rękę i wchodzisz.','Toast':'Za dorosłość, raz w życiu.','DJ i parkiet':'Światła, dym i Wasze hity.','Ostatni taniec':'Kto wytrwał, ten tańczy.'};
// dopełniacz do „18-tkę …”
const GEN = {Zuzia:'Zuzi',Julia:'Julii',Wiktoria:'Wiktorii',Natalia:'Natalii',Ola:'Oli',Oliwia:'Oliwii',Weronika:'Weroniki',Martyna:'Martyny',Karolina:'Karoliny',Paulina:'Pauliny',Kasia:'Kasi',Magda:'Magdy',Ania:'Ani',Monika:'Moniki',Asia:'Asi',Alicja:'Alicji',Maja:'Mai',Gabrysia:'Gabrysi',Dominika:'Dominiki',Klaudia:'Klaudii',Kacper:'Kacpra',Jakub:'Jakuba',Kuba:'Kuby',Mateusz:'Mateusza','Michał':'Michała',Szymon:'Szymona',Bartek:'Bartka',Kamil:'Kamila',Piotr:'Piotra',Dawid:'Dawida',Filip:'Filipa','Paweł':'Pawła',Adrian:'Adriana',Patryk:'Patryka',Maciek:'Maćka',Tomek:'Tomka','Krzysiek':'Krzyśka',Dominik:'Dominika',Wojtek:'Wojtka',Damian:'Damiana',Marcin:'Marcina'};
