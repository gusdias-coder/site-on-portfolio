(() => {
  if ($("#planos")) {
  const offers = all(".offers article"),
    need = $("#need"),
    picker = $("#package"),
    calc = $("#investimento"),
    digits = $("#digits");
  const plans = offers.map((el) => ({
    name: $("h3", el).textContent,
    initial: Number(el.dataset.initial),
    month: Number(el.dataset.month),
  }));
  const money = (cents) =>
    "R$ " +
    (cents / 100).toLocaleString("pt-BR", {
      minimumFractionDigits: cents % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    });
  const needs = [
    [
      0,
      0,
      "O site institucional reúne serviços, fotos, localização e contato.",
    ],
    [
      1,
      1,
      "O catálogo organiza produtos e facilita o envio do pedido pelo WhatsApp.",
    ],
    [
      2,
      1,
      "O formulário em etapas orienta escolhas de tamanho, sabores e acabamento.",
    ],
    [
      1,
      3,
      "O formulário personalizado reúne as informações necessárias para a cotação.",
    ],
    [
      0,
      2,
      "O WhatsApp recebe o pedido de horário para sua equipe confirmar. Agenda em tempo real exige avaliação separada.",
    ],
  ];
  need.onchange = () => {
    const choice = needs[need.selectedIndex - 1],
      box = $("#advice");
    if (choice) {
      const [i, , reason] = choice;
      box.innerHTML = "<strong>" + plans[i].name + "</strong> " + reason;
      const link = document.createElement("a");
      link.href = "#offer-" + i;
      link.textContent = "Ver plano";
      box.append(link);
    } else
      box.textContent =
        "Selecione seu objetivo para ver qual plano atende melhor ao seu negócio.";
    offers.forEach((el, i) =>
      el.classList.toggle("matched", choice?.[0] === i),
    );
    tween(
      box,
      [
        { opacity: 0.35, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      220,
    );
  };
  offers.forEach((el, i) => (el.id = "offer-" + i));
  $("#planos").addEventListener(
    "click",
    (event) => {
      const btn = event.target.closest("[data-plan]"),
        choice = needs[need.selectedIndex - 1];
      if (
        btn &&
        choice &&
        (plans[choice[0]].name === btn.dataset.plan ||
          btn.dataset.plan === "Preciso de orientação")
      )
        fields.objetivo.selectedIndex = choice[1];
    },
    true,
  );
  let frame,
    seen = false;
  function finish() {
    cancelAnimationFrame(frame);
    digits.replaceChildren();
    calc.classList.remove("rolling");
  }
  reduced.addEventListener("change", finish);
  function reveal(from, to) {
    finish();
    if (reduced.matches) return;
    // All wheels share the same pair of amounts, rounded once in cents.
    const slots = [];
    digits.append("R$ ");
    for (let i = 5; i >= 0; i--) {
      if (i === 4) {
        const dot = document.createElement("span");
        dot.textContent = ".";
        dot.className = "thousands";
        digits.append(dot);
      }
      if (i === 1) digits.append(",");
      const slot = document.createElement("span"),
        strip = document.createElement("i");
      slot.append(strip);
      digits.append(slot);
      slots.push({ slot, strip, unit: 10 ** i });
    }
    calc.classList.add("rolling");
    const start = performance.now();
    function draw(now) {
      const t = Math.min(1, (now - start) / 2600);
      if (t >= 1) {
        finish();
        return;
      }
      const tick = t * 20,
        step = Math.floor(tick);
      const amount = (n) => Math.round(to + (from - to) * (1 - n / 20) ** 3);
      const current = amount(step),
        next = amount(step + 1);
      const blend = Math.min(1, (tick - step) * 1.3);
      $(".thousands", digits).style.visibility =
        (blend < 0.5 ? current : next) < 100000 ? "hidden" : "";
      slots.forEach(({ strip, unit }, i) => {
        const digit = (value) =>
          i === 0 && value < 100000
            ? " "
            : String(Math.floor(value / unit) % 10);
        const a = digit(current),
          b = digit(next);
        if (strip.dataset.n !== String(step)) {
          strip.dataset.n = step;
          strip.textContent = b + "\n" + a;
        }
        strip.style.transform =
          "translateY(" + (a === b ? 0 : (blend - 1) * 50) + "%)";
      });
      frame = requestAnimationFrame(draw);
    }
    draw(start);
  }
  function calculate() {
    const { name, initial, month } = plans[picker.selectedIndex],
      maintenance = 12 * month,
      total = initial + maintenance;
    $("#initial").textContent = money(initial);
    $("#monthly").textContent = money(month);
    $("#annual").textContent = money(total);
    $("#maintenance").textContent =
      "12 meses × " + money(month) + " = " + money(maintenance);
    $("#sum").textContent = money(initial) + " + " + money(maintenance);
    const btn = $("#calc-cta");
    btn.dataset.plan = name;
    btn.textContent = "Pedir proposta do " + name;
    reveal(total, initial);
  }
  picker.onchange = () => {
    seen = true;
    tween($(".breakdown"),[{opacity:.65,translate:"0 5px"},{opacity:1,translate:"0"}],220);
    calculate();
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          if (entry.target === calc) {
            if (!seen) calculate();
            seen = true;
          } else
            offers.forEach((el, i) =>
              tween(
                el,
                [
                  { opacity: 0.4, transform: "translateY(12px)" },
                  { opacity: 1, transform: "none" },
                ],
                300,
                i * 65,
              ),
            );
        }
    },
    { threshold: 0.12 },
  );
  observer.observe(calc);
  observer.observe($(".offers"));
  }
  if ($("#faq-search")) $("#faq-search").oninput = (e) => {
    const terms = normalize(e.target.value.trim()).split(/\s+/);
    let count = 0;
    for (const group of all(".topic")) {
      const rows = all("details", group);
      for (const row of rows) {
        const text = normalize(
          row.textContent + " " + $("h3", group).textContent,
        );
        row.hidden = !terms.every((term) => text.includes(term));
        if (!row.hidden) count++;
      }
      group.hidden = rows.every((row) => row.hidden);
    }
    $("#faq-result").textContent = !terms[0]
      ? ""
      : count
        ? count + (count === 1 ? " pergunta" : " perguntas")
        : "Nenhum resultado. Tente outra palavra.";
  };
})();
