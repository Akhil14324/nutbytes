/* NutBytes logo intro (home page only):
 *   1. nuts and dry fruits appear in a ring and circle around the centre
 *   2. a gift box rises, and the nuts drop into it one after another
 *   3. the lid pops open and the NutBytes badge comes up out of the box, with a soft shine
 *   4. the badge flies up into the header logo while the page fades in underneath
 * Plays on every load of the home page (the owner wants it every time, even with reduced
 * motion switched on). It can be skipped with a click or any key; ?nointro turns it off for testing. */
(function () {
  const NB = (window.NB = window.NB || {});
  const params = new URLSearchParams(location.search);

  const play = !params.has("nointro");
  if (!play || !("animate" in Element.prototype)) return;

  // hide the page until the overlay is up, so it never flashes
  document.documentElement.classList.add("intro-pending");

  let finish;
  NB.introDone = new Promise((res) => (finish = res));

  const NUTS = ["almonds", "cashews", "pistachios", "walnuts", "figs", "dates", "raisins", "pumpkin-seeds"];

  // wait for layout.js to put the header in place (the badge lands on its logo)
  document.addEventListener("nb:ready", () => {
    const el = document.createElement("div");
    el.className = "intro";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "NutBytes – Healthy Snacking");
    el.innerHTML = `
      <div class="intro-light" aria-hidden="true"></div>
      <div class="intro-orbit" aria-hidden="true">
        ${NUTS.map((n) => `<span class="intro-nut"><img src="img/ingredients/${n}.webp" alt="" /></span>`).join("")}
      </div>
      <div class="intro-box" aria-hidden="true"><div class="intro-box-body"></div><div class="intro-box-lid"></div></div>
      <div class="intro-badge" aria-hidden="true">
        <span class="intro-glow"></span>
        <img class="intro-ring" src="img/logo-ring.webp" alt="" />
        <span class="intro-core"><img src="img/logo-core.webp" alt="" /><span class="intro-shine"></span></span>
      </div>
      <button class="intro-skip" type="button">Skip intro</button>`;
    document.body.appendChild(el);
    document.body.classList.add("no-scroll");
    document.documentElement.classList.remove("intro-pending");

    const headerLogo = document.querySelector(".site-header .brand-logo");
    headerLogo && headerLogo.classList.add("is-intro-hidden");

    const $ = (s) => el.querySelector(s);
    const anims = [];
    const run = (node, frames, opts) => {
      const a = node.animate(frames, { fill: "both", easing: "cubic-bezier(.22,.61,.36,1)", ...opts });
      anims.push(a);
      return a;
    };

    const orbit = $(".intro-orbit");
    const box = $(".intro-box");
    const badge = $(".intro-badge");
    const nuts = [...el.querySelectorAll(".intro-nut")];
    // same as the CSS: min(30vmin, 210px)
    const radius = Math.min(Math.min(innerWidth, innerHeight) * 0.3, 210);

    /* 1 — the ring of nuts appears and turns */
    run(orbit, [{ transform: "rotate(-40deg)" }, { transform: "rotate(150deg)" }], {
      duration: 2000,
      easing: "cubic-bezier(.3,.1,.4,1)",
    });
    const SPIN_END = 150; // orbit angle when the nuts start to drop
    nuts.forEach((nut, i) => {
      const a = (i / nuts.length) * 360;
      const place = `rotate(${a}deg) translateY(${-radius}px) rotate(${-a}deg)`;
      run(nut, [
        { opacity: 0, transform: `${place} scale(.2)` },
        { opacity: 1, transform: `${place} scale(1.1)`, offset: 0.7 },
        { opacity: 1, transform: `${place} scale(1)` },
      ], { duration: 450, delay: 80 + i * 70 });
    });

    /* 2 — the box rises; each nut drops into it */
    run(box, [
      { opacity: 0, transform: "translateY(40vh) scale(.9)" },
      { opacity: 1, transform: "translateY(-3%) scale(1.02)", offset: 0.8 },
      { opacity: 1, transform: "translateY(0) scale(1)" },
    ], { duration: 650, delay: 950, easing: "cubic-bezier(.2,.8,.3,1)" });

    // where each nut has to travel (in the orbit's own, rotated frame) to land in the box opening
    const DROP = 1500;
    const dropNuts = () => {
      const o = orbit.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const cx = o.left, cy = o.top; // orbit centre (it has no size)
      const tx = b.left + b.width / 2 - cx;
      const ty = b.top + b.height * 0.22 - cy;
      const back = (-SPIN_END * Math.PI) / 180; // undo the ring's turn
      const lx = tx * Math.cos(back) - ty * Math.sin(back);
      const ly = tx * Math.sin(back) + ty * Math.cos(back);
      nuts.forEach((nut, i) => {
        const a = (i / nuts.length) * 360;
        const place = `rotate(${a}deg) translateY(${-radius}px) rotate(${-a}deg)`;
        // the nut is positioned by "place"; replace it with a straight move to the box
        const ar = (a * Math.PI) / 180;
        const px = radius * Math.sin(ar), py = -radius * Math.cos(ar);
        const up = `translate(${px + (lx - px) * 0.5}px, ${Math.min(py, ly) - radius * 0.35}px) scale(.85)`;
        run(nut, [
          { opacity: 1, transform: `${place} scale(1)` },
          { opacity: 1, transform: up, offset: 0.45 },
          { opacity: 0, transform: `translate(${lx}px, ${ly}px) scale(.35)` },
        ], { duration: 520, delay: i * 55, easing: "cubic-bezier(.45,0,.6,1)" });
      });
      // a little bounce of the box each time nuts land
      run(box, [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(2%) scale(1.04,.96)", offset: 0.3 },
        { transform: "translateY(0) scale(1)", offset: 0.55 },
        { transform: "translateY(2%) scale(1.04,.96)", offset: 0.8 },
        { transform: "translateY(0) scale(1)" },
      ], { duration: 700, delay: 380, easing: "ease-in-out" });
    };
    const dropTimer = setTimeout(dropNuts, DROP);

    /* 3 — the lid pops and the badge rises out of the box */
    const REVEAL = 2450;
    let revealed = false;
    const revealBadge = () => {
      if (revealed) return;
      revealed = true;
      const b = box.getBoundingClientRect();
      const g = badge.getBoundingClientRect();
      const dy = b.top + b.height * 0.4 - (g.top + g.height / 2);
      run($(".intro-box-lid"), [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: "translate(-10%,-90%) rotate(-28deg)", opacity: 1, offset: 0.6 },
        { transform: "translate(-30%,-160%) rotate(-50deg)", opacity: 0 },
      ], { duration: 520, easing: "cubic-bezier(.3,.7,.4,1)" });
      run(box, [
        { opacity: 1, transform: "translateY(0) scale(1)" },
        { opacity: 0, transform: "translateY(12%) scale(.8)" },
      ], { duration: 520, delay: 260 });
      run(badge, [
        { opacity: 0, transform: `translateY(${dy}px) scale(.18)` },
        { opacity: 1, transform: `translateY(${dy * 0.2}px) scale(1.06)`, offset: 0.7 },
        { opacity: 1, transform: "translateY(0) scale(1)" },
      ], { duration: 760, delay: 120, easing: "cubic-bezier(.2,.9,.3,1)" });
      run($(".intro-ring"), [
        { opacity: 0, transform: "rotate(-120deg)" },
        { opacity: 1, transform: "rotate(0deg)" },
      ], { duration: 820, delay: 120, easing: "cubic-bezier(.16,1,.3,1)" });
      run($(".intro-core"), [
        { opacity: 0, transform: "translate(-50%,-50%) scale(.5)" },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1)" },
      ], { duration: 520, delay: 260 });
      run($(".intro-glow"), [
        { opacity: 0, transform: "scale(.6)" },
        { opacity: 0.9, transform: "scale(1.15)", offset: 0.5 },
        { opacity: 0.35, transform: "scale(1)" },
      ], { duration: 1000, delay: 200 });
      run($(".intro-shine"), [{ transform: "translateX(-130%) rotate(20deg)" }, { transform: "translateX(130%) rotate(20deg)" }], {
        duration: 750,
        delay: 750,
        easing: "ease-in-out",
      });
    };
    // the badge stays hidden until it comes out of the box
    badge.style.opacity = "0";
    const revealTimer = setTimeout(revealBadge, REVEAL);

    /* 4 — the badge lands in the header and the page appears */
    let landed = false;
    function land(fast) {
      if (landed) return;
      landed = true;
      badge.getAnimations().forEach((a) => a.finish());
      badge.style.opacity = "1";
      const from = badge.getBoundingClientRect();
      const to = headerLogo ? headerLogo.getBoundingClientRect() : null;
      const t = fast ? 350 : 800;
      // replace the badge's own animations with the flight to the header
      badge.getAnimations().forEach((a) => a.cancel());
      if (to && to.width) {
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        const s = to.width / from.width;
        badge.animate(
          [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }],
          { duration: t, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" }
        );
      } else {
        badge.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t, fill: "both" });
      }
      $(".intro-glow").animate([{ opacity: 0.35 }, { opacity: 0 }], { duration: t * 0.5, fill: "both" });
      el.animate([{ backgroundColor: "rgba(254,245,240,1)" }, { backgroundColor: "rgba(254,245,240,0)" }], {
        duration: t,
        delay: t * 0.25,
        fill: "both",
      });
      [".intro-light", ".intro-orbit", ".intro-box", ".intro-skip"].forEach((s) =>
        $(s).animate([{ opacity: getComputedStyle($(s)).opacity }, { opacity: 0 }], { duration: t * 0.6, fill: "both" })
      );
      setTimeout(done, t + t * 0.25);
    }

    function done() {
      headerLogo && headerLogo.classList.remove("is-intro-hidden");
      document.body.classList.remove("no-scroll");
      el.remove();
      finish();
    }

    // skip: jump straight to the formed badge, then land
    function skip() {
      if (landed) return;
      clearTimeout(dropTimer);
      clearTimeout(revealTimer);
      revealBadge();
      anims.forEach((a) => a.finish());
      $(".intro-orbit").style.opacity = "0";
      land(true);
    }
    const timer = setTimeout(() => land(false), 4100);
    const stop = () => {
      clearTimeout(timer);
      skip();
    };
    $(".intro-skip").addEventListener("click", (e) => {
      e.stopPropagation();
      stop();
    });
    el.addEventListener("click", stop);
    window.addEventListener("keydown", stop, { once: true });
  });
})();
