/* ===== Fitur global: tema, progress, glow, latar animasi, reveal, tilt, search ===== */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

// Tema gelap/terang (diingat di browser)
const root = document.documentElement;
root.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$('#themeBtn')?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
  $('#themeBtn').textContent = root.dataset.theme === 'dark' ? '☀️' : '🌙';
});
if ($('#themeBtn')) $('#themeBtn').textContent = root.dataset.theme === 'dark' ? '☀️' : '🌙';

// Progress bar scroll
addEventListener('scroll', () => {
  const h = document.body.scrollHeight - innerHeight;
  $('#progress').style.width = (scrollY / h * 100) + '%';
});

// Cahaya mengikuti kursor
let mx = innerWidth/2, my = innerHeight/2;
addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY;
  const g = $('#glow'); g.style.left = mx+'px'; g.style.top = my+'px';
});

// Latar: gelombang sinus yang bereaksi pada kursor + simbol matematika melayang
(function(){
  const c = $('#bg'), x = c.getContext('2d');
  const syms = ['π','∑','∫','√','∞','Δ','θ','x²','≈','%','÷','±'];
  let W, H, items = [];
  function size(){ W = c.width = innerWidth; H = c.height = innerHeight;
    items = Array.from({length: Math.min(28, W/45)}, () => ({
      s: syms[Math.random()*syms.length|0], x: Math.random()*W, y: Math.random()*H,
      v: .15+Math.random()*.35, z: 14+Math.random()*26, p: Math.random()*6 })); }
  size(); addEventListener('resize', size);
  let t = 0;
  (function draw(){
    t += .012; x.clearRect(0,0,W,H);
    const dark = root.dataset.theme === 'dark';
    const cols = ['#4cc3d9','#9b87f5','#f0a3a3'];
    cols.forEach((col,i) => {
      x.beginPath();
      for (let px=0; px<=W; px+=8){
        const near = Math.exp(-Math.pow((px-mx)/180,2)) * 38 * Math.sin(t*3);
        const y = H*(.55+i*.12) + Math.sin(px/140 + t + i*1.7)*34 + near;
        px ? x.lineTo(px,y) : x.moveTo(px,y);
      }
      x.strokeStyle = col; x.globalAlpha = dark ? .35 : .45; x.lineWidth = 2; x.stroke();
    });
    x.globalAlpha = dark ? .14 : .18; x.fillStyle = dark ? '#fff' : '#142042';
    items.forEach(i => {
      i.y -= i.v; if (i.y < -40) { i.y = H+40; i.x = Math.random()*W; }
      x.font = `${i.z}px Fraunces, serif`; x.fillText(i.s, i.x + Math.sin(t+i.p)*14, i.y);
    });
    requestAnimationFrame(draw);
  })();
})();

// Reveal saat scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target);} }), {threshold:.12});
$$('.reveal').forEach(el => io.observe(el));

