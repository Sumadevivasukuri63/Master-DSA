/* ===================================================================
   DSA VISUAL MASTER — SCRIPT
   =================================================================== */
(function(){
"use strict";

/* ============================================================
   0. UTIL
   ============================================================ */
const $  = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

function toast(msg, type=""){
  const stack = $("#toastStack");
  const el = document.createElement("div");
  el.className = "toast" + (type ? " toast-" + type : "");
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(()=>{
    el.classList.add("is-leaving");
    setTimeout(()=> el.remove(), 320);
  }, 2200);
}

/* ============================================================
   1. LOADER
   ============================================================ */
window.addEventListener("load", ()=>{
  setTimeout(()=> $("#loader").classList.add("is-hidden"), 500);
});

/* ============================================================
   2. THEME TOGGLE
   ============================================================ */
const root = document.documentElement;
function applyTheme(t){
  root.setAttribute("data-theme", t);
  localStorage.setItem("dsa-theme", t);
}
applyTheme(localStorage.getItem("dsa-theme") || "dark");
$("#themeToggle").addEventListener("click", ()=>{
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(next);
});

/* ============================================================
   3. NAVBAR — scroll spy + mobile menu
   ============================================================ */
const navLinks = $$(".nav-link");
const navIndicator = $("#navIndicator");

function moveIndicator(link){
  if(!link) { navIndicator.style.opacity = 0; return; }
  navIndicator.style.opacity = 1;
  navIndicator.style.left = link.offsetLeft + "px";
  navIndicator.style.width = link.offsetWidth + "px";
}

const sections = navLinks.map(l => document.getElementById(l.dataset.section)).filter(Boolean);
function onScrollSpy(){
  let current = null;
  const y = window.scrollY + 140;
  sections.forEach(sec => { if(sec.offsetTop <= y) current = sec; });
  navLinks.forEach(l => l.classList.remove("is-active"));
  if(current){
    const link = navLinks.find(l => l.dataset.section === current.id);
    if(link){ link.classList.add("is-active"); moveIndicator(link); }
  } else { moveIndicator(null); }
}
window.addEventListener("scroll", onScrollSpy, { passive:true });
window.addEventListener("resize", onScrollSpy);
onScrollSpy();

const hamburger = $("#hamburger");
const navLinksEl = $("#navLinks");
hamburger.addEventListener("click", ()=>{
  hamburger.classList.toggle("is-open");
  navLinksEl.classList.toggle("is-open");
});
navLinks.forEach(l => l.addEventListener("click", ()=>{
  hamburger.classList.remove("is-open");
  navLinksEl.classList.remove("is-open");
}));

/* navbar shrink/blur intensify on scroll */
const navbar = $("#navbar");
window.addEventListener("scroll", ()=>{
  navbar.style.filter = window.scrollY > 40 ? "none" : "none";
}, { passive:true });

/* ============================================================
   4. HERO CANVAS — DSA-themed ambient animation
   ============================================================ */
(function heroCanvas(){
  const canvas = $("#heroCanvas");
  const ctx = canvas.getContext("2d");
  let w, h, nodes = [];
  const NODE_COUNT = 26;

  function resize(){
    w = canvas.width = canvas.offsetWidth * devicePixelRatio;
    h = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }

  function makeNodes(){
    nodes = [];
    for(let i=0;i<NODE_COUNT;i++){
      nodes.push({
        x: Math.random()*w, y: Math.random()*h,
        vx: (Math.random()-0.5)*0.25, vy: (Math.random()-0.5)*0.25,
        r: (Math.random()*2.5+1.5) * devicePixelRatio,
        shape: Math.random() > 0.6 ? "square" : "circle"
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,w,h);
    const isLight = root.getAttribute("data-theme") === "light";
    const lineColor = isLight ? "rgba(99,102,241,0.12)" : "rgba(99,102,241,0.18)";
    const nodeColor = isLight ? "rgba(99,102,241,0.45)" : "rgba(139,92,246,0.55)";

    nodes.forEach(n=>{
      n.x += n.vx; n.y += n.vy;
      if(n.x < 0 || n.x > w) n.vx *= -1;
      if(n.y < 0 || n.y > h) n.vy *= -1;
    });

    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        const dx = a.x-b.x, dy = a.y-b.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        const maxDist = 180 * devicePixelRatio;
        if(dist < maxDist){
          ctx.globalAlpha = 1 - dist/maxDist;
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    nodes.forEach(n=>{
      ctx.fillStyle = nodeColor;
      if(n.shape === "square"){
        ctx.fillRect(n.x-n.r, n.y-n.r, n.r*2, n.r*2);
      } else {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
        ctx.fill();
      }
    });
    requestAnimationFrame(step);
  }

  resize(); makeNodes();
  window.addEventListener("resize", ()=>{ resize(); makeNodes(); });
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    requestAnimationFrame(step);
  }
})();

/* ============================================================
   5. SCROLL REVEAL
   ============================================================ */
const revealObserver = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add("is-visible"); });
}, { threshold:0.15 });

/* ============================================================
   6. TOPIC DATA (theory content)
   ============================================================ */
