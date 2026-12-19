import { seedQuestions } from '../../data/seedQuestions.js';

// Smart Contextual AI Reasoning Engine for Demo & Offline Resilience

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'almost', 'alone', 'along', 'already', 'also',
  'although', 'always', 'among', 'and', 'another', 'answer', 'any', 'are', 'around', 'asked',
  'avoid', 'based', 'because', 'been', 'before', 'being', 'between', 'better', 'both', 'build',
  'building', 'but', 'can', 'cannot', 'clear', 'clearly', 'common', 'compare', 'concrete', 'could',
  'describe', 'did', 'difference', 'different', 'directly', 'does', 'doing', 'done', 'during',
  'each', 'either', 'else', 'end', 'enough', 'enterprise', 'especially', 'etc', 'every', 'example',
  'explain', 'extra', 'facing', 'fail', 'far', 'fast', 'faster', 'few', 'find', 'first', 'for',
  'from', 'general', 'get', 'give', 'good', 'great', 'had', 'handle', 'handling', 'has', 'have',
  'having', 'help', 'her', 'here', 'high', 'him', 'his', 'how', 'however', 'important', 'including',
  'into', 'its', 'just', 'keep', 'know', 'large', 'last', 'least', 'less', 'let', 'like', 'likely',
  'line', 'long', 'look', 'looking', 'low', 'made', 'main', 'make', 'makes', 'making', 'many',
  'may', 'more', 'most', 'much', 'must', 'name', 'need', 'new', 'next', 'none', 'not', 'nothing',
  'now', 'off', 'offer', 'offering', 'old', 'one', 'only', 'other', 'our', 'out', 'over', 'own',
  'part', 'per', 'please', 'prefer', 'preferred', 'prevent', 'primary', 'production', 'project',
  'projects', 'provide', 'put', 'question', 'real', 'really', 'regarding', 'right', 'role', 'run',
  'same', 'say', 'scalable', 'scenario', 'scenarios', 'second', 'see', 'set', 'she', 'should',
  'show', 'since', 'situation', 'small', 'software', 'some', 'someone', 'something', 'specific',
  'stage', 'stand', 'start', 'still', 'strong', 'such', 'sure', 'take', 'tell', 'than', 'that',
  'the', 'their', 'them', 'then', 'there', 'these', 'they', 'thing', 'things', 'think', 'this',
  'those', 'though', 'through', 'time', 'together', 'told', 'too', 'took', 'top', 'try', 'two',
  'under', 'understand', 'until', 'use', 'used', 'useful', 'using', 'usually', 'vastly', 'very',
  'via', 'walk', 'want', 'was', 'way', 'were', 'what', 'when', 'where', 'which', 'while', 'who',
  'why', 'will', 'with', 'within', 'without', 'work', 'working', 'world', 'would', 'wrong', 'yet',
  'you', 'your', 'yourself'
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function answerContainsTerm(lowerAnswer, term) {
  if (!term) return false;
  if (/^[a-z0-9_-]+$/i.test(term)) {
    return new RegExp(`\\b${escapeRegex(term)}\\b`, 'i').test(lowerAnswer);
  }
  return lowerAnswer.includes(term.toLowerCase());
}

const TOPIC_KEYWORDS = {
  java: ['array', 'arraylist', 'linkedlist', 'contiguous', 'pointer', 'node', 'cache', 'index', 'memory', 'jvm', 'volatile', 'barrier', 'fence', 'happens-before', 'thread', 'overload', 'override', 'polymorphism', 'vtable', 'dispatch', 'hashmap', 'bucket', 'treeify', 'red-black', 'equals', 'hashcode', 'collision', 'o(1)', 'o(n)', 'o(log n)'],
  oop: ['overload', 'overloading', 'override', 'overriding', 'polymorphism', 'inheritance', 'encapsulation', 'abstraction', 'interface', 'class', 'subclass', 'binding', 'dispatch', 'vtable', 'private', 'getter', 'setter', 'hide', 'hiding', 'compile', 'runtime'],
  javascript: ['event loop', 'call stack', 'microtask', 'macrotask', 'promise', 'settimeout', 'queue', 'closure', 'lexical', 'scope', 'heap', 'garbage', 'memory', 'leak', 'listener', 'dom', 'async', 'await', 'single-threaded', 'callback'],
  react: ['react', 'fiber', 'reconciliation', 'virtual dom', 'memo', 'usememo', 'usecallback', 'render', 're-render', 'state', 'props', 'referential', 'equality', 'dependency', 'context', 'redux', 'zustand', 'subscription', 'composition', 'concurrent', 'usetransition'],
  dbms: ['b-tree', 'b+tree', 'index', 'composite', 'leftmost', 'prefix', 'range', 'seek', 'scan', 'clustered', 'non-clustered', 'primary', 'leaf', 'page', 'sql', 'query', 'explain', 'normal', 'normalization', '1nf', '2nf', '3nf', 'denormalize', 'denormalization', 'anomaly', 'join', 'lock', 'optimistic', 'pessimistic', 'version', 'transaction', 'deadlock', 'acid'],
  sql: ['b-tree', 'index', 'composite', 'leftmost', 'range', 'seek', 'scan', 'clustered', 'non-clustered', 'table', 'row', 'pointer', 'leaf', 'normal', 'normalization', 'denormalization', 'join', 'query', 'acid', 'lock'],
  system: ['cache', 'redis', 'ttl', 'jitter', 'stampede', 'avalanche', 'penetration', 'bloom', 'mutex', 'lock', 'idempotent', 'idempotency', 'key', 'retry', 'rate limit', 'token bucket', 'sliding window', 'saga', '2pc', 'two-phase', 'compensating', 'outbox', 'kafka', 'partition', 'sharding', 'base62', 'snowflake', 'consistent', 'hash', 'cdn', 'load balancer', 'microservice'],
  dsa: ['bfs', 'dfs', 'breadth', 'depth', 'queue', 'stack', 'recursion', 'shortest', 'unweighted', 'graph', 'tree', 'hash', 'collision', 'chaining', 'open addressing', 'probing', 'load factor', 'resize', 'red-black', 'o(v+e)', 'o(1)', 'o(n)', 'complexity', 'time', 'space'],
  behavioral: ['team', 'lead', 'manager', 'deadline', 'conflict', 'disagree', 'benchmark', 'data', 'metric', 'percent', '%', 'outage', 'incident', 'rollback', 'post-mortem', 'stakeholder', 'priority', 'prioritize', 'trade-off', 'compromise', 'ship', 'release', 'project', 'learned', 'fix', 'test', 'responsible', 'ownership', 'situation', 'action', 'result']
};

