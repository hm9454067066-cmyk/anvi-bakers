import { useEffect, useMemo, useState } from "react";
import "./index.css";
import BusinessAssistant from "./anvi-ai/BusinessAssistant.jsx";
import { BUSINESS, CATALOGUE } from "./anvi-ai/business.mjs";
import { SEO_PAGES } from "./seo-data.mjs";

import heroImage from "./assets/images.png";

import chocolateTruffle from "./assets/products/chocolate-truffle.jpg";








// NEW_YEAR_2027_OFFER
const NEW_YEAR_OFFER_ENABLED = BUSINESS.offer.enabled;
const qualifiesForNewYearOffer = (item, weight, qty) =>
  NEW_YEAR_OFFER_ENABLED && Boolean(item?.pricePerKg) &&
  Number.isFinite(Number(weight)) && Number(weight) > 0 &&
  Number.isInteger(Number(qty)) && Number(qty) > 0 &&
  Number(weight) * Number(qty) >= BUSINESS.offer.minimumKg;


const ANVI_COLLECTION_IDS = ["cakes", "pastries", "cream-rolls", "patties", "muffins", "cookies", "cold-drinks"];
const readAnviCollection = () => {
  const id = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return ANVI_COLLECTION_IDS.includes(id) ? id : "all";
};