const TOPICS = {
  linear: [
    { id:"array", name:"Arrays", icon:"[]", def:"A fixed-size, contiguous block of memory holding elements of the same type, accessed by index.",
      pros:["O(1) random access by index","Memory-efficient, no per-element overhead","Cache-friendly due to contiguous storage"],
      cons:["Fixed size in most languages (resize = copy)","Insertion/deletion in the middle shifts elements","Wastes space if over-allocated"],
      uses:["Lookup tables","Image pixel buffers","Implementing other structures (stacks, heaps)"],
      complexity:[["Access","O(1)"],["Search","O(n)"],["Insert (end)","O(1)*"],["Insert (middle)","O(n)"],["Delete","O(n)"]], space:"O(n)" },
    { id:"strings", name:"Strings", icon:"\"\"", def:"An ordered sequence of characters, often implemented as an array of characters or bytes.",
      pros:["Natural fit for text processing","Many built-in language operations","Immutable strings are safe to share"],
      cons:["Concatenation can be O(n) per operation","Immutability means edits create copies","Unicode handling adds complexity"],
      uses:["Text processing","Parsing & tokenizing","Pattern matching, DNA sequences"],
      complexity:[["Access char","O(1)"],["Concatenation","O(n)"],["Search substring","O(n·m)"],["Compare","O(n)"]], space:"O(n)" },
    { id:"sll", name:"Singly Linked List", icon:"→", def:"A chain of nodes where each node stores a value and a pointer to the next node.",
      pros:["O(1) insertion/deletion at the head","Dynamic size, no resizing cost","No wasted pre-allocated space"],
      cons:["O(n) random access — no indexing","Extra memory per node for the pointer","Poor cache locality vs arrays"],
      uses:["Implementing stacks/queues","Undo history","Memory allocators (free lists)"],
      complexity:[["Access","O(n)"],["Search","O(n)"],["Insert (head)","O(1)"],["Insert (tail)","O(n)"],["Delete","O(n)"]], space:"O(n)" },
    { id:"dll", name:"Doubly Linked List", icon:"↔", def:"Like a singly linked list, but each node also stores a pointer to the previous node, enabling traversal in both directions.",
      pros:["Bidirectional traversal","O(1) deletion given a node reference","Easier to implement deque-like behavior"],
      cons:["Extra pointer per node (more memory)","Slightly more complex insert/delete logic","Still O(n) random access"],
      uses:["Browser history (back/forward)","LRU cache implementation","Text editors (cursor movement)"],
      complexity:[["Access","O(n)"],["Insert (head/tail)","O(1)"],["Delete (with reference)","O(1)"],["Search","O(n)"]], space:"O(n)" },
    { id:"cll", name:"Circular Linked List", icon:"↻", def:"A linked list where the last node points back to the first, forming a loop instead of ending at null.",
      pros:["Continuous traversal without restart","Useful for round-robin style processing","No null-pointer edge case at the tail"],
      cons:["Easy to write infinite loops by mistake","Termination needs explicit tracking","Slightly trickier to reason about"],
      uses:["Round-robin CPU scheduling","Circular buffers / streaming data","Multiplayer turn rotation"],
      complexity:[["Access","O(n)"],["Insert","O(1)–O(n)"],["Delete","O(1)–O(n)"]], space:"O(n)" },
    { id:"stack", name:"Stacks", icon:"▭", def:"A LIFO (Last In, First Out) structure — the most recently added element is the first removed.",
      pros:["O(1) push/pop","Simple to implement and reason about","Naturally models recursion and undo"],
      cons:["No random access to middle elements","Fixed capacity if array-backed","Only top element is ever visible"],
      uses:["Function call stacks / recursion","Undo/redo in editors","Expression evaluation, backtracking"],
      complexity:[["Push","O(1)"],["Pop","O(1)"],["Peek","O(1)"],["Search","O(n)"]], space:"O(n)" },
    { id:"queue", name:"Queues", icon:"▯▯", def:"A FIFO (First In, First Out) structure — elements are removed in the order they were added.",
      pros:["O(1) enqueue/dequeue (with good implementation)","Models real-world waiting lines naturally","Predictable, fair ordering"],
      cons:["No random access to middle elements","Array-backed queues need wraparound logic","Can need resizing if unbounded"],
      uses:["Task/job scheduling","Print queues, message buffers","Breadth-first search"],
      complexity:[["Enqueue","O(1)"],["Dequeue","O(1)"],["Peek front","O(1)"],["Search","O(n)"]], space:"O(n)" },
    { id:"cq", name:"Circular Queue", icon:"○", def:"A fixed-size queue where the end wraps around to the beginning, reusing freed slots.",
      pros:["Reuses array space efficiently","Avoids costly shifting on dequeue","Predictable fixed memory footprint"],
      cons:["Fixed capacity unless resized","Wraparound index math adds complexity","Must track size to disambiguate full/empty"],
      uses:["Streaming/ring buffers","CPU scheduling buffers","Audio/video buffering"],
      complexity:[["Enqueue","O(1)"],["Dequeue","O(1)"],["Peek","O(1)"]], space:"O(n)" },
    { id:"pq", name:"Priority Queue", icon:"★", def:"A queue where each element has a priority, and the highest (or lowest) priority element is served first, typically backed by a heap.",
      pros:["Always know the most urgent item instantly","Efficient insert/extract with a heap (O(log n))","Flexible ordering via custom comparators"],
      cons:["Not strictly FIFO — order depends on priority","Heap implementation adds complexity","No O(1) arbitrary access"],
      uses:["Dijkstra's & Prim's algorithms","OS task scheduling","Event simulation systems"],
      complexity:[["Insert","O(log n)"],["Extract-min/max","O(log n)"],["Peek","O(1)"]], space:"O(n)" },
    { id:"deque", name:"Deque", icon:"⇋", def:"A double-ended queue allowing insertion and removal from both the front and the back.",
      pros:["Flexible — acts as stack and queue","O(1) operations at both ends","Great base for sliding-window algorithms"],
      cons:["No random access in list-backed versions","More bookkeeping than a simple queue","Array-backed needs careful wraparound"],
      uses:["Sliding window problems","Browser tab history","Work-stealing schedulers"],
      complexity:[["Push/pop front","O(1)"],["Push/pop back","O(1)"],["Access middle","O(n)"]], space:"O(n)" }
  ],
  nonlinear: [
    { id:"btree", name:"Binary Tree", icon:"▲", def:"A hierarchical structure where each node has at most two children, referred to as left and right.",
      pros:["Models hierarchical relationships naturally","Many efficient traversal strategies","Foundation for more advanced trees"],
      cons:["Can degrade to a linked list (unbalanced)","No guaranteed O(log n) without balancing","More complex to implement than linear structures"],
      uses:["File system hierarchies","Expression parsing (syntax trees)","Decision trees"],
      complexity:[["Access","O(n)"],["Search","O(n)"],["Insert","O(n)"],["Delete","O(n)"]], space:"O(n)" },
    { id:"bst", name:"Binary Search Tree", icon:"⊿", def:"A binary tree where every left subtree holds smaller values and every right subtree holds larger values than the node.",
      pros:["O(log n) average search/insert/delete","Keeps data sorted automatically via in-order traversal","Simple recursive logic"],
      cons:["Degrades to O(n) if unbalanced (e.g. sorted inserts)","No self-balancing without extra logic","Deletion logic is fiddly"],
      uses:["Symbol tables / dictionaries","Database indexing (basis for B-Trees)","Auto-complete style lookups"],
      complexity:[["Search (avg)","O(log n)"],["Search (worst)","O(n)"],["Insert (avg)","O(log n)"],["Delete (avg)","O(log n)"]], space:"O(n)" },
    { id:"avl", name:"AVL Tree", icon:"⚖", def:"A self-balancing BST that maintains a height-balance factor of at most 1 between subtrees, using rotations after inserts/deletes.",
      pros:["Guarantees O(log n) for all operations","Predictable, stable performance","Strict balance keeps trees shallow"],
      cons:["More rotation logic to implement","Slightly slower inserts than unbalanced BST","More memory bookkeeping (height/balance)"],
      uses:["Databases needing guaranteed lookup time","In-memory indexing structures","Real-time systems needing predictable latency"],
      complexity:[["Search","O(log n)"],["Insert","O(log n)"],["Delete","O(log n)"]], space:"O(n)" },
    { id:"heap", name:"Heap", icon:"▣", def:"A complete binary tree where every parent satisfies the heap property relative to its children (min-heap or max-heap).",
      pros:["O(1) access to min/max element","O(log n) insert and extract","Compact array-based representation"],
      cons:["Not fully sorted — only root order guaranteed","Searching arbitrary values is O(n)","Less intuitive than a sorted structure"],
      uses:["Priority queues","Heap sort","Graph algorithms (Dijkstra, Prim)"],
      complexity:[["Insert","O(log n)"],["Extract min/max","O(log n)"],["Peek","O(1)"],["Build heap","O(n)"]], space:"O(n)" },
    { id:"trie", name:"Trie", icon:"⌥", def:"A tree where each path from the root spells out a prefix, commonly used to store sets of strings efficiently.",
      pros:["Fast prefix search, independent of dataset size","Shares common prefixes, saving space","Natural fit for autocomplete"],
      cons:["Can use more memory than a hash set for sparse data","Implementation more involved than arrays/lists","Less cache-friendly (many small nodes)"],
      uses:["Autocomplete / typeahead","Spell checkers","IP routing tables"],
      complexity:[["Insert","O(k) where k = key length"],["Search","O(k)"],["Prefix search","O(k)"]], space:"O(n·k)" },
    { id:"digraph", name:"Directed Graph", icon:"→●", def:"A set of nodes connected by edges that have direction — an edge from A to B does not imply one from B to A.",
      pros:["Models asymmetric relationships precisely","Foundation for dependency/flow modeling","Rich algorithm ecosystem (DFS, topological sort)"],
      cons:["Cycle detection adds complexity","Can be harder to reason about than undirected","Some traversals must respect direction strictly"],
      uses:["Task dependency graphs (build systems)","Web page links","State machines"],
      complexity:[["Add edge","O(1)"],["BFS/DFS","O(V+E)"],["Check edge","O(1)–O(V)"]], space:"O(V+E)" },
    { id:"undigraph", name:"Undirected Graph", icon:"●—●", def:"A graph where edges have no direction — a connection between A and B implies B and A.",
      pros:["Simple, symmetric relationships","Many classic algorithms (MST, connectivity) apply directly","Intuitive to visualize"],
      cons:["Can't model one-way relationships","Still suffers from connectivity/cycle complexity at scale","Dense graphs cost a lot of memory"],
      uses:["Social networks (friendship)","Road networks","Network topology"],
      complexity:[["Add edge","O(1)"],["BFS/DFS","O(V+E)"],["Check edge","O(1)–O(V)"]], space:"O(V+E)" },
    { id:"wgraph", name:"Weighted Graph", icon:"●–5–●", def:"A graph where each edge carries a numeric weight or cost, representing distance, time, or capacity.",
      pros:["Models real-world cost/distance directly","Enables shortest-path and flow algorithms","Flexible — weights can represent anything numeric"],
      cons:["Shortest-path algorithms are costlier than plain BFS","Negative weights need special-case algorithms","Storage slightly heavier (weight per edge)"],
      uses:["GPS / shortest route finding","Network bandwidth optimization","Currency arbitrage detection"],
      complexity:[["Dijkstra's","O((V+E) log V)"],["Bellman-Ford","O(V·E)"],["Add edge","O(1)"]], space:"O(V+E)" }
  ]
};

