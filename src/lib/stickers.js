// Stickerele din editor. Ca sa adaugi unul nou pentru totdeauna: pune PNG-ul in
// src/assets/stickere/ si adauga in lista de mai jos un rand cu numele fisierului.
// lang: 'razvan' = cele cu numele tau, 'ro' = mesaje in romana, 'en' = mesaje in engleza.

const FILES = import.meta.glob('../assets/stickere/*.png', { eager: true, import: 'default' });
const src = (file) => FILES[`../assets/stickere/${file}.png`];

const LIST = [
  ['1-logo-minge', 'Logo RĂZVAN', 'razvan'],
  ['2-gol', 'GOOOL', 'razvan'],
  ['3-aboneaza-te', 'Abonează-te', 'razvan'],
  ['4-exercitiul-zilei', 'Exercițiul zilei', 'razvan'],
  ['5-bravo', 'Bravo', 'razvan'],
  ['6-bara-nume', 'Bara cu nume', 'razvan'],
  ['7-ce-gol', 'Ce gol!', 'ro'],
  ['8-super-sut', 'Super șut!', 'ro'],
  ['9-ce-parada', 'Ce paradă!', 'ro'],
  ['10-dribling', 'Dribling de vis', 'ro'],
  ['11-nu-se-poate', 'Nu se poate!', 'ro'],
  ['12-omul-meciului', 'Omul meciului', 'ro'],
  ['13-hai-echipa', 'Hai, echipa!', 'ro'],
  ['14-pana-la-final', 'Urmărește până la final', 'ro'],
  ['15-like-distribuie', 'Like și distribuie', 'ro'],
  ['16-partea-2', 'Partea 2', 'ro'],
  ['17-gol-de-aur', 'Gol de aur', 'ro'],
  ['18-what-a-goal', 'What a goal!', 'en'],
  ['19-top-bins', 'Top bins!', 'en'],
  ['20-nutmeg', 'Nutmeg!', 'en'],
  ['21-skills', 'Show some skills', 'en'],
  ['22-game-day', 'Game day', 'en'],
  ['23-what-a-save', 'What a save!', 'en'],
  ['24-lets-go', "Let's go!", 'en'],
  ['25-man-of-the-match', 'Man of the match', 'en'],
  ['26-wait-for-it', 'Wait for it…', 'en'],
  ['27-subscribe', 'Subscribe', 'en'],
  ['28-new-video', 'New video', 'en'],
  ['29-hat-trick', 'Hat-trick', 'en'],
  ['30-no-way', 'No way!', 'en'],
  ['31-like-share', 'Like & share', 'en'],
];

export const BUILTIN_STICKERS = LIST.filter(([file]) => src(file)).map(([file, name, lang]) => ({ name, src: src(file), lang }));

export const STICKER_GROUPS = [
  [null, 'Toate'],
  ['razvan', '⭐ RĂZVAN'],
  ['ro', '🇷🇴 Română'],
  ['en', '🇬🇧 English'],
  ['mine', '📁 Ale mele'],
];