// Efek tilt 3D pada kartu
$$('.group-card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left)/r.width - .5, py = (e.clientY - r.top)/r.height - .5;
    card.style.transform = `perspective(800px) rotateY(${px*10}deg) rotateX(${-py*10}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});

// Efek mengetik di hero
const ty = $('.typing');
if (ty){
  const words = JSON.parse(ty.dataset.words); let w=0, ch=0, del=false;
  (function tick(){
    const word = words[w];
    ty.textContent = word.slice(0, ch += del ? -1 : 1);
    if (!del && ch === word.length){ del = true; return setTimeout(tick, 1400); }
    if (del && ch === 0){ del = false; w = (w+1) % words.length; }
    setTimeout(tick, del ? 45 : 90);
  })();
}

// Pencarian kelompok / topik
$('#search')?.addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  $$('.group-card').forEach(c => c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none');
});

/* ===== Widget interaktif (dipilih lewat atribut data-widget) ===== */
const fmt = n => Number.isFinite(n) ? +n.toFixed(4) : '—';
function setup(cv){ const d = devicePixelRatio||1; cv.width = cv.height = 420*d; const g = cv.getContext('2d'); g.scale(d,d); return g; }
const css = v => getComputedStyle(root).getPropertyValue(v).trim();

const widgets = {
  // K2: sistem koordinat — jarak, titik tengah, gradien, koordinat kutub
  coord(el){
    const cv = $('canvas', el), g = setup(cv), S = 20, O = 210;
    const X = v => O + v*S, Y = v => O - v*S;
    function run(){
      const [x1,y1,x2,y2] = ['x1','y1','x2','y2'].map(k => +$(`[name=${k}]`, el).value);
      g.clearRect(0,0,420,420); g.lineWidth = 1; g.strokeStyle = css('--line');
      for (let i=-10;i<=10;i++){ g.beginPath(); g.moveTo(X(i),0); g.lineTo(X(i),420); g.moveTo(0,Y(i)); g.lineTo(420,Y(i)); g.stroke(); }
      g.strokeStyle = css('--ink'); g.lineWidth = 2; g.beginPath(); g.moveTo(0,O); g.lineTo(420,O); g.moveTo(O,0); g.lineTo(O,420); g.stroke();
      g.strokeStyle = css('--lav'); g.lineWidth = 3; g.beginPath(); g.moveTo(X(x1),Y(y1)); g.lineTo(X(x2),Y(y2)); g.stroke();
      [[x1,y1,'--aqua','A'],[x2,y2,'--rose','B']].forEach(([x,y,c,n]) => { g.fillStyle = css(c); g.beginPath(); g.arc(X(x),Y(y),7,0,7); g.fill(); g.fillStyle = css('--ink'); g.font = '14px sans-serif'; g.fillText(n, X(x)+9, Y(y)-9); });
      const dx = x2-x1, dy = y2-y1, mag = Math.hypot(dx,dy);
      const ux = mag ? dx/mag : NaN, uy = mag ? dy/mag : NaN;
      $('.out', el).innerHTML =
        `Komponen vektor AB = (${fmt(dx)}, ${fmt(dy)})<br>` +
        `Bentuk kolom: [${fmt(dx)} ; ${fmt(dy)}]ᵀ<br>` +
        `Panjang vektor ‖AB‖ = √(${fmt(dx)}² + ${fmt(dy)}²) = ${fmt(mag)}<br>` +
        (mag ? `Vektor satuan = (${fmt(ux)}, ${fmt(uy)})` : 'Vektor nol: vektor satuan tidak terdefinisi');
    }
    $$('input', el).forEach(i => i.addEventListener('input', run)); run();
  },
  // K3: operasi matriks 2×2 dengan notasi LaTeX agar baris/kolom rapi
  matrix(el){
    const M = n => [
      [+$(`[name=${n}11]`,el).value,+$(`[name=${n}12]`,el).value],
      [+$(`[name=${n}21]`,el).value,+$(`[name=${n}22]`,el).value]
    ];
    const texMat = m => `\\begin{bmatrix}${m.map(row=>row.map(v=>fmt(v)).join('&')).join('\\\\')}\\end{bmatrix}`;
    const det = m => m[0][0]*m[1][1]-m[0][1]*m[1][0];
    const sel = $('select', el), out = $('.out', el);
    const operations = ['A + B','A − B','A × B','Determinan A','Transpose A','Invers A'];
    sel.innerHTML = operations.map(k => `<option>${k}</option>`).join('');
    function render(tex){
      const typeset = () => {
        if (window.MathJax?.typesetPromise) {
          window.MathJax.typesetClear?.([out]);
          out.innerHTML = `\\[${tex}\\]`;
          window.MathJax.typesetPromise([out]);
        } else {
          out.innerHTML = `\\[${tex}\\]`;
        }
      };
      if (window.MathJax?.typesetPromise) typeset();
      else window.addEventListener('load', typeset, {once:true});
    }
    function run(){
      const A=M('a'), B=M('b'), d=det(A);
      switch(sel.value){
        case 'A + B':
          render(`${texMat(A)}+${texMat(B)}=${texMat(A.map((r,i)=>r.map((v,j)=>v+B[i][j])))}`);
          break;
        case 'A − B':
          render(`${texMat(A)}-${texMat(B)}=${texMat(A.map((r,i)=>r.map((v,j)=>v-B[i][j])))}`);
          break;
        case 'A × B':
          render(`${texMat(A)}\\,${texMat(B)}=${texMat([
            [A[0][0]*B[0][0]+A[0][1]*B[1][0],A[0][0]*B[0][1]+A[0][1]*B[1][1]],
            [A[1][0]*B[0][0]+A[1][1]*B[1][0],A[1][0]*B[0][1]+A[1][1]*B[1][1]]
          ])}`);
          break;
        case 'Determinan A':
          render(`\\det(A)=(${fmt(A[0][0])})(${fmt(A[1][1])})-(${fmt(A[0][1])})(${fmt(A[1][0])})=${fmt(d)}`);
          break;
        case 'Transpose A':
          render(`A^T=${texMat([[A[0][0],A[1][0]],[A[0][1],A[1][1]]])}`);
          break;
        case 'Invers A':
          if (Math.abs(d)<1e-12) {
            out.textContent='det(A) = 0. Matriks A singular sehingga tidak mempunyai invers.';
          } else {
            const adj=[[A[1][1],-A[0][1]],[-A[1][0],A[0][0]]];
            const inv=adj.map(row=>row.map(v=>v/d));
            render(`A^{-1}=\\frac{1}{${fmt(d)}}${texMat(adj)}=${texMat(inv)}`);
          }
          break;
      }
    }
    $$('input,select', el).forEach(i => i.addEventListener('input', run));
    run();
  },
  // K4: tabel kebenaran dengan parser ekspresi logika
  logic(el){
    const inp = $('input[type=text]', el), pre = $('select', el);
    const presets = {'(pilih contoh)':'', 'Konjungsi p ∧ q':'p & q', 'Disjungsi p ∨ q':'p | q', 'Implikasi p → q':'p > q', 'Biimplikasi p ↔ q':'p = q',
      'Kontraposisi ¬q → ¬p':'!q > !p', 'Tautologi p ∨ ¬p':'p | !p', 'Kontradiksi p ∧ ¬p':'p & !p', 'De Morgan ¬(p ∧ q) ↔ (¬p ∨ ¬q)':'!(p & q) = (!p | !q)', 'Silogisme ((p→q) ∧ (q→r)) → (p→r)':'((p > q) & (q > r)) > (p > r)'};
    pre.innerHTML = Object.keys(presets).map(k => `<option>${k}</option>`).join('');
    function parse(src){
      const t = src.replace(/¬|~/g,'!').replace(/∧/g,'&').replace(/∨/g,'|').replace(/→/g,'>').replace(/↔/g,'=').replace(/⊕/g,'^').replace(/\s+/g,'').split('');
      let i = 0; const vars = new Set();
      const iff = () => { let l = imp(); while (t[i]==='='){ i++; const a=l,b=imp(); l = e => a(e)===b(e); } return l; };
      const imp = () => { const l = or(); if (t[i]==='>'){ i++; const r = imp(); return e => !l(e) || r(e); } return l; };
      const or = () => { let l = and(); while (t[i]==='|'||t[i]==='^'){ const o=t[i++],a=l,b=and(); l = o==='|' ? e => a(e)||b(e) : e => a(e)!==b(e); } return l; };
      const and = () => { let l = not(); while (t[i]==='&'){ i++; const a=l,b=not(); l = e => a(e)&&b(e); } return l; };
      const not = () => { if (t[i]==='!'){ i++; const a = not(); return e => !a(e); } return atom(); };
      const atom = () => { const c = t[i++];
        if (c==='('){ const f = iff(); if (t[i++]!==')') throw 0; return f; }
        if (/[p-s]/i.test(c||'')){ const v = c.toLowerCase(); vars.add(v); return e => e[v]; }
        throw 0; };
      const f = iff(); if (i < t.length) throw 0; return {f, vars:[...vars].sort()};
    }
    function run(){
      const out = $('.out', el);
      if (!inp.value.trim()) return out.textContent = 'Ketik ekspresi, mis. (p > q) & !r';
      try {
        const {f, vars} = parse(inp.value), rows = []; let ts = 0;
        for (let n = 0; n < 1<<vars.length; n++){
          const e = {}; vars.forEach((v,k) => e[v] = !!((n >> (vars.length-1-k)) & 1));
          const r = f(e); ts += r; rows.push(vars.map(v => e[v]).concat(r));
        }
        const total = rows.length, label = ts===total ? 'TAUTOLOGI' : ts===0 ? 'KONTRADIKSI' : 'KONTINGENSI';
        out.innerHTML = `<b>${label}</b><table class="tt"><tr>${vars.map(v=>`<th>${v}</th>`).join('')}<th>hasil</th></tr>` +
          rows.map(r => '<tr>'+r.map(v => `<td class="${v?'t':'f'}">${v?'B':'S'}</td>`).join('')+'</tr>').join('') + '</table>';
      } catch { out.textContent = 'Ekspresi belum valid. Pakai p, q, r, s dan simbol ! & | > = ^ serta kurung.'; }
    }
    pre.addEventListener('change', () => { if (presets[pre.value]) inp.value = presets[pre.value]; run(); });
    inp.addEventListener('input', run); run();
  },
  // K5: konversi bilangan desimal ↔ biner ↔ heksadesimal
  bin(el){
    const dec = $('[name=dec]', el), bi = $('[name=bin]', el);
    function show(n){ $('.out', el).innerHTML = Number.isFinite(n) && n >= 0 ? `Desimal: ${n}<br>Biner: ${n.toString(2)}<br>Oktal: ${n.toString(8)}<br>Heksadesimal: ${n.toString(16).toUpperCase()}<br>Jumlah bit: ${n.toString(2).length}` : 'Masukkan bilangan bulat ≥ 0.'; }
    dec.addEventListener('input', () => { const n = parseInt(dec.value,10); bi.value = n >= 0 ? n.toString(2) : ''; show(n); });
    bi.addEventListener('input', () => { if (!/^[01]+$/.test(bi.value)) return show(NaN); const n = parseInt(bi.value,2); dec.value = n; show(n); });
    show(parseInt(dec.value,10));
  },
  // K5: kriptografi sederhana — sandi Caesar (aritmetika modulo)
  caesar(el){
    const t = $('[name=txt]', el), k = $('[name=key]', el);
    function run(){
      const s = +k.value, enc = t.value.replace(/[a-z]/gi, c => { const b = c < 'a' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0)-b+s)%26+b); });
      $('.out', el).innerHTML = `Pesan: ${t.value}<br>Terenkripsi (geser ${s}): <b>${enc}</b><br><small>Rumus: C = (P + ${s}) mod 26 &nbsp;·&nbsp; dekripsi: P = (C − ${s}) mod 26</small>`;
    }
    $$('input', el).forEach(i => i.addEventListener('input', run)); run();
  },


  // K5: kalkulator aritmetika modulo sesuai materi teori bilangan
  modulo(el){
    const a = $('[name=a]', el), m = $('[name=m]', el);
    function run(){
      const x = Number(a.value), mod = Number(m.value);
      if (!Number.isInteger(x) || !Number.isInteger(mod) || mod <= 0) {
        $('.out', el).textContent = 'Masukkan bilangan bulat dan pembagi bulat positif.';
        return;
      }
      const r = ((x % mod) + mod) % mod;
      $('.out', el).innerHTML =
        `${x} mod ${mod} = <b>${r}</b><br>` +
        `Bentuk pembagian: ${x} = (${Math.floor(x/mod)} × ${mod}) + ${r}<br>` +
        `<small>Hasil modulo adalah sisa pembagian.</small>`;
    }
    $$('input', el).forEach(i => i.addEventListener('input', run));
    run();
  },

  // Kelompok 1: persamaan kuadrat + grafik parabola
  quad(el){
    const cv = $('canvas', el), g = setup(cv);
    function run(){
      const [a,b,c] = ['a','b','c'].map(k => +$(`[name=${k}]`, el).value);
      const D = b*b - 4*a*c; let txt;
      if (!a) txt = 'Nilai a tidak boleh 0.';
      else if (D > 0) txt = `D = ${fmt(D)} → dua akar real: x₁ = ${fmt((-b+Math.sqrt(D))/(2*a))}, x₂ = ${fmt((-b-Math.sqrt(D))/(2*a))}`;
      else if (D === 0) txt = `D = 0 → satu akar kembar: x = ${fmt(-b/(2*a))}`;
      else txt = `D = ${fmt(D)} → tidak ada akar real (akar imajiner)`;
      $('.out', el).textContent = txt;
      g.clearRect(0,0,420,420); g.strokeStyle = css('--line'); g.lineWidth = 1;
      g.beginPath(); g.moveTo(0,210); g.lineTo(420,210); g.moveTo(210,0); g.lineTo(210,420); g.stroke();
      if (!a) return;
      g.strokeStyle = css('--lav'); g.lineWidth = 3; g.beginPath();
      for (let px=0; px<=420; px+=2){ const X=(px-210)/20, Y=a*X*X+b*X+c; const py=210-Y*20; px?g.lineTo(px,py):g.moveTo(px,py); }
      g.stroke();
    }
    $$('input', el).forEach(i => i.addEventListener('input', run)); run();
  },
  // Kelompok 2: lingkaran satuan trigonometri
  trig(el){
    const cv = $('canvas', el), g = setup(cv), sl = $('input', el);
    function run(){
      const deg = +sl.value, r = deg*Math.PI/180, R = 150, cx = 210, cy = 210;
      g.clearRect(0,0,420,420); g.strokeStyle = css('--line'); g.lineWidth = 1;
      g.beginPath(); g.moveTo(0,cy); g.lineTo(420,cy); g.moveTo(cx,0); g.lineTo(cx,420); g.stroke();
      g.strokeStyle = css('--ink'); g.beginPath(); g.arc(cx,cy,R,0,7); g.stroke();
      const px = cx+R*Math.cos(r), py = cy-R*Math.sin(r);
      g.lineWidth = 3; g.strokeStyle = css('--aqua'); g.beginPath(); g.moveTo(cx,cy); g.lineTo(px,cy); g.stroke();
      g.strokeStyle = css('--rose'); g.beginPath(); g.moveTo(px,cy); g.lineTo(px,py); g.stroke();
      g.strokeStyle = css('--lav'); g.beginPath(); g.moveTo(cx,cy); g.lineTo(px,py); g.stroke();
      g.fillStyle = css('--lav'); g.beginPath(); g.arc(px,py,7,0,7); g.fill();
      $('.out', el).innerHTML = `θ = ${deg}° (${fmt(r)} rad)<br>sin = ${fmt(Math.sin(r))} · cos = ${fmt(Math.cos(r))} · tan = ${Math.abs(Math.cos(r))<1e-9?'tak terdefinisi':fmt(Math.tan(r))}`;
    }
    sl.addEventListener('input', run); run();
  },
  // Kelompok 3: kalkulator bangun datar
  geo(el){
    const sel = $('select', el), box = $('.fields', el);
    const shapes = {
      'Persegi panjang': { f:['panjang','lebar'], r:(p,l)=>[p*l, 2*(p+l)] },
      'Segitiga': { f:['alas','tinggi','sisi miring'], r:(a,t,s)=>[a*t/2, a+t+s] },
      'Lingkaran': { f:['jari-jari'], r:r=>[Math.PI*r*r, 2*Math.PI*r] },
      'Trapesium': { f:['sisi sejajar a','sisi sejajar b','tinggi','kaki 1','kaki 2'], r:(a,b,t,k1,k2)=>[(a+b)*t/2, a+b+k1+k2] }
    };
    sel.innerHTML = Object.keys(shapes).map(k => `<option>${k}</option>`).join('');
    function build(){
      box.innerHTML = '<div class="row">' + shapes[sel.value].f.map((f,i) => `<div><label>${f}</label><input type="number" value="${i+3}" min="0"></div>`).join('') + '</div>';
      $$('input', box).forEach(i => i.addEventListener('input', run)); run();
    }
    function run(){
      const v = $$('input', box).map(i => +i.value), [L,K] = shapes[sel.value].r(...v);
      $('.out', el).innerHTML = `Luas = ${fmt(L)}<br>Keliling = ${fmt(K)}`;
    }
    sel.addEventListener('change', build); build();
  },
  // Kelompok 4: statistika deskriptif
  stats(el){
    const inp = $('input', el);
    function run(){
      const d = inp.value.split(/[ ,;]+/).map(Number).filter(Number.isFinite).sort((a,b)=>a-b);
      if (!d.length) return $('.out', el).textContent = 'Masukkan angka dipisah koma.';
      const n = d.length, mean = d.reduce((a,b)=>a+b)/n;
      const med = n%2 ? d[(n-1)/2] : (d[n/2-1]+d[n/2])/2;
      const cnt = {}; d.forEach(x => cnt[x] = (cnt[x]||0)+1);
      const mx = Math.max(...Object.values(cnt)), mod = Object.keys(cnt).filter(k => cnt[k]===mx);
      const sd = Math.sqrt(d.reduce((a,x)=>a+(x-mean)**2,0)/n);
      $('.out', el).innerHTML = `n = ${n} · Mean = ${fmt(mean)} · Median = ${fmt(med)}<br>Modus = ${mx===1?'tidak ada':mod.join(', ')} · Jangkauan = ${d[n-1]-d[0]} · Simpangan baku = ${fmt(sd)}`;
    }
    inp.addEventListener('input', run); run();
  },
  // Kelompok 5: barisan & deret
  seq(el){
    function run(){
      const [a,d,r,n] = ['a','d','r','n'].map(k => +$(`[name=${k}]`, el).value);
      const ar = Array.from({length:Math.min(n,10)}, (_,i) => a+i*d);
      const ge = Array.from({length:Math.min(n,10)}, (_,i) => a*r**i);
      const Sa = n*(2*a+(n-1)*d)/2, Sg = r===1 ? a*n : a*(r**n-1)/(r-1);
      $('.out', el).innerHTML = `Aritmetika: ${ar.join(', ')}${n>10?' …':''}<br>U<sub>${n}</sub> = ${fmt(a+(n-1)*d)}, S<sub>${n}</sub> = ${fmt(Sa)}<br><br>Geometri: ${ge.map(fmt).join(', ')}${n>10?' …':''}<br>U<sub>${n}</sub> = ${fmt(a*r**(n-1))}, S<sub>${n}</sub> = ${fmt(Sg)}`;
    }
    $$('input', el).forEach(i => i.addEventListener('input', run)); run();
  }
};
$$('[data-widget]').forEach(el => widgets[el.dataset.widget]?.(el));

/* ===== Kuis: data soal dibaca dari <script id="quiz-data"> di tiap halaman ===== */
const qd = $('#quiz-data');
if (qd){
  const qs = JSON.parse(qd.textContent), box = $('#quiz'); let score = 0, done = 0;
  qs.forEach((q, qi) => {
    const d = document.createElement('div'); d.className = 'q';
    d.innerHTML = `<p>${qi+1}. ${q.q}</p>` + q.o.map((o,i) => `<button class="opt" data-i="${i}">${o}</button>`).join('');
    d.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const ok = +b.dataset.i === q.a;
      $$('.opt', d).forEach(x => x.disabled = true);
      b.classList.add(ok ? 'ok' : 'no'); if (!ok) $$('.opt', d)[q.a].classList.add('ok');
      if (ok){ score++; if (typeof confetti==='function') confetti(b); }
      if (++done === qs.length) $('#score').textContent = `Skor kamu: ${score}/${qs.length} ${score===qs.length?'🎉 sempurna!':'— coba lagi ya 💪'}`;
    });
    box.appendChild(d);
  });
}
// Confetti mini tanpa library
function confetti(el){
  const r = el.getBoundingClientRect();
  for (let i=0;i<18;i++){
    const p = document.createElement('i');
    Object.assign(p.style,{position:'fixed',left:r.left+r.width/2+'px',top:r.top+'px',width:'8px',height:'8px',borderRadius:'50%',
      background:['#4cc3d9','#9b87f5','#f0a3a3'][i%3],pointerEvents:'none',zIndex:200,transition:'transform .9s ease-out,opacity .9s'});
    document.body.appendChild(p);
    requestAnimationFrame(() => { p.style.transform = `translate(${(Math.random()-.5)*220}px,${-60-Math.random()*140}px)`; p.style.opacity = 0; });
    setTimeout(() => p.remove(), 950);
  }
}