function renderTopicCard(t){
  return `<div class="topic-card fade-up" data-topic="${t.id}">
    <div class="topic-card-icon">${t.icon}</div>
    <h4>${t.name}</h4>
    <p>${t.def}</p>
    <div class="topic-complexity">
      ${t.complexity.slice(0,2).map(c=>`<span>${c[0]}: ${c[1]}</span>`).join("")}
    </div>
  </div>`;
}

const linearGrid = $("#linearGrid");
const nonlinearGrid = $("#nonlinearGrid");
linearGrid.innerHTML = TOPICS.linear.map(renderTopicCard).join("");
nonlinearGrid.innerHTML = TOPICS.nonlinear.map(renderTopicCard).join("");
$$(".topic-card").forEach(c => revealObserver.observe(c));

$$(".track-tab").forEach(tab=>{
  tab.addEventListener("click", ()=>{
    $$(".track-tab").forEach(t=>t.classList.remove("is-active"));
    tab.classList.add("is-active");
    const track = tab.dataset.track;
    linearGrid.classList.toggle("is-hidden", track !== "linear");
    nonlinearGrid.classList.toggle("is-hidden", track !== "nonlinear");
  });
});

/* topic modal */
const topicModal = $("#topicModal");
const topicModalBody = $("#topicModalBody");
function openTopicModal(id){
  const t = [...TOPICS.linear, ...TOPICS.nonlinear].find(x=>x.id===id);
  if(!t) return;
  topicModalBody.innerHTML = `
    <span class="modal-eyebrow">Data Structure</span>
    <h3>${t.name}</h3>
    <p>${t.def}</p>
    <p class="modal-section-label">Advantages</p>
    <ul class="modal-list">${t.pros.map(p=>`<li>${p}</li>`).join("")}</ul>
    <p class="modal-section-label">Disadvantages</p>
    <ul class="modal-list">${t.cons.map(p=>`<li>${p}</li>`).join("")}</ul>
    <p class="modal-section-label">Real-world applications</p>
    <ul class="modal-list">${t.uses.map(p=>`<li>${p}</li>`).join("")}</ul>
    <p class="modal-section-label">Time complexity</p>
    <table class="complexity-table">
      <tr><th>Operation</th><th>Complexity</th></tr>
      ${t.complexity.map(c=>`<tr><td>${c[0]}</td><td>${c[1]}</td></tr>`).join("")}
    </table>
    <p class="modal-section-label">Space complexity</p>
    <p>${t.space}</p>
  `;
  topicModal.classList.add("is-open");
}
document.addEventListener("click", (e)=>{
  const card = e.target.closest(".topic-card");
  if(card) openTopicModal(card.dataset.topic);
});
$("#topicModalClose").addEventListener("click", ()=> topicModal.classList.remove("is-open"));
topicModal.addEventListener("click", (e)=>{ if(e.target === topicModal) topicModal.classList.remove("is-open"); });

