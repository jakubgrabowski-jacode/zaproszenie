// Konfiguracja reklamy: nowa reklama = nowy film i ten blok. Formularz i silnik bez zmian.
const AD = {
  id: 'reklama1', title: 'Dane do reklamy 1', name: 'Ślub: kurtyna w winie', film: 'a/film60.mp4', first: 'a/first.jpg', last: 'a/last.jpg', back: 'a/k3.jpg',
  // sekundy filmu, w których wchodzą napisy i odblokowuje się przewijanie
  cue: { pre: .5, n1: 1.4, amp: 2.8, n2: 3.2, sub: 4.8, date: 5.5, venue: 6.2, scroll: 6.6 },
  defaults: { bride: 'Zuzia', groom: 'Kacper', date: '2027-06-12', time: '15:00', venue: 0, plan: 0, rsvp: '2027-04-30', real: true, mode: 'tap' }
};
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
