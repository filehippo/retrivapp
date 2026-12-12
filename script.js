(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Hero: an answer, spoken phrase by phrase, writing itself on the card ── */
  const demo = document.getElementById("demo");
  const wave = demo.querySelector(".wave");
  for (let i = 0; i < 27; i++) {
    const bar = document.createElement("i");
    // Taller toward the middle, and uneven, the way a voice looks.
    const middle = 1 - Math.abs(i - 13) / 15;
    bar.style.setProperty("--h", (0.25 + middle * (0.45 + 0.3 * Math.abs(Math.sin(i * 2.4)))).toFixed(2));
    bar.style.setProperty("--d", `${-((i * 137) % 620)}ms`);
    wave.append(bar);
  }

  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function play(name) {
    timers.forEach(clearTimeout);
    timers = [];
    demo.classList.remove("speaking", "done");
    demo.querySelectorAll(".on").forEach(el => el.classList.remove("on"));
    demo.querySelectorAll(".take").forEach(t => t.classList.toggle("is-active", t.dataset.take === name));
    demo.querySelectorAll("[data-play]").forEach(b => b.setAttribute("aria-pressed", b.dataset.play === name));

    const take = demo.querySelector(`[data-take="${name}"]`);
    const phrases = [...take.querySelectorAll(".said [data-i]")];
    const ink = i => take.querySelectorAll(`[data-i="${i}"]`).forEach(el => el.classList.add("on"));

    if (calm) {
      phrases.forEach(p => ink(p.dataset.i));
      demo.classList.add("done");
      return;
    }
    let at = 700;
    later(() => demo.classList.add("speaking"), at - 250);
    for (const phrase of phrases) {
      later(() => ink(phrase.dataset.i), at);
      at += 260 + phrase.textContent.length * 38;
    }
    later(() => demo.classList.remove("speaking"), at);
    later(() => demo.classList.add("done"), at + 250);
  }

  demo.classList.add("live");
  demo.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => play(b.dataset.play)));
  play("formula");

  /* ── The sample lesson: three cards, and a Recap Round for the misses ── */
  const lesson = [
    { q: "What sugar do plants make in photosynthesis?", a: "Glucose", options: ["Fructose", "Glucose", "Sucrose", "Lactose"] },
    { q: "Which pigment absorbs red and blue light?", a: "Chlorophyll", options: ["Carotene", "Xanthophyll", "Chlorophyll", "Anthocyanin"] },
    { q: "Where does the Calvin cycle happen?", a: "The stroma", options: ["The stroma", "The thylakoids", "The cytoplasm", "The mitochondria"] },
  ];
  const $ = id => document.getElementById(id);
  const card = $("quiz-card"), question = $("quiz-question"), options = $("quiz-options");
  const note = $("quiz-note"), next = $("quiz-next");
  let queue, missed, position, recap, firstTry;

  function start() {
    queue = lesson; missed = []; position = 0; recap = false; firstTry = 0;
    show();
  }

  function show() {
    const item = queue[position];
    $("quiz-round").textContent = recap ? "Recap Round" : "Lesson";
    $("quiz-count").textContent = `${position + 1} / ${queue.length}`;
    $("quiz-bar").style.width = `${(position / queue.length) * 100}%`;
    question.textContent = item.q;
    note.textContent = recap ? "You missed this one. Try it again." : "Pick an answer.";
    next.hidden = true;
    options.hidden = false;
    options.replaceChildren(...item.options.map((text, i) => {
      const button = document.createElement("button");
      button.type = "button";
      const letter = document.createElement("i");
      letter.textContent = "ABCD"[i];
      const label = document.createElement("span");
      label.textContent = text;
      button.append(letter, label);
      button.addEventListener("click", () => answer(button, item));
      return button;
    }));
  }

  function answer(chosen, item) {
    if (chosen.getAttribute("aria-disabled") === "true") return;
    const right = chosen.lastChild.textContent === item.a;
    for (const button of options.children) {
      button.setAttribute("aria-disabled", "true");
      if (button.lastChild.textContent === item.a) button.classList.add("right");
    }
    if (right) {
      if (!recap) firstTry++;
      note.textContent = "Correct.";
    } else {
      chosen.classList.add("wrong");
      missed.push(item);
      note.textContent = `Not quite. It’s ${item.a.replace(/^The/, "the").replace(/^(Glucose|Chlorophyll)$/, m => m.toLowerCase())}. This card will come back.`;
    }
    const last = position === queue.length - 1;
    $("quiz-bar").style.width = `${((position + 1) / queue.length) * 100}%`;
    next.textContent = !last ? "Next card" : !missed.length ? "Finish" : recap ? "Go again" : "Start the Recap Round";
    next.hidden = false;
  }

  function finish() {
    question.textContent = firstTry === lesson.length
      ? "All three on the first try."
      : `${firstTry} of ${lesson.length} on the first try, and now you know the rest.`;
    $("quiz-round").textContent = "Complete";
    $("quiz-count").textContent = `${lesson.length} / ${lesson.length}`;
    options.hidden = true;
    options.replaceChildren();
    note.textContent = "Answering from memory is what makes it stick.";
    next.textContent = "Take it again";
  }

  next.addEventListener("click", () => {
    if (options.hidden) start();
    else if (position < queue.length - 1) { position++; show(); }
    else if (missed.length) { queue = missed; missed = []; position = 0; recap = true; show(); }
    else finish();
    card.focus({ preventScroll: true });
  });

  start();
})();