/* observe section heads too */
$$(".section-head, .roadmap-stage, .bigo-card").forEach(el=>{ el.classList.add("fade-up"); revealObserver.observe(el); });

/* ============================================================
   7. SEARCH
   ============================================================ */
const SEARCH_INDEX = [
  ...TOPICS.linear.map(t => ({ label:t.name, tag:"Structure", action:()=>openTopicModal(t.id) })),
  ...TOPICS.nonlinear.map(t => ({ label:t.name, tag:"Structure", action:()=>openTopicModal(t.id) })),
  { label:"Bubble Sort", tag:"Algorithm", action:()=>jumpToAlgo("bubble") },
  { label:"Selection Sort", tag:"Algorithm", action:()=>jumpToAlgo("selection") },
  { label:"Insertion Sort", tag:"Algorithm", action:()=>jumpToAlgo("insertion") },
  { label:"Merge Sort", tag:"Algorithm", action:()=>jumpToAlgo("merge") },
  { label:"Quick Sort", tag:"Algorithm", action:()=>jumpToAlgo("quick") },
  { label:"Linear Search", tag:"Algorithm", action:()=>jumpToAlgo("linearsearch") },
  { label:"Binary Search", tag:"Algorithm", action:()=>jumpToAlgo("binarysearch") },
  { label:"Array Visualizer", tag:"Visualizer", action:()=>jumpToViz("array") },
  { label:"Stack Visualizer", tag:"Visualizer", action:()=>jumpToViz("stack") },
  { label:"Queue Visualizer", tag:"Visualizer", action:()=>jumpToViz("queue") },
  { label:"Linked List Visualizer", tag:"Visualizer", action:()=>jumpToViz("linkedlist") },
  { label:"Binary Search Tree Visualizer", tag:"Visualizer", action:()=>jumpToViz("tree") },
  { label:"O(1) — Constant Time", tag:"Big O", action:()=>scrollToId("bigo") },
  { label:"O(n) — Linear Time", tag:"Big O", action:()=>scrollToId("bigo") },
  { label:"O(log n) — Logarithmic Time", tag:"Big O", action:()=>scrollToId("bigo") },
  { label:"O(n²) — Quadratic Time", tag:"Big O", action:()=>scrollToId("bigo") },
  { label:"DSA Roadmap", tag:"Roadmap", action:()=>scrollToId("roadmap") },
];

function scrollToId(id){ document.getElementById(id).scrollIntoView({ behavior:"smooth" }); }
function jumpToViz(viz){ scrollToId("visualizers"); setTimeout(()=> setActiveViz(viz), 350); }
function jumpToAlgo(algo){ scrollToId("algorithms"); setTimeout(()=> setActiveAlgo(algo), 350); }

const searchOverlay = $("#searchOverlay");
const searchInput = $("#searchInput");
const searchResults = $("#searchResults");
let searchFocusIdx = -1;

function openSearch(){
  searchOverlay.classList.add("is-open");
  searchInput.value = "";
  renderSearchResults("");
  setTimeout(()=> searchInput.focus(), 80);
}
function closeSearch(){ searchOverlay.classList.remove("is-open"); }

function renderSearchResults(query){
  const q = query.trim().toLowerCase();
  const matches = q ? SEARCH_INDEX.filter(i => i.label.toLowerCase().includes(q)) : SEARCH_INDEX.slice(0,8);
  searchFocusIdx = -1;
  if(matches.length === 0){
    searchResults.innerHTML = `<div class="search-empty">No results for "${query}". Try "tree", "sort", or "queue".</div>`;
    return;
  }
  searchResults.innerHTML = matches.map((m,i)=>
    `<div class="search-result-item" data-idx="${i}"><span>${m.label}</span><span class="tag">${m.tag}</span></div>`
  ).join("");
  searchResults.dataset.count = matches.length;
  searchResults._matches = matches;
}

searchInput.addEventListener("input", e => renderSearchResults(e.target.value));
searchResults.addEventListener("click", e=>{
  const item = e.target.closest(".search-result-item");
  if(!item) return;
  const m = searchResults._matches[+item.dataset.idx];
  closeSearch();
  m.action();
});

$("#searchBtn").addEventListener("click", openSearch);
searchOverlay.addEventListener("click", e=>{ if(e.target === searchOverlay) closeSearch(); });

document.addEventListener("keydown", (e)=>{
  if(e.key === "/" && document.activeElement.tagName !== "INPUT"){ e.preventDefault(); openSearch(); }
  if(e.key === "Escape"){ closeSearch(); topicModal.classList.remove("is-open"); }
  if(searchOverlay.classList.contains("is-open")){
    const items = $$(".search-result-item");
    if(e.key === "ArrowDown"){ e.preventDefault(); searchFocusIdx = Math.min(searchFocusIdx+1, items.length-1); updateFocus(items); }
    if(e.key === "ArrowUp"){ e.preventDefault(); searchFocusIdx = Math.max(searchFocusIdx-1, 0); updateFocus(items); }
    if(e.key === "Enter" && searchFocusIdx >= 0){ items[searchFocusIdx].click(); }
  }
});
function updateFocus(items){
  items.forEach(i=>i.classList.remove("is-focused"));
  if(items[searchFocusIdx]){ items[searchFocusIdx].classList.add("is-focused"); items[searchFocusIdx].scrollIntoView({ block:"nearest" }); }
}