function App() {
  const [activeCollection, setActiveCollection] = useState(readAnviCollection);

  /* ANVI_FULL_MOTION_2027: progressive enhancement, no animation dependencies. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = document.querySelectorAll([
      ".anvi-offers-section > .anvi-collection-title", ".anvi-offer-poster",
      ".anvi-catalogue > .anvi-collection-title", ".anvi-category-filters", ".anvi-product-count",
      ".anvi-item-card", ".confectionery-note .section-heading",
      ".about-image", ".about-content", ".contact-heading", ".contact-info", ".order-form",
      ".footer-brand", ".footer-column", ".footer-bottom"
    ].join(","));
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        if (!target.classList.contains("anvi-motion-enter")) {
          target.classList.add("anvi-motion-enter");
        }
        observer.unobserve(target);
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -12px 0px" });
    let cardIndex = 0;
    nodes.forEach((node) => {
      if (node.classList.contains("anvi-item-card")) {
        node.style.setProperty("--anvi-motion-delay", (cardIndex++ % 4) * 45 + "ms");
      }
      if (!node.classList.contains("anvi-motion-enter")) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [activeCollection]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bar = document.getElementById("anvi-reading-progress");
    if (!bar) return;
    let frame = null;
    const update = () => {
      frame = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + ratio + ")";
    };
    const queue = () => {
      if (frame === null) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const resize = "ResizeObserver" in window ? new ResizeObserver(queue) : null;
    if (resize) resize.observe(document.body);
    queue();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      resize?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);


  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (id === "catalogue" || ANVI_COLLECTION_IDS.includes(id)) setActiveCollection(readAnviCollection());
    };
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const whatsappNumber = BUSINESS.whatsapp;

  const today = new Date().toISOString().split("T")[0];

  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedWeight, setSelectedWeight] = useState("");
  const [quantity, setQuantity] = useState("");
  const [selectedPrice, setSelectedPrice] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  const productAssets = import.meta.glob("./assets/products/*", { eager: true, query: "?url", import: "default" });
  const productsWithImages = CATALOGUE.map(item => ({ ...item, image: productAssets["./assets/products/" + item.imageFile] }));
  const cakes = productsWithImages.filter(item => item.group === "cakes");
  const pastries = productsWithImages.filter(item => item.group === "pastries");
  const creamRolls = productsWithImages.filter(item => item.group === "cream-rolls");
  const patties = productsWithImages.filter(item => item.group === "patties");
  const muffins = productsWithImages.filter(item => item.group === "muffins");
  const cookies = productsWithImages.filter(item => item.group === "cookies");
  const coldDrinks = productsWithImages.filter(item => item.group === "cold-drinks");

  const allProducts = useMemo(
    () => [
      ...cakes,
      ...pastries,
      ...creamRolls,
      ...patties,
      ...muffins,
      ...cookies,
      ...coldDrinks,
    ],
    []
  );
  // Search visitors can select the real menu item and land directly in the order form.
  useEffect(() => {
    const productId = new URLSearchParams(window.location.search).get("product");
    if (!productId) return;
    const item = allProducts.find((product) => product.id === productId);
    if (!item) return;
    setSelectedItem(item);
    const timer = window.setTimeout(() => {
      document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [allProducts]);

  const catalogueGroups = [
    { id: "cakes", label: "Cakes", items: cakes, unit: "500g" },
    { id: "pastries", label: "Pastries & Jars", items: pastries, unit: "piece" },
    { id: "cream-rolls", label: "Cream Rolls", items: creamRolls, unit: "piece" },
    { id: "patties", label: "Patties", items: patties, unit: "piece" },
    { id: "muffins", label: "Muffins", items: muffins, unit: "piece" },
    { id: "cookies", label: "Cookies", items: cookies, unit: "250g" },
    { id: "cold-drinks", label: "Cold Drinks", items: coldDrinks, unit: "2 litre" },
  ];
  const visibleCatalogue = catalogueGroups
    .filter((group) => activeCollection === "all" || group.id === activeCollection)
    .flatMap((group) => group.items.map((item) => ({ item, group })));

  const chooseCollection = (id) => {
    setActiveCollection(id);
    const hash = id === "all" ? "#catalogue" : "#" + id;
    window.history.replaceState(window.history.state, "", hash);
  };

  const formatPrice = (amount) => {
    const number = Number(amount);

    if (!Number.isFinite(number)) {
      return "₹0";
    }

    return `₹${number.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);

    if (ANVI_COLLECTION_IDS.includes(id) || id === "catalogue") {
      chooseCollection(id === "catalogue" ? "all" : id);
      document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }


    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const calculatePrice = (
    item = selectedItem,
    weight = selectedWeight,
    qty = quantity
  ) => {
    if (!item) {
      return 0;
    }

    const numericQuantity = Number(qty);

    if (
      !Number.isFinite(numericQuantity) ||
      numericQuantity <= 0
    ) {
      return 0;
    }

    if (item.pricePerKg) {
      const numericWeight = Number(weight);

      if (
        !Number.isFinite(numericWeight) ||
        numericWeight <= 0
      ) {
        return 0;
      }

      return (
        Number(item.pricePerKg) *
        numericWeight *
        numericQuantity
      );
    }

    if (item.price) {
      return Number(item.price) * numericQuantity;
    }

    return 0;
  };

  const handleImageError = (key) => {
    setImageErrors((previous) => ({
      ...previous,
      [key]: true,
    }));
  };



  const selectProduct = (item) => {
    setSelectedItem(item);
    setSelectedWeight("");
    setQuantity("");
    setSelectedPrice(0);
    setOrderSuccess(false);

    setTimeout(() => {
      scrollToSection("order-form");
    }, 100);
  };

  const fillOrderFromAssistant = (item, draft = {}) => {
    if (!item) return;
    const weight = item.pricePerKg && BUSINESS.weights.includes(Number(draft.weight)) ? String(draft.weight) : "";
    const quantity = BUSINESS.quantities.includes(Number(draft.quantity)) ? String(draft.quantity) : "";
    setSelectedItem(item);
    setSelectedWeight(weight);
    setQuantity(quantity);
    setSelectedPrice(calculatePrice(item, weight, quantity));
    setOrderSuccess(false);
    window.setTimeout(() => {
      const form = document.getElementById("order-form");
      if (form) {
        for (const key of ["name", "phone", "date", "deliveryTime", "house", "street", "city", "pincode", "landmark", "requirements"]) {
          const field = form.elements.namedItem(key);
          if (field && draft[key]) field.value = draft[key];
        }
      }
      scrollToSection("order-form");
    }, 100);
  };

  const handleProductChange = (event) => {
    const productName = event.target.value;

    const item = allProducts.find(
      (product) => product.name === productName
    );

    if (!item) {
      setSelectedItem(null);
      setSelectedWeight("");
      setQuantity("");
      setSelectedPrice(0);
      return;
    }

    setSelectedItem(item);
    setSelectedWeight("");
    setQuantity("");
    setSelectedPrice(0);
    setOrderSuccess(false);
  };

  const handleWeightChange = (event) => {
    const weight = event.target.value;

    setSelectedWeight(weight);

    setSelectedPrice(
      calculatePrice(
        selectedItem,
        weight,
        quantity
      )
    );
  };

  const handleQuantityChange = (event) => {
    const qty = event.target.value;

    setQuantity(qty);

    setSelectedPrice(
      calculatePrice(
        selectedItem,
        selectedWeight,
        qty
      )
    );
  };

  const handlePhoneInput = (event) => {
    event.target.value = event.target.value
      .replace(/\D/g, "")
      .slice(0, 10);
  };

  const handlePincodeInput = (event) => {
    event.target.value = event.target.value
      .replace(/\D/g, "")
      .slice(0, 6);
  };

  // ============================================
  // FINAL ORDER HANDLER
  // NO GOOGLE MAPS
  // NO API
  // NO GEOCODING
  // OWNER CONFIRMS DELIVERY CHARGE
  // ============================================

  const handleOrder = (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name")?.trim();
    const phone = formData.get("phone")?.trim();
    const product = formData.get("product");
    const weight = formData.get("weight");
    const qty = formData.get("quantity");
    const date = formData.get("date");
    const deliveryTime =
      formData.get("deliveryTime");

    const house = formData.get("house")?.trim();
    const street = formData.get("street")?.trim();
    const city = formData.get("city")?.trim();
    const pincode =
      formData.get("pincode")?.trim();
    const landmark =
      formData.get("landmark")?.trim();

    const requirements =
      formData
        .get("requirements")
        ?.trim() || "None";

    // -----------------------------
    // VALIDATION
    // -----------------------------

    if (!name || name.length < 2) {
      alert("Please enter a valid name.");
      return;
    }

    if (
      !phone ||
      !/^[6-9]\d{9}$/.test(phone)
    ) {
      alert(
        "Please enter a valid 10-digit Indian mobile number."
      );
      return;
    }

    if (!product || !selectedItem) {
      alert("Please select a product.");
      return;
    }

    if (
      selectedItem.pricePerKg &&
      !weight
    ) {
      alert("Please select cake weight.");
      return;
    }

    const numericQuantity = Number(qty);

    if (
      !Number.isInteger(numericQuantity) ||
      numericQuantity <= 0
    ) {
      alert(
        "Please select a valid quantity."
      );
      return;
    }

    if (!date) {
      alert(
        "Please select a delivery date."
      );
      return;
    }

    if (date < today) {
      alert(
        "Past delivery dates are not allowed."
      );
      return;
    }

    if (!deliveryTime) {
      alert(
        "Please select your preferred delivery time."
      );
      return;
    }

    if (
      !house ||
      !street ||
      !city ||
      !pincode
    ) {
      alert(
        "Please complete all required delivery address fields."
      );
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      alert(
        "Please enter a valid 6-digit PIN code."
      );
      return;
    }

    const totalAmount =
      calculatePrice(
        selectedItem,
        selectedWeight,
        qty
      );

    if (
      !Number.isFinite(totalAmount) ||
      totalAmount <= 0
    ) {
      alert(
        "Please select product, options and quantity correctly."
      );
      return;
    }

    // -----------------------------
    // START SUBMISSION
    // -----------------------------

    setIsSubmitting(true);

    const weightText =
      selectedItem.pricePerKg
        ? `${selectedWeight} Kg`
        : "Not applicable";

    const completeAddress = [
      house,
      street,
      city,
      `PIN Code: ${pincode}`,
      landmark
        ? `Landmark: ${landmark}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    // Delivery charge is intentionally
    // controlled by the bakery owner.
    const deliveryChargeText =
      "To be confirmed by Anvi Bakers";

    const finalTotalText =
      `${formatPrice(totalAmount)} + Delivery Charge`;

    // -----------------------------
    // WHATSAPP MESSAGE
    // -----------------------------

    const newYearGiftText = qualifiesForNewYearOffer(selectedItem, weight, qty)
      ? "\nNEW YEAR OFFER:\n1 "+BUSINESS.offer.gift+" FREE (worth Rs. "+BUSINESS.offer.value+")\nGift price: Rs. 0\n"
      : "";

    const message = `Hello Anvi Bakers,

I want to place an order.

━━━━━━━━━━━━━━━━━━
ORDER DETAILS
━━━━━━━━━━━━━━━━━━

Customer Name:
${name}

Phone Number:
+91 ${phone}

Product:
${product}

Weight:
${weightText}

Quantity:
${qty}

SUBTOTAL:
${formatPrice(totalAmount)}
${newYearGiftText}

DELIVERY CHARGE:
${deliveryChargeText}

FINAL TOTAL:
${finalTotalText}

━━━━━━━━━━━━━━━━━━
DELIVERY DETAILS
━━━━━━━━━━━━━━━━━━

Delivery Date:
${date}

Preferred Delivery Time:
${deliveryTime}

DELIVERY ADDRESS:

${completeAddress}

━━━━━━━━━━━━━━━━━━
SPECIAL REQUIREMENTS
━━━━━━━━━━━━━━━━━━

${requirements}

━━━━━━━━━━━━━━━━━━

Please verify my delivery address and confirm the delivery charge and final order amount.

Thank you.
Anvi Bakers`;

    const whatsappURL =
      `https://wa.me/${whatsappNumber}?text=` +
      encodeURIComponent(message);

    setOrderSuccess(true);

    // Open WhatsApp
    window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    setIsSubmitting(false);
  };

  return (
    <div className="app">
      <div id="anvi-reading-progress" className="anvi-reading-progress" aria-hidden="true" />

    {/* ================= HEADER ================= */}

