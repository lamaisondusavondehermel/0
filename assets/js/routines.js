/* =====================================================================
   CARE ROUTINES — روتين العناية
   ---------------------------------------------------------------------
   The "Care routines" section on the homepage. Each routine is a few
   products used one after the other. Names, photos, sizes and prices
   come from products.js, so they never need to be typed here.

   To change a step: replace its `id` with another product's id from
   products.js (for a product sold in several scents or sizes, the id
   picks the exact one, e.g. "vanilla-body-lotion"), and update `step`,
   `stepAr` and `how`. Keep `how` to what the product page says.

   To add a routine: copy a whole block (from { id: … to the closing },),
   give it a new `id` and fill it in. `category` is one of "soap",
   "face", "hair", "body" and links to that part of the collection.

   "Add the routine" puts every step in the cart at its normal price.
   Depends on: products.js, cart.js, site.js
   ===================================================================== */

const ROUTINES = [
  {
    id: "face",
    category: "face",
    title: "Calm, hydrated face",
    titleAr: "روتين ترطيب الوجه",
    steps: [
      { id: "rosy-repair-cleanser", step: "Cleanse", stepAr: "تنظيف", how: "Morning and evening. Cleanses without drying the skin." },
      { id: "eclat-face-cream", step: "Moisturise", stepAr: "ترطيب", how: "A small amount on face and neck after cleansing." },
      { id: "eye-repair-gel", step: "Eye area", stepAr: "محيط العين", how: "Roll gently under and around the eyes, morning and evening." },
    ],
  },
  {
    id: "hair",
    category: "hair",
    title: "Scalp & hair care",
    titleAr: "روتين فروة الرأس والشعر",
    steps: [
      { id: "rosemary-hair-oil", step: "Before washing", stepAr: "قبل الغسل", how: "Massage into the scalp, leave 2 hours or overnight. 2–3 times a week; patch test first." },
      { id: "rosemary-shampoo", step: "Wash", stepAr: "غسل", how: "Massage into the scalp for 1–2 minutes, then rinse well." },
      { id: "scalp-hair-serum", step: "Leave in", stepAr: "يُترك على الفروة", how: "Apply directly to the scalp and leave in. Suitable for daily use." },
    ],
  },
  {
    id: "body",
    category: "body",
    title: "Soft skin after the shower",
    titleAr: "روتين نعومة الجسم",
    steps: [
      { id: "liquid-soap", step: "Cleanse", stepAr: "تنظيف", how: "Olive oil soap for hands and body, gentle enough for every day." },
      { id: "body-butter", step: "Nourish", stepAr: "تغذية", how: "On clean skin after showering, massage in circles until absorbed." },
      { id: "hand-cream", step: "Hands", stepAr: "اليدين", how: "On clean hands, massage gently until absorbed." },
    ],
  },
];

(() => {
  const grid = document.querySelector("[data-routines]");
  if (!grid) return;
  const esc = Site.escapeHtml;

  const routines = ROUTINES.map((routine) => ({
    ...routine,
    steps: routine.steps
      .map((step) => ({ ...step, product: Cart.product(step.id) }))
      .filter((step) => step.product), // a removed product drops out instead of breaking the card
  })).filter((routine) => routine.steps.length);

  if (!routines.length) {
    grid.closest("section").hidden = true;
    return;
  }

  grid.innerHTML = routines
    .map((routine, index) => {
      const category = CATEGORIES.find((c) => c.id === routine.category);
      const total = routine.steps.reduce((sum, step) => sum + step.product.price, 0);
      const steps = routine.steps
        .map(({ product, step, stepAr, how }, i) => {
          const name = product.name + (product.scent ? ` (${product.scent})` : "");
          return `
          <li class="routine-step">
            <a class="routine-step__media" href="${Site.productUrl(product)}" tabindex="-1" aria-hidden="true"${product.tint ? ` style="--tint:${product.tint}"` : ""}>
              <img src="${Site.imageUrl(product)}" alt="" loading="lazy" decoding="async" width="72" height="72">
            </a>
            <div class="routine-step__body">
              <p class="routine-step__label"><span class="routine-step__num">${i + 1}</span>${esc(step)} · <span lang="ar" dir="rtl">${esc(stepAr)}</span></p>
              <p class="routine-step__name"><a href="${Site.productUrl(product)}">${esc(name)}</a></p>
              <p class="routine-step__how">${esc(how)}</p>
              <p class="routine-step__meta"><span>${esc(product.size)}</span><span>${priceHtml(product)}</span></p>
            </div>
          </li>`;
        })
        .join("");

      return `
      <article class="routine" data-reveal style="--reveal-delay:${index * 100}ms" aria-labelledby="routine-${routine.id}">
        <header class="routine__head">
          ${category ? `<p class="routine__for">${esc(category.label)}</p>` : ""}
          <h3 class="routine__title" id="routine-${routine.id}">${esc(routine.title)}</h3>
          <p class="routine__ar" lang="ar" dir="rtl">${esc(routine.titleAr)}</p>
        </header>
        <ol class="routine__steps">${steps}</ol>
        <footer class="routine__foot">
          <p class="routine__total"><span>${routine.steps.length} products</span><strong>${formatPrice(total)}</strong></p>
          <button class="btn btn--primary btn--sm routine__add" type="button" data-routine-add="${routine.id}">
            ${Site.icons.plus}${Site.icons.check}<span>Add the routine</span>
          </button>
          ${category ? `<a class="routine__more" href="?category=${category.id}#shop">All ${esc(category.label.toLowerCase())} products</a>` : ""}
        </footer>
      </article>`;
    })
    .join("");

  Site.observeReveals(grid);

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-routine-add]");
    if (!button) return;
    const routine = routines.find((r) => r.id === button.dataset.routineAdd);
    const added = routine.steps.filter((step) => Cart.add(step.product.id, 1));
    if (!added.length) return;
    Site.toast({
      title: "Routine added to your cart",
      text: added.map((step) => step.product.name).join(" + "),
      product: added[0].product,
      action: { href: Site.url("cart.html"), label: "View cart" },
    });
    button.classList.add("is-added");
    clearTimeout(button.addedTimer);
    button.addedTimer = setTimeout(() => button.classList.remove("is-added"), 1600);
  });
})();