/* ============================================================
   8. ARRAY VISUALIZER
   ============================================================ */
(function(){
  let arr = [12, 45, 7, 23];
  const stage = $("#arrStage");
  const status = $("#arrStatus");

  function render(){
    stage.innerHTML = arr.map((v,i)=>`<div class="viz-cell" data-i="${i}"><span class="cell-index">${i}</span>${v}</div>`).join("");
    if(arr.length === 0) stage.innerHTML = `<p class="muted-text" style="font-size:14px;">Array is empty.</p>`;
  }
  render();

  $("#arrInsert").addEventListener("click", ()=>{
    const val = $("#arrValue").value;
    if(val === ""){ toast("Enter a value first.", "danger"); return; }
    const idxRaw = $("#arrIndex").value;
    const idx = idxRaw === "" ? arr.length : Math.max(0, Math.min(arr.length, parseInt(idxRaw)));
    arr.splice(idx, 0, parseInt(val));
    render();
    status.textContent = `Inserted ${val} at index ${idx}.`;
    requestAnimationFrame(()=> stage.children[idx] && stage.children[idx].classList.add("is-highlight"));
    $("#arrValue").value = ""; $("#arrIndex").value = "";
  });

  $("#arrDelete").addEventListener("click", ()=>{
    const idxRaw = $("#arrIndex").value;
    if(idxRaw === "" || +idxRaw < 0 || +idxRaw >= arr.length){ toast("Enter a valid index to delete.", "danger"); return; }
    const idx = +idxRaw;
    const cell = stage.children[idx];
    if(cell) cell.classList.add("is-removing");
    setTimeout(()=>{ arr.splice(idx,1); render(); }, 250);
    status.textContent = `Deleted element at index ${idx}.`;
  });

  $("#arrSearch").addEventListener("click", ()=>{
    const val = $("#arrValue").value;
    if(val === ""){ toast("Enter a value to search.", "danger"); return; }
    const target = parseInt(val);
    let found = -1;
    let i = 0;
    $$(".viz-cell", stage).forEach(c=>c.classList.remove("is-highlight","is-found"));
    function step(){
      if(i >= arr.length){
        status.textContent = found === -1 ? `${target} not found — searched all ${arr.length} elements.` : `Found ${target} at index ${found}.`;
        return;
      }
      const cell = stage.children[i];
      if(cell) cell.classList.add("is-highlight");
      if(arr[i] === target){ found = i; if(cell) cell.classList.add("is-found"); status.textContent = `Found at index ${i}!`; return; }
      i++;
      setTimeout(step, 220);
    }
    status.textContent = "Searching…";
    step();
  });

  $("#arrClear").addEventListener("click", ()=>{ arr = []; render(); status.textContent = "Array cleared."; });
})();

/* ============================================================
   9. STACK VISUALIZER
   ============================================================ */
(function(){
  let stack = [5, 19];
  const stage = $("#stkStage");
  const status = $("#stkStatus");
  function render(){
    stage.innerHTML = stack.map((v,i)=>`<div class="viz-cell" style="width:140px;">${v}${i===stack.length-1?'<span class="cell-index" style="top:-20px;color:var(--accent)">TOP</span>':""}</div>`).join("");
    if(stack.length===0) stage.innerHTML = `<p class="muted-text" style="font-size:14px;">Stack is empty.</p>`;
  }
  render();
  $("#stkPush").addEventListener("click", ()=>{
    const val = $("#stkValue").value;
    if(val===""){ toast("Enter a value first.","danger"); return; }
    stack.push(parseInt(val)); render(); status.textContent = `Pushed ${val}.`; $("#stkValue").value="";
  });
  $("#stkPop").addEventListener("click", ()=>{
    if(stack.length===0){ toast("Stack is empty.","danger"); return; }
    const v = stack.pop(); render(); status.textContent = `Popped ${v}.`;
  });
  $("#stkPeek").addEventListener("click", ()=>{
    if(stack.length===0){ toast("Stack is empty.","danger"); return; }
    status.textContent = `Top element is ${stack[stack.length-1]}.`;
    const cell = stage.lastElementChild; if(cell) { cell.classList.add("is-highlight"); setTimeout(()=>cell.classList.remove("is-highlight"),600); }
  });
  $("#stkClear").addEventListener("click", ()=>{ stack=[]; render(); status.textContent="Stack cleared."; });
})();

/* ============================================================
   10. QUEUE VISUALIZER
   ============================================================ */
(function(){
  let queue = [8, 14, 3];
  const stage = $("#qStage");
  const status = $("#qStatus");
  function render(){
    stage.innerHTML = queue.map((v,i)=>{
      let tag = "";
      if(i===0) tag = '<span class="cell-index" style="top:-20px;color:var(--accent)">FRONT</span>';
      if(i===queue.length-1 && queue.length>1) tag = '<span class="cell-index" style="top:-20px;color:var(--success)">REAR</span>';
      return `<div class="viz-cell">${tag}${v}</div>`;
    }).join("");
    if(queue.length===0) stage.innerHTML = `<p class="muted-text" style="font-size:14px;">Queue is empty.</p>`;
  }
  render();
  $("#qEnqueue").addEventListener("click", ()=>{
    const val = $("#qValue").value;
    if(val===""){ toast("Enter a value first.","danger"); return; }
    queue.push(parseInt(val)); render(); status.textContent = `Enqueued ${val}.`; $("#qValue").value="";
  });
  $("#qDequeue").addEventListener("click", ()=>{
    if(queue.length===0){ toast("Queue is empty.","danger"); return; }
    const v = queue.shift(); render(); status.textContent = `Dequeued ${v}.`;
  });
  $("#qFront").addEventListener("click", ()=>{
    if(queue.length===0){ toast("Queue is empty.","danger"); return; }
    status.textContent = `Front element is ${queue[0]}.`;
    const cell = stage.firstElementChild; if(cell){ cell.classList.add("is-highlight"); setTimeout(()=>cell.classList.remove("is-highlight"),600); }
  });
  $("#qClear").addEventListener("click", ()=>{ queue=[]; render(); status.textContent="Queue cleared."; });
})();