<header className="navbar">

  <div className="navbar-inner">

    {/* LOGO */}
    <button
      type="button"
      className="logo"
      onClick={() => scrollToSection("home")}
      aria-label="Go to homepage"
    >
      <span className="logo-main">Anvi</span>
      <span className="logo-sub">BAKERS</span>
    </button>


    {/* DESKTOP NAV LINKS */}
    <nav className="nav-links">

      <a href="#home">Home</a>
      <a href="#cakes" onClick={(event) => { event.preventDefault(); scrollToSection("cakes"); }}>Cakes</a>
      <a href="#pastries" onClick={(event) => { event.preventDefault(); scrollToSection("pastries"); }}>Pastries</a>
      <a href="#cream-rolls" onClick={(event) => { event.preventDefault(); scrollToSection("cream-rolls"); }}>Cream Rolls</a>
      <a href="#patties" onClick={(event) => { event.preventDefault(); scrollToSection("patties"); }}>Patties</a>
      <a href="#muffins" onClick={(event) => { event.preventDefault(); scrollToSection("muffins"); }}>Muffins</a>
      <a href="#cookies" onClick={(event) => { event.preventDefault(); scrollToSection("cookies"); }}>Cookies</a>
      <a href="#cold-drinks" onClick={(event) => { event.preventDefault(); scrollToSection("cold-drinks"); }}>Cold Drinks</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>

    </nav>


    


    {/* MOBILE MENU BUTTON */}
    <button
      type="button"
      className={`mobile-menu-btn ${
        mobileMenuOpen ? "active" : ""
      }`}
      aria-label={
        mobileMenuOpen
          ? "Close menu"
          : "Open menu"
      }
      aria-expanded={mobileMenuOpen}
      onClick={() =>
        setMobileMenuOpen(
          (previous) => !previous
        )
      }
    >
      <span />
      <span />
      <span />
    </button>

  </div>


  {/* MOBILE MENU */}
  <nav
    className={`mobile-menu ${
      mobileMenuOpen ? "open" : ""
    }`}
  >

    <a
      href="#home"
      onClick={() => setMobileMenuOpen(false)}
    >
      Home
    </a>

    <a
      href="#cakes" onClick={(event) => { event.preventDefault(); scrollToSection("cakes"); }}
    >
      Cakes
    </a>

    <a
      href="#pastries" onClick={(event) => { event.preventDefault(); scrollToSection("pastries"); }}
    >
      Pastries
    </a>

    <a
      href="#cream-rolls" onClick={(event) => { event.preventDefault(); scrollToSection("cream-rolls"); }}
    >
      Cream Rolls
    </a>

    <a
      href="#patties" onClick={(event) => { event.preventDefault(); scrollToSection("patties"); }}
    >
      Patties
    </a>

    <a
      href="#muffins" onClick={(event) => { event.preventDefault(); scrollToSection("muffins"); }}
    >
      Muffins
    </a>

    <a
      href="#cookies" onClick={(event) => { event.preventDefault(); scrollToSection("cookies"); }}
    >
      Cookies
    </a>

    <a
      href="#cold-drinks" onClick={(event) => { event.preventDefault(); scrollToSection("cold-drinks"); }}
    >
      Cold Drinks
    </a>

    <a
      href="#about"
      onClick={() => setMobileMenuOpen(false)}
    >
      About
    </a>

    <a
      href="#contact"
      onClick={() => setMobileMenuOpen(false)}
    >
      Contact
    </a>

    <button
      type="button"
      className="mobile-order-btn"
      onClick={() => {
        setMobileMenuOpen(false);
        scrollToSection("contact");
      }}
    >
      Order Now
    </button>

  </nav>