function tokenizeSignificantWords(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+%_-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
}

function looksLikeGibberish(rawAnswer) {
  const cleaned = rawAnswer.trim();
  if (!cleaned) return true;
  if (/^(.)\1{3,}$/i.test(cleaned)) return true;

  const words = cleaned.split(/\s+/).filter(Boolean);
  const alphaWords = words.filter((w) => /[a-z]/i.test(w));
  if (alphaWords.length === 0) return true;

  // Detect keyboard mash or repeated nonsense characters (e.g., "asdfghjkl", "qqqqqq", "zxcvb")
  const mashPatterns = [/asdf/i, /qwer/i, /zxcv/i, /hjkl/i, /([a-z])\1{3,}/i];
  const mashHits = alphaWords.filter((w) => mashPatterns.some((p) => p.test(w))).length;
  if (mashHits > 0 && mashHits >= Math.ceil(alphaWords.length / 2)) return true;

  // Words with 5+ letters and no vowels are almost always random keystrokes
  const noVowelLongWords = alphaWords.filter((w) => w.length >= 5 && !/[aeiouy]/i.test(w)).length;
  if (noVowelLongWords >= Math.ceil(alphaWords.length / 2)) return true;

  return false;
}

function detectKnownContradictions(questionLower, answerLower) {
  const contradictions = [];

  if (questionLower.includes('arraylist') && questionLower.includes('linkedlist')) {
    if (/arraylist[^.]{0,60}(o\(n\)|linear)[^.]{0,40}(random|index|lookup|access)/i.test(answerLower) ||
        /linkedlist[^.]{0,60}(o\(1\)|constant)[^.]{0,40}(random|index|lookup|access)/i.test(answerLower) ||
        /linkedlist[^.]{0,60}(better|faster)[^.]{0,40}(cache|random)/i.test(answerLower)) {
      contradictions.push('Reversed ArrayList and LinkedList access/cache properties: ArrayList provides O(1) index access and superior CPU cache locality, whereas LinkedList requires O(n) traversal.');
    }
  }

  if (questionLower.includes('bfs') && questionLower.includes('dfs')) {
    if (/dfs[^.]{0,60}(shortest path|preferred for shortest)/i.test(answerLower) && !/not|never|except/i.test(answerLower)) {
      contradictions.push('DFS is not guaranteed to find the shortest path in an unweighted graph; BFS explores level-by-level and guarantees the shortest path.');
    }
  }

  if (questionLower.includes('microtask') && questionLower.includes('macrotask')) {
    if (/macrotask[^.]{0,50}(higher priority|before microtask|runs first)/i.test(answerLower)) {
      contradictions.push('Macrotasks do not have higher priority than microtasks; the JavaScript event loop drains the entire Microtask queue before executing the next Macrotask.');
    }
  }

  if (questionLower.includes('composite index') && questionLower.includes('(age, city)')) {
    if (/\(age,\s*city\)[^.]{0,40}(already optimal|better than \(city)/i.test(answerLower)) {
      contradictions.push('A composite index on (age, city) is not optimal when age uses a range predicate (>); equality columns like city should come first: (city, age).');
    }
  }

  if (questionLower.includes('normalization')) {
    if (/normalization[^.]{0,50}(increases redundancy|duplicates data)/i.test(answerLower)) {
      contradictions.push('Normalization reduces data redundancy and update anomalies; denormalization intentionally introduces controlled redundancy for read speed.');
    }
  }

  return contradictions;
}

export class MockAIEngine {
  // 1. DIVERSE QUESTION CATALOG
  static QUESTION_POOL = [
    {
      id: "pool-java-01",
      topic: "Java & Memory",
      level: 2,
      q: "Can you explain the difference between ArrayList and LinkedList in Java collections, and how CPU cache locality makes one vastly superior in real-world memory access?",
      concepts: ["Contiguous memory vs pointer overhead", "O(1) index access", "Cache line prefetching", "Amortized resizing"],
      sampleAnswer: "ArrayList is backed by a contiguous dynamic array offering O(1) random access and strong CPU cache locality via cache-line prefetching. LinkedList is a doubly linked list with O(n) index lookup and extra per-node pointer overhead, making ArrayList faster in almost all real-world workloads."
    },
    {
      id: "pool-java-02",
      topic: "Java & Concurrency",
      level: 3,
      q: "How does the Java Memory Model (JMM) handle the `volatile` keyword, and how does it prevent instruction reordering and guarantee visibility across CPU cores without full locking?",
      concepts: ["Memory barriers / Fences", "Instruction reordering prevention", "Cache coherence protocols", "Happens-before relationship"],
      sampleAnswer: "In the JMM, volatile establishes a happens-before relationship by inserting memory barriers (fences) around reads and writes, preventing compiler/CPU instruction reordering and flushing writes to main memory so other cores see updated values without mutual-exclusion locking."
    },
    {
      id: "pool-java-03",
      topic: "OOP & Design Patterns",
      level: 1,
      q: "Explain the difference between compile-time polymorphism (overloading) and runtime polymorphism (overriding) with a clear real-world example.",
      concepts: ["Method overloading vs overriding", "Static binding vs dynamic dispatch", "vtable lookup", "Subclassing"],
      sampleAnswer: "Compile-time polymorphism (method overloading) resolves methods with the same name and different parameter signatures at compile time (static binding). Runtime polymorphism (method overriding) lets a subclass redefine a parent/interface method resolved at runtime via dynamic dispatch (vtable)."
    },
    {
      id: "pool-js-01",
      topic: "JavaScript Runtime",
      level: 2,
      q: "How does the JavaScript event loop prioritize the Microtask queue over the Macrotask queue? Walk me through what happens when a Promise, setTimeout, and synchronous code execute together.",
      concepts: ["Call stack execution", "Microtask queue drain", "Macrotask queue (Timer/IO)", "Render lifecycle"],
      sampleAnswer: "Synchronous code executes on the Call Stack first. Once the stack clears, the Event Loop completely drains the Microtask queue (Promise callbacks, queueMicrotask) before pulling the next single task from the Macrotask queue (setTimeout/I/O) and rendering."
    },
    {
      id: "pool-js-02",
      topic: "JavaScript Closures & Memory",
      level: 2,
      q: "What is a closure in JavaScript, and what are common scenarios where improper closure retention causes memory leaks in Single Page Applications?",
      concepts: ["Lexical scope binding", "Retained references in heap", "Detached DOM elements", "Event listeners cleanup"],
      sampleAnswer: "A closure is a function bundled with references to its lexical outer scope. Memory leaks occur when long-lived callbacks, timers, or unremoved event listeners retain closures referencing large objects or detached DOM nodes, preventing garbage collection."
    },
    {
      id: "pool-react-01",
      topic: "React Architecture",
      level: 3,
      q: "In a React application with high-frequency state updates, how does the Fiber reconciliation algorithm work, and what are the exact performance trade-offs of useMemo and useCallback?",
      concepts: ["Fiber tree work loop", "Virtual DOM diffing", "Referential equality overhead", "Component composition vs memoization"],
      sampleAnswer: "React Fiber breaks rendering work into interruptible units across a linked tree of fiber nodes so high-priority updates stay responsive. useMemo and useCallback stabilize references for React.memo children, but carry memory and dependency-comparison overhead that hurts trivial computations."
    },
    {
      id: "pool-react-02",
      topic: "React State Management",
      level: 2,
      q: "When would you choose React Context API versus an external state management library like Redux or Zustand for enterprise application state?",
      concepts: ["Context re-render cascading", "Selective component subscriptions", "State colocation", "Middleware & Devtools"],
      sampleAnswer: "Use Context for low-frequency global values like theme or auth because every consumer re-renders when context changes. Choose Zustand or Redux for frequently updated shared state where selector-based subscriptions, middleware, and devtools prevent cascading re-renders."
    },
    {
      id: "pool-db-01",
      topic: "DBMS & Indexing",
      level: 3,
      q: "Explain how B-Tree indexes work in relational databases like PostgreSQL/MySQL. Why might a query with `WHERE age > 25 AND city = 'NY'` fail to use a composite index on `(age, city)` efficiently?",
      concepts: ["B-Tree balanced pages", "Leftmost prefix rule", "Range predicate halting composite seek", "Index scan vs Seek"],
      sampleAnswer: "B-Trees store keys sorted in balanced tree pages for O(log n) lookups. A composite index on (age, city) sorts by age first; the range predicate age > 25 stops exact seeks on city. Reordering the index to (city, age) puts equality first and enables an efficient index seek."
    },
    {
      id: "pool-db-02",
      topic: "DBMS & Concurrency",
      level: 2,
      q: "What is the difference between Optimistic Concurrency Control (OCC) and Pessimistic Locking (SELECT FOR UPDATE) in database transactions, and when would you use each?",
      concepts: ["Row-level locking", "Version column / Timestamp checking", "Deadlock risk", "High vs low contention workloads"],
      sampleAnswer: "Pessimistic locking acquires row locks upfront (SELECT ... FOR UPDATE), preventing conflicts in high-contention transactions at the cost of lock contention and deadlock risk. Optimistic concurrency verifies a version/timestamp at commit time, ideal for low-contention read-heavy workloads."
    },
    {
      id: "pool-db-03",
      topic: "SQL & Normalization",
      level: 1,
      q: "What is the primary purpose of database normalization, and in what production scenarios would you deliberately choose to denormalize tables?",
      concepts: ["1NF, 2NF, 3NF", "Eliminating data anomalies", "Read performance optimization", "Write complexity trade-offs"],
      sampleAnswer: "Normalization (1NF–3NF) eliminates redundant data and insert/update/delete anomalies by splitting entities cleanly. Denormalization intentionally duplicates data or precomputes aggregates to avoid expensive multi-table JOINs in read-heavy analytics or high-throughput feeds."
    },
    {
      id: "pool-sys-01",
      topic: "System Design & Caching",
      level: 3,
      q: "How would you design a distributed caching layer using Redis that prevents Cache Avalanche, Cache Stampede (Thundering Herd), and Cache Penetration under 100,000 requests/sec?",
      concepts: ["Jittered TTL expirations", "Mutex locks on cache miss", "Bloom filters for nonexistent keys", "Cache-aside vs Write-through"],
      sampleAnswer: "Prevent Cache Avalanche by adding random TTL jitter so keys don't expire together. Prevent Cache Stampede using single-flight/distributed mutex locks on cache misses. Prevent Cache Penetration by validating keys with a Bloom filter and caching null tombstones with short TTLs."
    },
    {
      id: "pool-sys-02",
      topic: "System Design & API Reliability",
      level: 2,
      q: "How do you achieve idempotency in distributed REST APIs, especially for critical operations like payment checkout or order creation across multiple microservices?",
      concepts: ["Unique Idempotency Keys in headers", "Atomic database state checks", "Distributed locks (Redis SETNX)", "Handling retries cleanly"],
      sampleAnswer: "Clients send a unique Idempotency-Key header per operation. The server acquires a short-lived lock or checks an atomic unique constraint on the key in the database; duplicate retries return the stored original response instead of re-executing side effects."
    },
    {
      id: "pool-sys-03",
      topic: "Distributed Systems & Microservices",
      level: 3,
      q: "Compare the 2-Phase Commit (2PC) protocol with the Saga pattern (Orchestration vs Choreography) for maintaining consistency across microservices.",
      concepts: ["2PC blocking coordinator bottleneck", "Compensating transactions in Saga", "Eventual consistency", "Outbox pattern with Kafka"],
      sampleAnswer: "2PC enforces strong consistency via prepare and commit phases, but locks resources and blocks if the coordinator fails. Sagas achieve eventual consistency by chaining local transactions with compensating rollback actions via orchestration or event choreography and the transactional outbox pattern."
    },
    {
      id: "pool-dsa-01",
      topic: "Algorithms & Search",
      level: 2,
      q: "Compare Breadth-First Search (BFS) and Depth-First Search (DFS). When is BFS strictly preferred for finding the shortest path, and what are their respective memory complexities?",
      concepts: ["Queue vs Recursion stack", "Shortest path in unweighted graphs", "O(V + E) runtime", "Memory proportional to maximum breadth"],
      sampleAnswer: "Both run in O(V + E) time. BFS uses a FIFO queue (O(width) space) and explores vertices level-by-level, so it is strictly preferred for finding the shortest path in unweighted graphs. DFS uses a recursion/LIFO stack (O(height) space) and suits cycle detection or topological sorting."
    },
    {
      id: "pool-dsa-02",
      topic: "Data Structures & Hashing",
      level: 2,
      q: "How does a Hash Table resolve hash collisions using Separate Chaining versus Open Addressing, and what is treeification in Java 8 HashMap?",
      concepts: ["Hash function distribution", "Linked list to Red-Black tree conversion after threshold", "Linear probing vs chaining", "Load factor and resizing"],
      sampleAnswer: "Separate chaining stores colliding entries in bucket lists, while open addressing probes alternative slots (linear/quadratic probing) inside the array. In Java 8 HashMap, when a bucket's linked list exceeds 8 nodes (and capacity >= 64), it converts to a balanced Red-Black tree for O(log n) worst-case lookup."
    },
    {
      id: "pool-star-01",
      topic: "Behavioral & Prioritization",
      level: 2,
      q: "Tell me about a time when you were facing multiple high-priority deadlines with conflicting technical priorities. How did you decide what to sacrifice, and how did you communicate that to stakeholders?",
      concepts: ["Situation & Task context", "Prioritization framework (impact vs effort)", "Proactive stakeholder communication", "Measurable project result"],
      sampleAnswer: "Use STAR: explain the competing deadlines (Situation/Task), how you ranked tasks by user impact and risk and aligned with stakeholders early on scope trade-offs (Action), and share the quantified delivery outcome (Result)."
    },
    {
      id: "pool-star-02",
      topic: "Behavioral & Conflict",
      level: 2,
      q: "Describe a situation where you had a strong technical disagreement with a senior teammate or tech lead. How did you present your case and navigate the disagreement constructively?",
      concepts: ["Data/benchmark-driven argument", "Respectful 1-on-1 dialogue", "Constructive compromise", "Team alignment without ego"],
      sampleAnswer: "Use STAR: frame the disagreement objectively (Situation/Task), describe bringing benchmarks or risk analysis to a respectful 1-on-1 discussion and proposing a pragmatic compromise (Action), and highlight the positive engineering outcome (Result)."
    },
    {
      id: "pool-star-03",
      topic: "Behavioral & Production Outages",
      level: 2,
      q: "Walk me through the most severe production incident or bug you were responsible for. How did you triage the outage under pressure, and what permanent systemic safeguards did you introduce?",
      concepts: ["Immediate incident mitigation & rollback", "Blameless post-mortem analysis", "Root cause determination", "Automated regression tests / alerting"],
      sampleAnswer: "Use STAR: state the incident impact (Situation/Task), describe rapid mitigation/rollback and root-cause analysis plus adding automated tests and alerts (Action), and share the reliability improvement (Result)."
    },
    {
      id: "pool-star-04",
      topic: "Behavioral & Leadership",
      level: 1,
      q: "Why are you interested in this specific role at this stage of your career, and what is a technical accomplishment you are most proud of?",
      concepts: ["Clear career trajectory", "Technical problem ownership", "Direct business impact", "Cultural fit"],
      sampleAnswer: "Connect your past technical ownership and measurable project impact directly to the engineering challenges of this role and explain how you plan to grow and contribute."
    }
  ];

  // 1. ADAPTIVE QUESTION GENERATOR (NON-REPETITIVE & CONTEXTUAL)
  static generateQuestion({
    role,
    interviewType,
    difficultyLevel = 2,
    personality = "Professional",
    previousQuestions = [],
    previousAnswers = [],
    jobData = null
  }) {
    const qCount = previousQuestions.length + 1;
    const prevTexts = previousQuestions.map(q => (q.questionText || q.question || '').toLowerCase());

    let prefix = "";
    if (personality === "Strict" || personality === "Stress Interviewer") {
      prefix = "Let's be direct. ";
    } else if (personality === "Friendly") {
      prefix = "Good! Moving to the next question: ";
    } else if (personality === "Technical Expert") {
      prefix = "Looking at technical system trade-offs: ";
    }

    if (interviewType === "Job-Specific" && jobData) {
      const required = jobData.requiredSkills || ["System Design", "SQL", "React", "Node.js"];
      const unusedSkills = required.filter(s => !prevTexts.some(pt => pt.includes(s.toLowerCase())));
      const targetSkill = unusedSkills[0] || required[(qCount - 1) % required.length];
      return {
        questionText: `${prefix}This role requires strong hands-on proficiency with ${targetSkill}. Can you describe a real-world scenario where you used ${targetSkill} to optimize performance or solve a production bottleneck?`,
        topic: targetSkill,
        difficultyLevel: difficultyLevel || 2,
        isFollowUp: false,
        expectedConcepts: [`Production experience with ${targetSkill}`, "Best practices", "Trade-offs", "Edge case handling"]
      };
    }

    if (interviewType === "Behavioral" || interviewType === "HR") {
      const starPool = this.QUESTION_POOL.filter(item => item.topic.startsWith("Behavioral"));
      const available = starPool.filter(item => !prevTexts.some(pt => pt.includes(item.q.slice(0, 30).toLowerCase())));
      const picked = available[0] || starPool[(qCount - 1) % starPool.length];
      return {
        questionText: `${prefix}${picked.q}`,
        topic: picked.topic,
        difficultyLevel: picked.level,
        isFollowUp: false,
        expectedConcepts: picked.concepts
      };
    }

    const targetLevel = Math.min(3, Math.max(1, difficultyLevel || 2));

    let availableQuestions = this.QUESTION_POOL.filter(item => {
      if (item.topic.startsWith("Behavioral")) return false;
      const isAlreadyAsked = prevTexts.some(pt => pt.includes(item.q.slice(0, 35).toLowerCase()));
      return !isAlreadyAsked;
    });

    let matchingLevel = availableQuestions.filter(item => item.level === targetLevel);
    if (matchingLevel.length === 0) {
      matchingLevel = availableQuestions;
    }
    if (matchingLevel.length === 0) {
      matchingLevel = this.QUESTION_POOL.filter(item => !item.topic.startsWith("Behavioral"));
    }

    const randomIndex = Math.floor(Math.random() * matchingLevel.length);
    const picked = matchingLevel[randomIndex];

    return {
      questionText: `${prefix}${picked.q}`,
      topic: picked.topic,
      difficultyLevel: picked.level,
      isFollowUp: false,
      expectedConcepts: picked.concepts
    };
  }

  static findCatalogEntry(questionText = "", topic = "") {
    const qLower = (questionText || '').toLowerCase();
    const poolMatch = this.QUESTION_POOL.find(
      (item) => qLower.includes(item.q.slice(0, 35).toLowerCase())
    );
    if (poolMatch) return poolMatch;

    const seedMatch = seedQuestions.find(
      (item) => qLower.includes(item.question.slice(0, 35).toLowerCase())
    );
    if (seedMatch) {
      return {
        topic: seedMatch.topic,
        concepts: seedMatch.expectedConcepts,
        sampleAnswer: seedMatch.sampleAnswer
      };
    }

    return null;
  }

  // 2. STRICT, RELEVANCE-AWARE ANSWER EVALUATION
  static evaluateAnswer({
    questionText = "",
    candidateAnswer = "",
    topic = "Technical",
    difficultyLevel = 2,
    personality = "Professional",
    interviewType = "Technical",
    expectedConcepts = []
  }) {
    const rawAnswer = (candidateAnswer || "").trim();
    const lower = rawAnswer.toLowerCase();
    const qLower = (questionText || "").toLowerCase();
    const wordCount = rawAnswer.split(/\s+/).filter(Boolean).length;

    const catalogEntry = this.findCatalogEntry(questionText, topic);
    const combinedConcepts = expectedConcepts?.length ? expectedConcepts : (catalogEntry?.concepts || []);
    const modelAnswer = catalogEntry?.sampleAnswer ||
      `For "${topic}", define the core mechanism clearly, explain its internal execution and complexity/trade-offs, and connect it to a concrete production scenario.`;

    const isBehavioral = interviewType === "Behavioral" || interviewType === "HR" || topic.toLowerCase().startsWith("behavioral");

    // A. DETECT BLANK / "I DON'T KNOW" / PASS / GIBBERISH
    const dontKnowPhrases = [
      "i don't know", "i dont know", "don't know", "dont know", "no idea", "have no idea",
      "not sure", "i am not sure", "i'm not sure", "no clue", "haven't worked with",
      "haven't used", "pass", "skip", "can you skip", "next question", "i do not know",
      "i forget", "forgot", "can't remember", "cannot remember", "idk"
    ];

    const isExplicitDontKnow = dontKnowPhrases.some(phrase => {
      return lower === phrase || lower.startsWith(phrase) || lower.includes(` ${phrase} `) || (lower.includes(phrase) && wordCount < 12);
    });

    const isGibberish = looksLikeGibberish(rawAnswer);

    if (rawAnswer.length === 0 || isExplicitDontKnow || isGibberish) {
      const reason = rawAnswer.length === 0
        ? "No answer was submitted."
        : isExplicitDontKnow
          ? "Candidate indicated they do not know or skipped the question."
          : "Response appears to be gibberish or nonsensical text.";

      return {
        score: 0,
        technicalKnowledge: 0,
        clarity: isExplicitDontKnow ? 3 : 0,
        relevance: 0,
        depth: 0,
        strengths: isExplicitDontKnow
          ? ["Honest acknowledgement of a knowledge gap instead of guessing"]
          : [],
        improvements: [
          `Review core fundamentals for "${topic}" and practice explaining the concept clearly`,
          "Provide a relevant, structured technical explanation directly answering what was asked"
        ],
        betterAnswer: modelAnswer,
        interviewerPerspective: isExplicitDontKnow
          ? "The candidate passed on this question. Being honest is appreciated, but this scores 0/10 and signals a required topic to study."
          : "This response provides zero usable technical or behavioral substance and scores 0/10.",
        mistakeExplanation: {
          missing: ["Relevant explanation of the core concept", "Supporting mechanics or examples"],
          incorrect: [reason],
          whyItMatters: "Interviewers require accurate, relevant reasoning to evaluate engineering competency.",
          howToImprove: `Study "${topic}" fundamentals and practice answering the exact question in 60–90 seconds.`
        },
        starAnalysis: isBehavioral ? {
          situation: "Missing",
          task: "Missing",
          action: "Missing",
          result: "Missing",
          feedback: "No valid STAR story provided."
        } : null,
        difficultyAdjustment: "decrease",
        suggestedFollowUp: "Let's reset with a foundational question so you can demonstrate your core understanding."
      };
    }

    // B. CHECK FOR KNOWN FACTUAL CONTRADICTIONS
    const contradictions = detectKnownContradictions(qLower, lower);
    if (contradictions.length > 0) {
      return {
        score: 0,
        technicalKnowledge: 0,
        clarity: 4,
        relevance: 2,
        depth: 0,
        strengths: [],
        improvements: [
          "Correct the core factual misconception before elaborating on trade-offs",
          ...contradictions
        ],
        betterAnswer: modelAnswer,
        interviewerPerspective: "The answer contains a fundamental technical misconception that directly contradicts how the system works.",
        mistakeExplanation: {
          missing: ["Accurate core mechanics"],
          incorrect: contradictions,
          whyItMatters: "Stating inverted performance or correctness facts is a major red flag in technical interviews.",
          howToImprove: "Review the underlying data structure/runtime guarantees and compare against the model answer above."
        },
        starAnalysis: null,
        difficultyAdjustment: "decrease",
        suggestedFollowUp: "Let's step back and verify the underlying behavior before moving forward."
      };
    }

    // C. RELEVANCE & CONCEPT OVERLAP AGAINST THE ACTUAL QUESTION
    const questionAndConceptTokens = new Set([
      ...tokenizeSignificantWords(questionText),
      ...tokenizeSignificantWords(topic),
      ...tokenizeSignificantWords(combinedConcepts.join(' '))
    ]);

    // Add domain-specific keywords matching the question's topic
    const domainContext = `${qLower} ${topic.toLowerCase()}`;
    Object.entries(TOPIC_KEYWORDS).forEach(([domain, terms]) => {
      if (domainContext.includes(domain) || terms.some((t) => answerContainsTerm(qLower, t))) {
        terms.forEach((t) => questionAndConceptTokens.add(t));
      }
    });

    const matchedKeywords = [];
    for (const kw of questionAndConceptTokens) {
      if (kw.length >= 2 && answerContainsTerm(lower, kw)) {
        matchedKeywords.push(kw);
      }
    }

    // Also measure how many expected concept themes were hit
    let conceptHits = 0;
    for (const concept of combinedConcepts) {
      const cWords = tokenizeSignificantWords(concept);
      if (cWords.some((cw) => answerContainsTerm(lower, cw))) {
        conceptHits++;
      }
    }

    // Check if behavioral answer has real story indicators
    const behavioralHits = TOPIC_KEYWORDS.behavioral.filter((t) => answerContainsTerm(lower, t)).length;

    // D. ZERO-SCORE FOR OFF-TOPIC / IRRELEVANT / WRONG ANSWERS
    const isOffTopicTechnical = !isBehavioral && matchedKeywords.length === 0 && conceptHits === 0;
    const isOffTopicBehavioral = isBehavioral && behavioralHits === 0 && matchedKeywords.length === 0;
    const isMeaninglessShort = wordCount < 4 && matchedKeywords.length === 0;

    if (isOffTopicTechnical || isOffTopicBehavioral || isMeaninglessShort) {
      return {
        score: 0,
        technicalKnowledge: 0,
        clarity: wordCount >= 4 ? 3 : 0,
        relevance: 0,
        depth: 0,
        strengths: [],
        improvements: [
          `Your answer does not address the question asked about "${topic}".`,
          "Include specific concepts, mechanisms, or examples directly tied to the prompt."
        ],
        betterAnswer: modelAnswer,
        interviewerPerspective: "The candidate's response is off-topic or incorrect and fails to address what was actually asked.",
        mistakeExplanation: {
          missing: combinedConcepts.length ? combinedConcepts.slice(0, 3) : ["Relevant technical explanation"],
          incorrect: ["Response is unrelated to the question or contains no accurate domain concepts."],
          whyItMatters: "Answering a different question—or writing unrelated statements—results in a zero score on interview rubrics.",
          howToImprove: `Focus directly on "${topic}". Cover the definition, internal working, and trade-offs shown in the model answer.`
        },
        starAnalysis: isBehavioral ? {
          situation: "Not provided",
          task: "Not provided",
          action: "Not provided",
          result: "Not provided",
          feedback: "Answer did not describe a relevant engineering situation or action."
        } : null,
        difficultyAdjustment: "decrease",
        suggestedFollowUp: "Let's try a more direct foundational question on this topic."
      };
    }

    // E. SUBSTANTIVE SCORING FOR ON-TOPIC ANSWERS
    const totalSignals = matchedKeywords.length + conceptHits * 2 + (isBehavioral ? behavioralHits : 0);

    let baseScore = 5;
    let technical = 5;
    let clarity = 6;
    let relevance = 6;
    let depth = 5;
    let strengths = [];
    let improvements = [];
    let difficultyAdjustment = "maintain";

    if (totalSignals >= 8 && wordCount >= 28 && (conceptHits >= 2 || matchedKeywords.length >= 5)) {
      baseScore = 9;
      technical = 9;
      depth = 9;
      clarity = 9;
      relevance = 9;
      strengths.push(
        "Strong technical depth with accurate domain terminology",
        `Addressed key concepts directly: ${matchedKeywords.slice(0, 3).join(', ')}`,
        "Well-structured explanation covering mechanics and trade-offs"
      );
      improvements.push(
        "Consider adding concrete production metrics or failure edge cases to reach 10/10"
      );
      difficultyAdjustment = "increase";
    } else if (totalSignals >= 4 && wordCount >= 16) {
      baseScore = 7;
      technical = 7;
      depth = 7;
      clarity = 8;
      relevance = 8;
      strengths.push(
        "Relevant explanation covering core concepts of the question",
        `Correctly referenced: ${matchedKeywords.slice(0, 3).join(', ')}`
      );
      improvements.push(
        "Elaborate further on internal mechanics, complexity, and trade-offs",
        "Provide a concrete production scenario where this applies"
      );
      difficultyAdjustment = "maintain";
    } else if (wordCount < 12 || totalSignals <= 2) {
      baseScore = 3;
      technical = 3;
      depth = 2;
      clarity = 5;
      relevance = 4;
      strengths.push("Briefly touched on a relevant keyword");
      improvements.push(
        "Answer is too brief or incomplete. Explain how it works internally, why it matters, and its trade-offs."
      );
      difficultyAdjustment = "decrease";
    } else {
      baseScore = 5;
      technical = 5;
      depth = 5;
      clarity = 6;
      relevance = 6;
      strengths.push("Partially addressed the topic");
      improvements.push(
        "Deepen technical precision with explicit complexity analysis and architectural trade-offs."
      );
      difficultyAdjustment = "maintain";
    }

    let perspective = "";
    if (personality === "Strict" || personality === "Stress Interviewer") {
      perspective = baseScore >= 8
        ? "Solid response. Next, I will probe edge cases and failure behavior under heavy load."
        : "Too shallow for a senior bar. You need deeper mechanics and clearer trade-off reasoning.";
    } else if (personality === "Friendly") {
      perspective = baseScore >= 8
        ? "Great breakdown! You explained the engineering concepts clearly and accurately."
        : "Good start! Adding a bit more depth on internal mechanics and trade-offs will strengthen this answer.";
    } else {
      perspective = baseScore >= 8
        ? "Strong structured explanation with solid technical depth."
        : "Partially correct foundation. Expanding on internals and concrete trade-offs will elevate the score.";
    }

    const followUp = baseScore >= 8
      ? "Great explanation. What edge cases or failure modes would you watch out for at production scale?"
      : "Can you walk through the underlying execution mechanics and trade-offs in more detail?";

    const starAnalysis = isBehavioral ? {
      situation: wordCount > 20 ? "Context provided for the project challenge." : "Context is brief; clarify team scope and constraints.",
      task: "Responsibility outlined.",
      action: wordCount > 35 ? "Detailed personal engineering actions." : "Highlight the specific actions YOU drove.",
      result: /[%0-9]|latency|uptime|time|faster|reduced|improved/i.test(lower)
        ? "Included measurable impact."
        : "Quantify the final outcome with concrete metrics.",
      feedback: "Ensure all four STAR elements (Situation, Task, Action, Result) are explicit."
    } : null;

    return {
      score: baseScore,
      technicalKnowledge: technical,
      clarity,
      relevance,
      depth,
      strengths,
      improvements,
      betterAnswer: modelAnswer,
      interviewerPerspective: perspective,
      mistakeExplanation: {
        missing: baseScore >= 8 ? ["Minor production edge case nuances"] : (combinedConcepts.slice(0, 2).length ? combinedConcepts.slice(0, 2) : ["Internal mechanics and complexity trade-offs"]),
        incorrect: [],
        whyItMatters: "Interviewers evaluate both correctness and whether you understand underlying trade-offs.",
        howToImprove: "State the direct answer first, explain internal mechanics, and finish with concrete trade-offs."
      },
      starAnalysis,
      difficultyAdjustment,
      suggestedFollowUp: followUp
    };
  }

  // 3. OVERALL EVALUATION REPORT
  static generateOverallEvaluation(questions = []) {
    if (questions.length === 0) {
      return {
        overallScore: 0,
        technicalScore: 0,
        communicationScore: 0,
        problemSolvingScore: 0,
        clarityScore: 0,
        answerStructureScore: 0,
        topStrengths: ["No questions evaluated yet"],
        topWeaknesses: ["Complete at least one interview question to receive feedback"],
        interviewMirror: {
          technicalImpression: "No evaluated answers recorded.",
          communicationImpression: "No evaluated answers recorded.",
          problemSolvingImpression: "No evaluated answers recorded.",
          overallImpression: "Incomplete session — no answers evaluated."
        },
        recommendedActionPlan: ["Start a mock interview and submit answers to each question."]
      };
    }

    let totalScore = 0;
    let totalTech = 0;
    let totalClarity = 0;
    let totalRel = 0;
    let totalDepth = 0;

    questions.forEach(q => {
      const ev = q.evaluation || {};
      totalScore += ev.score ?? 0;
      totalTech += ev.technicalKnowledge ?? 0;
      totalClarity += ev.clarity ?? 0;
      totalRel += ev.relevance ?? 0;
      totalDepth += ev.depth ?? 0;
    });

    const count = questions.length;
    const avgScore = Math.round((totalScore / count) * 10);
    const avgTech = Math.round((totalTech / count) * 10);
    const avgClarity = Math.round((totalClarity / count) * 10);
    const avgRel = Math.round((totalRel / count) * 10);
    const avgDepth = Math.round((totalDepth / count) * 10);

    const isLow = avgScore < 40;
    const isStrong = avgScore >= 80;

    return {
      overallScore: avgScore,
      technicalScore: avgTech,
      communicationScore: avgClarity,
      problemSolvingScore: avgDepth,
      clarityScore: avgClarity,
      answerStructureScore: avgRel,
      topStrengths: isLow
        ? ["Completed the simulation session"]
        : ["Foundational knowledge", "Structured problem explanation", "Clear communication"],
      topWeaknesses: isLow
        ? ["Core technical accuracy and relevance to questions", "Missing fundamental concepts and explanations"]
        : ["Quantifying business metrics in STAR stories", "Deeper coverage of edge cases and trade-offs"],
      interviewMirror: {
        technicalImpression: isStrong
          ? "High technical capability with strong architectural instincts."
          : isLow
            ? "Significant gaps in technical accuracy; answers were largely incorrect, off-topic, or unanswered."
            : "Solid fundamentals with opportunity for deeper system internals mastery.",
        communicationImpression: isStrong
          ? "Confident, articulate, and structured communicator."
          : isLow
            ? "Responses lacked structured, relevant explanation."
            : "Good clarity; can be more concise in initial summaries.",
        problemSolvingImpression: isStrong
          ? "Thorough, handles trade-offs and complexity proactively."
          : isLow
            ? "Did not demonstrate problem-solving steps or relevant reasoning."
            : "Solves main path well; needs to consider edge cases and failure modes.",
        overallImpression: isStrong
          ? "Strong recommendation for hiring. Clear technical and cultural fit."
          : isLow
            ? "Do Not Hire at current readiness level — revisit core fundamentals and practice explaining concepts accurately."
            : "Promising candidate; recommended for targeted practice before final rounds."
      },
      recommendedActionPlan: isLow
        ? [
            "Review Question Bank model answers for each missed topic",
            "Practice explaining core concepts in Rapid Drill mode until scoring 7+/10",
            "Retake the mock interview once fundamentals are solid"
          ]
        : [
            "Complete 3 System Design high-throughput architecture drills",
            "Practice 5 SQL optimization and index range queries",
            "Refine behavioral stories with quantified business impact metrics"
          ]
    };
  }
}