/* ============================================================
   11. LINKED LIST VISUALIZER
   ============================================================ */
(function(){
  let list = [10, 20, 30];
  const stage = $("#llStage");
  const status = $("#llStatus");
  function render(){
    if(list.length===0){ stage.innerHTML = `<p class="muted-text" style="font-size:14px;">List is empty.</p>`; return; }
    stage.innerHTML = list.map((v,i)=>
      `<div class="ll-node"><div class="viz-cell">${v}</div>${i<list.length-1 ? '<span class="ll-arrow">→</span>' : '<span class="ll-arrow">→ null</span>'}</div>`
    ).join("");
  }
  render();
  $("#llInsertHead").addEventListener("click", ()=>{
    const val = $("#llValue").value;
    if(val===""){ toast("Enter a value first.","danger"); return; }
    list.unshift(parseInt(val)); render(); status.textContent = `Inserted ${val} at head.`; $("#llValue").value="";
  });
  $("#llInsertTail").addEventListener("click", ()=>{
    const val = $("#llValue").value;
    if(val===""){ toast("Enter a value first.","danger"); return; }
    list.push(parseInt(val)); render(); status.textContent = `Inserted ${val} at tail.`; $("#llValue").value="";
  });
  $("#llDelete").addEventListener("click", ()=>{
    const val = $("#llValue").value;
    if(val===""){ toast("Enter a value to delete.","danger"); return; }
    const idx = list.indexOf(parseInt(val));
    if(idx===-1){ status.textContent = `${val} not found in list.`; return; }
    list.splice(idx,1); render(); status.textContent = `Deleted node with value ${val}.`;
  });
  $("#llClear").addEventListener("click", ()=>{ list=[]; render(); status.textContent="List cleared."; });
})();

/* ============================================================
   12. BST VISUALIZER (SVG)
   ============================================================ */
(function(){
  let root = null;
  const svg = $("#treeStage");
  const status = $("#treeStatus");
  const W = 800, H = 360;

  function insert(node, val){
    if(!node) return { val, left:null, right:null };
    if(val < node.val) node.left = insert(node.left, val);
    else if(val > node.val) node.right = insert(node.right, val);
    return node;
  }

  function layout(node, depth, xMin, xMax, positions){
    if(!node) return;
    const x = (xMin+xMax)/2;
    const y = 40 + depth*70;
    positions.push({ node, x, y });
    layout(node.left, depth+1, xMin, x, positions);
    layout(node.right, depth+1, x, xMax, positions);
  }

  function render(highlightPath=[]){
    if(!root){ svg.innerHTML = `<text x="400" y="180" text-anchor="middle" fill="var(--muted)" font-family="JetBrains Mono" font-size="14">Tree is empty</text>`; return; }
    const positions = [];
    layout(root, 0, 20, W-20, positions);
    let edges = "";
    positions.forEach(p=>{
      if(p.node.left){ const c = positions.find(q=>q.node===p.node.left); edges += `<line class="tree-edge" x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}"/>`; }
      if(p.node.right){ const c = positions.find(q=>q.node===p.node.right); edges += `<line class="tree-edge" x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}"/>`; }
    });
    let nodesSvg = "";
    positions.forEach(p=>{
      const isHi = highlightPath.includes(p.node.val);
      nodesSvg += `<g><circle class="tree-node-circle ${isHi?'is-visit':''}" cx="${p.x}" cy="${p.y}" r="22"/><text class="tree-node-text" x="${p.x}" y="${p.y+5}">${p.node.val}</text></g>`;
    });
    svg.innerHTML = edges + nodesSvg;
  }
  render();

  $("#treeInsert").addEventListener("click", ()=>{
    const val = $("#treeValue").value;
    if(val===""){ toast("Enter a value first.","danger"); return; }
    root = insert(root, parseInt(val));
    render();
    status.textContent = `Inserted ${val} into the tree.`;
    $("#treeValue").value="";
  });

  $("#treeSearch").addEventListener("click", ()=>{
    const val = $("#treeValue").value;
    if(val===""){ toast("Enter a value to search.","danger"); return; }
    const target = parseInt(val);
    let node = root, path = [], found = false;
    while(node){
      path.push(node.val);
      if(node.val === target){ found = true; break; }
      node = target < node.val ? node.left : node.right;
    }
    render(path);
    status.textContent = found ? `Found ${target} after visiting ${path.length} node(s).` : `${target} not found. Visited ${path.length} node(s).`;
  });

  $("#treeInorder").addEventListener("click", ()=>{
    const out = [];
    (function trav(n){ if(!n) return; trav(n.left); out.push(n.val); trav(n.right); })(root);
    status.textContent = out.length ? `Inorder traversal: ${out.join(" → ")}` : "Tree is empty.";
  });

  $("#treeClear").addEventListener("click", ()=>{ root=null; render(); status.textContent="Tree cleared."; });
})();

/* ============================================================
   13. VISUALIZER TABS (switch between array/stack/queue/list/tree)
   ============================================================ */
function setActiveViz(viz){
  $$(".viz-tab").forEach(t=>t.classList.toggle("is-active", t.dataset.viz===viz));
  $$(".viz-panel").forEach(p=>p.classList.toggle("is-active", p.dataset.vizPanel===viz));
}
$$(".viz-tab").forEach(tab=> tab.addEventListener("click", ()=> setActiveViz(tab.dataset.viz)));

/* ============================================================
   14. SORTING / SEARCHING ALGORITHM VISUALIZER
   ============================================================ */