</header>

{/* ================= MAIN ================= */}
      <main>
        {/* ================= HERO ================= */}

        <section
          id="home"
          className="hero"
        >
          <div className="hero-content">

            <p className="tagline">
              FRESHLY BAKED WITH LOVE
            </p>

            <h1>
              Fresh Cakes & Bakery Treats in
              <br />
              <span>
                Ayodhya, Uttar Pradesh.
              </span>
            </h1>

            <p className="description">
              Visit Anvi Bakers in Khanpur Masodha, Ayodhya for birthday and customised cakes, pastries, cream rolls and crunchy cookies. Explore real menu prices and request your order on WhatsApp.
            </p>

            <div className="hero-buttons">
              <button
                type="button"
                className="primary-btn"
                onClick={() =>
                  scrollToSection("cakes")
                }
              >
                Explore Cakes
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  scrollToSection("contact")
                }
              >
                Order Now
              </button>
            </div>

            <div className="features">

              <div>
                <strong>
                  100% Fresh
                </strong>

                <span>
                  Made fresh daily
                </span>
              </div>

              <div>
                <strong>
                  Eggless Options
                </strong>

                <span>
                  Perfect for everyone
                </span>
              </div>

              <div>
                <strong>
                  Made With Love
                </strong>

                <span>
                  For your special day
                </span>
              </div>

            </div>
          </div>

          <div className="hero-image">
            <div className="hero-image-frame">
              <img
                src={heroImage}
                alt="Fresh cake from Anvi Bakers bakery in Ayodhya"
              />
            </div>

            <div className="hero-badge">
              <strong>
                Fresh
              </strong>

              <span>
                Every Day
              </span>
            </div>
          </div>
        </section>

        
        {/* ANVI_CATALOGUE_2027: dedicated offer and unified product collection */}
        {NEW_YEAR_OFFER_ENABLED && (
          <section id="offers" className="anvi-offers-section" aria-labelledby="anvi-offers-heading">
            <h2 id="anvi-offers-heading" className="anvi-collection-title">Special Offers</h2>
            <div className="anvi-offer-poster">
              <div className="anvi-poster-content">
                <span className="anvi-poster-year">ANVI BAKERS · NEW YEAR 2027</span>
                <h3>Buy {BUSINESS.offer.minimumKg} kg Cake.<span>Get {BUSINESS.offer.gift} FREE!</span></h3>
                <strong className="anvi-poster-worth">Complimentary {BUSINESS.offer.gift} worth ₹{BUSINESS.offer.value}</strong>
                <p className="anvi-poster-terms">On cake orders of {BUSINESS.offer.minimumKg} kg or more. One free {BUSINESS.offer.gift} per order.</p>
                <button className="anvi-poster-cta" type="button" onClick={() => scrollToSection("cakes")}>Shop Cakes →</button>
              </div>
              <div className="anvi-poster-photo">
                <img src={chocolateTruffle} alt="Anvi Bakers celebration cake" loading="lazy" />
                <div className="anvi-poster-gift"><span>GIFT</span><strong>FREE</strong><span>₹{BUSINESS.offer.value} VALUE</span></div>
              </div>
            </div>
          </section>
        )}

        <section id="catalogue" className="anvi-catalogue" aria-labelledby="anvi-catalogue-heading">
          {catalogueGroups.map((group) => <span key={group.id} id={group.id} className="anvi-catalog-anchor" aria-hidden="true" />)}
          <h2 id="anvi-catalogue-heading" className="anvi-collection-title">Explore Our Menu</h2>
          <div className="anvi-category-filters" role="group" aria-label="Product categories">
            <button type="button" className="anvi-filter" aria-pressed={activeCollection === "all"} onClick={() => chooseCollection("all")}>All Products</button>
            {catalogueGroups.map((group) => (
              <button key={group.id} type="button" className="anvi-filter" aria-pressed={activeCollection === group.id} onClick={() => chooseCollection(group.id)}>
                {group.label}
              </button>
            ))}
          </div>
          <p className="anvi-product-count" role="status">{visibleCatalogue.length} {visibleCatalogue.length === 1 ? "product" : "products"} found</p>
          <div className="anvi-collection-grid" key={activeCollection}>
            {visibleCatalogue.map(({ item, group }) => (
              <article className="anvi-item-card" key={item.name}>
                <div className="anvi-item-photo">
                  {!imageErrors[item.name] ? (
                    <img src={item.image} alt={item.name} loading="lazy" decoding="async" onError={() => handleImageError(item.name)} />
                  ) : (
                    <div className="anvi-item-image-placeholder">{item.name}</div>
                  )}
                  <button type="button" className="anvi-item-quick" aria-label={"Choose " + item.name} onClick={() => selectProduct(item)}>+</button>
                </div>
                <div className="anvi-item-body">
                  <p className="anvi-item-category">{item.category}</p>
                  <h3 className="anvi-item-name">{item.name}</h3>
                  <p className="anvi-item-price">
                    <strong>{formatPrice(item.pricePerKg ? item.pricePerKg / 2 : item.price)}</strong>
                    <span>/ {group.unit}</span>
                  </p>
                  <button type="button" className="anvi-item-options" onClick={() => selectProduct(item)}>View options <span aria-hidden="true">→</span></button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ================= NOTE ================= */}

        <section className="confectionery-note">
          <div className="section-heading">

            <p className="section-tag">
              ANVI BAKERS
            </p>

            <h2>
              Your One-Stop{" "}
              <span>
                Confectionery Destination
              </span>
            </h2>

            <p className="section-description">
              We offer a wide range of
              confectionery items,
              freshly baked treats and
              refreshing beverages,
              all prepared and selected
              to make every occasion a
              little sweeter.
            </p>

          </div>
        </section>

        {/* ================= ABOUT ================= */}

        <section
          id="about"
          className="about-section"
        >
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=90"
              alt="Freshly baked cakes and bakery products at Anvi Bakers in Ayodhya"
              loading="lazy"
            />
          </div>

          <div className="about-content">

            <p className="section-tag">
              ABOUT ANVI BAKERS
            </p>

            <h2>
              Baking Happiness,
              <br />
              <span>
                One Treat At A Time.
              </span>
            </h2>

            <p>
              From celebration cakes
              to delicious pastries,
              cream rolls and freshly
              baked cookies, Anvi
              Bakers brings something
              sweet for every occasion.
            </p>

            <p>
              Every product is prepared
              with quality ingredients,
              attention to detail and
              lots of love.
            </p>

            <button
              type="button"
              className="primary-btn"
              onClick={() =>
                scrollToSection("contact")
              }
            >
              Order Now
            </button>

          </div>
        </section>

        {/* ================= CONTACT / ORDER ================= */}

        <section
          id="contact"
          className="contact-section"
        >
          <div className="contact-heading">

            <p className="section-tag">
              PLACE YOUR ORDER
            </p>

            <h2>
              Let's Make Something{" "}
              <span>
                Sweet.
              </span>
            </h2>

            <p>
              Select your product,
              options, quantity,
              delivery date and
              preferred delivery time.
            </p>

          </div>

          <div className="contact-container">

            <div className="contact-info">

              <h3>
                Anvi Bakers
              </h3>

              <p>
                Fresh cakes, pastries,
                cream rolls and cookies
                prepared specially for
                you.
              </p>

              <div className="contact-item">
                <strong>
                  WhatsApp
                </strong>

                <span>
                  {BUSINESS.phoneDisplay}
                </span>
              </div>

              <div className="contact-item">
                <strong>
                  Location
                </strong>

               <span>
  {BUSINESS.address}
</span>
              </div>

              <div className="contact-item">
                <strong>
                  Opening Hours
                </strong>

                <span>
                  {BUSINESS.hours}
                </span>
              </div>

            </div>

            <form
              id="order-form" className="order-form"
              onSubmit={handleOrder}
            >

              {/* NAME + PHONE */}

              <div className="form-row">

                <div className="form-group">

                  <label htmlFor="name">
                    Your Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    autoComplete="name"
                    minLength={2}
                    required
                  />

                </div>

                <div className="form-group">

                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    minLength={10}
                    autoComplete="tel-national"
                    onInput={
                      handlePhoneInput
                    }
                    required
                  />

                </div>

              </div>

              {/* PRODUCT */}

              <div className="form-group">

                <label htmlFor="product">
                  Product
                </label>

                <select
                  id="product"
                  name="product"
                  value={
                    selectedItem?.name ||
                    ""
                  }
                  onChange={
                    handleProductChange
                  }
                  required
                >

                  <option value="">
                    Select Product
                  </option>

                  <optgroup label="Cakes">
                    {cakes.map(
                      (cake) => (
                        <option
                          key={cake.name}
                          value={
                            cake.name
                          }
                        >
                          {cake.name}
                        </option>
                      )
                    )}
                  </optgroup>

                  <optgroup label="Pastries">
                    {pastries.map(
                      (item) => (
                        <option
                          key={item.name}
                          value={
                            item.name
                          }
                        >
                          {item.name}
                        </option>
                      )
                    )}
                  </optgroup>

                  <optgroup label="Cream Rolls">
                    {creamRolls.map(
                      (item) => (
                        <option
                          key={item.name}
                          value={
                            item.name
                          }
                        >
                          {item.name}
                        </option>
                      )
                    )}
                  </optgroup>

                  <optgroup label="Patties">
                    {patties.map(
                      (item) => (
                        <option
                          key={item.name}
                          value={
                            item.name
                          }
                        >
                          {item.name}
                        </option>
                      )
                    )}
                  </optgroup>

                  <optgroup label="Muffins">
                    {muffins.map(
                      (item) => (
                        <option
                          key={item.name}
                          value={
                            item.name
                          }
                        >
                          {item.name}
                        </option>
                      )
                    )}
                  </optgroup>

                  <optgroup label="Cookies">
                    {cookies.map(
                      (item) => (
                        <option
                          key={item.name}
                          value={
                            item.name
                          }
                        >
                          {item.name}
                        </option>
                      )
                    )}
                  </optgroup>

                  <optgroup label="Cold Drinks">
                    {coldDrinks.map(
                      (item) => (
                        <option
                          key={item.name}
                          value={
                            item.name
                          }
                        >
                          {item.name}
                        </option>
                      )
                    )}
                  </optgroup>

                </select>

              </div>

              {/* CAKE WEIGHT */}

              {selectedItem?.pricePerKg && (
                <div className="form-group">

                  <label htmlFor="weight">
                    Select Cake Weight
                  </label>

                  <select
                    id="weight"
                    name="weight"
                    value={
                      selectedWeight
                    }
                    onChange={
                      handleWeightChange
                    }
                    required
                  >

                    <option value="">
                      Select Weight
                    </option>
                  {BUSINESS.weights.map(option => <option key={option} value={option}>{option + " Kg"}</option>)}
                </select>

                </div>
              )}

              {/* QUANTITY + DATE */}

              <div className="form-row">

                <div className="form-group">

                  <label htmlFor="quantity">
                    Quantity
                  </label>

                  <select
                    id="quantity"
                    name="quantity"
                    value={
                      quantity
                    }
                    onChange={
                      handleQuantityChange
                    }
                    required
                  >

                    <option value="">
                      Select Quantity
                    </option>
                  {BUSINESS.quantities.map(option => <option key={option} value={option}>{option}</option>)}
                </select>

                </div>

                <div className="form-group">

                  <label htmlFor="date">
                    Delivery Date
                  </label>

                  <input
                    id="date"
                    type="date"
                    name="date"
                    min={today}
                    required
                  />

                </div>

              </div>

              {/* DELIVERY TIME */}

              <div className="form-group">

                <label htmlFor="deliveryTime">
                  Preferred Delivery Time
                </label>

                <select
                  id="deliveryTime"
                  name="deliveryTime"
                  required
                >

                  <option value="">
                    Select Delivery Time
                  </option>
                  {BUSINESS.deliveryTimes.map(option => <option key={option} value={option}>{option}</option>)}
                </select>

              </div>

              {/* ADDRESS */}

              <div className="address-title">
                Delivery Address
              </div>

              <div className="form-group">

                <label htmlFor="house">
                  House / Building / Flat
                </label>

                <input
                  id="house"
                  type="text"
                  name="house"
                  placeholder="House number, flat or building name"
                  autoComplete="street-address"
                  required
                />

              </div>

              <div className="form-group">

                <label htmlFor="street">
                  Street / Road / Area
                </label>

                <textarea
                  id="street"
                  name="street"
                  rows={2}
                  placeholder="Street, road, colony or locality"
                  required
                />

              </div>

              <div className="form-row">

                <div className="form-group">

                  <label htmlFor="city">
                    City
                  </label>

                  <input
                    id="city"
                    type="text"
                    name="city"
                    placeholder="City"
                    autoComplete="address-level2"
                    required
                  />

                </div>

                <div className="form-group">

                  <label htmlFor="pincode">
                    PIN Code
                  </label>

                  <input
                    id="pincode"
                    type="tel"
                    name="pincode"
                    placeholder="6-digit PIN"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    minLength={6}
                    onInput={
                      handlePincodeInput
                    }
                    autoComplete="postal-code"
                    required
                  />

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="landmark">
                  Landmark
                </label>

                <input
                  id="landmark"
                  type="text"
                  name="landmark"
                  placeholder="Nearby landmark"
                />

              </div>

              {/* SUBTOTAL */}

              <div className="selected-price">

                <span>
                  Subtotal
                </span>

                <strong>
                  {selectedPrice > 0
                    ? formatPrice(
                        selectedPrice
                      )
                    : "Select product, options & quantity"}
                </strong>

              </div>

              {qualifiesForNewYearOffer(selectedItem, selectedWeight, quantity) && (
                <div className="anvi-ny-gift" role="status">
                  <strong>New Year Offer Applied!</strong>
                  1 {BUSINESS.offer.gift} worth ₹{BUSINESS.offer.value} — FREE (₹0). Your gift will be included in the WhatsApp order.
                </div>
              )}

              {/* DELIVERY CHARGE */}

              {selectedPrice > 0 && (
                <div className="delivery-charge-box">

                  <div className="delivery-charge-row">

                    <span>
                      Delivery Charge
                    </span>

                    <strong>
                      To be confirmed
                    </strong>

                  </div>

                  <small>
                    Anvi Bakers will
                    confirm the delivery
                    charge after checking
                    your delivery address.
                  </small>

                </div>
              )}

              {/* FINAL TOTAL */}

              {selectedPrice > 0 && (
                <div className="final-total-box">

                  <span>
                    Final Total
                  </span>

                  <strong>
                    {formatPrice(
                      selectedPrice
                    )}{" "}
                    + Delivery Charge
                  </strong>

                </div>
              )}

              {/* REQUIREMENTS */}

              <div className="form-group">

                <label htmlFor="requirements">
                  Special Requirements
                </label>

                <textarea
                  id="requirements"
                  name="requirements"
                  rows={5}
                  placeholder="Cake message, design, flavour, custom requirements..."
                />

              </div>

              {/* SUCCESS */}

              {orderSuccess && (
                <div className="order-success">

                  Order details prepared
                  successfully.

                  <br />

                  WhatsApp should now be
                  open with your order
                  information.

                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                className="form-submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Preparing Order..."
                  : "Send Order on WhatsApp"}
              </button>

            </form>
          </div>
        </section>

      </main>

      {/* ================= FOOTER ================= */}

      <footer className="footer">

        <div className="footer-top">

          <div className="footer-brand">

            <button
              type="button"
              className="logo footer-logo"
              onClick={() =>
                scrollToSection("home")
              }
            >

              <span className="logo-main">
                Anvi
              </span>

              <span className="logo-sub">
                BAKERS
              </span>

            </button>

            <p>
              Freshly baked cakes,
              pastries, cream rolls and
              cookies made with love.
            </p>

            <a
              className="footer-whatsapp"
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Us
            </a>

          </div>

          <div className="footer-column">

            <h4>
              Explore
            </h4>

            <a href="#home">
              Home
            </a>

            <a href="#cakes" onClick={(event) => { event.preventDefault(); scrollToSection("cakes"); }}>
              Cakes
            </a>

            <a href="#pastries" onClick={(event) => { event.preventDefault(); scrollToSection("pastries"); }}>
              Pastries
            </a>

            <a href="#cream-rolls" onClick={(event) => { event.preventDefault(); scrollToSection("cream-rolls"); }}>
              Cream Rolls
            </a>

            <a href="#cookies" onClick={(event) => { event.preventDefault(); scrollToSection("cookies"); }}>
              Cookies
            </a>

            <a href="#about">
              About Us
            </a>

          </div>

          <div className="footer-column">

            <h4>
              Categories
            </h4>

            <a href="#cakes" onClick={(event) => { event.preventDefault(); scrollToSection("cakes"); }}>
              Birthday Cakes
            </a>

            <a href="#cakes" onClick={(event) => { event.preventDefault(); scrollToSection("cakes"); }}>
              Chocolate Cakes
            </a>

            <a href="#cakes" onClick={(event) => { event.preventDefault(); scrollToSection("cakes"); }}>
              Premium Cakes
            </a>

            <a href="#pastries" onClick={(event) => { event.preventDefault(); scrollToSection("pastries"); }}>
              Fresh Pastries
            </a>

            <a href="#cream-rolls" onClick={(event) => { event.preventDefault(); scrollToSection("cream-rolls"); }}>
              Cream Rolls
            </a>

            <a href="#cookies" onClick={(event) => { event.preventDefault(); scrollToSection("cookies"); }}>
              Fresh Cookies
            </a>

          </div>

          <div className="footer-column">

            <h4>
              Contact
            </h4>

            <p>
              <a href={`tel:+${BUSINESS.whatsapp}`}>{BUSINESS.phoneDisplay}</a>
            </p>

            <p>
              {BUSINESS.address}
            </p>
            <a href="https://maps.app.goo.gl/MoMVDRG4NRkCXJKy9?g_st=aw" target="_blank" rel="noopener noreferrer">Get directions</a>

            <p>
              {BUSINESS.hours}
            </p>

          </div>

        </div>

        <nav className="anvi-seo-menu-links" aria-label="Bakery menu pages">
          <strong>Explore the bakery menu</strong>
          <div>{SEO_PAGES.map(page => <a key={page.id} href={`/menu/${page.id}/`}>{page.label}</a>)}</div>
        </nav>

        <div className="footer-bottom">

          <p>
            © 2026 Anvi Bakers.
            All Rights Reserved.
          </p>

          <p>
            Freshly Baked With Love
          </p>
    <p className="prudotech-credit">
      Developed by{" "}
      <a href="https://www.prudotech.com/"
         target="_blank"
         rel="noopener noreferrer"
         style={{color: "inherit", textDecoration: "none", fontWeight: 600}}>
        PRUDOTECH
      </a>
    </p>

        </div>

      </footer>
      <BusinessAssistant business={BUSINESS} products={allProducts} onUseForm={fillOrderFromAssistant} />

    </div>
  );
}

export default App;