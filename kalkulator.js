
(() => {
  "use strict";

  if (document.getElementById("edu-calc-launcher")) return;

  const style = document.createElement("style");
  style.textContent = `
    #edu-calc-launcher {
      position:fixed; right:16px; bottom:18px; z-index:9998;
      border:0; border-radius:50px; padding:13px 19px;
      background:linear-gradient(135deg,#0878d8,#16b9ce);
      color:white; font-size:15px; font-weight:800;
      box-shadow:0 5px 22px #001b3b55; cursor:pointer;
    }
    #edu-calc-panel {
      position:fixed; right:16px; bottom:78px; z-index:9999;
      width:min(370px,calc(100vw - 24px)); max-height:80vh;
      overflow-y:auto; background:#fff; color:#142c49;
      border-radius:20px; padding:17px;
      box-shadow:0 12px 45px #001b3b55;
      border:1px solid #dce8f4; font-family:Arial,sans-serif;
      display:none;
    }
    #edu-calc-panel * { box-sizing:border-box; }
    .ec-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:13px; }
    .ec-head strong { font-size:19px; color:#123b68; }
    .ec-close { border:0; background:#edf3f9; border-radius:9px; padding:7px 11px; cursor:pointer; }
    .ec-tabs { display:flex; gap:7px; margin-bottom:13px; }
    .ec-tab { flex:1; border:0; border-radius:9px; padding:10px 5px; background:#edf3f9; color:#234568; font-weight:700; cursor:pointer; }
    .ec-tab.active { background:#0878d8; color:white; }
    .ec-screen { width:100%; padding:15px 10px; border:1px solid #dce6f0; border-radius:11px; background:#f5f9fd; text-align:right; font-size:25px; font-weight:700; overflow-wrap:anywhere; min-height:58px; color:#102d4c; }
    .ec-small { font-size:12px; color:#6c7e91; text-align:right; min-height:17px; margin:4px 2px 9px; }
    .ec-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:7px; }
    .ec-key { border:0; border-radius:10px; padding:13px 3px; background:#edf3f9; color:#163d65; font-size:17px; font-weight:700; cursor:pointer; }
    .ec-key.op { background:#dceeff; color:#0869b8; }
    .ec-key.equal { background:#0878d8; color:white; }
    .ec-key.clear { background:#ffe8e8; color:#b32d36; }
    .ec-section { font-size:14px; font-weight:800; margin:13px 0 7px; color:#174a78; }
    .ec-select,.ec-input { width:100%; padding:11px; border:1px solid #cbd9e7; border-radius:9px; background:white; color:#183653; font-size:15px; margin:4px 0 9px; }
    .ec-fields { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
    .ec-field label { font-size:12px; font-weight:700; color:#49647d; }
    .ec-calc-btn { width:100%; border:0; border-radius:10px; background:#0878d8; color:white; padding:12px; font-weight:800; font-size:15px; cursor:pointer; margin-top:5px; }
    .ec-result { background:#e9f7f5; border:1px solid #bce7df; border-radius:10px; padding:12px; margin-top:10px; color:#105b50; font-weight:700; overflow-wrap:anywhere; }
    .ec-note { font-size:11px; color:#718297; margin-top:9px; line-height:1.5; }
    .ec-hidden { display:none; }
    @media(max-width:420px) {
      #edu-calc-panel { right:8px; bottom:75px; width:calc(100vw - 16px); padding:13px; }
      .ec-key { padding:12px 2px; }
    }
  `;
  document.head.appendChild(style);

  const formulas = [
    {group:"Lëvizja",name:"Shpejtësia",symbol:"v = s / t",inputs:[["s","Rruga","m"],["t","Koha","s"]],out:"m/s",calc:x=>x.s/x.t},
    {group:"Lëvizja",name:"Rruga",symbol:"s = v × t",inputs:[["v","Shpejtësia","m/s"],["t","Koha","s"]],out:"m",calc:x=>x.v*x.t},
    {group:"Lëvizja",name:"Koha",symbol:"t = s / v",inputs:[["s","Rruga","m"],["v","Shpejtësia","m/s"]],out:"s",calc:x=>x.s/x.v},
    {group:"Dendësia",name:"Dendësia",symbol:"ρ = m / V",inputs:[["m","Masa","kg"],["V","Vëllimi","m³"]],out:"kg/m³",calc:x=>x.m/x.V},
    {group:"Dendësia",name:"Masa",symbol:"m = ρ × V",inputs:[["rho","Dendësia","kg/m³"],["V","Vëllimi","m³"]],out:"kg",calc:x=>x.rho*x.V},
    {group:"Dendësia",name:"Vëllimi",symbol:"V = m / ρ",inputs:[["m","Masa","kg"],["rho","Dendësia","kg/m³"]],out:"m³",calc:x=>x.m/x.rho},
    {group:"Forca dhe puna",name:"Forca",symbol:"F = m × a",inputs:[["m","Masa","kg"],["a","Nxitimi","m/s²"]],out:"N",calc:x=>x.m*x.a},
    {group:"Forca dhe puna",name:"Presioni",symbol:"p = F / S",inputs:[["F","Forca","N"],["S","Sipërfaqja","m²"]],out:"Pa",calc:x=>x.F/x.S},
    {group:"Forca dhe puna",name:"Puna mekanike",symbol:"W = F × s",inputs:[["F","Forca","N"],["s","Zhvendosja","m"]],out:"J",calc:x=>x.F*x.s},
    {group:"Forca dhe puna",name:"Fuqia mekanike",symbol:"P = W / t",inputs:[["W","Puna","J"],["t","Koha","s"]],out:"W",calc:x=>x.W/x.t},
    {group:"Energjia",name:"Energjia kinetike",symbol:"Eₖ = ½ × m × v²",inputs:[["m","Masa","kg"],["v","Shpejtësia","m/s"]],out:"J",calc:x=>0.5*x.m*x.v*x.v},
    {group:"Energjia",name:"Energjia potenciale gravitacionale",symbol:"Eₚ = m × g × h",inputs:[["m","Masa","kg"],["g","Graviteti (p.sh. 9.81)","m/s²"],["h","Lartësia","m"]],out:"J",calc:x=>x.m*x.g*x.h},
    {group:"Energjia",name:"Rendimenti",symbol:"η = (E dobishme / E marrë) × 100",inputs:[["dob","Energjia e dobishme","J"],["marre","Energjia e marrë","J"]],out:"%",calc:x=>100*x.dob/x.marre},
    {group:"Elektriciteti",name:"Ligji i Ohmit – tensioni",symbol:"U = I × R",inputs:[["I","Rryma","A"],["R","Rezistenca","Ω"]],out:"V",calc:x=>x.I*x.R},
    {group:"Elektriciteti",name:"Ligji i Ohmit – rryma",symbol:"I = U / R",inputs:[["U","Tensioni","V"],["R","Rezistenca","Ω"]],out:"A",calc:x=>x.U/x.R},
    {group:"Elektriciteti",name:"Ligji i Ohmit – rezistenca",symbol:"R = U / I",inputs:[["U","Tensioni","V"],["I","Rryma","A"]],out:"Ω",calc:x=>x.U/x.I},
    {group:"Elektriciteti",name:"Fuqia elektrike",symbol:"P = U × I",inputs:[["U","Tensioni","V"],["I","Rryma","A"]],out:"W",calc:x=>x.U*x.I},
    {group:"Elektriciteti",name:"Energjia elektrike",symbol:"E = P × t",inputs:[["P","Fuqia","W"],["t","Koha","s"]],out:"J",calc:x=>x.P*x.t}
  ];

  const launcher = document.createElement("button");
  launcher.id = "edu-calc-launcher";
  launcher.type = "button";
  launcher.textContent = "🧮 Kalkulatori";
  document.body.appendChild(launcher);

  const panel = document.createElement("div");
  panel.id = "edu-calc-panel";
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-label","Kalkulatori EDU SCIENCE");

  panel.innerHTML = `
    <div class="ec-head"><strong>🧮 EDU SCIENCE</strong><button class="ec-close" type="button">✕</button></div>
    <div class="ec-tabs">
      <button class="ec-tab active" data-tab="math" type="button">Matematikë</button>
      <button class="ec-tab" data-tab="physics" type="button">Fizikë 6–9</button>
    </div>
    <section id="ec-math">
      <div class="ec-screen" id="ec-screen" aria-live="polite">0</div>
      <div class="ec-small" id="ec-history"></div>
      <div class="ec-grid" id="ec-keys">
        <button class="ec-key clear" data-k="C">C</button>
        <button class="ec-key op" data-k="(">(</button>
        <button class="ec-key op" data-k=")">)</button>
        <button class="ec-key op" data-k="÷">÷</button>
        <button class="ec-key" data-k="7">7</button><button class="ec-key" data-k="8">8</button><button class="ec-key" data-k="9">9</button><button class="ec-key op" data-k="×">×</button>
        <button class="ec-key" data-k="4">4</button><button class="ec-key" data-k="5">5</button><button class="ec-key" data-k="6">6</button><button class="ec-key op" data-k="−">−</button>
        <button class="ec-key" data-k="1">1</button><button class="ec-key" data-k="2">2</button><button class="ec-key" data-k="3">3</button><button class="ec-key op" data-k="+">+</button>
        <button class="ec-key" data-k="0">0</button><button class="ec-key" data-k=".">.</button><button class="ec-key op" data-k="^">xʸ</button><button class="ec-key equal" data-k="=">=</button>
        <button class="ec-key op" data-k="sqrt(">√</button><button class="ec-key op" data-k="%">%</button><button class="ec-key op" data-k="π">π</button><button class="ec-key op" data-k="back">⌫</button>
      </div>
      <div class="ec-note">Përdor kllapat për të përcaktuar radhën e veprimeve. Përqindja zbatohet si pjesëtim me 100.</div>
    </section>
    <section id="ec-physics" class="ec-hidden">
      <div class="ec-section">Zgjidh fushën</div>
      <select class="ec-select" id="ec-group"></select>
      <div class="ec-section">Zgjidh formulën</div>
      <select class="ec-select" id="ec-formula"></select>
      <div id="ec-symbol" class="ec-note"></div>
      <div class="ec-section">Vendos të dhënat</div>
      <div class="ec-fields" id="ec-fields"></div>
      <button class="ec-calc-btn" id="ec-calculate" type="button">Llogarit rezultatin</button>
      <div id="ec-result" class="ec-result" aria-live="polite">Rezultati do të shfaqet këtu.</div>
      <div class="ec-note">Shëno vlerat në njësitë e treguara pranë çdo fushe. Përdor pikën për numrat dhjetorë. Për shembull: 2.5.</div>
    </section>
  `;

  document.body.appendChild(panel);

  const $ = id => panel.querySelector("#" + id);

  launcher.addEventListener("click", () => {
    panel.style.display = panel.style.display === "block" ? "none" : "block";
  });

  panel.querySelector(".ec-close").addEventListener("click", () => {
    panel.style.display = "none";
  });

  panel.querySelectorAll(".ec-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      panel.querySelectorAll(".ec-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      $("ec-math").classList.toggle("ec-hidden", tab.dataset.tab !== "math");
      $("ec-physics").classList.toggle("ec-hidden", tab.dataset.tab !== "physics");
    });
  });

  let expression = "0";
  let fresh = true;
  const screen = $("ec-screen");
  const show = () => screen.textContent = expression;

  function tokenize(s) {
    s = s.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/π/g,String(Math.PI));
    s = s.replace(/sqrt\(/g,"q(");
    const tokens = s.match(/(?:\d+\.?\d*|\.\d+)|[()+\-*/^%q]/g);
    if (!tokens || tokens.join("") !== s.replace(/\s/g,"")) {
      throw Error("Shprehje e pavlefshme");
    }
    return tokens;
  }

  function evaluate(s) {
    const t = tokenize(s);
    let i = 0;

    function primary() {
      let v;

      if (t[i] === "+") {
        i++;
        return primary();
      }

      if (t[i] === "-") {
        i++;
        return -primary();
      }

      if (t[i] === "(") {
        i++;
        v = add();
        if (t[i++] !== ")") throw Error("Mungon kllapa");
      } else if (t[i] === "q") {
        i++;
        if (t[i++] !== "(") throw Error("Gabim te rrënja");
        v = add();
        if (t[i++] !== ")" || v < 0) throw Error("Rrënjë e pavlefshme");
        v = Math.sqrt(v);
      } else {
        v = Number(t[i++]);
        if (!Number.isFinite(v)) throw Error("Numër i pavlefshëm");
      }

      while (t[i] === "%") {
        v /= 100;
        i++;
      }
      return v;
    }

    function power() {
      let a = primary();
      if (t[i] === "^") {
        i++;
        a = Math.pow(a,power());
      }
      return a;
    }

    function mul() {
      let a = power();
      while (t[i] === "*" || t[i] === "/") {
        const op = t[i++];
        const b = power();
        if (op === "/" && b === 0) throw Error("Pjesëtim me zero");
        a = op === "*" ? a*b : a/b;
      }
      return a;
    }

    function add() {
      let a = mul();
      while (t[i] === "+" || t[i] === "-") {
        const op = t[i++];
        const b = mul();
        a = op === "+" ? a+b : a-b;
      }
      return a;
    }

    const result = add();
    if (i !== t.length || !Number.isFinite(result)) {
      throw Error("Shprehje e pavlefshme");
    }
    return result;
  }

  $("ec-keys").addEventListener("click",e => {
    const b = e.target.closest("button[data-k]");
    if (!b) return;
    const k = b.dataset.k;

    if (k === "C") {
      expression = "0";
      fresh = true;
      $("ec-history").textContent = "";
      show();
      return;
    }

    if (k === "back") {
      expression = expression.length > 1 ? expression.slice(0,-1) : "0";
      show();
      return;
    }

    if (k === "=") {
      try {
        const old = expression;
        const result = evaluate(expression);
        $("ec-history").textContent = old + " =";
        expression = String(Number(result.toPrecision(12)));
        fresh = true;
      } catch(err) {
        $("ec-history").textContent = err.message;
        return;
      }
      show();
      return;
    }

    if (fresh && /^[0-9.]$/.test(k)) {
      expression = k === "." ? "0." : k;
      fresh = false;
    } else {
      expression = expression === "0" && /^[0-9.]$/.test(k) ? k : expression+k;
      fresh = false;
    }
    show();
  });

  const group = $("ec-group");
  const formula = $("ec-formula");

  [...new Set(formulas.map(f => f.group))].forEach(g => {
    group.add(new Option(g,g));
  });

  function updateFormulas() {
    formula.innerHTML = "";
    formulas.filter(f => f.group === group.value).forEach(f => {
      const index = formulas.indexOf(f);
      formula.add(new Option(f.name,String(index)));
    });
    updateFields();
  }

  function updateFields() {
    const f = formulas[Number(formula.value)];
    $("ec-symbol").textContent = f.symbol;
    $("ec-fields").innerHTML = "";

    f.inputs.forEach(([key,label,unit]) => {
      const wrap = document.createElement("div");
      wrap.className = "ec-field";

      const lab = document.createElement("label");
      lab.textContent = label + " (" + unit + ")";
      lab.htmlFor = "ec-" + key;

      const input = document.createElement("input");
      input.className = "ec-input";
      input.id = "ec-" + key;
      input.type = "number";
      input.step = "any";
      input.placeholder = "Shkruaj vlerën";

      wrap.append(lab,input);
      $("ec-fields").appendChild(wrap);
    });

    $("ec-result").textContent = "Plotëso të dhënat dhe shtyp Llogarit.";
  }

  group.addEventListener("change",updateFormulas);
  formula.addEventListener("change",updateFields);

  $("ec-calculate").addEventListener("click",() => {
    const f = formulas[Number(formula.value)];
    const values = {};

    for (const [key,label] of f.inputs) {
      const el = $("ec-" + key);
      const v = el.value.trim();

      if (v === "") {
        $("ec-result").textContent = "Plotëso të gjitha fushat.";
        return;
      }

      values[key] = Number(v);

      if (!Number.isFinite(values[key])) {
        $("ec-result").textContent = "Vendos vlera numerike të sakta.";
        return;
      }
    }

    try {
      const result = f.calc(values);

      if (!Number.isFinite(result)) {
        throw Error("Kontrollo të dhënat: nuk mund të pjesëtohet me zero.");
      }

      $("ec-result").textContent =
        "Rezultati: " + Number(result.toPrecision(8)) + " " + f.out;
    } catch(err) {
      $("ec-result").textContent = err.message || "Nuk u krye llogaritja.";
    }
  });

  updateFormulas();
})();
