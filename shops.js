// Shop presets for the mod menu (ours, not on live; user's request 2026-11-29). Picking one and pressing "Set up"
// fills the admin with a made-up shop of that kind — a plant shop, a watch shop, a clothing shop and so on — so
// there is something to look at without typing products in. DESIGN.md "Shop presets".
// Everything here is invented: the store names, the products, the prices and the pictures. The pictures are plain
// SVG tiles drawn from the shop's two colours with the product's initials, never a real product photo, and they are
// data URIs, so nothing is downloaded. Installing one replaces the catalogue and clears orders (their lines would
// point at products that are gone); Store.installShop does that work.
(() => {
  const initials = t => t.split(/\s+/).filter(w => /[a-z]/i.test(w[0])).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const tile = (bg, fg) => t => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="${bg}"/>` +
    `<circle cx="300" cy="318" r="186" fill="${fg}" opacity=".12"/>` +
    `<text x="300" y="300" text-anchor="middle" dominant-baseline="central" font-family="Inter, Helvetica, Arial, sans-serif" font-size="176" font-weight="600" fill="${fg}">${initials(t)}</text></svg>`);

  // [title, price, inventory, category, description] — and [, , , , , compareAt] where the shop runs a sale.
  const SHOPS = [
    {
      id: 'plants', label: 'Plants & pots', name: 'Fern & Form', colors: ['#e6ece2', '#41684a'],
      about: 'A made-up plant shop. We pot everything by hand the morning it ships.',
      products: [
        ['Terracotta Dome Pot', 34, 48, 'Planters', 'Unglazed terracotta with a drainage hole and a matching saucer, 6 inches across'],
        ['Speckled Stoneware Planter', 48, 32, 'Planters', 'Hand-thrown stoneware with a cream speckle, 8 inches across'],
        ['Hanging Rope Planter', 28, 61, 'Planters', 'Cotton rope sling and a glazed inner pot, hangs 24 inches'],
        ['Monstera in a Dome Pot', 62, 18, 'Houseplants', 'A two-foot monstera, potted and ready for a bright corner', 78],
        ['Snake Plant Trio', 45, 24, 'Houseplants', 'Three young snake plants in small matte pots, hard to kill'],
        ['Potting Soil Blend', 14, 120, 'Plant care', 'Coir, bark and pumice mixed for pots that drain'],
        ['Brass Watering Can', 56, 15, 'Plant care', 'One litre, long spout, brass that patinas as you use it'],
      ],
      collections: [['Planters', 'Pots, saucers and hangers'], ['Houseplants', 'Potted and ready to go'], ['Plant care', 'Soil, water, light']],
    },
    {
      id: 'watches', label: 'Watch shop', name: 'Northbank Watch Co.', colors: ['#e8eaef', '#2d3448'],
      about: 'A made-up watch shop. Mechanical movements, regulated in the shop before they ship.',
      products: [
        ['Harbour Automatic 40', 480, 12, 'Watches', 'Automatic three-hander, 40mm steel case, sapphire crystal, 50m water resistant'],
        ['Field 38 Quartz', 210, 26, 'Watches', 'Quartz field watch, 38mm brushed case, luminous numerals'],
        ['Diver 300 Steel', 620, 8, 'Watches', 'Automatic diver, 42mm case, ceramic bezel, 300m water resistant', 695],
        ['Slim Dress 36', 265, 14, 'Watches', 'Hand-wound dress watch, 36mm case, 7mm thin, domed crystal'],
        ['Oiled Leather Strap', 45, 80, 'Straps', 'Oiled leather, 20mm, quick-release pins'],
        ['Steel Link Bracelet', 70, 44, 'Straps', 'Brushed steel links, 20mm, screwed pins and a push-button clasp'],
        ['Two-Watch Travel Roll', 85, 19, 'Accessories', 'Waxed canvas roll with two padded pockets'],
      ],
      collections: [['Watches', 'The whole line'], ['Straps', 'Leather and steel, 20mm'], ['Accessories', 'Rolls, cases, tools']],
    },
    {
      id: 'clothing', label: 'Clothing shop', name: 'Linen & Lark', colors: ['#f0e9e3', '#6b4b3e'],
      about: 'A made-up clothing shop. Small runs, natural fibres, cut in sizes XS to 3XL.',
      products: [
        ['Oversized Linen Shirt', 88, 54, 'Shirts', 'Washed European linen, dropped shoulder, shell buttons'],
        ['Wide Leg Trousers', 110, 38, 'Trousers', 'Heavy cotton twill with a pleated front and a wide leg'],
        ['Merino Crew Knit', 125, 22, 'Knitwear', 'Fine merino, ribbed collar and cuffs, knitted in a small mill', 150],
        ['Everyday Cotton Tee', 38, 160, 'Shirts', 'Mid-weight organic cotton, boxy fit, pre-shrunk'],
        ['Cropped Denim Jacket', 145, 16, 'Outerwear', 'Rigid 12oz denim, cropped at the hip, copper rivets'],
        ['Ribbed Wool Socks', 16, 200, 'Accessories', 'Merino blend, ribbed to the calf, three pairs to a box'],
        ['Canvas Day Tote', 42, 70, 'Accessories', '16oz canvas with a long strap and an inside pocket'],
      ],
      collections: [['New in', 'The latest run'], ['Knitwear', 'Merino and lambswool'], ['Accessories', 'Socks, bags, small things']],
    },
    {
      id: 'coffee', label: 'Coffee roaster', name: 'Cinder Roast Coffee', colors: ['#ece4dc', '#5a3a28'],
      about: 'A made-up coffee roaster. We roast on Mondays and ship the same afternoon.',
      products: [
        ['Morning Blend, Whole Bean', 18, 240, 'Coffee', 'Brazil and Colombia, medium roast, cocoa and brown sugar, 340g'],
        ['Ethiopia Single Origin', 24, 90, 'Coffee', 'Washed Yirgacheffe, light roast, jasmine and citrus, 340g'],
        ['Twilight Decaf', 19, 110, 'Coffee', 'Water-process decaf, medium-dark, baking spice, 340g'],
        ['Cold Brew Concentrate', 16, 64, 'Coffee', 'Steeped 18 hours, makes eight cups, 500ml bottle'],
        ['Ceramic Pour Over', 44, 28, 'Brewing', 'Single-cup ceramic cone with a wide rib and a glass carafe'],
        ['Paper Filters, 100', 9, 300, 'Brewing', 'Oxygen-bleached cone filters, size 02'],
        ['Burr Grinder', 180, 11, 'Brewing', 'Stepless conical burrs, 40 settings, from espresso to press', 210],
      ],
      collections: [['Coffee', 'Beans and bottles'], ['Brewing', 'Cones, filters, grinders'], ['Subscriptions', 'A bag every two weeks']],
    },
    {
      id: 'skincare', label: 'Skincare shop', name: 'Still Water Skin', colors: ['#e4edee', '#2f5b60'],
      about: 'A made-up skincare shop. Short ingredient lists, no fragrance, every batch dated.',
      products: [
        ['Gentle Gel Cleanser', 26, 140, 'Cleansers', 'Low-foam gel with glycerin, rinses clean without tightness, 150ml'],
        ['Barrier Repair Cream', 42, 96, 'Moisturisers', 'Ceramides and squalane in a thick unscented cream, 50ml'],
        ['Vitamin C Serum 10%', 58, 52, 'Serums', 'Stabilised ascorbic acid with ferulic acid, in amber glass, 30ml'],
        ['Mineral Sunscreen SPF 40', 32, 118, 'Sun care', 'Zinc oxide, no white cast on most skin, 60ml'],
        ['Overnight Clay Mask', 29, 74, 'Masks', 'Kaolin and niacinamide, thin layer, rinse in the morning'],
        ['Lip Balm', 12, 260, 'Lip care', 'Beeswax and shea, unscented, slanted tip'],
        ['Travel Set', 54, 40, 'Sets', 'Cleanser, cream and sunscreen in cabin sizes', 68],
      ],
      collections: [['Best sellers', 'What people come back for'], ['Serums', 'Actives in small bottles'], ['Sets', 'Routines in one box']],
    },
    {
      id: 'bikes', label: 'Bike shop', name: 'Grit & Gravel Bikes', colors: ['#e9e9e4', '#3c4a34'],
      about: 'A made-up bike shop. Every build is checked on the stand and taken for a lap before it leaves.',
      products: [
        ['Gravel Frameset', 1200, 6, 'Framesets', 'Butted steel frame and carbon fork, clearance for 45mm tyres'],
        ['City Commuter Build', 890, 9, 'Complete bikes', 'Eight speed, hub dynamo light, rack and guards fitted', 980],
        ['Alloy Gravel Wheelset', 540, 12, 'Wheels', '650b tubeless-ready rims, sealed hubs, 1,680g the pair'],
        ['Tubeless Gravel Tyres', 72, 60, 'Wheels', '45mm file-tread tyres, supple casing, sold each'],
        ['Vented Road Helmet', 110, 34, 'Kit', '18 vents, fit dial, 290g in a medium'],
        ['Cork Bar Tape', 24, 90, 'Kit', 'Cork-backed tape with plugs and finishing tape'],
        ['Steel Floor Pump', 68, 22, 'Tools', 'Steel barrel, 160psi gauge, head for both valves'],
      ],
      collections: [['Complete bikes', 'Ready to ride'], ['Wheels', 'Wheelsets and tyres'], ['Kit', 'Helmets, tape, tools']],
    },
    {
      id: 'jewellery', label: 'Jewellery shop', name: 'Quartz Row', colors: ['#f1e8ee', '#5c3b55'],
      about: 'A made-up jewellery shop. Everything is made in the back of the shop and stamped with the year.',
      products: [
        ['Thin Gold Band', 240, 30, 'Rings', '14k solid gold, 1.6mm, brushed or polished, sizes 4 to 12'],
        ['Signet Ring', 320, 14, 'Rings', 'Oval face in solid silver, hand engraving to order'],
        ['Pearl Drop Earrings', 165, 26, 'Earrings', 'Freshwater pearls on gold-filled hooks'],
        ['Hoops, 18mm', 95, 60, 'Earrings', 'Gold-filled tube hoops, light enough to sleep in'],
        ['Fine Chain Necklace', 180, 34, 'Necklaces', 'Cable chain in 14k gold, 16 or 18 inches, lobster clasp'],
        ['Birthstone Pendant', 210, 18, 'Necklaces', 'A 4mm stone of your month set in a plain bezel', 250],
        ['Travel Jewellery Box', 68, 22, 'Care', 'Lined box with a ring roll and two pockets'],
      ],
      collections: [['Rings', 'Bands and signets'], ['Earrings', 'Hoops, studs and drops'], ['Necklaces', 'Chains and pendants']],
    },
    {
      id: 'books', label: 'Bookshop', name: 'Second Spine Books', colors: ['#ece6da', '#4a4034'],
      about: 'A made-up bookshop. New and second-hand, with a note in the front of every used copy.',
      products: [
        ['The Longest Winter — hardback', 28, 40, 'New books', 'A made-up novel about a lighthouse keeper and a hard year'],
        ['Field Notes on Rivers', 22, 55, 'New books', 'Invented nature writing, essays on twelve rivers'],
        ['Bread and Salt — paperback', 16, 90, 'New books', 'A made-up family story told over forty years of dinners'],
        ['Used Paperback Bundle', 24, 35, 'Second-hand', 'Five used paperbacks, our pick, all readable copies'],
        ['Reading Light', 34, 28, 'Gifts', 'Clip-on warm LED with three levels and a USB-C charge'],
        ['Linen Bookmark Set', 12, 140, 'Gifts', 'Four hand-stitched linen bookmarks'],
        ['Staff Pick Subscription', 95, 20, 'Gifts', 'A book a month for three months, chosen for you', 110],
      ],
      collections: [['New books', 'Just in'], ['Second-hand', 'Read once, read again'], ['Gifts', 'For someone who reads']],
    },
    {
      id: 'candles', label: 'Candle shop', name: 'Low Tide Candles', colors: ['#efe7dd', '#6d5a3f'],
      about: 'A made-up candle shop. Poured in small batches, each one dated on the bottom of the jar.',
      products: [
        ['Sea Grass Candle', 38, 85, 'Candles', 'Soy wax in a frosted jar, salt and cut grass, 45 hours'],
        ['Woodsmoke Candle', 38, 72, 'Candles', 'Soy wax, cedar and ember, 45 hours'],
        ['Three-Wick Candle', 62, 30, 'Candles', 'A wide jar for a whole room, 70 hours', 72],
        ['Reed Diffuser', 44, 48, 'Diffusers', '200ml with eight reeds, lasts about four months'],
        ['Refill Bottle', 28, 110, 'Diffusers', '200ml refill for any of our diffusers'],
        ['Travel Tin', 18, 160, 'Candles', 'A small tin for a desk or a suitcase, 20 hours'],
        ['Brass Wick Trimmer', 24, 54, 'Care', 'Angled brass trimmer with a catch tray'],
      ],
      collections: [['Candles', 'Jars and tins'], ['Diffusers', 'Reeds and refills'], ['Best sellers', 'What people come back for']],
    },
    {
      id: 'pets', label: 'Pet shop', name: 'Paw & Paddock', colors: ['#e7ecdf', '#4e5c38'],
      about: 'A made-up pet shop. Everything here has been chewed, pulled or slept on by a tester first.',
      products: [
        ['Rope Tug Toy', 16, 180, 'Toys', 'Three-strand cotton rope, knotted both ends, washable'],
        ['Squeaky Duck', 12, 220, 'Toys', 'Soft canvas duck with a squeaker in the body'],
        ['Waxed Canvas Collar', 34, 75, 'Collars & leads', 'Waxed canvas on a brass buckle, sizes S to XL'],
        ['Rope Lead, 1.8m', 42, 60, 'Collars & leads', 'Climbing rope with a steel clip and a leather splice'],
        ['Orthopaedic Dog Bed', 128, 18, 'Beds', 'Memory foam base with a washable cover, three sizes', 155],
        ['Slow Feeder Bowl', 26, 95, 'Feeding', 'Moulded ridges that make dinner last ten minutes'],
        ['Salmon Training Treats', 14, 240, 'Feeding', 'Single-ingredient dried salmon, broken small'],
      ],
      collections: [['Toys', 'Rope, rubber, squeak'], ['Beds', 'Somewhere to land'], ['Feeding', 'Bowls and treats']],
    },
    {
      id: 'bakery', label: 'Bakery', name: 'Sunday Crumb Bakery', colors: ['#f3e8d8', '#7a4e2c'],
      about: 'A made-up bakery. Baked overnight, out of the oven at six, gone by two.',
      products: [
        ['Country Sourdough', 9, 60, 'Bread', 'A 900g loaf, 36-hour ferment, dark crust'],
        ['Seeded Rye', 10, 40, 'Bread', 'Dense rye with sunflower and linseed, keeps a week'],
        ['Butter Croissants, 4', 14, 80, 'Pastry', 'Laminated over three days, baked this morning'],
        ['Cinnamon Buns, 4', 16, 70, 'Pastry', 'Cardamom dough, pearl sugar on top'],
        ['Chocolate Babka', 18, 35, 'Pastry', 'Plaited and soaked in syrup while warm'],
        ['Birthday Cake, 8in', 65, 12, 'Cakes', 'Vanilla sponge, Swiss meringue buttercream, written on by hand', 75],
        ['Pastry Box for Six', 38, 25, 'Cakes', 'A mixed box of whatever came out best that morning'],
      ],
      collections: [['Bread', 'Loaves, daily'], ['Pastry', 'Morning things'], ['Cakes', 'To order']],
    },
    {
      id: 'sneakers', label: 'Sneaker shop', name: 'Eighth Street Sneakers', colors: ['#e8e8ea', '#242428'],
      about: 'A made-up sneaker shop. Pairs are checked, cleaned and photographed before they are listed.',
      products: [
        ['Court Low, White', 120, 64, 'Sneakers', 'Leather court shoe on a gum sole, sizes 5 to 13'],
        ['Runner 78, Grey', 145, 40, 'Sneakers', 'Suede and mesh runner, wedge sole, sizes 5 to 13'],
        ['High Top Canvas', 85, 90, 'Sneakers', 'Heavy canvas, vulcanised sole, unisex sizing'],
        ['Trail Shoe, Moss', 165, 28, 'Sneakers', 'Lugged outsole and a reinforced toe, sizes 6 to 13', 190],
        ['Waxed Laces, 120cm', 12, 300, 'Laces & care', 'Flat waxed cotton, eight colours'],
        ['Cleaning Kit', 32, 85, 'Laces & care', 'Brush, solution and a microfibre cloth'],
        ['Shoe Deodoriser', 18, 120, 'Laces & care', 'Cedar and charcoal inserts, one pair'],
      ],
      collections: [['Sneakers', 'The whole wall'], ['Laces & care', 'Keep them going'], ['New in', 'Latest drops']],
    },
    {
      id: 'games', label: 'Board game shop', name: 'Hex & Hearth Games', colors: ['#e6e3ef', '#403a63'],
      about: 'A made-up game shop. Demo copies of everything are on the table at the back.',
      products: [
        ['Saltmarsh — board game', 54, 36, 'Board games', 'A made-up tile-laying game for 2 to 4, about an hour'],
        ['Orbit Run — board game', 48, 28, 'Board games', 'An invented racing game with a press-your-luck turn'],
        ['Hearth — card game', 22, 90, 'Card games', 'Small-box card game for 2 to 6, fifteen minutes'],
        ['Cartographer — card game', 26, 65, 'Card games', 'Draw-and-write maps, plays with any number'],
        ['Dice Set, 7 Polyhedral', 18, 150, 'Dice & accessories', 'Resin dice with inked numbers, in a tin'],
        ['Card Sleeves, 100', 9, 280, 'Dice & accessories', 'Standard size, matte back, acid free'],
        ['Neoprene Play Mat', 42, 44, 'Dice & accessories', 'Stitched edge, rolls into a tube', 50],
      ],
      collections: [['Board games', 'On the table'], ['Card games', 'Small box, quick'], ['Dice & accessories', 'The bits']],
    },
    {
      id: 'home', label: 'Home & kitchen', name: 'Copper Kettle Kitchen', colors: ['#eceae4', '#6b4a2f'],
      about: 'A made-up kitchen shop. We only stock things we have cooked with for a season.',
      products: [
        ['Cast Iron Skillet, 10in', 78, 42, 'Cookware', 'Pre-seasoned cast iron with a helper handle'],
        ['Enamel Dutch Oven, 5L', 185, 16, 'Cookware', 'Cast iron under enamel, oven safe to 260C', 220],
        ['Chef Knife, 8in', 140, 24, 'Knives', 'Carbon steel blade, full tang, walnut scales'],
        ['Walnut Cutting Board', 92, 20, 'Knives', 'End grain walnut, 40 x 30cm, feet on one side'],
        ['Stoneware Mug Set, 4', 56, 48, 'Tableware', 'Speckled stoneware, 350ml, stacks'],
        ['Linen Tea Towels, 3', 34, 110, 'Tableware', 'Stonewashed linen, gets softer with washing'],
        ['Copper Kettle, 1.5L', 120, 18, 'Cookware', 'Hammered copper with a steel lining and a wood handle'],
      ],
      collections: [['Cookware', 'Pans and pots'], ['Knives', 'Blades and boards'], ['Tableware', 'What it lands on']],
    },
    {
      id: 'prints', label: 'Art prints', name: 'Paper Harbour Prints', colors: ['#eae9e4', '#33403f'],
      about: 'A made-up print shop. Runs are numbered, and the plates are destroyed when a run sells out.',
      products: [
        ['Harbour at Six — A2 print', 65, 50, 'Prints', 'Four-colour risograph on 220gsm, numbered to 150'],
        ['Pine Ridge — A3 print', 45, 75, 'Prints', 'Two-colour risograph, numbered to 200'],
        ['Tide Table — A1 print', 110, 20, 'Prints', 'Large screen print, hand pulled, numbered to 60', 130],
        ['Postcard Set of 8', 18, 200, 'Paper goods', 'Eight of our prints at card size, blank backs'],
        ['Risograph Calendar', 32, 90, 'Paper goods', 'Thirteen sheets, one colour a month, with a clip'],
        ['Oak Frame, A3', 58, 40, 'Frames', 'Solid oak with glazing and a hanging kit'],
        ['Oak Frame, A2', 72, 32, 'Frames', 'Solid oak with glazing and a hanging kit'],
      ],
      collections: [['Prints', 'Numbered runs'], ['Frames', 'Oak, two sizes'], ['Paper goods', 'Cards and calendars']],
    },
    {
      id: 'stationery', label: 'Stationery shop', name: 'Margin & Rule', colors: ['#e9ebe6', '#3f4a3d'],
      about: 'A made-up stationery shop. Paper is tested with four inks before we stock it.',
      products: [
        ['Dot Grid Notebook, A5', 26, 120, 'Notebooks', '160 pages of 100gsm paper, lies flat, cloth spine'],
        ['Pocket Notebook, 3-pack', 18, 180, 'Notebooks', 'Stapled, 48 pages each, ruled, fits a back pocket'],
        ['Fountain Pen, Medium', 85, 36, 'Pens', 'Steel nib, cartridge or converter, machined barrel', 98],
        ['Rollerball, 0.5mm', 22, 200, 'Pens', 'Brass body that patinas, refills in four colours'],
        ['Ink, 50ml', 20, 95, 'Pens', 'Water-based fountain pen ink in a glass bottle'],
        ['Weekly Planner', 34, 70, 'Planners', 'Undated, 52 spreads, a month view at the front'],
        ['Letter Set', 24, 140, 'Planners', 'Twenty sheets and ten lined envelopes'],
      ],
      collections: [['Notebooks', 'Bound and stapled'], ['Pens', 'Pens and ink'], ['Planners', 'Weeks and letters']],
    },
  ];

  const bundle = s => {
    const img = tile(s.colors[0], s.colors[1]);
    const products = s.products.map(([title, price, inventory, category, description, compareAt]) =>
      ({ title, price, inventory, category, description, compareAt: compareAt || '', type: category, image: img(title) }));
    // A collection named after a category holds that category; one named for a window ("New in") holds the newest.
    const collections = s.collections.map(([title, description]) => {
      const hit = products.filter(p => p.category === title);
      return { title, description, products: (hit.length ? hit : products.slice(0, 3)).map(p => p.title) };
    });
    return { id: s.id, name: s.name, products, collections, pages: [{ title: 'About', content: s.about }] };
  };

  window.Shops = {
    list: () => SHOPS.map(s => ({ id: s.id, label: s.label, name: s.name, products: s.products.length })),
    // Installs the shop and reports what went in. The caller sets the store's name and reloads (the name is swapped
    // into text that is already on the page, so it needs a fresh draw).
    setup(id) {
      const s = SHOPS.find(x => x.id === id) || SHOPS[0];
      Store.installShop(bundle(s));
      return { id: s.id, label: s.label, name: s.name, count: s.products.length };
    },
  };
})();
