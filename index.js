// ---- STATE ----
const state = {
  bank: [],
  odds: [],
  evens: [],
};

// ---- STATE HELPERS ----
function setState(updater) {
  const patch = typeof updater === "function" ? updater(state) : updater;
  Object.assign(state, patch);
  render(); // re-render after every state change
}

function isEven(n) {
  return n % 2 === 0;
}

function addNumber(n) {
  if (!Number.isFinite(n)) return;
  setState((s) => ({ bank: [...s.bank, n] }));
}

function sortOne() {
  if (state.bank.length === 0) return;
  const [first, ...rest] = state.bank;
  if (isEven(first)) {
    setState((s) => ({ bank: rest, evens: [...s.evens, first] }));
  } else {
    setState((s) => ({ bank: rest, odds: [...s.odds, first] }));
  }
}

function sortAll() {
  const nextOdds = [...state.odds];
  const nextEvens = [...state.evens];
  for (const n of state.bank) {
    (isEven(n) ? nextEvens : nextOdds).push(n);
  }
  setState({ bank: [], odds: nextOdds, evens: nextEvens });
}

// ---- SMALL DOM UTILS ----
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v !== false && v != null) {
      node.setAttribute(k, v);
    }
  }
  for (const child of children.flat()) {
    node.append(child?.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

function line(label, values) {
  return el(
    "div",
    { class: "row" },
    el("label", { class: "label" }, label),
    el("div", { class: "box" }, values.join(" "))
  );
}

// ---- COMPONENTS ----
function App() {
  const title = el("h1", {}, "Odds and Events");

  const input = el("input", { type: "text", name: "number", placeholder: "Enter a number…" });
  const addBtn = el("button", { type: "submit" }, "Add number");
  const form = el(
    "form",
    {
      onsubmit: (e) => {
        e.preventDefault();
        const raw = input.value.trim();
        if (raw === "") return;

        const pieces = raw
          .split(",")
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n));

        if (pieces.length === 1) addNumber(pieces[0]);
        else if (pieces.length > 1)
          setState((s) => ({ bank: [...s.bank, ...pieces] }));

        input.value = "";
        input.focus();
      },
    },
    input,
    addBtn,
    el("button", { type: "button", onclick: () => sortOne(), style: "margin-left:8px" }, "Sort 1"),
    el("button", { type: "button", onclick: () => sortAll(), style: "margin-left:8px" }, "Sort All")
  );

  const bank = line("Bank", state.bank);
  const odds = line("Odds", state.odds);
  const evens = line("Evens", state.evens);

  const style = el(
    "style",
    {},
    `
      body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; padding: 24px; }
      .row { margin: 12px 0; }
      .label { display:block; font-weight: 600; margin-bottom: 6px; }
      .box { border: 1px solid #ccc; border-radius: 6px; padding: 10px; min-height: 32px; }
      form input { margin-right: 8px; }
      button { cursor: pointer; }
    `
  );

  return el("div", {}, style, title, form, bank, odds, evens);
}

// ---- RENDER ROOT ----
const root = document.createElement("div");
function render() {
  root.replaceChildren(App());
}
document.body.replaceChildren(root);
render();
