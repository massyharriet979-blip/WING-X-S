:root { --green: #00ff66; --dark: #020a05; --panel: rgba(2, 20, 10, .9); }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--dark); color: var(--green); font-family: monospace; }
canvas { position: fixed; inset: 0; z-index: -1; }
main { width: min(92vw, 420px); padding: 24px; border: 1px solid var(--green); border-radius: 12px; background: var(--panel); text-align: center; box-shadow: 0 0 24px rgba(0, 255, 102, .3); }
button { margin: 6px; padding: 10px 18px; border: 1px solid var(--green); border-radius: 6px; background: transparent; color: var(--green); font: inherit; cursor: pointer; }
button:hover { background: var(--green); color: var(--dark); }
code { display: block; margin: 12px 0; word-break: break-all; }

