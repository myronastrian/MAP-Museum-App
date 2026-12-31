// Museum copy. Adapted from pollackmuseum.com; edit freely.
window.MUSEUM = {
  site: 'https://pollackmuseum.com/',
  app: 'https://pollackmuseum.vercel.app/', // where the app lives; Share links use it from the old GitHub Pages address
  img: 'https://pollackmuseum.com/img/',
  record: 8917,
  founder: 'Michael A. Pollack',
  location: 'Mesa, Arizona',

  welcome: {
    title: 'Welcome',
    portrait: 'michaelpollack.jpg',
    body: [
      'For more than fifty years, Michael A. Pollack has collected three-dimensional advertising: the statues, store displays, signs and characters brands once used to stop shoppers in their tracks.',
      'They fill a purpose-built museum inside his company’s offices in Mesa, Arizona, about 6,000 square feet of mascots, more than 140 animated Baranger window displays and thousands of other pieces.',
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

  timeline: [
    { when: '50+ years ago', what: 'Michael Pollack begins collecting three-dimensional advertising.' },
    { when: '1973', what: 'He founds Michael A. Pollack Real Estate Investments.' },
    { when: '2003', what: 'Scottsdale Magazine features the museum inside his Mesa offices.' },
    { when: '2005', what: '“The Wildest Office in America” headlines two collector magazines.' },
    { when: '2009', what: 'Regular public hours end. The museum opens by appointment and for charity events.' },
    { when: 'Guinness World Record', what: 'Certified as the largest collection of advertising statues: 8,917 pieces.' },
  ],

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

  facts: [
    'Guinness counted 8,917 advertising statues in the collection, the most anyone has ever assembled.',
    'Baranger Studios made only 167 motion designs between 1937 and 1959, and never sold a single one. They were all rented.',
    'The museum is built into a working office. Staff walk past giant brand mascots on the way to their desks.',
    'Michael Pollack has been collecting three-dimensional advertising for more than fifty years.',
    'A typical Baranger motion is only about 20 inches wide, small enough to sit in a jeweler’s window.',
    'The collection photographs alone fill more than 250 albums.',
  ],

  baranger: {
    title: 'Baranger Motions',
    tagline: 'Animated jewelry-store window displays from South Pasadena, 1937–1959',
    designsMade: 167,
    years: [1937, 1959],
    intro: 'Before television, a jeweler’s best salesman might be a twenty-inch stage in the front window: a honeymoon rocket circling the moon, mice repairing a grandfather clock, gnomes mining diamonds. These were Baranger Motions, and the Pollack collection holds one of the largest groups of them anywhere.',
    chapters: [
      {
        eyebrow: 'The studio',
        title: 'A storybook building on Mission Street',
        body: 'Baranger Studios worked out of a 1925 English-village style building at 729 Mission Street in South Pasadena, California. Husband and wife Arch and Hazel Baranger ran the business with designer Robert Gerlach. The gold “Baranger Studios” lettering is still on the facade, and passersby often guess it was a film studio.',
      },
      {
        eyebrow: 'The business',
        title: 'Rented, never sold',
        body: 'Jewelers and watchmakers never owned a Baranger. They rented them on monthly contracts. When the month was up, the display went back to the studio to be refreshed and was shipped to the next store on the circuit, while a new one arrived in its place. The displays carried no store or brand name, only cheerful, general pitches for diamonds and watches.',
      },
      {
        eyebrow: 'The craft',
        title: 'Small stages, simple motion',
        body: 'Each motion is a miniature electric stage, usually about 20 inches wide, 12 inches tall and 12 inches deep, with brightly painted figures. A small motor drives a loop of simple, repeating movements: heads turn, wheels spin, a rocket pitches around the moon. The figures are toy-like, cartoonish or Art Deco, and they were made to stop people on the sidewalk.',
      },
      {
        eyebrow: 'The themes',
        title: 'Love, diamonds and a little magic',
        body: 'Courtship and honeymoons were the favorite subject, staged in every vehicle imaginable: stagecoaches, trolleys, jeeps, helicopters and rockets. Diamond workshops were a close second, with cleavers, polishers and even a “Diamond Reactor.” Nursery rhymes, circus acts and the Old West round out the catalog.',
      },
      {
        eyebrow: 'The last motion',
        title: 'The end of an era',
        body: 'New designs stopped in 1959, after 167 motions in all. The studio kept renting its library until it closed in 1977.',
      },
      {
        eyebrow: 'Today',
        title: 'Prized by collectors',
        body: 'Surviving motions are rare and highly sought after, and the most coveted designs, like the Honeymoon Rocket, are known in only a handful of examples. Michael Pollack has gathered well over a hundred of them, one of the largest Baranger collections in the world.',
      },
    ],
    themes: [
      { id: 'love', name: 'Love & Weddings', words: ['wedding', 'honeymoon', 'bride', 'groom', 'cupid', 'love', 'elop', 'romance', 'proposal', 'lovebird', 'chapel', 'church', 'serenade', 'ring', 'hearts', 'swing', 'cake', 'bells', 'tunnel'] },
      { id: 'diamonds', name: 'Diamonds at Work', words: ['diamond', 'gem', 'gold', 'jeweler', 'lapidary', 'silversmith', 'goldsmith', 'treasure', 'mine', 'watch', 'clock', 'balance wheel', 'furnace', 'prospector'] },
      { id: 'travel', name: 'Wheels, Wings & Rockets', words: ['rocket', 'lunar', 'moon', 'saucer', 'helicopter', 'jeep', 'trolley', 'express', 'bicycle', 'auto', 'coach', 'wagon', 'buggy', 'carriage', 'scooter', 'boat', 'ship', 'ironsides', 'carpet', 'fire engine', 'bus', 'cart', 'telescope', 'casey', 'mobile'] },
      { id: 'storybook', name: 'Storybook & Legend', words: ['alice', 'wonderland', 'cinderella', 'dwarfs', 'humpty', 'king cole', 'pumpkin', 'rip van', 'walrus', 'tortoise', 'noah', 'jonah', 'mermaid', 'knight', 'cleopatra', 'egyptian', 'roman', 'sultan', 'gnomes', 'cherub', 'stone age', 'crockett'] },
      { id: 'circus', name: 'Circus & Music', words: ['circus', 'clown', 'carnival', 'band', 'orchestra', 'quartet', 'piano', 'drum', 'violin', 'hurdy', 'merry go', 'elephant', 'minstrel', 'fortune', 'wheel of fortune', 'show boat', 'fiesta', 'dancers', 'see - saw', 'serenad'] },
      { id: 'west', name: 'Old West & Americana', words: ['cowboy', 'rodeo', 'wells fargo', 'stagecoach', 'covered wagon', 'hillbilly', 'totem', 'blacksmith', 'saw mill', 'old mill', 'dutch mill', 'hayride', 'horse', 'gay nineties', 'volunteer', 'old mexico', 'square', 'irish', 'barber'] },
    ],
    sources: [
      { label: 'Baranger Studios on Wikipedia', url: 'https://en.wikipedia.org/wiki/Baranger_Studios' },
      { label: 'Inside Baranger Studios (South Pasadena Patch)', url: 'https://patch.com/california/southpasadena/inside-baranger-studios' },
      { label: 'John A. Daniel, Baranger: Window Displays in Motion (2001)', url: 'https://www.google.com/search?q=Baranger+Window+Displays+in+Motion+John+A.+Daniel' },
    ],
  },

  links: [
    { label: 'Michael A. Pollack Real Estate Investments', url: 'https://www.pollackinvestments.com' },
    { label: 'Pollack Tempe Cinemas', url: 'https://www.pollacktempecinemas.com' },
    { label: 'Full photo gallery on pollackmuseum.com', url: 'https://pollackmuseum.com/photos/' },
  ],
};
