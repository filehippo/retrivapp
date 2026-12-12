(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inSpanish = document.documentElement.lang.startsWith("es");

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

  // Motion that starts by itself and runs past five seconds needs a way to stop it.
  const toggle = document.getElementById("demo-toggle");
  const status = document.getElementById("demo-status");
  const label = inSpanish ? { stop: "Detener", again: "Repetir" } : { stop: "Stop", again: "Play again" };

  let timers = [];
  let current;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const halt = () => { timers.forEach(clearTimeout); timers = []; };

  function finishDemo() {
    halt();
    demo.querySelectorAll(`[data-take="${current}"] [data-i]`).forEach(el => el.classList.add("on"));
    demo.classList.remove("speaking");
    demo.classList.add("done");
    toggle.textContent = label.again;
  }

  function play(name, announce) {
    halt();
    current = name;
    toggle.textContent = label.stop;
    demo.classList.remove("speaking", "done");
    demo.querySelectorAll(".on").forEach(el => el.classList.remove("on"));
    demo.querySelectorAll(".take").forEach(t => t.classList.toggle("is-active", t.dataset.take === name));
    demo.querySelectorAll("[data-play]").forEach(b => b.setAttribute("aria-pressed", b.dataset.play === name));

    const take = demo.querySelector(`[data-take="${name}"]`);
    const phrases = [...take.querySelectorAll(".said [data-i]")];
    // Said once, in full, for screen readers: the phrases arriving one by one would be noise.
    if (announce) {
      status.textContent = [
        take.querySelector(".question").textContent,
        (take.querySelector("math")?.getAttribute("aria-label") ?? take.querySelector(".answer").textContent) + ".",
        demo.querySelector(".verdict").textContent.trim() + ".",
      ].join(" ");
    }
    const ink = i => take.querySelectorAll(`[data-i="${i}"]`).forEach(el => el.classList.add("on"));

    if (calm) return finishDemo();
    let at = 700;
    later(() => demo.classList.add("speaking"), at - 250);
    for (const phrase of phrases) {
      later(() => ink(phrase.dataset.i), at);
      at += 260 + phrase.textContent.length * 38;
    }
    later(() => demo.classList.remove("speaking"), at);
    later(finishDemo, at + 250);
  }

  demo.classList.add("live");
  demo.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => play(b.dataset.play, true)));
  toggle.addEventListener("click", () => demo.classList.contains("done") ? play(current, true) : finishDemo());
  toggle.hidden = calm;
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
    markRight: "correct answer", markWrong: "your answer, not correct",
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
    markRight: "respuesta correcta", markWrong: "tu respuesta, incorrecta",
    cards: [
      { q: "¿Qué azúcar producen las plantas en la fotosíntesis?", a: "Glucosa", is: "la glucosa", options: ["Fructosa", "Glucosa", "Sacarosa", "Lactosa"] },
      { q: "¿Qué pigmento absorbe la luz roja y la azul?", a: "Clorofila", is: "la clorofila", options: ["Caroteno", "Xantofila", "Clorofila", "Antocianina"] },
      { q: "¿Dónde ocurre el ciclo de Calvin?", a: "El estroma", is: "el estroma", options: ["El estroma", "Los tilacoides", "El citoplasma", "Las mitocondrias"] },
    ],
  };
  const words = inSpanish ? spanish : english;
  const lesson = words.cards;
  const $ = id => document.getElementById(id);
  const question = $("quiz-question"), options = $("quiz-options");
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

  // A symbol and words as well as a color, for anyone who can't tell the colors apart.
  function mark(button, name, symbol, meaning) {
    button.classList.add(name);
    button.firstChild.textContent = symbol;
    const note = document.createElement("span");
    note.className = "vh";
    note.textContent = ` (${meaning})`;
    button.append(note);
  }

  function answer(chosen, item) {
    if (chosen.getAttribute("aria-disabled") === "true") return;
    const says = button => button.children[1].textContent;
    const right = says(chosen) === item.a;
    for (const button of options.children) {
      button.setAttribute("aria-disabled", "true");
      if (says(button) === item.a) mark(button, "right", "✓", words.markRight);
    }
    if (right) {
      if (!recap) firstTry++;
      note.textContent = words.correct;
    } else {
      mark(chosen, "wrong", "✕", words.markWrong);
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
    question.focus({ preventScroll: true });
  });

  start();
})();