(function(){
  const ALGO_META = {
    bubble:      { title:"Bubble Sort", desc:"Repeatedly compares adjacent elements and swaps them if out of order, 'bubbling' the largest value to the end each pass.", time:"O(n²)", space:"O(1)" },
    selection:   { title:"Selection Sort", desc:"Finds the minimum remaining element each pass and swaps it into its correct sorted position.", time:"O(n²)", space:"O(1)" },
    insertion:   { title:"Insertion Sort", desc:"Builds the sorted array one element at a time, inserting each new element into its correct position among those already sorted.", time:"O(n²)", space:"O(1)" },
    merge:       { title:"Merge Sort", desc:"Recursively splits the array in half, sorts each half, then merges the sorted halves back together.", time:"O(n log n)", space:"O(n)" },
    quick:       { title:"Quick Sort", desc:"Picks a pivot, partitions elements smaller/larger than it, then recursively sorts each partition.", time:"O(n log n) avg", space:"O(log n)" },
    linearsearch:{ title:"Linear Search", desc:"Checks every element one by one until the target is found or the list ends.", time:"O(n)", space:"O(1)" },
    binarysearch:{ title:"Binary Search", desc:"Repeatedly halves a sorted search range, comparing the midpoint to the target.", time:"O(log n)", space:"O(1)" },
  };

  let data = [];
  let activeAlgo = "bubble";
  let isPlaying = false;
  let stepQueue = [];
  let stepTimer = null;
  let comparisons = 0;

  const barsEl = $("#algoBars");
  const titleEl = $("#algoTitle");
  const descEl = $("#algoDesc");
  const complexityEl = $("#algoComplexity");
  const comparisonsEl = $("#algoComparisons");
  const speedEl = $("#algoSpeed");

  function shuffle(n=18){
    data = Array.from({length:n}, ()=> Math.floor(Math.random()*90)+10);
    comparisons = 0;
    renderBars();
  }

  function renderBars(states={}){
    const max = Math.max(...data, 1);
    barsEl.innerHTML = data.map((v,i)=>{
      let cls = "algo-bar";
      if(states.comparing && states.comparing.includes(i)) cls += " is-comparing";
      if(states.sorted && states.sorted.includes(i)) cls += " is-sorted";
      if(states.pivot === i) cls += " is-pivot";
      return `<div class="${cls}" style="height:${(v/max*100)}%"></div>`;
    }).join("");
    comparisonsEl.textContent = comparisons;
  }

  function setMeta(algo){
    const m = ALGO_META[algo];
    titleEl.textContent = m.title;
    descEl.textContent = m.desc;
    complexityEl.innerHTML = `<span>Time: ${m.time}</span><span>Space: ${m.space}</span>`;
  }

  /* ---- generator-based step builders, yielding render states ---- */
  function* bubbleSortGen(arr){
    const a = arr.slice(); const n = a.length;
    const sorted = [];
    for(let i=0;i<n-1;i++){
      for(let j=0;j<n-i-1;j++){
        comparisons++;
        yield { array:a.slice(), comparing:[j,j+1], sorted:sorted.slice() };
        if(a[j] > a[j+1]){ [a[j],a[j+1]] = [a[j+1],a[j]]; yield { array:a.slice(), comparing:[j,j+1], sorted:sorted.slice() }; }
      }
      sorted.unshift(n-i-1);
    }
    sorted.push(0);
    yield { array:a.slice(), comparing:[], sorted:Array.from({length:n},(_,i)=>i) };
  }

  function* selectionSortGen(arr){
    const a = arr.slice(); const n = a.length; const sorted = [];
    for(let i=0;i<n;i++){
      let min = i;
      for(let j=i+1;j<n;j++){
        comparisons++;
        yield { array:a.slice(), comparing:[min,j], sorted:sorted.slice() };
        if(a[j] < a[min]) min = j;
      }
      [a[i],a[min]] = [a[min],a[i]];
      sorted.push(i);
      yield { array:a.slice(), comparing:[], sorted:sorted.slice() };
    }
  }

  function* insertionSortGen(arr){
    const a = arr.slice(); const n = a.length;
    for(let i=1;i<n;i++){
      let j = i;
      while(j>0){
        comparisons++;
        yield { array:a.slice(), comparing:[j-1,j], sorted:Array.from({length:i},(_,k)=>k) };
        if(a[j-1] > a[j]){ [a[j-1],a[j]] = [a[j],a[j-1]]; j--; } else break;
      }
    }
    yield { array:a.slice(), comparing:[], sorted:Array.from({length:n},(_,i)=>i) };
  }

  function* mergeSortGen(arr){
    const a = arr.slice();
    function* sort(lo, hi){
      if(hi-lo<=1) return;
      const mid = Math.floor((lo+hi)/2);
      yield* sort(lo, mid);
      yield* sort(mid, hi);
      const merged = [];
      let i=lo, j=mid;
      while(i<mid && j<hi){
        comparisons++;
        yield { array:a.slice(), comparing:[i,j], sorted:[] };
        if(a[i] <= a[j]) merged.push(a[i++]); else merged.push(a[j++]);
      }
      while(i<mid) merged.push(a[i++]);
      while(j<hi) merged.push(a[j++]);
      for(let k=0;k<merged.length;k++) a[lo+k] = merged[k];
      yield { array:a.slice(), comparing:[], sorted:[] };
    }
    yield* sort(0, a.length);
    yield { array:a.slice(), comparing:[], sorted:Array.from({length:a.length},(_,i)=>i) };
  }

  function* quickSortGen(arr){
    const a = arr.slice();
    function* qs(lo, hi){
      if(lo>=hi) return;
      const pivot = a[hi];
      let p = lo;
      for(let i=lo;i<hi;i++){
        comparisons++;
        yield { array:a.slice(), comparing:[i,hi], pivot:hi, sorted:[] };
        if(a[i] < pivot){ [a[i],a[p]] = [a[p],a[i]]; p++; yield { array:a.slice(), comparing:[i,p-1], pivot:hi, sorted:[] }; }
      }
      [a[p],a[hi]] = [a[hi],a[p]];
      yield { array:a.slice(), comparing:[], pivot:p, sorted:[] };
      yield* qs(lo, p-1);
      yield* qs(p+1, hi);
    }
    yield* qs(0, a.length-1);
    yield { array:a.slice(), comparing:[], sorted:Array.from({length:a.length},(_,i)=>i) };
  }

  function* linearSearchGen(arr){
    const target = arr[Math.floor(Math.random()*arr.length)];
    for(let i=0;i<arr.length;i++){
      comparisons++;
      if(arr[i] === target){ yield { array:arr.slice(), comparing:[i], sorted:[i], target }; return; }
      yield { array:arr.slice(), comparing:[i], sorted:[], target };
    }
  }

  function* binarySearchGen(arr){
    const sortedArr = arr.slice().sort((a,b)=>a-b);
    const target = sortedArr[Math.floor(Math.random()*sortedArr.length)];
    let lo=0, hi=sortedArr.length-1;
    while(lo<=hi){
      const mid = Math.floor((lo+hi)/2);
      comparisons++;
      yield { array:sortedArr.slice(), comparing:[mid], sorted:[], target };
      if(sortedArr[mid]===target){ yield { array:sortedArr.slice(), comparing:[mid], sorted:[mid], target }; return; }
      if(sortedArr[mid] < target) lo = mid+1; else hi = mid-1;
    }
  }

  const GEN_MAP = {
    bubble:bubbleSortGen, selection:selectionSortGen, insertion:insertionSortGen,
    merge:mergeSortGen, quick:quickSortGen, linearsearch:linearSearchGen, binarysearch:binarySearchGen
  };

  let gen = null;
  function buildGenerator(){
    comparisons = 0;
    gen = GEN_MAP[activeAlgo](data);
  }

  function playStep(){
    const { value, done } = gen.next();
    if(done){ pause(); return; }
    if(value.array) data = value.array;
    renderBars(value);
    if(value.target !== undefined){
      descEl.textContent = ALGO_META[activeAlgo].desc + ` Target: ${value.target}.`;
    }
  }

  function play(){
    if(!gen) buildGenerator();
    isPlaying = true;
    const speed = 11 - (+speedEl.value);
    stepTimer = setInterval(playStep, speed*60);
  }
  function pause(){ isPlaying = false; clearInterval(stepTimer); }

  function setActiveAlgoInternal(algo){
    activeAlgo = algo;
    pause();
    setMeta(algo);
    shuffle();
    buildGenerator();
  }
  window.setActiveAlgo = function(algo){
    $$(".algo-item").forEach(b=>b.classList.toggle("is-active", b.dataset.algo===algo));
    setActiveAlgoInternal(algo);
  };

  $$(".algo-item").forEach(btn => btn.addEventListener("click", ()=>{
    $$(".algo-item").forEach(b=>b.classList.remove("is-active"));
    btn.classList.add("is-active");
    setActiveAlgoInternal(btn.dataset.algo);
  }));

  $("#algoPlay").addEventListener("click", ()=> play());
  $("#algoPause").addEventListener("click", ()=> pause());
  $("#algoReset").addEventListener("click", ()=>{ pause(); shuffle(); buildGenerator(); });
  speedEl.addEventListener("input", ()=>{ if(isPlaying){ pause(); play(); } });

  setMeta("bubble");
  shuffle();
  buildGenerator();
})();

