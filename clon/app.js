const $ = s => document.querySelector(s);
const show = id => document.querySelectorAll('section').forEach(s => s.hidden = s.id != id);
const SYM = {K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟\uFE0E'}, VAL = {P:1,N:3,B:3,R:5,Q:9,K:0};
const opp = c => c == 'w' ? 'b' : 'w', on = (r,c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const row = x => [...'rnbqkbnr'].map(p => x + p.toUpperCase());
const START = () => [...row('b'), ...Array(8).fill('bP'), ...Array(32).fill(''), ...Array(8).fill('wP'), ...row('w')];

// ---------- Reglas ----------
// Movimientos sin filtrar por jaque. att=true: casillas que la pieza ataca.
function pseudo(b, i, cs, att) {
  const [col, t] = b[i], r = i >> 3, c = i & 7, out = [], o = opp(col);
  const D = [[1,0],[-1,0],[0,1],[0,-1]], X = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const slide = (ds, n) => ds.forEach(([dr, dc]) => {
    for (let k = 1; k <= n; k++) {
      const R = r + dr*k, C = c + dc*k;
      if (!on(R, C) || (b[R*8+C] || ' ')[0] == col) break;
      out.push(R*8+C);
      if (b[R*8+C]) break;
    }
  });
  if (t == 'R') slide(D, 7);
  if (t == 'B') slide(X, 7);
  if (t == 'Q') slide([...D, ...X], 7);
  if (t == 'K') {
    slide([...D, ...X], 1);
    if (!att && cs && i == (col == 'w' ? 60 : 4) && !attacked(b, i, o)) {  // enroque
      if (cs[col+'K'] && !b[i+1] && !b[i+2] && !attacked(b, i+1, o) && !attacked(b, i+2, o)) out.push(i+2);
      if (cs[col+'Q'] && !b[i-1] && !b[i-2] && !b[i-3] && !attacked(b, i-1, o) && !attacked(b, i-2, o)) out.push(i-2);
    }
  }
  if (t == 'N') [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].forEach(([a, d]) => {
    if (on(r+a, c+d) && (b[(r+a)*8+c+d] || ' ')[0] != col) out.push((r+a)*8+c+d);
  });
  if (t == 'P') {
    const d = col == 'w' ? -1 : 1;
    if (!att && on(r+d, c) && !b[(r+d)*8+c]) {
      out.push((r+d)*8+c);
      if (r == (col == 'w' ? 6 : 1) && !b[(r+2*d)*8+c]) out.push((r+2*d)*8+c);
    }
    [-1, 1].forEach(e => {
      if (on(r+d, c+e)) { const q = b[(r+d)*8+c+e]; if (att || (q && q[0] != col)) out.push((r+d)*8+c+e); }
    });
  }
  return out;
}
const attacked = (b, sq, by) => b.some((p, j) => p && p[0] == by && pseudo(b, j, null, true).includes(sq));
const inCheck = (b, col) => attacked(b, b.indexOf(col + 'K'), opp(col));

function apply(b, f, t) {
  const n = [...b], p = n[f]; n[t] = p; n[f] = '';
  if (p[1] == 'K' && Math.abs(t - f) == 2) { const rf = t > f ? f+3 : f-4, rt = t > f ? f+1 : f-1; n[rt] = n[rf]; n[rf] = ''; }
  if (p[1] == 'P' && (t >> 3 == 0 || t >> 3 == 7)) n[t] = p[0] + 'Q';   // coronación automática
  return n;
}
const legal = (b, cs, i) => pseudo(b, i, cs).filter(t => !inCheck(apply(b, i, t), b[i][0]));
const allMoves = (b, cs, col) => b.flatMap((p, i) => p && p[0] == col ? legal(b, cs, i).map(t => [i, t]) : []);

// ---------- Partida ----------
let S, ch;
function start(mode, my = 'w', room) {
  if (ch) ch.close();
  S = {b:START(), turn:'w', cs:{wK:1,wQ:1,bK:1,bQ:1}, sel:null, mv:[], log:[], last:[], mode, my, over:''};
  if (mode == 'online') {
    ch = new BroadcastChannel('rey-' + room);
    ch.onmessage = e => S.turn != S.my && play(e.data[0], e.data[1], 1);
  }
  show('game'); draw();
}

function pick(i) {
  if (S.over || S.turn != S.my) return;
  if (S.sel != null && S.mv.includes(i)) return play(S.sel, i);
  const p = S.b[i], mine = p && p[0] == S.turn;
  S.sel = mine ? i : null; S.mv = mine ? legal(S.b, S.cs, i) : []; draw();
}

function play(f, t, remote) {
  const p = S.b[f];
  S.log.push((p[1] == 'P' ? '' : p[1]) + (S.b[t] ? 'x' : '') + 'abcdefgh'[t & 7] + (8 - (t >> 3)));
  S.b = apply(S.b, f, t);
  const lost = {60:['wK','wQ'],4:['bK','bQ'],63:['wK'],56:['wQ'],7:['bK'],0:['bQ']};   // pierde derechos de enroque
  [f, t].forEach(x => (lost[x] || []).forEach(k => S.cs[k] = 0));
  S.last = [f, t]; S.sel = null; S.mv = []; S.turn = opp(S.turn);
  const chk = inCheck(S.b, S.turn);
  if (!allMoves(S.b, S.cs, S.turn).length) S.over = chk ? '¡Jaque mate! Ganan las ' + (S.turn == 'w' ? 'negras' : 'blancas') : 'Tablas por rey ahogado';
  else if (chk) S.log[S.log.length-1] += '+';
  if (S.mode == 'online' && !remote) ch.postMessage([f, t]);
  draw();
  if (S.mode == 'cpu' && S.turn == 'b' && !S.over) setTimeout(cpu, 500);
}

// Máquina: elige la jugada con mejor puntaje (capturas, jaque, no dejar piezas colgadas)
function cpu() {
  const score = ([f, t]) => {
    const n = apply(S.b, f, t);
    return (S.b[t] ? VAL[S.b[t][1]] * 10 : 0) + (inCheck(n, 'w') ? 5 : 0) + (allMoves(n, S.cs, 'w').length ? 0 : 100)
         - (attacked(n, t, 'w') ? VAL[S.b[f][1]] * 8 : 0) + Math.random() * 3;
  };
  play(...allMoves(S.b, S.cs, 'b').map(m => [score(m), m]).sort((a, b) => b[0] - a[0])[0][1]);
}

function draw() {
  const flip = S.my == 'b' && S.mode == 'online', king = inCheck(S.b, S.turn) ? S.b.indexOf(S.turn + 'K') : -1;
  $('#board').innerHTML = [...Array(64).keys()].map(k => {
    const i = flip ? 63 - k : k, p = S.b[i];
    return `<div class="sq ${((i >> 3) + (i & 7)) % 2 ? 'd' : 'l'} ${S.sel == i ? 'sel' : ''} ${S.last.includes(i) ? 'last' : ''} ${i == king ? 'chk' : ''} ${S.mv.includes(i) ? 'mv' : ''}" onclick="pick(${i})"><i class="${p ? p[0] : ''}">${p ? SYM[p[1]] : ''}</i></div>`;
  }).join('');
  $('#info').textContent = S.over || 'Turno de las ' + (S.turn == 'w' ? 'blancas' : 'negras');
  $('#log').innerHTML = S.log.map((m, k) => (k % 2 ? '' : `<b>${k/2 + 1}.</b>`) + `<span>${m}</span>`).join('');
  $('#log').scrollTop = 1e6;
}