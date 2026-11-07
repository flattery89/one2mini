// Everything the site says about products lives here.
// To change a price or add a sticker, edit this file and run: node build.mjs

export const ETSY_SHOP = 'https://www.etsy.com/shop/One2Mini';
export const AMAZON_BOOK = 'https://www.amazon.com/dp/B0HHYX4JF7';

export const collections = [
  {
    slug: 'book-lovers',
    name: 'Book Lovers',
    short: 'For the reader who brings a book everywhere.',
    intro: 'Stamps, stacks and little love notes for anyone whose to-be-read pile is taller than they are.',
    cover: '4426637998',
  },
  {
    slug: 'spooky-ghosts',
    name: 'Spooky Ghosts',
    short: 'Sheet ghosts with more style than most people.',
    intro: 'Our sheet ghost family. They read, they wear shades, and they would like you to know they are harmless.',
    cover: '4392540996',
  },
  {
    slug: 'wild-ones',
    name: 'Wild Ones',
    short: 'Florida critters and wonderfully odd ideas.',
    intro: 'The designs that do not fit anywhere else, which is how we like them. Expect Oktoberfest gators.',
    cover: '4562365505',
  },
  {
    slug: 'spicy-shelf',
    name: 'The Spicy Shelf',
    short: 'Cheeky stickers for romance readers.',
    intro: 'For the readers who know exactly which chapter they are skipping to. These are playful, grown-up designs.',
    cover: '4430310991',
    adult: true,
  },
];

const VINYL = 'Premium vinyl with a glossy laminate';