/* ============================================================
   15. BIG O SECTION
   ============================================================ */
(function(){
  const BIGO = [
    { n:"O(1)", name:"Constant Time", ex:"Array index access, hash map lookup", curve:"M2,55 L98,55" },
    { n:"O(log n)", name:"Logarithmic Time", ex:"Binary search, balanced tree lookup", curve:"M2,55 C20,20 50,8 98,4" },
    { n:"O(n)", name:"Linear Time", ex:"Linear search, single loop traversal", curve:"M2,58 L98,4" },
    { n:"O(n log n)", name:"Linearithmic Time", ex:"Merge sort, quick sort (avg)", curve:"M2,58 C40,50 70,20 98,2" },
    { n:"O(n²)", name:"Quadratic Time", ex:"Bubble sort, nested loops", curve:"M2,58 C60,55 80,30 98,2" },
    { n:"O(2ⁿ)", name:"Exponential Time", ex:"Recursive Fibonacci, subset generation", curve:"M2,58 C85,58 95,40 98,2" },
  ];
  $("#bigoGrid").innerHTML = BIGO.map(b=>`
    <div class="bigo-card fade-up">
      <div class="bigo-notation">${b.n}</div>
      <div class="bigo-name">${b.name}</div>
      <div class="bigo-example">${b.ex}</div>
      <svg class="bigo-curve" viewBox="0 0 100 60"><path d="${b.curve}"/></svg>
    </div>
  `).join("");
  $$("#bigoGrid .bigo-card").forEach(c => revealObserver.observe(c));
})();

/* ============================================================
   16. ROADMAP
   ============================================================ */
(function(){
  const ROADMAP = [
    { stage:"Stage 1", label:"Beginner", items:["Arrays","Strings","Linked Lists","Stack","Queue"] },
    { stage:"Stage 2", label:"Intermediate", items:["Trees","Binary Search Tree","Heaps","Hashing"] },
    { stage:"Stage 3", label:"Advanced", items:["Graphs","Dynamic Programming","Advanced Trees (AVL, Trie)"] },
  ];
  const timeline = $("#roadmapTimeline");
  timeline.innerHTML = ROADMAP.map((s,si)=>`
    <div class="roadmap-stage fade-up" data-stage="${si}">
      <p class="roadmap-stage-label">${s.stage}</p>
      <h4>${s.label}</h4>
      <div class="roadmap-pills">
        ${s.items.map((it,ii)=>`<button class="roadmap-pill" data-stage="${si}" data-item="${ii}">${it}</button>`).join("")}
      </div>
    </div>
  `).join("");
  $$(".roadmap-stage").forEach(el => revealObserver.observe(el));

  timeline.addEventListener("click", e=>{
    const pill = e.target.closest(".roadmap-pill");
    if(!pill) return;
    pill.classList.toggle("is-checked");
    const stageEl = pill.closest(".roadmap-stage");
    const allPills = $$(".roadmap-pill", stageEl);
    const allDone = allPills.every(p=>p.classList.contains("is-checked"));
    stageEl.classList.toggle("is-done", allDone);
    if(allDone) toast(`${stageEl.querySelector("h4").textContent} complete! 🎉`, "success");
  });
})();

})();
