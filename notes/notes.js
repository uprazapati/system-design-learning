/* My study notes, injected under "What changed" for selected steps of the Latency & Throughput lesson. */
(function () {
  var NOTES = {
    'latency-throughput': {
      2: [
        { t: '⏱️ Why latency rises even at 70% busy', h: `
<p>A server does not need to be 100% busy for requests to wait. Two things form queues early:</p>
<ul>
  <li><strong>Micro-bursts:</strong> 350 req/s is an average. Arrivals are random, so several can land in the same millisecond. If every core is busy, the extra ones wait.</li>
  <li><strong>Uneven work:</strong> a slow request holds a core, and fast requests behind it get stuck.</li>
</ul>
<p>Headroom absorbs both. Going from 70% to 35% busy (see Add capacity) drops p50 from 160 ms to 120 ms and p99 from 600 ms to 190 ms.</p>
<div class="my-note-key"><strong>Key idea:</strong> teams keep servers well below 100% on purpose. The spare capacity keeps queues, and tail latency, small.</div>` }
      ],
      5: [
        { t: "🚦 Why adding capacity doesn't raise throughput", h: `
<p>Demand is the same before and after: <strong>7,000 users = 350 req/s</strong>. The 4-core server was at 70%, so it was already finishing all 350 req/s. It cannot finish more requests than users send.</p>
<h4>Two meanings of "throughput"</h4>
<ul>
  <li><strong>Observed throughput:</strong> requests completed right now. This is the live counter. It stays at 350 req/s.</li>
  <li><strong>Maximum throughput (capacity):</strong> the most the server could finish per second at 100% load. Doubling the cores doubled this.</li>
</ul>
<table>
  <thead><tr><th>Metric</th><th>4 cores</th><th>8 cores</th></tr></thead>
  <tbody>
    <tr><td>Incoming demand (req/s)</td><td>350</td><td>350</td></tr>
    <tr><td>Observed throughput (req/s)</td><td>350</td><td>350</td></tr>
    <tr><td>Utilization (%)</td><td>70</td><td>35</td></tr>
    <tr><td>Max throughput (req/s) = 350 ÷ utilization</td><td>500</td><td>1,000</td></tr>
    <tr><td>p50 latency (ms)</td><td>160</td><td>120</td></tr>
    <tr><td>p99 latency (ms)</td><td>600</td><td>190</td></tr>
  </tbody>
</table>
<p><strong>Analogy:</strong> a highway going from 4 to 8 lanes lets more cars pass per hour. If only 350 cars enter, only 350 exit, but there is less congestion.</p>
<div class="my-note-key"><strong>Key idea:</strong> extra capacity buys <strong>lower latency and headroom</strong>. Observed throughput only rises when demand is higher than what the old server could handle.</div>` },
        { t: '🔥 What happens at 600 req/s on the 4-core server', h: `
<p>The 4-core ceiling is about 500 req/s, so 600 req/s is overload. Utilization is stuck at 100%.</p>
<ul>
  <li><strong>Throughput caps at 500 req/s</strong> or even drops, because juggling too many requests costs extra CPU (context switching, memory pressure).</li>
  <li><strong>The queue grows forever:</strong> 600 arrive, 500 leave, so 100 more requests pile up every second.</li>
  <li><strong>Latency climbs</strong> without limit as each new request waits behind a longer line.</li>
  <li><strong>Failures:</strong> once the queue buffer is full, the server returns errors (e.g. HTTP 503) or runs out of memory. Timeouts plus automatic client retries push traffic even above 600 req/s.</li>
</ul>
<div class="my-note-key"><strong>Key idea:</strong> this is where more capacity <strong>does</strong> raise observed throughput. With 8 cores (1,000 req/s ceiling), throughput goes from 500 to 600 req/s, the queue drains, and utilization settles at 60%.</div>` }
      ],
      9: [
        { t: '📦 Why batching gives 25x throughput (not 100x)', h: `
<p>Every INSERT pays a <strong>fixed cost</strong> (network round-trip, SQL parse and plan, locks, commit to disk) plus a small <strong>per-row cost</strong>. With 1 row per INSERT, most of the time goes to the fixed cost.</p>
<table>
  <thead><tr><th>Mode</th><th>Statements/s</th><th>Rows/statement</th><th>Rows/s</th></tr></thead>
  <tbody>
    <tr><td>Unbatched</td><td>2,000</td><td>1</td><td>2,000</td></tr>
    <tr><td>Batched</td><td>500</td><td>100</td><td>50,000</td></tr>
  </tbody>
</table>
<p>A 100-row statement takes about 4x longer than a 1-row statement, so statements/s falls from 2,000 to 500. But it carries 100x the rows: 100 ÷ 4 = <strong>25x</strong>.</p>
<h4>Where does 500 statements/s come from?</h4>
<p>It is a measured statement rate, not something derived from the 50,000. Rows/s = statements/s × rows per statement, so 500 × 100 = 50,000 (not the other way around).</p>
<p>An illustrative cost model that gives these numbers (made-up figures):</p>
<ul>
  <li>Fixed overhead 0.485 ms + per-row 0.015 ms</li>
  <li>1 row: 0.485 + 1 × 0.015 = 0.5 ms, so 2,000 statements/s</li>
  <li>100 rows: 0.485 + 100 × 0.015 ≈ 2 ms, so 500 statements/s</li>
</ul>
<div class="my-note-warn"><strong>Trade-off:</strong> to fill a batch of 100, the writer holds events for up to 50 ms. Fine for analytics, logs and bulk imports. Bad for a user waiting on a button click.</div>` }
      ]
    }
  };

  function route() {
    var m = /^#\/([\w-]+)\/(\d+)$/.exec(location.hash);
    return m ? { id: m[1], step: +m[2] } : null;
  }

  function render() {
    var r = route();
    var list = r && NOTES[r.id] && NOTES[r.id][r.step];
    var host = document.querySelector('.changes');
    var box = document.getElementById('my-notes');
    if (!list || !host) { if (box) box.remove(); return; }
    var key = r.id + '/' + r.step;
    if (box && box.dataset.key === key && box.previousElementSibling === host) return;
    if (box) box.remove();
    box = document.createElement('div');
    box.id = 'my-notes';
    box.dataset.key = key;
    box.innerHTML = '<div class="eyebrow">My notes</div>' + list.map(function (n) {
      return '<details class="my-note"><summary>' + n.t + '</summary><div class="my-note-body">' + n.h + '</div></details>';
    }).join('');
    host.insertAdjacentElement('afterend', box);
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; render(); });
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', schedule);
  schedule();
})();
