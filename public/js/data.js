/* NutBytes shop data: business details, collections and products.
 * Prices are never shown on the site: they are agreed with the customer on WhatsApp. */
(function () {
  const NB = (window.NB = window.NB || {});

  NB.SITE = {
    name: "NutBytes",
    tagline: "Healthy Snacking",
    // WhatsApp number in international format, without "+"
    whatsapp: "919000242480",
    phoneDisplay: "+91 90002 42480",
    email: "nutbytes25@gmail.com",
    instagram: "https://www.instagram.com/nutbytes?jplx=c3JlOGljbnYxNnM0&utm_source=qr",
    // opens a direct-message chat with @nutbytes in the Instagram app (or instagram.com)
    instagramDm: "https://ig.me/m/nutbytes",
    instagramHandle: "@nutbytes",
    fssai: "20126171000742",
  };

  NB.COLLECTIONS = [
    {
      id: "laddus",
      name: "Laddus",
      line: "Traditional favourites, made wholesome",
      img: "img/collection-laddus.webp",
      tone: "blush",
    },
    {
      id: "chikkies",
      name: "Chikkies",
      line: "Crisp, nutty and golden",
      img: "img/collection-chikkies.webp",
      tone: "peach",
    },
    {
      id: "ariselu",
      name: "Ariselu",
      line: "Andhra tradition with ghee and sesame",
      img: "img/products/traditional-ghee-ariselu.webp",
      // same colour as Laddus (the owner wants these two cards to match)
      tone: "blush",
    },
    { id: "spicy-munchies", name: "Spicy Munchies", line: "Savoury bites for every tea-time", img: "img/collection-spicy-munchies.webp", tone: "peach" },
  ];

  /* Pack sizes a customer can choose. */
  NB.WEIGHTS = [
    { id: "250g", label: "250 g" },
    { id: "500g", label: "500 g" },
    { id: "750g", label: "750 g" },
    { id: "1kg", label: "1 kg" },
  ];

  /* Products and offers come from data/catalog.js, which the /admin panel edits and publishes. */
  const CATALOG = window.NB_CATALOG || { products: [], offers: [] };
  NB.PRODUCTS = CATALOG.products.map((p) => ({ ...p, img: p.img || `img/products/${p.id}.webp` }));

  /** Offers that are switched on and not past their last day. */
  NB.LIVE_OFFERS = (CATALOG.offers || []).filter(
    (o) => o.active && (!o.until || o.until >= new Date().toISOString().slice(0, 10))
  );

  NB.productById = (id) => NB.PRODUCTS.find((p) => p.id === id);
  NB.collectionById = (id) => NB.COLLECTIONS.find((c) => c.id === id);
  NB.weightById = (id) => NB.WEIGHTS.find((w) => w.id === id) || NB.WEIGHTS[0];

  /** Pack sizes sold for a product: its own "sizes" list if set, otherwise every size. */
  NB.weightsFor = (product) => {
    const own = product && Array.isArray(product.sizes) ? NB.WEIGHTS.filter((w) => product.sizes.includes(w.id)) : [];
    return own.length ? own : NB.WEIGHTS;
  };
  /** A pack size this product is sold in: the one asked for if available, otherwise its first size. */
  NB.weightFor = (product, weightId) => {
    const list = NB.weightsFor(product);
    return list.find((w) => w.id === weightId) || list[0];
  };
})();
