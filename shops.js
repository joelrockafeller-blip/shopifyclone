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
