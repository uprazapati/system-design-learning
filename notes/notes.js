/* My study notes, injected under "What changed" for selected steps of the Latency & Throughput lesson. */
(function () {
  var NOTES = {
    'latency-throughput': {
      2: [
        { t: '📏 What "70% busy" means and how a server\'s limit is found', h: `
<p>Utilization is the share of time the server is busy working. 70% means busy 7 seconds out of every 10.</p>
<ul>
  <li><strong>How it is measured:</strong> the computer keeps count of how long its processors worked and how long they sat idle. A monitoring tool reads that every few seconds and shows it as a percentage.</li>
  <li><strong>Link to requests per second:</strong> 350 requests per second keep the server 70% busy, so 100% busy would be about 350 ÷ 0.70 = 500 requests per second. This is only a rough guess.</li>
  <li><strong>Finding the real limit:</strong> test it. Send more and more traffic to one server and watch the response times. The limit is the most traffic where responses are still fast and there are no errors.</li>
</ul>
<div class="my-note-key"><strong>Key idea:</strong> busy time is read from the machine, and the limit is found by testing.</div>` },
        { t: '⏱️ Why requests wait even though the server is not full', h: `
<p>At 70% busy the server is free 30% of the time, yet requests still sometimes wait. Two reasons:</p>
<ul>
  <li><strong>Traffic is uneven.</strong> 350 per second is an average. Some moments 10 requests arrive together, other moments none. If the server is already working when a bunch arrives, the extra ones wait.</li>
  <li><strong>Requests differ in size.</strong> One slow request holds the server up, and the quick ones behind it have to wait.</li>
</ul>
<p>You can see the effect in the numbers. With 1,000 users the typical request took 120 ms and the slowest 1% took 180 ms. At 7,000 users and 70% busy they are 160 ms and 600 ms. The slowest requests got much slower because of waiting.</p>
<div class="my-note-key"><strong>Key idea:</strong> waiting is part of latency, and it starts before the server is 100% busy.</div>` }
      ],
      4: [
        { t: '☕ What tail latency and p50 / p99 mean', h: `
<p><strong>Tail latency</strong> is the delay of the slowest small share of requests, the "tail" of the response-time graph. Here that is p99 = 600 ms: 99% of requests finish in 600 ms or less, and the slowest 1% take longer.</p>
<h4>Coffee shop example</h4>
<ul>
  <li>99 customers get their coffee in 1 minute.</li>
  <li>1 customer is stuck behind a broken espresso machine and waits 20 minutes.</li>
  <li>The average wait is (99 × 1 + 20) ÷ 100 = <strong>1.19 minutes</strong>. The dashboard looks great, and it hides the one miserable wait.</li>
</ul>
<p>So engineers sort all request times from fastest to slowest and read percentiles:</p>
<ul>
  <li><strong>p50 (median):</strong> half of requests finish faster than this. Here, 160 ms.</li>
  <li><strong>p99 (tail):</strong> only 1 request in 100 is slower than this. Here, 600 ms.</li>
</ul>
<div class="my-note-key"><strong>Key idea:</strong> the average (180 ms here) blends the slow few away. p99 shows what the unluckiest users feel.</div>` },
        { t: '🎲 Why 1% slow turns into 1 in 4 page loads', h: `
<p>One page rarely makes one request. A product page may fire about 30 requests (price, stock, cart, reviews, recommendations). The page is only done when the <strong>slowest</strong> of the 30 comes back.</p>
<table>
  <thead><tr><th>Question</th><th>Chance</th></tr></thead>
  <tbody>
    <tr><td>One request is fast (misses the slow 1%)</td><td>0.99</td></tr>
    <tr><td>All 30 requests are fast: 0.99 × 0.99 × … (30 times)</td><td>0.99³⁰ ≈ 0.74</td></tr>
    <tr><td>At least one of the 30 is slow: 1 − 0.74</td><td>≈ 0.26</td></tr>
  </tbody>
</table>
<p>So the slow 600 ms is not felt 1% of the time. It is felt on roughly <strong>1 page load in 4</strong>.</p>
<p><strong>Analogy:</strong> 30 friends go through airport security and the group waits until everyone is through. Each friend has a 99% chance of passing in 2 minutes and a 1% chance of a 15-minute bag check. The chance that all 30 get lucky is only about 74%. On about 1 trip in 4, someone is pulled aside and the whole group waits 15 minutes.</p>
<div class="my-note-warn"><strong>Watch out:</strong> once one user action fans out into many backend requests, a "rare" p99 slowdown becomes a regular part of everyday use. Tail latency is what users actually feel.</div>` }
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
      7: [
        { t: '🐌 How a slow dependency runs a pool dry', h: `
<p>A <strong>pool</strong> is a fixed number of ready-to-use slots, such as threads or database connections. A request takes one slot when it starts and holds it until it finishes. A <strong>dependency</strong> is something your service calls and waits for, like a database or another service.</p>
<p>A pool sized for 50 is fine when about 42 requests are in flight. Here is what a slow dependency does:</p>
<ul>
  <li>Your service calls the database, which normally answers in 0.12 s. About 42 slots are in use and a few are free.</li>
  <li>The database slows down and takes 1 s. Each request now waits a full second and holds its slot the whole time.</li>
  <li>Traffic is still 350 requests per second, so 350 × 1 s = 350 requests need a slot. There are only 50.</li>
  <li>All 50 slots are taken, so none are free. A new request has to wait in line until a slot is handed back, or it gets an error if it waits too long. Your own server is mostly idle, only waiting.</li>
</ul>
<p>A pool of 50 can serve at most 50 ÷ latency requests per second. At 0.12 s that is about 416 per second. At 1 s it is only 50 per second.</p>
<div class="my-note-warn"><strong>Watch out:</strong> the slow part is the dependency, but the failure shows up in your service. The services that call yours then wait on you and can run dry too.</div>` }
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
    },
    'vertical-horizontal': {
      4: [
        { t: '🧱 Why more cores do not give proportionally more speed', h: `
<p>The step says the biggest machine can't keep up, and that software rarely uses 192 cores as well as it used 16. Three things get in the way:</p>
<ul>
  <li><strong>Locks:</strong> when code protects shared data, only one thread can use it at a time and the others wait. With 16 cores few threads collide. With 192 cores many more are waiting in line.</li>
  <li><strong>Memory:</strong> all cores share the same memory and the same path to it. More cores fight over that path, so each one spends more time waiting for data.</li>
  <li><strong>One shared disk:</strong> every core reads and writes to the same disk, which can only serve so much at once.</li>
</ul>
<p><strong>Analogy:</strong> a kitchen with one stove. With 16 cooks nearly all of them can cook. Add 192 cooks and most spend their time waiting for the stove.</p>
<p><strong>Example with made-up numbers:</strong> a 16-core server handles 1,000 requests per second. A 192-core server has 12 times the cores but might handle only about 5,000 to 6,000, not 12,000. You pay for 12 times the cores and get less than half of the extra speed.</p>
<div class="my-note-key"><strong>Key idea:</strong> past some size, twice the cores no longer means twice the throughput, so a bigger machine stops being a good deal.</div>` }
      ]
    },
    'load-balancing': {
      5: [
        { t: '🔌 What "more open connections" really measures', h: `
<p>The step says a server stuck on slow work holds more open connections, so it automatically gets less new work. The load balancer looks at one number only: <strong>how many connections are open right now</strong>.</p>
<p>A connection stays open until its request is finished, so the count depends on how many requests arrive and how long each one takes.</p>
<h4>Example (made-up times)</h4>
<ul>
  <li><strong>Server A</strong> gets quick requests, each done in 10 ms. It finishes each one before the next arrives, so it usually has 0 or 1 open.</li>
  <li><strong>Server B</strong> gets heavy requests, each taking 5 seconds. A new one arrives every second, so about 5 stay open at once.</li>
</ul>
<p>Both received the same number of requests, but B's stay open much longer. The load balancer sees B at 5 and A at 0 or 1, so the next request goes to A.</p>
<p>So "stuck on slow work" means requests that stay open a long time. It can also mean many requests arriving together. Either way, the open count goes up.</p>
<div class="my-note-warn"><strong>Limit:</strong> least connections counts connections, not how heavy they are. A server with 2 heavy requests open (count 2) looks less busy than one with 3 tiny ones (count 3), even though it is working harder. That is why other strategies exist, like least response time.</div>` },
        { t: '🧭 Other ways a load balancer picks a server', h: `
<p>The "Good to know" box lists three more strategies. Here is each one, next to the ones you already saw.</p>
<table>
  <thead><tr><th>Strategy</th><th>How it picks</th><th>Good for</th></tr></thead>
  <tbody>
    <tr><td>Round robin</td><td>A, then B, then C, then A again</td><td>Equal servers and equal requests</td></tr>
    <tr><td>Weighted round robin</td><td>Same, but bigger servers get more turns</td><td>Servers of different sizes</td></tr>
    <tr><td>Least connections</td><td>Server with the fewest open connections</td><td>Requests of different lengths</td></tr>
    <tr><td>Least response time</td><td>Server that has been answering fastest</td><td>Spotting a server that is slow</td></tr>
    <tr><td>IP hash</td><td>Client's IP address decides the server</td><td>Same client, same server</td></tr>
    <tr><td>Power of two choices</td><td>Pick two at random, use the less busy</td><td>Big pools, cheap and even</td></tr>
  </tbody>
</table>
<h4>Least response time</h4>
<p>The load balancer measures how fast each server has been answering and sends new requests to the fastest. A server that is slow, for any reason, gets less work. It costs a little extra to keep measuring.</p>
<h4>IP hash</h4>
<p>The client's IP address goes through a formula that gives a server number, so the same client always lands on the same server. This helps when a server keeps something about that user in memory. The downsides: many people behind one office address all go to one server, and when servers are added or removed, many clients get moved.</p>
<h4>Power of two choices</h4>
<p>Pick two servers at random, ask how busy each one is, and send the request to the less busy of the two. Checking every server gets slower as the pool grows. Checking just two is cheap and gets most of the benefit, and it also stops everyone from piling on the same "least busy" server at the same moment.</p>
<div class="my-note-key"><strong>Key idea:</strong> there is no best strategy. Which one fits depends on whether your servers and requests are equal, and whether a client must stay on one server.</div>` }
      ],
      8: [
        { t: '📍 What is a virtual IP?', h: `
<p>A virtual IP is an ordinary IP address that belongs to the load balancer <em>job</em>, not to one machine. Both balancers can hold it, but only the active one does at a time.</p>
<p>Clients only know this address, so the machine behind it can change without clients learning a new one. A laptop's address just changes when it reconnects. A virtual IP is handed over on purpose.</p>` }
      ],
      9: [
        { t: '🔁 How failover protects databases, caches and queues', h: `
<p>Same idea: one active copy, one standby copy, and the standby takes over if the active dies.</p>
<ul>
  <li><strong>Database:</strong> the standby has a copy of the data and becomes the new primary.</li>
  <li><strong>Cache:</strong> the standby takes over with the cached data, so the database is not flooded.</li>
  <li><strong>Queue:</strong> the standby has a copy of the waiting messages, so none are lost.</li>
</ul>
<p>A load balancer holds no data, but these do, so the standby must keep a copy. If the copy lags, the last few changes can be lost.</p>` }
      ],
      10: [
        { t: '🔍 Layer 4 vs layer 7: what the balancer can read', h: `
<ul>
  <li><strong>Layer 4:</strong> sees only the "envelope" (IP address and port). It can't open it, so it sends the connection to any server.</li>
  <li><strong>Layer 7:</strong> opens the envelope and reads the HTTP request, including the URL path.</li>
</ul>
<p>Example: <code>shop.com/api/orders</code> goes to the API servers, and <code>shop.com/images/cat.jpg</code> goes to the image servers. Each group can be sized and updated on its own.</p>` }
      ]
    },
    'caching': {
      6: [
        { t: '🏁 Which two writes race, and why delete is safe', h: `
<p>Two writes means two updates to the same data at almost the same time, for example two admins changing one price. Say the price is $20. Admin 1 sets $25 and Admin 2 sets $30.</p>
<ul>
  <li><strong>If each one overwrites the cache:</strong> the database ends at $30, but Admin 1's cache write is slower and lands last, so the cache holds $25. The cache is wrong until the TTL expires.</li>
  <li><strong>If each one deletes the cache entry:</strong> it does not matter which delete lands first. The cache is empty, and the next read loads $30 from the database.</li>
</ul>
<p>A delete holds no value, so it can't leave an old value behind.</p>` }
      ],
      12: [
        { t: '⚠️ Don\'t be misled by the milliseconds in the box', h: `
<p>The times are not measured from the same starting point, so they are not a fair race.</p>
<ul>
  <li><strong>Browser (0 ms) and CDN edge (10 ms)</strong> are counted from the user's side. The 10 ms is the user's trip to a nearby edge.</li>
  <li><strong>In-process (0 ms), shared cache (1 ms) and database (20 ms)</strong> are counted from the app server's side, after the request has already reached it. The user's trip to the server is not included.</li>
</ul>
<p>The fair comparison is a nearby edge at about 10 ms against a trip to the origin server, which can be 75 to 150 ms across an ocean. A request stops at the first layer that has the answer.</p>` }
      ]
    },
    'cdn': {
      4: [
        { t: '🔀 Pull-through cache vs cache-aside', h: `
<p>The flow is the same: look in the cache, and on a miss get the data from the original source and keep a copy. The difference is <strong>who does the fetching</strong>.</p>
<ul>
  <li><strong>Cache-aside:</strong> your app does the work. It checks the cache, and on a miss it reads the database itself and puts the result in the cache.</li>
  <li><strong>Pull-through:</strong> the cache does the work. The user just asks the edge. On a miss, the edge fetches the file from the origin, keeps a copy and replies. The user and the origin never deal with the cache directly.</li>
</ul>` }
      ],
      6: [
        { t: '📄 The HTML page can be cached too', h: `
<p>A CDN can cache any response, including the HTML page, if the origin allows it. The origin sets how long with a TTL.</p>
<ul>
  <li><strong>Fingerprinted files</strong> (logo, images, scripts): cached for up to a year, because their name changes whenever the contents change.</li>
  <li><strong>The HTML page:</strong> cached only briefly (seconds or minutes), or not at all. It holds the pointers to the latest file names, and it is often different for each user.</li>
</ul>` }
      ]
    },
    'sql-nosql': {
      9: [
        { t: '🧰 The specialised stores in the diagram box', h: `
<p>Search (step 8) is the first example of a store built for one job. The box lists the others:</p>
<ul>
  <li><strong>Search:</strong> free text, ranking, typos (e.g. Elasticsearch).</li>
  <li><strong>Time-series:</strong> data stamped with the time, like server metrics or sensor readings (e.g. InfluxDB).</li>
  <li><strong>Graph:</strong> connections between things, like friends of friends (e.g. Neo4j).</li>
  <li><strong>Wide-column:</strong> very large volumes of writes spread over many machines (e.g. Cassandra).</li>
  <li><strong>Object store:</strong> files, images and backups (e.g. Amazon S3).</li>
</ul>
<p>Each is better than a general database at its one job and worse at everything else. Add one only for a measured need, because every extra store is more to run and keep in sync. Product names are examples, not from the lesson.</p>` }
      ]
    },
    'indexes': {
      4: [
        { t: '🌳 How a few levels reach billions of rows', h: `
<p><strong>Shallow</strong> means the tree has only a few levels from the root to the bottom, so a lookup takes only a few steps. A tree with 2 branches per node would need about 26 levels for 50 million rows. A B-tree with hundreds of branches per node needs only 3 or 4, even for billions of rows.</p>
<p>Each node is one disk page with about 500 keys. Each key points to a node in the level below, and only the bottom level points to the rows. So every level multiplies the reach by about 500:</p>
<ul>
  <li>2 levels: 500 × 500 = <strong>250,000</strong> rows</li>
  <li>3 levels: 500³ = <strong>125,000,000</strong> rows</li>
  <li>4 levels: 500⁴ = about <strong>62 billion</strong> rows</li>
</ul>
<p>Every lookup starts at the root and goes through the same few top nodes, so those pages are used all the time and the database keeps them in memory. Only the bottom one or two levels usually need a disk read.</p>` }
      ],
      7: [
        { t: '🔧 Expression index and stored domain column', h: `
<ul>
  <li><strong>Expression index on LOWER(email):</strong> a plain index stores emails as typed (<code>Alice@Example.com</code>), so <code>WHERE LOWER(email) = ...</code> can't use it. An expression index stores the <em>result</em> of the function, the lowercase emails, sorted. The query must use the same expression.</li>
  <li><strong>Stored domain column with its own index:</strong> <code>LIKE '%@gmail.com'</code> asks about the end of the email, but the index is sorted by the start. So add a <code>domain</code> column holding the part after the @ (<code>gmail.com</code>), index it, and query <code>WHERE domain = 'gmail.com'</code>.</li>
</ul>
<p>Both cost an extra index, so writes get a bit slower.</p>` }
      ],
      8: [
        { t: '✂️ What a partial index is and how to create one', h: `
<p>A normal index has an entry for every row. A <strong>partial index</strong> has entries only for the rows that match a condition. If you only query a small slice like <code>status = 'pending'</code>, the index is tiny, fast and cheap to keep up to date.</p>
<pre><code>CREATE INDEX pending_orders_idx
ON orders (created_at)
WHERE status = 'pending';</code></pre>
<ul>
  <li><strong>WHERE</strong> decides which rows go in the index.</li>
  <li><strong>(created_at)</strong> is the column the index is sorted by. It is just an example; use the column you search by.</li>
</ul>
<p>A query must include <code>status = 'pending'</code> to use it. PostgreSQL and SQLite support this; SQL Server calls it a filtered index.</p>` }
      ],
      10: [
        { t: '📖 What a covering index is', h: `
<p>A covering index already holds every column a query needs, so the database never opens the table.</p>
<ul>
  <li><strong>Normal index:</strong> finds the row's location, then the database reads the table page to get the other columns (id, name). That second read is the table lookup.</li>
  <li><strong>Covering index:</strong> the entry also carries id and name, so the answer is already in the index and the table read is skipped.</li>
</ul>
<pre><code>CREATE INDEX ON users (email)
INCLUDE (id, name);</code></pre>
<p>The index is still sorted by <code>email</code>. <code>INCLUDE</code> only adds extra data to each entry. The query <code>SELECT id, name ... WHERE email = ...</code> is "covered". The cost is a bigger index and slightly slower writes, so cover only hot queries.</p>` }
      ]
    },
    'storage-engines': {
      4: [
        { t: '💾 fsync, group commit and the "dial" in plain words', h: `
<ul>
  <li><strong>fsync:</strong> the program tells the operating system "put this on the disk now and tell me when it is really there." Safe, but the program must wait for the disk.</li>
  <li><strong>Why it limits writes:</strong> one fsync per transaction, one after another, caps how many "saved" replies you can give per second (about 5,000 in step 3).</li>
  <li><strong>Group commit:</strong> transactions arriving at the same moment share one fsync, like a lift taking everyone up in one trip. Just as safe, and writes go from 5,000 to 40,000 per second.</li>
  <li><strong>The dial:</strong> a setting for when to fsync. Before every reply is fully safe. On a timer (every 100 ms or 1 s) is faster, but a power cut loses the last moment of writes that users were told were saved.</li>
</ul>` }
      ],
      5: [
        { t: '⏪ Why replay starts from the beginning without a checkpoint', h: `
<p>There are two separate writes to disk, and the dial (step 4) controls only the first:</p>
<ul>
  <li><strong>Log entry:</strong> a few bytes appended to the WAL, synced per the dial.</li>
  <li><strong>Changed page:</strong> the real page in the data file, copied later in the background.</li>
</ul>
<p>After a crash the log is complete, but the data file may be behind. Replay reads the log and applies it to the pages until they catch up. Without a checkpoint, nothing records how far behind the pages are, so the whole log must be replayed: 3 days of log if the database has run for 3 days.</p>
<p>A checkpoint copies all changed pages out and marks "pages are up to date to here", so replay starts from that mark.</p>` }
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
    /* Some steps have no "What changed" list, so fall back to the callout, then the body text. */
    var host = document.querySelector('#guide .changes') || document.querySelector('#guide .callout') || document.querySelector('#guide .guide__body');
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
