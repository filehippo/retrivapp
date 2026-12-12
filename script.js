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

  /* ── The sample lesson: three cards, and a Recap Round for the misses ──
     The words come from the page's language, so both pages share this file. */
  const english = {
    lesson: "Lesson", recap: "Recap Round", complete: "Complete",
    pick: "Pick an answer.", again: "You missed this one. Try it again.",
    correct: "Correct.", wrong: is => `Not quite. It’s ${is}. This card will come back.`,
    next: "Next card", finish: "Finish", startRecap: "Start the Recap Round", repeatRecap: "Go again",
    result: n => ["None on the first try, and now you know all three.", "1 of 3 on the first try, and now you know the rest.",
      "2 of 3 on the first try, and now you know the rest.", "All three on the first try."][n],
    closing: "Answering from memory is what makes it stick.", restart: "Take it again",
    cards: [
      { q: "What sugar do plants make in photosynthesis?", a: "Glucose", is: "glucose", options: ["Fructose", "Glucose", "Sucrose", "Lactose"] },
      { q: "Which pigment absorbs red and blue light?", a: "Chlorophyll", is: "chlorophyll", options: ["Carotene", "Xanthophyll", "Chlorophyll", "Anthocyanin"] },
      { q: "Where does the Calvin cycle happen?", a: "The stroma", is: "the stroma", options: ["The stroma", "The thylakoids", "The cytoplasm", "The mitochondria"] },
    ],
  };
  const spanish = {
    lesson: "Lección", recap: "Ronda de repaso", complete: "Completa",
    pick: "Elige una respuesta.", again: "Esta la fallaste. Inténtalo otra vez.",
    correct: "Correcto.", wrong: is => `Casi. Es ${is}. Esta tarjeta volverá.`,
    next: "Siguiente tarjeta", finish: "Terminar", startRecap: "Empezar la Ronda de repaso", repeatRecap: "Otra vez",
    result: n => ["Ninguna a la primera, y ahora ya te sabes las tres.", "1 de 3 a la primera, y ahora ya te sabes las demás.",
      "2 de 3 a la primera, y ahora ya te sabes la otra.", "Las tres a la primera."][n],
    closing: "Responder de memoria es lo que hace que se te quede.", restart: "Hacerla otra vez",
    cards: [
      { q: "¿Qué azúcar producen las plantas en la fotosíntesis?", a: "Glucosa", is: "la glucosa", options: ["Fructosa", "Glucosa", "Sacarosa", "Lactosa"] },
      { q: "¿Qué pigmento absorbe la luz roja y la azul?", a: "Clorofila", is: "la clorofila", options: ["Caroteno", "Xantofila", "Clorofila", "Antocianina"] },
      { q: "¿Dónde ocurre el ciclo de Calvin?", a: "El estroma", is: "el estroma", options: ["El estroma", "Los tilacoides", "El citoplasma", "Las mitocondrias"] },
    ],
  };
  const words = document.documentElement.lang.startsWith("es") ? spanish : english;
  const lesson = words.cards;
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
    $("quiz-round").textContent = recap ? words.recap : words.lesson;
    $("quiz-count").textContent = `${position + 1} / ${queue.length}`;
    $("quiz-bar").style.width = `${(position / queue.length) * 100}%`;
    question.textContent = item.q;
    note.textContent = recap ? words.again : words.pick;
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
      note.textContent = words.correct;
    } else {
      chosen.classList.add("wrong");
      missed.push(item);
      note.textContent = words.wrong(item.is);
    }
    const last = position === queue.length - 1;
    $("quiz-bar").style.width = `${((position + 1) / queue.length) * 100}%`;
    next.textContent = !last ? words.next : !missed.length ? words.finish : recap ? words.repeatRecap : words.startRecap;
    next.hidden = false;
  }

  function finish() {
    question.textContent = words.result(firstTry);
    $("quiz-round").textContent = words.complete;
    $("quiz-count").textContent = `${lesson.length} / ${lesson.length}`;
    options.hidden = true;
    options.replaceChildren();
    note.textContent = words.closing;
    next.textContent = words.restart;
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