export const products = [
  // Book Lovers
  { id: '4428203002', slug: 'fred-the-cat', name: 'Fred the Cat', price: 1.5, size: '2 x 1.5 in', collection: 'book-lovers', featured: true,
    blurb: 'A black cat with a glowing blue skull face, for readers who like their stories on the darker side.',
    alt: 'Three black cat stickers with blue skull faces, held in a hand' },
  { id: '4427112631', slug: 'all-these-books', name: 'All These Books', price: 2.5, size: '2 x 1.5 in', collection: 'book-lovers', featured: true,
    blurb: '"Of course I can read all these books!" Line art of a reader hugging a stack taller than her head. Comes in black and white or color.',
    alt: 'Line art sticker of a woman holding a tall stack of books' },
  { id: '4426637998', slug: 'for-the-love-of-books', name: 'For the Love of Books', price: 1.5, size: '2 x 1.5 in', collection: 'book-lovers', featured: true,
    blurb: 'A finger heart with an open book inside it. Small, sweet and easy to stick anywhere.',
    alt: 'Stickers of a hand making a finger heart with a pink heart and open book' },
  { id: '4422361021', slug: 'books-and-coffee', name: 'Books and Coffee', price: 2.5, size: '2 x 2 in', collection: 'book-lovers', featured: true,
    blurb: 'A warm stack of books with a cup on top. The whole weekend plan in one sticker.',
    alt: 'Stickers of a stack of red and pink books topped with a coffee cup' },
  { id: '4431460112', slug: 'probably-reading', name: 'Probably Reading', price: 2.5, size: '2 x 1.5 in', collection: 'book-lovers',
    blurb: 'A pink postage stamp with an open book and a heart. A polite way to tell people where you are.',
    alt: 'Pink postage stamp sticker reading Probably Reading Romantasy' },
  { id: '4421670380', slug: 'pretty-girls-read-romance', name: 'Pretty Girls Read Romance', price: 2.5, size: '2 x 1.5 in', collection: 'book-lovers',
    blurb: 'A cream postage stamp with a reader lost in her book.',
    alt: 'Postage stamp sticker reading Pretty Girls Read Romance' },
  { id: '4438242237', slug: 'enemies-to-lovers', name: 'Enemies to Lovers', price: 1.5, size: '2 x 1.5 in', collection: 'book-lovers',
    blurb: 'A signpost stamp for the best trope in fiction. We will not be taking questions.',
    alt: 'Postage stamp stickers with a signpost reading Enemies to Lovers' },

  // Spooky Ghosts
  { id: '4392540996', slug: 'book-reading-ghost', name: 'Book Reading Ghost', price: 1, size: '2.5 x 1 in', collection: 'spooky-ghosts', featured: true,
    blurb: 'A sheet ghost with a red book, quietly haunting the library.',
    alt: 'White sheet ghost sticker holding a red book' },
  { id: '4394108188', slug: 'ghost-sheet', name: 'Ghost Sheet', price: 1, size: '2.5 x 1 in', collection: 'spooky-ghosts', featured: true,
    blurb: 'Two sheet ghosts in sunglasses. Too cool to say boo.',
    alt: 'Sheet ghost sticker with two ghosts wearing black sunglasses' },
  { id: '4394634572', slug: 'ghost-pumpkin', name: 'Ghost Pumpkin', price: 1, size: '2.5 x 1 in', collection: 'spooky-ghosts',
    blurb: 'A sheet ghost carrying two tiny pumpkins, ready for fall.',
    alt: 'White sheet ghost sticker with two small orange pumpkins' },
  { id: '4393218987', slug: 'save-the-boobies', name: 'Save the BOObies', price: 1, size: '2.5 x 1 in', collection: 'spooky-ghosts',
    blurb: 'A sheet ghost with a pink bow and heart eyes, made in support of Breast Cancer Awareness.',
    alt: 'Sheet ghost sticker with a pink bow and heart-shaped sunglasses' },

  // Wild Ones
  { id: '4562365505', slug: 'florida-wildlife-oktoberfest', name: 'Florida Wildlife Oktoberfest 4 Pack', price: 10.97, size: 'About 2 in each', collection: 'wild-ones', featured: true,
    finish: 'Glossy holographic laminate', pack: '4 stickers plus 1 mystery bonus sticker',
    blurb: 'An alligator, raccoon, flamingo and manatee celebrating Oktoberfest, Florida style. Every set comes with a mystery bonus sticker.',
    note: 'This artwork was created with the assistance of AI and refined by hand through creative direction.',
    alt: 'Four holographic stickers of a gator, raccoon, flamingo and manatee in Oktoberfest outfits' },
  { id: '4381017334', slug: 'kei-monster-truck', name: 'Kei Monster Truck', price: 3.5, size: '3 x 3 in', collection: 'wild-ones', featured: true,
    blurb: 'A tiny Japanese work truck on very large tires. Exactly as serious as it sounds.',
    alt: 'Sticker of a small white kei truck on oversized off-road tires' },

  // The Spicy Shelf
  { id: '4430310991', slug: 'make-it-spicy', name: 'Make It Spicy Typewriter', price: 1.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: '"Once upon a time, but make it spicy." A vintage typewriter with a very clear brief.',
    alt: 'Typewriter sticker on a navy tumbler, reading Once upon a time but make it spicy' },
  { id: '4441437484', slug: 'lets-get-to-the-juicy-part', name: "Let's Get to the Juicy Part", price: 2.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'For readers who have no patience for the slow burn.',
    alt: "Sticker of a hand squeezing fruit, reading Let's get to the juicy part" },
  { id: '4437879022', slug: 'arranged-marriage', name: 'Arranged Marriage', price: 1.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'A black and white stamp with a ring and a pair of handcuffs. Dark romance fans will understand.',
    alt: 'Black and white postage stamp stickers reading Arranged Marriage with handcuffs' },
  { id: '4437708664', slug: 'love-stronger', name: 'Love Stronger', price: 1.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'An open book and a love letter to smut book lovers everywhere.',
    alt: 'Sticker of an open book with the words Love stronger than any of your smut book lovers' },
  { id: '4429899815', slug: 'rock-my-world', name: 'Rock My World', price: 2, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'Big red lips and dripping letters. Subtle it is not.',
    alt: 'Sticker of red lips with dripping text reading Rock My World' },
  { id: '4424381229', slug: 'spicy-book', name: 'Spicy Book', price: 2, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'An open book, a golden glow and a packet of hot sauce. Some chapters need a warning label.',
    alt: 'Sticker of an open book with a red hot sauce packet and a yellow burst behind it' },
  { id: '4423694992', slug: 'a-touch-of-spicy', name: 'A Touch of Spicy', price: 1.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'A red love potion spilling hearts. For fantasy romance readers.',
    alt: 'Sticker of a red potion bottle with hearts floating out' },
  { id: '4423033537', slug: 'spread-those-pages', name: 'Spread Those Pages', price: 2.5, size: '2 x 2 in', collection: 'spicy-shelf',
    blurb: 'A gold and black stamp with a line your book club will enjoy.',
    alt: 'Gold and black postage stamp sticker with decorative lettering' },
  { id: '4420951635', slug: 'i-dust-my-shelves', name: 'I Dust My Shelves', price: 2.5, size: '3 x 2 in', collection: 'spicy-shelf',
    blurb: '"I dust my shelves, but my books are still filthy." A full row of books and a clean conscience.',
    alt: 'Sticker of a bookshelf reading I dust my shelves but my books are still filthy' },
  { id: '4424996736', slug: 'peach-slapper', name: 'Peach Slapper', price: 1.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'A peach with a handprint. It knows what it did.',
    alt: 'Sticker of a peach with a red handprint' },
  { id: '4427851464', slug: 'oh-boy', name: 'Oh Boy', price: 1.5, size: '2 x 1.5 in', collection: 'spicy-shelf',
    blurb: 'An eggplant with a handprint, and the matching partner to the Peach Slapper.',
    alt: 'Sticker of a purple eggplant with a pink handprint' },
].map((p) => ({ finish: VINYL, ...p, url: `https://www.etsy.com/listing/${p.id}` }));

export const reviews = [
  { text: 'Super cute little sticker and perfect for my water bottle', who: 'Queenie' },
  { text: 'These stickers are so adorably cute', who: 'Chi' },
  { text: 'love it. I got to order my daughter one now!!', who: 'My' },
];
