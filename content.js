// Museum copy. Adapted from pollackmuseum.com; edit freely.
window.MUSEUM = {
  site: 'https://pollackmuseum.com/',
  img: 'https://pollackmuseum.com/img/',
  record: 8917,
  founder: 'Michael A. Pollack',
  location: 'Mesa, Arizona',

  welcome: {
    title: 'Welcome',
    portrait: 'michaelpollack.jpg',
    body: [
      'For more than fifty years, Michael A. Pollack has collected three-dimensional advertising: the store displays, statues, signs and figures that brands once used to catch a shopper’s eye.',
      'The collection lives in a purpose-built museum inside his company’s offices in Mesa, Arizona. It holds more than 140 animated Baranger window displays and over 7,000 other pieces across roughly 6,000 square feet.',
      'This app is a virtual tour. Browse the whole collection, save your favorites, and take it with you, even offline.',
    ],
    signoff: 'Michael A. Pollack',
  },

  record_section: {
    title: 'A Guinness World Record',
    photo: 'MP-Guinness-World-Record-Photo.jpg',
    photoAlt: 'Michael Pollack receiving the official Guinness World Records certificate',
    body: [
      'Guinness World Records recognized the Pollack collection as the largest collection of advertising statues in the world, with 8,917 pieces counted.',
    ],
    link: { label: 'Read the Chandler Lifestyle story', url: 'https://pollackmuseum.com/#guiness' },
  },

  history: {
    title: 'Museum History',
    body: [
      'Michael Pollack started collecting as a young man and never stopped. In 1973 he founded Michael A. Pollack Real Estate Investments, which grew into one of the Valley’s best-known commercial real estate firms, and he has been recognized many times for his civic work.',
      'As the collection outgrew storage, he built a museum into his corporate offices in Mesa, so the pieces could be displayed the way they were meant to be seen: lit up, moving, and all together.',
      'The museum is private. It opens for charity fundraisers and, by appointment, for friends, collectors and groups.',
    ],
  },

  gallery: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `museum-detail-${n}.jpg`),
  cutouts: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `cutouts-${n}.png`),

  press: [
    { title: 'Pollack Advertising Museum offers an unusual window to pop culture', pub: 'East Valley Tribune', date: 'October 2016', pages: ['press-2016_10.jpg'] },
    { title: 'Valley developer says his 3-D advertising collection is “largest assemblage in the world”', pub: 'Phoenix Business Journal', date: 'Summer 2008', pages: ['press-2008_07.jpg', 'press-2008_07_2.jpg'] },
    { title: 'Fourth Annual C.O.C.A. Convention, Phoenix, Arizona', pub: 'C.O.C.A. Times', date: 'November 2007', pages: ['press-2007_11.jpg', 'press-2007_11_2.jpg'] },
    { title: 'Collector looks for ads in 3-D', pub: 'East Valley / Scottsdale Tribune', date: 'May 2007', pages: ['press-2007_05.jpg'] },
    { title: 'Passion for preserving history captures pop culture’s past', pub: 'Antique & Collectables', date: 'January 2007', pages: ['press-2007_01.jpg'] },
    { title: 'The Wildest Office in America', pub: 'Antique Trader’s Collector Magazine & Price Guide', date: 'October 2005', pages: [] },
    { title: 'The Wildest Office in America', pub: 'Work with Purpose, Passion and Profit', date: 'March 2005', pages: ['press-2005_03_1.jpg', 'press-2005_03_2.jpg', 'press-2005_03_3.jpg', 'press-2005_03_4.jpg'] },
    { title: 'Museum à la Carte', pub: 'Scottsdale Magazine', date: 'April 2003', pages: ['press-2003_04.jpg'] },
  ],

  links: [
    { label: 'Michael A. Pollack Real Estate Investments', url: 'https://www.pollackinvestments.com' },
    { label: 'Pollack Tempe Cinemas', url: 'https://www.pollacktempecinemas.com' },
    { label: 'Full photo gallery on pollackmuseum.com', url: 'https://pollackmuseum.com/photos/' },
  ],
};
