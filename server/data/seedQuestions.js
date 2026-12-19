export const seedQuestions = [
  // ================= TECHNICAL: JAVA & OOP =================
  {
    id: "tech-java-01",
    role: "Software Engineer",
    topic: "Java",
    subtopic: "Collections",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "You mentioned Java in your profile. Can you explain the difference between ArrayList and LinkedList and tell me when you would choose one over the other in a production application?",
    expectedConcepts: [
      "Dynamic array vs Doubly linked list backing structure",
      "O(1) random access vs O(N) traversal",
      "O(1) amortized insertion at end vs O(1) node pointer manipulation",
      "Memory overhead with Node objects vs contiguous array blocks"
    ],
    sampleAnswer: "ArrayList is backed by a dynamic resizing array, providing O(1) constant time random access by index via direct memory offset calculations. LinkedList is a doubly-linked list where each node contains pointers to previous and next elements, leading to O(n) element access. In production, ArrayList is preferred 95% of the time due to CPU cache locality and lower memory footprint. LinkedList is only advantageous if you have frequent insertions/deletions at the head/middle and already hold a reference to that iterator.",
    followUps: [
      "What is the time complexity and internal resizing mechanism of ArrayList when capacity is exceeded?",
      "How does CPU cache locality affect ArrayList performance compared to LinkedList?",
      "How would you make an ArrayList thread-safe in a multi-threaded web server?"
    ]
  },
  {
    id: "tech-java-02",
    role: "Software Engineer",
    topic: "OOP",
    subtopic: "Polymorphism",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Can you explain the difference between compile-time polymorphism and runtime polymorphism with a clear real-world example?",
    expectedConcepts: [
      "Method Overloading vs Method Overriding",
      "Static binding vs Dynamic dispatch (vtable)",
      "Inheritance and interfaces"
    ],
    sampleAnswer: "Compile-time polymorphism (Static Binding) is achieved via method overloading, where methods in the same class share the same name but differ in signature (e.g., calculateArea(int r) vs calculateArea(int l, int w)). The compiler resolves the target method at compile time. Runtime polymorphism (Dynamic Binding) is achieved via method overriding, where a subclass provides a specific implementation of a parent/interface method (e.g., PaymentMethod.pay() overridden by CreditCardPayment and UpiPayment). The JVM resolves the actual implementation at runtime via dynamic method dispatch using the virtual method table (vtable).",
    followUps: [
      "How does the JVM internally implement dynamic method dispatch?",
      "Can private, static, or final methods be overridden? Why or why not?"
    ]
  },
  {
    id: "tech-java-03",
    role: "Software Engineer",
    topic: "Java",
    subtopic: "HashMap Internals",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does HashMap work internally in Java 8+, and what happens when two keys produce the same hashCode?",
    expectedConcepts: [
      "hash() bit-spreading and bucket index calculation",
      "equals() vs hashCode() contract",
      "Separate chaining with linked list to Red-Black tree (treeification threshold 8)",
      "Load factor (0.75) and resizing/rehashing"
    ],
    sampleAnswer: "HashMap stores entries in an array of buckets sized as a power of two. It computes a spread hash from key.hashCode() and maps it via (n - 1) & hash. On collisions, entries are chained in a linked list; in Java 8+, if a bucket exceeds 8 nodes and table capacity is at least 64, it treeifies into a balanced Red-Black tree so worst-case lookup drops from O(n) to O(log n). When size exceeds capacity * 0.75, the table doubles and rehashes.",
    followUps: [
      "Why must mutable objects generally be avoided as HashMap keys?",
      "How does ConcurrentHashMap achieve thread safety without locking the entire map?"
    ]
  },
  {
    id: "tech-java-04",
    role: "Backend Developer",
    topic: "Java",
    subtopic: "Concurrency & JMM",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Explain the difference between `volatile` and `synchronized` in Java, and how the Java Memory Model guarantees visibility and ordering.",
    expectedConcepts: [
      "Visibility vs Atomicity and Mutual Exclusion",
      "Memory barriers / happens-before guarantee",
      "Instruction reordering prevention",
      "Atomic classes (AtomicInteger CAS) alternative"
    ],
    sampleAnswer: "volatile guarantees cross-thread visibility and prevents instruction reordering using CPU memory barriers (happens-before relationship), but it does NOT make compound operations like count++ atomic. synchronized provides both visibility and mutual exclusion (monitor lock), ensuring only one thread executes a critical section at a time. For lock-free atomic counters, AtomicInteger uses Compare-And-Swap (CAS) hardware instructions.",
    followUps: [
      "Why is double-checked locking broken in Java without volatile?",
      "What are Java 21 Virtual Threads and when do they outperform platform thread pools?"
    ]
  },
  {
    id: "tech-java-05",
    role: "Software Engineer",
    topic: "OOP",
    subtopic: "Abstraction & Encapsulation",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "What is the difference between Abstraction and Encapsulation in Object-Oriented Programming, and how do SOLID principles reinforce them?",
    expectedConcepts: [
      "Hiding internal complexity (Abstraction) vs bundling/restricting data access (Encapsulation)",
      "Interfaces / abstract classes vs private fields & invariant validation",
      "Single Responsibility & Dependency Inversion"
    ],
    sampleAnswer: "Abstraction hides implementation complexity and exposes only the essential contract (e.g., an interface PaymentGateway with a pay() method). Encapsulation bundles state and behavior together while restricting direct external mutation (e.g., private balance field updated only via validated deposit/withdraw methods). Together with SOLID principles like Dependency Inversion, they keep modules loosely coupled and easy to refactor.",
    followUps: [
      "When should you prefer composition over inheritance?",
      "What is the Liskov Substitution Principle with a counter-example?"
    ]
  },
  {
    id: "tech-java-06",
    role: "Backend Developer",
    topic: "Java",
    subtopic: "JVM & Garbage Collection",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "How does JVM generational garbage collection work (Young Gen, Old Gen, G1GC), and how do you diagnose a memory leak in production?",
    expectedConcepts: [
      "Eden, Survivor S0/S1, and Old/Tenured generation",
      "Minor GC vs Major/Full GC and Stop-The-World pauses",
      "G1GC region-based collection",
      "Heap dumps (jmap), Eclipse MAT, GC logs"
    ],
    sampleAnswer: "Because most objects die young, the JVM splits the heap into Young Generation (Eden + two Survivor spaces) and Old Generation. Minor GCs copy live objects between survivor spaces and promote long-lived objects to Old Gen. G1GC divides the heap into equal regions and collects garbage-first regions to meet pause-time targets. To diagnose leaks, capture GC logs and a heap dump via jmap, then inspect retained GC roots (static collections, unclosed streams, ThreadLocals) in Eclipse MAT.",
    followUps: [
      "How can ThreadLocal variables cause memory leaks in thread pools?",
      "What are the trade-offs between G1GC and ZGC?"
    ]
  },

  // ================= TECHNICAL: JAVASCRIPT & TYPESCRIPT =================
  {
    id: "tech-js-01",
    role: "Frontend Developer",
    topic: "JavaScript",
    subtopic: "Event Loop",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does the JavaScript event loop handle Microtasks versus Macrotasks? Walk me through what happens when a Promise, setTimeout, and synchronous code execute together.",
    expectedConcepts: [
      "Call stack execution",
      "Microtask queue (Promises, queueMicrotask, MutationObserver)",
      "Macrotask queue (setTimeout, setInterval, I/O)",
      "Microtask queue drain after every call stack frame / before next macrotask"
    ],
    sampleAnswer: "JavaScript is single-threaded. Synchronous code runs immediately on the Call Stack. When asynchronous tasks are initiated, their callbacks are delegated to web APIs and queued upon completion. Microtasks (Promise.then, queueMicrotask) have higher priority than Macrotasks (setTimeout, setInterval, setImmediate). Once the Call Stack is empty, the Event Loop executes and completely drains the entire Microtask queue (including any microtasks queued during that drain) before pulling the next single task from the Macrotask queue and triggering a browser render.",
    followUps: [
      "What happens if a microtask recursively enqueues another microtask?",
      "How does requestAnimationFrame fit into this rendering and event loop lifecycle?"
    ]
  },
  {
    id: "tech-js-02",
    role: "Frontend Developer",
    topic: "JavaScript",
    subtopic: "Closures & Memory",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "What is a closure in JavaScript, and how can improper closure usage lead to memory leaks in Single Page Applications?",
    expectedConcepts: [
      "Lexical environment preserved after outer function returns",
      "Data privacy, currying, and factory functions",
      "Retained heap references via timers, event listeners, or detached DOM nodes",
      "Cleanup via removeEventListener / clearInterval"
    ],
    sampleAnswer: "A closure is a function paired with references to its surrounding lexical scope, allowing inner functions to access outer variables even after the outer function has returned. While useful for encapsulation, debouncing, and hooks, closures can cause memory leaks if registered on global event listeners or setInterval timers that retain references to large objects or detached DOM elements. Always remove listeners and clear timers on component unmount.",
    followUps: [
      "Explain why `var` inside a `for` loop with `setTimeout` behaves differently from `let`.",
      "How does WeakMap help prevent memory leaks when caching object metadata?"
    ]
  },
  {
    id: "tech-js-03",
    role: "Full Stack Developer",
    topic: "JavaScript",
    subtopic: "Async Patterns",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Compare Promise.all, Promise.allSettled, Promise.race, and Promise.any, and give a real use case for each.",
    expectedConcepts: [
      "Fail-fast Promise.all vs resilient Promise.allSettled",
      "First settled Promise.race vs first fulfilled Promise.any",
      "Parallel I/O error handling"
    ],
    sampleAnswer: "Promise.all runs promises concurrently and rejects immediately if any promise rejects—ideal when all API calls are mandatory. Promise.allSettled waits for every promise to finish and returns each status/value/reason—best for batch jobs or dashboards where partial success is acceptable. Promise.race settles with the very first promise (fulfilled or rejected), useful for request timeouts. Promise.any resolves with the first fulfilled promise and only rejects if all fail, great for multi-CDN failover.",
    followUps: [
      "How would you implement concurrency limiting (e.g., max 5 concurrent fetches) for 100 URLs?",
      "What happens to an unhandled promise rejection in Node.js?"
    ]
  },
  {
    id: "tech-js-04",
    role: "Frontend Developer",
    topic: "JavaScript",
    subtopic: "Prototypes & `this`",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does prototypal inheritance work in JavaScript, and how is `this` bound across regular functions, arrow functions, and `.bind()`?",
    expectedConcepts: [
      "Prototype chain lookup (`__proto__` / `Object.getPrototypeOf`)",
      "Dynamic `this` binding by call-site (method, new, call/apply/bind)",
      "Lexical `this` in arrow functions"
    ],
    sampleAnswer: "Objects in JavaScript inherit properties through a prototype chain: when a property isn't found on an object, the engine walks up Object.getPrototypeOf(obj) until null. For `this`, regular functions bind `this` dynamically based on how they are invoked (receiver object, `new`, or `call`/`apply`/`bind`), whereas arrow functions capture `this` lexically from their enclosing scope and cannot be rebound with `.bind()`.",
    followUps: [
      "What does the `new` keyword do step-by-step under the hood?",
      "Difference between `Object.create(proto)` and ES6 `class` syntax?"
    ]
  },
  {
    id: "tech-ts-01",
    role: "Full Stack Developer",
    topic: "TypeScript",
    subtopic: "Type System",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "What is the difference between `interface` and `type` in TypeScript, and when should you use `unknown` instead of `any`?",
    expectedConcepts: [
      "Declaration merging and object extension with interface vs unions/tuples/mapped types with type",
      "`unknown` enforces type narrowing before use vs `any` disabling type safety",
      "Discriminated unions for safe state modeling"
    ],
    sampleAnswer: "Both `interface` and `type` describe object shapes, but `interface` supports declaration merging and clear class `implements` contracts, while `type` supports unions, intersections, primitives, tuples, and conditional/mapped types. Always prefer `unknown` over `any` for untrusted inputs (like JSON responses) because TypeScript forces runtime type narrowing before accessing properties, preserving type safety.",
    followUps: [
      "How do discriminated unions and exhaustive `never` checks eliminate impossible states?",
      "Explain `Partial<T>`, `Pick<T, K>`, and `Omit<T, K>` utility types."
    ]
  },

  // ================= TECHNICAL: REACT & FRONTEND =================
  {
    id: "tech-react-01",
    role: "Frontend Developer",
    topic: "React",
    subtopic: "Performance & Hooks",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "In a React application with high-frequency updates, how do you prevent unnecessary re-renders, and what are the exact trade-offs of useMemo and useCallback?",
    expectedConcepts: [
      "Virtual DOM reconciliation",
      "Referential equality of props",
      "React.memo, useMemo, useCallback overhead vs benefit",
      "State colocation and component composition patterns"
    ],
    sampleAnswer: "Re-renders in React happen when state or props change. To prevent unnecessary child re-renders, wrap pure components in React.memo combined with useCallback to maintain stable function references and useMemo for expensive derived calculations. However, useMemo/useCallback have a memory and computation overhead because React must allocate closure dependencies and compare array references on every render. If the computation is trivial (e.g., basic filtering of 10 items), useMemo adds more overhead than it saves. Prefer component composition (pushing state down or lifting JSX up as children) before reaching for memoization.",
    followUps: [
      "How does React 18 Concurrent Mode (useTransition, useDeferredValue) change how we handle heavy render loads?",
      "How does the React Compiler (React Forget) automate this memoization?"
    ]
  },
  {
    id: "tech-react-02",
    role: "Frontend Developer",
    topic: "React",
    subtopic: "State Management",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "When would you choose React Context API versus an external state management library like Redux Toolkit or Zustand?",
    expectedConcepts: [
      "Context triggers re-renders in all consumers when value changes",
      "Selector-based subscriptions in Zustand/Redux",
      "Server state caching (TanStack Query) vs client UI state",
      "DevTools, middleware, and scalability"
    ],
    sampleAnswer: "React Context is ideal for low-frequency global values such as theme, locale, or authenticated user profile, because every consumer re-renders whenever the Context value reference changes. For high-frequency or complex client state, libraries like Zustand or Redux Toolkit provide selector-based subscriptions so components only re-render when their specific slice changes, alongside devtools and middleware. For API/server data, use React Query / TanStack Query rather than duplicating server cache in Redux.",
    followUps: [
      "How do you split Contexts (state vs dispatch) to minimize unnecessary re-renders?",
      "How does TanStack Query handle stale-while-revalidate caching?"
    ]
  },
  {
    id: "tech-react-03",
    role: "Frontend Developer",
    topic: "React",
    subtopic: "Reconciliation & Keys",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Why is using array index as a React `key` prop dangerous for dynamic lists, and how does React Fiber use keys during reconciliation?",
    expectedConcepts: [
      "Identity stability across insertions, deletions, and reordering",
      "State/DOM mismatch bug in uncontrolled inputs or animations",
      "Fiber diffing O(n) heuristic"
    ],
    sampleAnswer: "React uses `key` props to match Fiber nodes between renders in O(n) time. If a list is reordered, filtered, or prepended, array indices shift, causing React to reuse the wrong component instance and preserve stale local state (like input text or checkboxes) on the wrong item. Always use a stable unique ID from your data.",
    followUps: [
      "When is using an array index as a key actually safe?",
      "How can changing a component's `key` intentionally reset its state?"
    ]
  },
  {
    id: "tech-react-04",
    role: "Frontend Developer",
    topic: "React",
    subtopic: "useEffect & Lifecycle",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "What common bugs happen inside `useEffect` (stale closures, race conditions, infinite loops), and how do you fix each of them?",
    expectedConcepts: [
      "Cleanup functions and AbortController for race conditions",
      "Exhaustive dependency array and functional state updates",
      "Avoiding derived state inside useEffect"
    ],
    sampleAnswer: "Three classic useEffect bugs: (1) Race conditions when rapid state changes trigger overlapping fetches—fix using an AbortController or an `ignore` boolean flag in the cleanup function; (2) Stale closures when dependencies are omitted—fix by declaring all reactive values in the dependency array or using functional state updates `setCount(c => c + 1)`; (3) Infinite loops when an effect updates a state/object recreated every render—fix by computing derived state directly during render instead of in useEffect.",
    followUps: [
      "Why does React 18 StrictMode run effects twice in development?",
      "When should you use `useLayoutEffect` instead of `useEffect`?"
    ]
  },
  {
    id: "tech-web-01",
    role: "Frontend Developer",
    topic: "Web Security & Performance",
    subtopic: "Browser Security",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Compare XSS and CSRF attacks in web applications, and explain how HttpOnly cookies, SameSite, and CSP mitigate them.",
    expectedConcepts: [
      "XSS (malicious script injection) vs CSRF (unauthorized cross-origin state-changing request)",
      "Content-Security-Policy (CSP) and output escaping for XSS",
      "HttpOnly prevents JS token theft; SameSite=Lax/Strict + CSRF tokens prevent CSRF"
    ],
    sampleAnswer: "XSS injects malicious JavaScript into a page to steal data or act as the user; mitigate with contextual output escaping, avoiding raw HTML injection, strict Content-Security-Policy (CSP), and storing session tokens in HttpOnly cookies. CSRF tricks an authenticated user's browser into sending unintended requests to another site; mitigate using SameSite=Lax/Strict cookies, anti-CSRF tokens, and checking Origin/Referer headers.",
    followUps: [
      "Compare storing JWTs in localStorage versus HttpOnly cookies.",
      "What are Core Web Vitals (LCP, INP, CLS) and how do you optimize each?"
    ]
  },

  // ================= TECHNICAL: DBMS & SQL =================
  {
    id: "tech-backend-01",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "Indexing & Performance",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Explain how B-Tree indexes work in relational databases like PostgreSQL/MySQL. Why might a query with `SELECT * WHERE age > 25 AND city = 'NY'` fail to use a composite index on `(age, city)` efficiently?",
    expectedConcepts: [
      "B-Tree / B+Tree structure (root, internal branch, leaf nodes)",
      "Composite index column ordering (Leftmost prefix rule)",
      "Range predicate stopping multi-column index scan efficiency",
      "Index scan vs Index seek"
    ],
    sampleAnswer: "B-Trees organize keys in sorted order across balanced tree pages. In a composite index on (age, city), data is sorted primarily by `age`, and only secondarily by `city` within matching `age` values. When a range condition like `age > 25` is evaluated, the database engine can seek to age=25, but because all rows after 25 have varying ages, the secondary ordering on `city` cannot be leveraged for direct seeks. To optimize this, the index should be ordered as `(city, age)`—equality columns first, range columns last.",
    followUps: [
      "What is a covering index and how does index-only scan avoid heap lookups?",
      "How do clustered indexes differ between InnoDB and PostgreSQL heap tables?"
    ]
  },
  {
    id: "tech-db-02",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "Normalization",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "What are 1NF, 2NF, and 3NF in database normalization, and when would you intentionally denormalize a schema?",
    expectedConcepts: [
      "1NF atomic values, 2NF no partial dependency, 3NF no transitive dependency",
      "Eliminating insertion, update, and deletion anomalies",
      "Denormalization for read-heavy analytics, feeds, and reducing expensive JOINs"
    ],
    sampleAnswer: "1NF requires atomic column values with no repeating groups; 2NF removes partial dependencies on part of a composite primary key; 3NF eliminates transitive dependencies between non-key attributes. Normalization prevents update, insert, and delete anomalies. In production, we intentionally denormalize (e.g., caching order_total or author_name on posts) for read-heavy workloads or analytical reporting where multi-table JOINs become a latency bottleneck.",
    followUps: [
      "What is Boyce-Codd Normal Form (BCNF) and how does it differ from 3NF?",
      "How do you keep denormalized columns consistent on writes?"
    ]
  },
  {
    id: "tech-db-03",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "ACID & Isolation Levels",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Explain the ACID properties and compare SQL transaction isolation levels (Read Committed, Repeatable Read, Serializable) and the anomalies each prevents.",
    expectedConcepts: [
      "Atomicity, Consistency, Isolation, Durability (WAL / undo-redo logs)",
      "Dirty reads, Non-repeatable reads, Phantom reads",
      "MVCC in PostgreSQL / InnoDB gap locks"
    ],
    sampleAnswer: "ACID ensures transactions are all-or-nothing (Atomicity), uphold constraints (Consistency), run without corrupting concurrent transactions (Isolation), and survive crashes via Write-Ahead Logging (Durability). Read Committed prevents dirty reads; Repeatable Read prevents non-repeatable reads (and phantom reads in InnoDB via gap locks / PostgreSQL via MVCC snapshots); Serializable prevents all concurrency anomalies at the cost of serialization retries or locking overhead.",
    followUps: [
      "How does Multi-Version Concurrency Control (MVCC) allow readers not to block writers?",
      "What is a database deadlock and how does the engine resolve it?"
    ]
  },
  {
    id: "tech-db-04",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "SQL Queries & Joins",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Explain the difference between INNER JOIN, LEFT JOIN, and correlated vs non-correlated subqueries, and how window functions like `ROW_NUMBER()` and `RANK()` work.",
    expectedConcepts: [
      "INNER vs LEFT OUTER JOIN null preservation",
      "Correlated subquery N-row re-execution vs JOIN/CTE optimization",
      "Window functions (OVER, PARTITION BY, ORDER BY) without collapsing rows"
    ],
    sampleAnswer: "INNER JOIN returns only matching rows across tables, whereas LEFT JOIN preserves all rows from the left table with NULLs for unmatched right columns. A correlated subquery references columns from the outer query and can run once per outer row, often slower than rewriting as a JOIN or CTE. Window functions like ROW_NUMBER(), RANK(), and DENSE_RANK() compute rankings or running aggregates over a PARTITION BY window while keeping individual detail rows intact.",
    followUps: [
      "Write a SQL query to find the second-highest salary per department.",
      "What is the difference between `WHERE` and `HAVING`?"
    ]
  },
  {
    id: "tech-db-05",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "Concurrency & Locking",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Compare Optimistic Concurrency Control (OCC) and Pessimistic Locking (`SELECT ... FOR UPDATE`). Which one fits an e-commerce inventory checkout system?",
    expectedConcepts: [
      "Row-level exclusive locks upfront vs version/timestamp check on UPDATE",
      "Contention level and retry logic",
      "Atomic conditional update (`UPDATE stock = stock - 1 WHERE stock > 0`)"
    ],
    sampleAnswer: "Pessimistic locking acquires an exclusive row lock (`SELECT ... FOR UPDATE`) before modifying data, guaranteeing no concurrent overwrite at the cost of lock waiting and deadlock risk—best under heavy write contention on the same row (like flash-sale inventory). Optimistic locking reads a version column and updates with `WHERE version = v`, retrying if affected rows = 0—ideal when conflicts are rare. For inventory, an atomic `UPDATE items SET stock = stock - 1 WHERE id = ? AND stock >= 1` is even faster.",
    followUps: [
      "How does `SKIP LOCKED` help build reliable job queues in SQL databases?",
      "What happens if a client holds a database transaction open across an external HTTP call?"
    ]
  },
  {
    id: "tech-db-06",
    role: "Full Stack Developer",
    topic: "DBMS & SQL",
    subtopic: "SQL vs NoSQL",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "When should you choose a relational database (MySQL/PostgreSQL) over a NoSQL database (MongoDB/DynamoDB), and vice versa?",
    expectedConcepts: [
      "Structured relational integrity, complex JOINs, ACID transactions",
      "Flexible/evolving schemas, high write-throughput, horizontal key-value/document sharding",
      "Hybrid architectures"
    ],
    sampleAnswer: "Choose relational SQL (PostgreSQL/MySQL) when your domain has well-defined relationships, requires multi-table JOINs, strict foreign-key integrity, and multi-row ACID transactions (banking, orders, booking platforms). Choose NoSQL (DynamoDB, MongoDB, Cassandra) for massive horizontal write scale, simple key-value or document access patterns, time-series ingestion, or rapidly evolving semi-structured payloads.",
    followUps: [
      "How do PostgreSQL JSONB and MySQL JSON columns bridge relational and document needs?",
      "Explain the CAP theorem and how it applies to distributed databases."
    ]
  },
  {
    id: "tech-db-07",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "Sharding & Replication",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Explain the difference between vertical partitioning, horizontal sharding, and read replicas in relational databases. What happens when a shard key causes hotspotting?",
    expectedConcepts: [
      "Read replicas scale reads with replication lag caveats",
      "Horizontal sharding splits rows across nodes by shard key",
      "Consistent hashing & composite shard keys to avoid hot shards"
    ],
    sampleAnswer: "Read replicas asynchronously copy writes from the primary to offload read traffic, introducing slight eventual consistency lag. Vertical partitioning splits wide tables by columns, whereas horizontal sharding splits rows across independent database servers using a shard key. Choosing a monotonic key like `created_at` or a celebrity `tenant_id` creates hot shards; mitigate by using hash-based sharding (consistent hashing) or salting hot keys.",
    followUps: [
      "Why are cross-shard JOINs and distributed foreign keys avoided in sharded systems?",
      "How do you handle read-your-own-writes consistency with read replicas?"
    ]
  },

  // ================= TECHNICAL: NODE.JS & BACKEND APIs =================
  {
    id: "tech-node-01",
    role: "Full Stack Developer",
    topic: "Node.js",
    subtopic: "Architecture & Event Loop",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does Node.js handle thousands of concurrent requests with a single-threaded event loop, and when does Node.js struggle?",
    expectedConcepts: [
      "libuv non-blocking I/O and OS epoll/kqueue + worker thread pool",
      "CPU-bound tasks blocking the event loop",
      "Mitigation via Worker Threads, clustering, or message queues"
    ],
    sampleAnswer: "Node.js uses libuv to offload asynchronous I/O (network sockets, timers) to OS non-blocking primitives (epoll/kqueue) and uses a small thread pool for file I/O, DNS, and crypto. While awaiting I/O, the single JS thread continues serving other requests. However, CPU-heavy work (image resizing, synchronous crypto, huge JSON parsing) blocks the event loop for all users; offload those to Worker Threads, child processes, or background queue workers.",
    followUps: [
      "Difference between `process.nextTick()` and `setImmediate()` in Node.js?",
      "How do Streams and backpressure prevent out-of-memory crashes on large file uploads?"
    ]
  },
  {
    id: "tech-node-02",
    role: "Backend Developer",
    topic: "Backend & APIs",
    subtopic: "Authentication & JWT",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does JWT authentication work, what are its security pitfalls (like token revocation), and how do access + refresh tokens solve them?",
    expectedConcepts: [
      "Header.Payload.Signature (HMAC/RSA) — signed, not encrypted",
      "Stateless verification vs inability to immediately revoke",
      "Short-lived access token + revocable refresh token rotation"
    ],
    sampleAnswer: "A JWT consists of a Base64Url-encoded Header, Payload (claims like sub and exp), and cryptographic Signature. Anyone can decode the payload, so never store secrets inside it. Because JWTs are stateless, revoking a compromised token before expiry is hard. Best practice is issuing a short-lived access token (5–15 min) paired with an HttpOnly, database-backed refresh token that supports rotation and immediate revocation on logout.",
    followUps: [
      "Why must password hashing use bcrypt or Argon2 instead of SHA-256?",
      "What is OAuth 2.0 Authorization Code Flow with PKCE?"
    ]
  },
  {
    id: "tech-node-03",
    role: "Backend Developer",
    topic: "Backend & APIs",
    subtopic: "REST & Pagination",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Compare Offset-based pagination (`LIMIT/OFFSET`) versus Cursor-based (keyset) pagination in REST APIs and SQL databases.",
    expectedConcepts: [
      "OFFSET scans and discards N rows -> O(N) degradation on deep pages",
      "Duplicate/skipped items when rows are inserted during paging",
      "Cursor/keyset pagination (`WHERE id < cursor ORDER BY id DESC LIMIT k`) stays O(log N)"
    ],
    sampleAnswer: "Offset pagination (`LIMIT 20 OFFSET 10000`) forces the database to scan and discard 10,000 rows, slowing down on deep pages, and causes duplicate or missed records if new rows are inserted while paging. Cursor (keyset) pagination passes the last seen sorted key (`WHERE (created_at, id) < (?, ?) LIMIT 20`), using the index directly in O(log N) time with consistent results—though it does not support arbitrary page jumping.",
    followUps: [
      "What HTTP status codes distinguish 400, 401, 403, 404, 409, and 429?",
      "How do you design idempotent POST/PUT endpoints?"
    ]
  },

  // ================= TECHNICAL: SYSTEM DESIGN =================
  {
    id: "tech-sysdesign-01",
    role: "Full Stack Developer",
    topic: "System Design",
    subtopic: "Scalability & Caching",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Design a high-throughput URL shortening service (like Bitly) handling 100M new URLs/month and 10B reads/month. How do you handle ID generation, collisions, and caching?",
    expectedConcepts: [
      "Base62 encoding of 64-bit integer IDs (Snowflake or DB auto-increment range)",
      "Read-heavy caching strategy (Redis LRU cache with 80/20 rule)",
      "Database selection (NoSQL key-value / relational with partitioning)",
      "Handling race conditions and distributed counters"
    ],
    sampleAnswer: "With 10B reads vs 100M writes (100:1 read-to-write ratio), caching is critical. For unique ID generation, we use a distributed ID generator (like Twitter Snowflake or pre-allocated range coordination in Zookeeper) to get a 64-bit counter, then encode it to Base62 (A-Z, a-z, 0-9) yielding 6-7 character hashes without collisions. We store mappings in Cassandra or DynamoDB with `short_key` as primary partition key. Redis clusters with LRU eviction cache top 20% URLs serving 80% traffic with sub-millisecond latency. Rate limiters and CDN edge caches sit in front.",
    followUps: [
      "How do you handle custom alias collisions gracefully?",
      "How do you purge expired links without causing read spikes or locking tables?"
    ]
  },
  {
    id: "tech-sysdesign-02",
    role: "Backend Developer",
    topic: "System Design",
    subtopic: "Caching Failures",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "How do you prevent Cache Avalanche, Cache Stampede (Thundering Herd), and Cache Penetration in a distributed Redis caching layer?",
    expectedConcepts: [
      "Random TTL jitter to prevent mass simultaneous expiration (Avalanche)",
      "Distributed mutex / single-flight coalescing on cache miss (Stampede)",
      "Bloom filter + short-TTL null tombstones for non-existent keys (Penetration)"
    ],
    sampleAnswer: "To stop Cache Avalanche (many keys expiring at once), add random jitter to TTLs and keep Redis clustered with replication. To stop Cache Stampede (thousands of concurrent requests missing a hot key), use single-flight request coalescing or a distributed lock so only one worker queries the DB and refreshes the cache. To stop Cache Penetration (queries for IDs that don't exist in DB), place a Bloom filter in front or cache empty null markers with a short TTL.",
    followUps: [
      "Compare Cache-Aside, Write-Through, and Write-Behind caching strategies.",
      "How do you avoid stale cache reads during concurrent DB updates?"
    ]
  },
  {
    id: "tech-sysdesign-03",
    role: "Full Stack Developer",
    topic: "System Design",
    subtopic: "Rate Limiting",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Design a distributed API rate limiter supporting 50,000 requests/sec. Compare Token Bucket, Sliding Window Log, and Sliding Window Counter algorithms.",
    expectedConcepts: [
      "Token Bucket allows controlled bursts vs Fixed Window boundary spike",
      "Sliding Window Counter accuracy with O(1) memory",
      "Atomic Redis Lua scripts to avoid race conditions",
      "HTTP 429 + Retry-After headers"
    ],
    sampleAnswer: "Token Bucket refills tokens at a steady rate up to a max capacity, smoothly allowing short bursts while enforcing average throughput. Sliding Window Counter combines weighted counts from the previous and current fixed windows to achieve high accuracy with O(1) Redis memory per user. In a distributed setup, execute check-and-decrement atomically inside a Redis Lua script so concurrent API gateways don't race, and return HTTP 429 with Retry-After headers.",
    followUps: [
      "What happens if Redis becomes unavailable—should the rate limiter fail-open or fail-closed?",
      "How would you rate-limit by user ID vs IP address behind a CDN?"
    ]
  },
  {
    id: "tech-sysdesign-04",
    role: "Backend Developer",
    topic: "System Design",
    subtopic: "Microservices Consistency",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Compare the Two-Phase Commit (2PC) protocol with the Saga pattern for distributed transactions across microservices.",
    expectedConcepts: [
      "2PC strong consistency vs blocking coordinator & low availability",
      "Saga eventual consistency via local transactions + compensating actions",
      "Orchestration vs Choreography & Transactional Outbox pattern"
    ],
    sampleAnswer: "2PC coordinates prepare and commit phases across participants for atomic consistency, but locks database resources while waiting and stalls if the coordinator crashes—hurting microservice availability. The Saga pattern achieves eventual consistency by executing local transactions sequentially and triggering compensating undo transactions on failure, coordinated either via events (Choreography) or a central orchestrator (like Temporal), backed by the Transactional Outbox pattern to avoid dual-write bugs.",
    followUps: [
      "How does the Transactional Outbox pattern work with Debezium/Kafka?",
      "Why must compensating actions in a Saga be idempotent?"
    ]
  },
  {
    id: "tech-sysdesign-05",
    role: "Full Stack Developer",
    topic: "System Design",
    subtopic: "Real-Time Communication",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Compare Short Polling, Long Polling, Server-Sent Events (SSE), and WebSockets. How do you scale WebSockets horizontally across multiple servers?",
    expectedConcepts: [
      "Unidirectional SSE over HTTP vs full-duplex WebSockets",
      "Sticky sessions or stateless edge termination",
      "Redis Pub/Sub or Kafka fan-out across WebSocket server nodes"
    ],
    sampleAnswer: "Short polling wastes bandwidth with frequent empty responses; Long polling holds HTTP requests until data arrives. SSE provides lightweight unidirectional server-to-client streaming over standard HTTP (ideal for AI token streaming and notifications). WebSockets provide full-duplex low-latency binary/text channels (chat, multiplayer). To scale WebSockets horizontally, terminate connections across nodes and use a Redis Pub/Sub or Kafka message bus so messages sent to user B on Node 2 are routed from Node 1.",
    followUps: [
      "Why do SSE streams work smoothly over HTTP/2 multiplexing?",
      "How do you handle heartbeat pings and reconnect backoff?"
    ]
  },
  {
    id: "tech-sysdesign-06",
    role: "Backend Developer",
    topic: "System Design",
    subtopic: "Message Queues & Kafka",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "When should you use a Message Queue (RabbitMQ/SQS) versus an Event Streaming Log (Apache Kafka), and how do you guarantee at-least-once processing safely?",
    expectedConcepts: [
      "Point-to-point competing consumers (SQS/RabbitMQ) vs append-only partitioned log with replay (Kafka)",
      "Consumer groups and partition ordering",
      "Idempotent consumers + Dead-Letter Queues (DLQ)"
    ],
    sampleAnswer: "Use traditional queues (SQS/RabbitMQ) for background task distribution where messages are deleted once acknowledged. Use Kafka when you need high-throughput event streaming, multiple independent consumer groups reading the same events, strict per-partition ordering, and time-based replay. To support at-least-once delivery safely, make consumers idempotent (deduplicating by message_id) and route poison messages to a Dead-Letter Queue (DLQ) after max retries.",
    followUps: [
      "Why can't you scale Kafka consumers beyond the number of partitions in a topic?",
      "How does Kafka guarantee ordering only within a single partition?"
    ]
  },

  // ================= TECHNICAL: DSA & ALGORITHMS =================
  {
    id: "tech-dsa-01",
    role: "Software Engineer",
    topic: "DSA",
    subtopic: "Graph Traversal",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Compare Breadth-First Search (BFS) and Depth-First Search (DFS) in terms of data structures, time/space complexity, and real-world use cases.",
    expectedConcepts: [
      "Queue (FIFO) for BFS vs Stack/Recursion (LIFO) for DFS",
      "O(V + E) time complexity for both",
      "BFS guarantees shortest path in unweighted graphs; DFS suits topological sort & cycle detection"
    ],
    sampleAnswer: "Both BFS and DFS visit every reachable vertex and edge in O(V + E) time. BFS uses a FIFO queue (O(width) space) and explores level-by-level, guaranteeing the shortest path in unweighted graphs (e.g., social network degrees of separation). DFS uses a recursion/LIFO stack (O(height) space) and excels at backtracking, cycle detection, connected components, and topological sorting.",
    followUps: [
      "How do you find the shortest path when edges have positive weights instead of unweighted edges?",
      "How does bidirectional BFS reduce search space?"
    ]
  },
  {
    id: "tech-dsa-02",
    role: "Software Engineer",
    topic: "DSA",
    subtopic: "Heaps & Priority Queues",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does a Binary Heap work under the hood, and how would you find the Top-K most frequent elements in a stream of 10 million events?",
    expectedConcepts: [
      "Complete binary tree stored in contiguous array (`2i+1`, `2i+2`)",
      "O(log N) push/pop, O(1) peek, O(N) heapify",
      "Min-heap of size K -> O(N log K) time vs Bucket Sort O(N)"
    ],
    sampleAnswer: "A Binary Heap is a complete binary tree packed into a flat array where parent index i has children at 2i+1 and 2i+2, giving O(log n) insertion/extraction and O(1) min/max peek. To find Top-K frequent elements over N items, count frequencies in a hash map and maintain a min-heap of size K—evicting the smallest count whenever size exceeds K—achieving O(N log K) time and O(N) space (or O(N) time with bucket sort).",
    followUps: [
      "Why is building a heap bottom-up (`heapify`) O(N) instead of O(N log N)?",
      "How would you approximate Top-K heavy hitters with tiny memory using Count-Min Sketch?"
    ]
  },
  {
    id: "tech-dsa-03",
    role: "Software Engineer",
    topic: "DSA",
    subtopic: "Dynamic Programming",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Explain the difference between Memoization (Top-Down) and Tabulation (Bottom-Up) in Dynamic Programming, and when DP applies over Greedy.",
    expectedConcepts: [
      "Overlapping subproblems + Optimal substructure",
      "Top-down recursion + cache vs Bottom-up iterative DP table",
      "Space optimization (1D rolling array) and greedy counter-examples"
    ],
    sampleAnswer: "Dynamic Programming applies when a problem has overlapping subproblems and optimal substructure. Top-down memoization writes natural recursion and caches subproblem results, computing only reachable states but risking stack overflow on deep inputs. Bottom-up tabulation fills an iterative table from base cases upward, avoiding recursion overhead and often allowing O(1)/O(N) space compression. Unlike Greedy (which commits to a local optimum without reconsidering), DP evaluates all choices globally.",
    followUps: [
      "Give an example where Greedy fails for Coin Change and DP succeeds.",
      "How do you reconstruct the actual path/items from a DP table?"
    ]
  },
  {
    id: "tech-dsa-04",
    role: "Software Engineer",
    topic: "DSA",
    subtopic: "Trees & Tries",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "What is a Trie (Prefix Tree), and why is it preferred over a Hash Table for autocomplete search systems?",
    expectedConcepts: [
      "Character-by-character prefix tree with O(L) lookup where L = word length",
      "Prefix range queries (`startsWith`) impossible in O(L) on plain HashMap",
      "Shared prefix memory compression and Radix/Compressed Trie"
    ],
    sampleAnswer: "A Trie stores strings along character edges so words sharing a prefix share the same ancestor path. Lookup and insertion take O(L) time (independent of dictionary size N). Unlike a Hash Table—which can only test exact string equality—a Trie efficiently finds all completions sharing a prefix (`startsWith('int')`), supports lexicographical ordering, and can cache top-K suggestions at each node for instant autocomplete.",
    followUps: [
      "How can you reduce Trie memory footprint using a Compressed Trie (Radix Tree)?",
      "How do you rank autocomplete suggestions by search popularity?"
    ]
  },

  // ================= TECHNICAL: OS, NETWORKING & CLOUD =================
  {
    id: "tech-os-01",
    role: "Software Engineer",
    topic: "OS & Networking",
    subtopic: "Processes vs Threads",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "What is the difference between a Process and a Thread, and what happens during a CPU context switch?",
    expectedConcepts: [
      "Isolated virtual address space per process vs shared heap/code among threads",
      "Per-thread stack and registers",
      "TLB flush / page-table switch makes process context switch heavier than thread switch"
    ],
    sampleAnswer: "A Process is an isolated execution unit with its own virtual memory space, file descriptors, and resources. Threads live inside a process, sharing the heap, code, and open files while maintaining separate stacks, program counters, and CPU registers. During a context switch, the OS saves/restores registers and kernel state; switching processes also requires switching page tables and invalidating TLB caches, making thread context switches significantly lighter.",
    followUps: [
      "What are deadlocks and what are the four Coffman conditions required for a deadlock?",
      "Explain the difference between a Mutex and a Semaphore."
    ]
  },
  {
    id: "tech-net-01",
    role: "Full Stack Developer",
    topic: "OS & Networking",
    subtopic: "HTTP & TLS",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Walk me through everything that happens when a user types `https://example.com` into a browser and presses Enter.",
    expectedConcepts: [
      "DNS lookup (browser/OS/ISP cache -> root/TLD/authoritative)",
      "TCP 3-way handshake (SYN, SYN-ACK, ACK) & TLS 1.3 handshake",
      "HTTP request/response, HTML/CSSOM/DOM parsing, JS execution & render"
    ],
    sampleAnswer: "First, the browser resolves `example.com` to an IP via DNS caches (browser, OS, recursive resolver). Next, it establishes a TCP connection via the 3-way handshake (SYN, SYN-ACK, ACK) and negotiates encrypted keys over TLS 1.3 (verifying the server's X.509 certificate). The browser sends an HTTP/2 GET request; the server responds with HTML, which the browser parses into the DOM and CSSOM, executes JS, builds the render tree, and paints pixels to the screen.",
    followUps: [
      "How does HTTP/2 solve HTTP/1.1 head-of-line blocking, and how does HTTP/3 (QUIC) go further?",
      "What is CORS and why do preflight `OPTIONS` requests happen?"
    ]
  },
  {
    id: "tech-net-02",
    role: "Backend Developer",
    topic: "OS & Networking",
    subtopic: "Load Balancing & Docker",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Compare Layer 4 (Transport) vs Layer 7 (Application) Load Balancing, and explain how Docker containers isolate apps without full VM overhead.",
    expectedConcepts: [
      "L4 routes TCP/UDP packets without inspecting HTTP vs L7 inspects headers/paths/cookies",
      "Docker uses Linux namespaces (isolation) + cgroups (CPU/RAM limits) sharing host kernel",
      "Health checks and zero-downtime rolling deploys"
    ],
    sampleAnswer: "A Layer 4 load balancer forwards raw TCP/UDP connections based on IP and port with minimal latency, whereas a Layer 7 load balancer terminates TLS/HTTP and routes based on URL paths, headers, or cookies (e.g., sending `/api` to backend and `/` to frontend). Docker containers share the host OS kernel while isolating processes via Linux namespaces (PID, network, mount) and enforcing resource quotas via cgroups—booting in milliseconds unlike heavy VMs.",
    followUps: [
      "Compare Round Robin, Least Connections, and Consistent Hashing load-balancing algorithms.",
      "How do readiness probes differ from liveness probes in Kubernetes?"
    ]
  },

  // ================= BEHAVIORAL & STAR =================
  {
    id: "hr-star-01",
    role: "All",
    topic: "Behavioral",
    subtopic: "Conflict Resolution",
    category: "Behavioral",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Tell me about a time when you strongly disagreed with a senior engineer or product manager on a technical or product decision. How did you handle it and what was the outcome?",
    expectedConcepts: [
      "Situation: Clear context and technical disagreement",
      "Task: Your responsibility and objective",
      "Action: Objective data/benchmarks, respectful communication, constructive compromise",
      "Result: Positive project outcome, learnings, and team alignment"
    ],
    sampleAnswer: "At my previous role, our lead wanted to rewrite our core microservice in a new framework two weeks before launch. I was concerned about stability and missing deadline SLAs. I scheduled a 1-on-1, presented benchmark data comparing latency under load, and showed a risk matrix illustrating how the current codebase fulfilled all SLA requirements. I proposed a phased migration for the following quarter instead. We agreed on this plan, shipped on time with 99.99% uptime, and successfully migrated cleanly in Q2 with dedicated test coverage.",
    followUps: [
      "What would you have done if they insisted on proceeding despite your data?",
      "What did you learn about cross-functional communication from that experience?"
    ]
  },
  {
    id: "hr-star-02",
    role: "All",
    topic: "Behavioral",
    subtopic: "Handling Failure",
    category: "Behavioral",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Can you describe a situation where a project you were working on failed or an unexpected critical production bug slipped through your testing? What did you do?",
    expectedConcepts: [
      "Ownership & accountability (no blaming others)",
      "Immediate mitigation & incident response",
      "Blameless post-mortem",
      "Permanent architectural/process fixes implemented"
    ],
    sampleAnswer: "During a major release, an unhandled null pointer exception in our payment webhook handler caused 5% of order confirmations to fail. As soon as PagerDuty alerted, I owned the incident, rolled back the deployment within 8 minutes, and verified transactions were reconciled via manual audit scripts. Afterward, I authored a blameless post-mortem, identified that our staging mock wasn't sending optional customer payload fields, and implemented comprehensive schema validation and end-to-end integration tests that run on every pull request.",
    followUps: [
      "How do you communicate with non-technical stakeholders during an active outage?",
      "How do you balance rapid feature delivery with robust test coverage?"
    ]
  },
  {
    id: "hr-star-03",
    role: "All",
    topic: "Behavioral",
    subtopic: "Tight Deadlines",
    category: "Behavioral",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Tell me about a time you had to deliver a complex feature under a very tight deadline with competing priorities. How did you decide what to cut or defer?",
    expectedConcepts: [
      "Prioritization framework (critical user path vs nice-to-have)",
      "Early stakeholder alignment on trade-offs",
      "Maintaining code quality and shipping iteratively",
      "Quantified delivery result"
    ],
    sampleAnswer: "Two weeks before a major client demo, we discovered our reporting export timed out on large datasets. I broke the work into must-have reliability (async background export + email download link) versus nice-to-have custom PDF styling. I aligned with the PM to ship CSV async exports for the demo and schedule styled PDFs for the following sprint. We delivered on time with zero timeouts, and 100% of client exports succeeded.",
    followUps: [
      "How did you handle any technical debt created during that sprint?",
      "What would you change if you faced the same timeline again?"
    ]
  },
  {
    id: "hr-star-04",
    role: "All",
    topic: "Behavioral",
    subtopic: "Ownership & Initiative",
    category: "Behavioral",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Describe a time you noticed a recurring bottleneck or painful manual process on your team and took initiative to fix it without being asked.",
    expectedConcepts: [
      "Problem identification and impact sizing",
      "Proactive engineering solution",
      "Team adoption and measurable time/error savings"
    ],
    sampleAnswer: "Our team spent ~30 minutes per PR manually debugging flaky environment seed scripts. Without being asked, I built an idempotent database seeder and automated smoke test in GitHub Actions that reset test state in 12 seconds. After demoing it to the team, we adopted it across all repos, cutting PR review wait times by 40%.",
    followUps: [
      "How did you convince teammates to adopt your tooling?",
      "How did you measure whether it actually helped?"
    ]
  },
  {
    id: "hr-star-05",
    role: "All",
    topic: "Behavioral",
    subtopic: "Mentorship & Collaboration",
    category: "Behavioral",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Tell me about a time you mentored a junior teammate or helped unblock someone struggling with a tough technical concept.",
    expectedConcepts: [
      "Empathy and guided questioning instead of just taking over",
      "Pairing, code review feedback, or documentation",
      "Growth of the teammate and project outcome"
    ],
    sampleAnswer: "A new teammate struggled with async race conditions in React state updates and felt blocked before their sprint demo. Instead of rewriting their PR, I paired with them for 45 minutes, walked through the component lifecycle using React DevTools, and helped them implement an AbortController cleanup pattern. They completed the remaining features independently and later documented the pattern for onboarding.",
    followUps: [
      "How do you deliver critical code review feedback constructively?",
      "What did you learn about your own communication style?"
    ]
  },
  {
    id: "hr-star-06",
    role: "All",
    topic: "Behavioral",
    subtopic: "Ambiguity",
    category: "Behavioral",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Describe a project where the requirements were vague or kept changing mid-way. How did you bring clarity and keep engineering momentum?",
    expectedConcepts: [
      "Breaking down ambiguity via prototypes, RFCs, or user interviews",
      "Decoupling stable core architecture from volatile UI/business rules",
      "Iterative milestones and fast feedback loops"
    ],
    sampleAnswer: "When asked to build an analytics dashboard with undefined KPIs, I drafted a 1-page RFC with three concrete wireframe options and sample metrics, then reviewed it with stakeholders in 48 hours. I designed a flexible JSON-backed aggregation schema so new metrics wouldn't require migrations. Early weekly demos locked requirements down quickly, and we launched two weeks ahead of target.",
    followUps: [
      "How do you prevent scope creep while staying agile?",
      "When do you push back on a requirement change?"
    ]
  },

  // ================= HR & CULTURAL FIT =================
  {
    id: "hr-general-01",
    role: "All",
    topic: "HR",
    subtopic: "Introduction",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Walk me through your background and what motivated you to pursue this specific engineering role.",
    expectedConcepts: [
      "Concise professional summary (past, present, future)",
      "Key technical highlights and domain passion",
      "Clear alignment with the company and role mission"
    ],
    sampleAnswer: "I am a full-stack engineer with strong background in building scalable web applications and distributed systems using React, Node.js, and cloud infrastructure. Most recently, I led development of high-concurrency microservices and real-time dashboard systems. I am excited about this role because your team tackles challenging scaling problems at the intersection of AI and user productivity, where my strengths in performance optimization and product-focused engineering can create immediate impact.",
    followUps: [
      "Where do you see your technical trajectory evolving over the next 2 to 3 years?",
      "What types of engineering cultures do you thrive in best?"
    ]
  },
  {
    id: "hr-general-02",
    role: "All",
    topic: "HR",
    subtopic: "Strengths & Growth",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "What do you consider your greatest engineering strength, and what is one technical or soft-skill area you are actively working to improve?",
    expectedConcepts: [
      "Authentic strength backed by concrete example",
      "Genuine growth area (not a disguised humblebrag)",
      "Active concrete steps being taken to improve"
    ],
    sampleAnswer: "My strongest skill is systematic debugging and performance profiling—tracing bottlenecks across frontend rendering, API latency, and SQL query plans end-to-end. An area I'm actively improving is estimating cross-team project dependencies earlier; I now maintain explicit milestone checklists and buffer time for integration testing before committing dates.",
    followUps: [
      "How has your greatest strength helped a recent project succeed?",
      "How do you seek feedback from peers and managers?"
    ]
  },
  {
    id: "hr-general-03",
    role: "All",
    topic: "HR",
    subtopic: "Proudest Project",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Tell me about the technical project you are most proud of. What architectural trade-offs did you make and why?",
    expectedConcepts: [
      "Clear problem and personal ownership",
      "Concrete architecture & database/API choices",
      "Why alternatives were rejected (trade-offs) and measurable outcome"
    ],
    sampleAnswer: "I built an AI Interview Coach platform with a React frontend, Node/Express REST API, and relational MySQL/PostgreSQL persistence across 9 normalized tables. A key trade-off was designing a dual AI evaluation layer that calls Gemini when configured and falls back to deterministic relevance/contradiction scoring offline so interviews remain responsive with zero downtime.",
    followUps: [
      "If you had to scale this project to 100x traffic tomorrow, what would break first?",
      "What would you redesign differently knowing what you know now?"
    ]
  },
  {
    id: "hr-general-04",
    role: "All",
    topic: "HR",
    subtopic: "Learning & Growth",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "How do you stay up to date with rapidly evolving technologies, and tell me about a complex technology you had to learn quickly on the job.",
    expectedConcepts: [
      "Structured learning loop (docs, building small prototypes, reading post-mortems)",
      "Recent concrete example of learning and applying a new tool/framework",
      "Pragmatism: evaluating hype vs production fit"
    ],
    sampleAnswer: "I learn best by reading official documentation and building small end-to-end prototypes rather than just watching tutorials. Recently, I needed to optimize slow PostgreSQL/MySQL queries in production, so I studied EXPLAIN ANALYZE execution plans and composite B-Tree indexing, built benchmark scripts on realistic data volumes, and cut p95 query latency from 420ms to 18ms.",
    followUps: [
      "How do you decide whether a new framework is ready for production?",
      "What recent engineering article or concept excited you most?"
    ]
  },
  {
    id: "hr-general-05",
    role: "All",
    topic: "HR",
    subtopic: "Culture & Teamwork",
    category: "HR",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "What kind of engineering team culture brings out your best work, and how do you handle receiving tough feedback during code reviews?",
    expectedConcepts: [
      "Psychological safety, high ownership, blameless learning",
      "Separating ego from code during reviews",
      "Asking clarifying questions and iterating quickly"
    ],
    sampleAnswer: "I thrive in cultures with high ownership, clear engineering standards, and blameless curiosity—where people care deeply about users and aren't afraid to ask questions. During code reviews, I view critique as feedback on the code, not on me personally: I ask clarifying questions if a suggestion is unclear, benchmark alternatives objectively, and appreciate reviewers who catch edge cases early.",
    followUps: [
      "What questions do you have for us about our engineering team?",
      "What makes a code review culture toxic vs constructive?"
    ]
  },
  {
    id: "hr-star-07",
    role: "All",
    topic: "Behavioral",
    subtopic: "Teamwork & Communication",
    category: "Behavioral",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Tell me about a time you collaborated closely with a designer or product manager to ship a user-facing feature. How did you align on edge cases?",
    expectedConcepts: [
      "Clear cross-functional communication",
      "Translating design/product intent into technical constraints",
      "Smooth delivery and measurable user improvement"
    ],
    sampleAnswer: "When building a live coding editor with our designer, loading states and error messages weren't specified for slow networks. I sketched three lightweight inline error states, reviewed them in a quick 15-minute sync, and implemented optimistic UI feedback. We shipped on schedule and support tickets around submission timeouts dropped to zero.",
    followUps: [
      "How do you push back diplomatically when a design adds heavy engineering complexity?",
      "What tools or rituals keep cross-functional teams aligned?"
    ]
  },
  {
    id: "hr-star-08",
    role: "All",
    topic: "Behavioral",
    subtopic: "Adaptability",
    category: "Behavioral",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Describe a time you had to quickly pick up an unfamiliar codebase or tool to fix an urgent issue.",
    expectedConcepts: [
      "Systematic exploration (tests, entry points, logs)",
      "Fast root-cause isolation",
      "Documenting findings for the team"
    ],
    sampleAnswer: "In my first week on a new service, an authentication webhook started returning 500s. I read the route middleware, added structured logging around token verification, and traced it to a missing URL-encoding step on base64 claims. I shipped the fix with a regression test in two hours and updated the onboarding README.",
    followUps: [
      "What is your checklist when onboarding onto a large legacy repository?",
      "How do you balance speed vs thoroughness during an urgent fix?"
    ]
  },
  {
    id: "hr-star-09",
    role: "All",
    topic: "Behavioral",
    subtopic: "Technical Leadership",
    category: "Behavioral",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Tell me about a high-stakes architectural decision you championed that faced initial resistance from stakeholders. How did you build consensus and measure success?",
    expectedConcepts: [
      "Quantified problem framing and RFC/prototype",
      "Addressing stakeholder concerns objectively",
      "Post-launch metrics proving the architecture paid off"
    ],
    sampleAnswer: "Our API monolith suffered cascading timeouts during traffic spikes. I proposed decoupling heavy PDF/AI processing behind an async worker queue, which leadership initially worried would delay roadmap features. I ran a 2-day proof-of-concept showing p99 latency dropping from 4.2s to 190ms, got buy-in for a 1-week migration, and reduced 5xx errors by 98%.",
    followUps: [
      "What would you have done if your prototype hadn't shown clear gains?",
      "How do you prevent over-engineering when advocating for architectural changes?"
    ]
  },
  {
    id: "hr-star-10",
    role: "All",
    topic: "Behavioral",
    subtopic: "Customer Obsession",
    category: "Behavioral",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Describe a situation where quantitative metrics looked healthy, yet user feedback showed a bad experience. How did you investigate and resolve it?",
    expectedConcepts: [
      "Looking beyond surface dashboards",
      "Qualitative user session analysis / reproduction",
      "Meaningful product & engineering fix"
    ],
    sampleAnswer: "Our API reported 99.9% 200 OK responses, yet candidates complained that interview evaluations felt inaccurate. Reviewing raw logs revealed our fallback scorer was giving partial credit to off-topic answers, masking user frustration. I added strict relevance/contradiction checks and unit tests on nonsensical inputs, raising user satisfaction scores significantly.",
    followUps: [
      "Which telemetry signals do you track to catch silent quality regressions?",
      "How do you prioritize qualitative bug reports against roadmap features?"
    ]
  },
  {
    id: "hr-general-06",
    role: "All",
    topic: "HR",
    subtopic: "Prioritization & Work Style",
    category: "HR",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How do you manage multiple simultaneous bugs, pull requests, and feature deadlines without burning out or dropping quality?",
    expectedConcepts: [
      "Impact vs urgency triage",
      "Time-boxing deep work vs review blocks",
      "Proactive expectation setting"
    ],
    sampleAnswer: "I triage tasks every morning by user impact and blocking dependencies—unblocking teammates' PRs and production issues first, then protecting 2-hour deep-work blocks for complex feature work. When scope exceeds capacity, I flag trade-offs to my lead early so we reprioritize deliberately instead of sacrificing test coverage.",
    followUps: [
      "How do you handle sudden context switches during an incident?",
      "What signals tell you a sprint plan is overloaded?"
    ]
  },
  {
    id: "hr-general-07",
    role: "All",
    topic: "HR",
    subtopic: "Decision Making",
    category: "HR",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How do you decide when to build a custom solution in-house versus adopting an existing library or managed service?",
    expectedConcepts: [
      "Core differentiator vs commodity infrastructure",
      "Total cost of ownership (maintenance, security patches, lock-in)",
      "Time-to-market and team expertise"
    ],
    sampleAnswer: "I buy or adopt proven open-source/managed tools for commodity capabilities—like auth, Postgres hosting, or PDF parsing—where security maintenance and reliability outweigh customization. I build in-house only when the logic is our core product differentiator or when third-party abstractions create unacceptable performance or vendor lock-in constraints.",
    followUps: [
      "Tell me about a third-party dependency choice you later regretted.",
      "How do you evaluate an open-source package before adding it?"
    ]
  },
  {
    id: "hr-general-08",
    role: "All",
    topic: "HR",
    subtopic: "Ethical Engineering",
    category: "HR",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "What would you do if you discovered a critical security or privacy vulnerability right before a major launch deadline and management wanted to ship anyway?",
    expectedConcepts: [
      "Clear risk quantification (blast radius, compliance, user trust)",
      "Proposing rapid mitigation or feature-flag gating",
      "Professional escalation without compromise on user safety"
    ],
    sampleAnswer: "I would clearly document the exact exploit vector, data exposure risk, and remediation estimate rather than raising a vague objection. Alongside that, I'd propose practical launch options—such as disabling the affected endpoint behind a feature flag or applying a targeted hotfix before release—so leadership can launch safely without exposing user data.",
    followUps: [
      "How do you communicate technical security risks to non-technical executives?",
      "What automated checks prevent similar vulnerabilities from reaching release candidates?"
    ]
  },
  {
    id: "hr-general-09",
    role: "All",
    topic: "HR",
    subtopic: "Long-Term Vision",
    category: "HR",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "When joining a fast-growing engineering team, how do you balance shipping features quickly with paying down technical debt over your first 90 days?",
    expectedConcepts: [
      "Listening and learning existing architecture first",
      "Boy Scout rule (incremental cleanup near touched code)",
      "Linking tech debt refactors to measurable velocity or reliability wins"
    ],
    sampleAnswer: "In the first 30 days I focus on understanding why current trade-offs exist before proposing rewrites. I address small debt incrementally in files I already touch (Boy Scout rule) and reserve larger refactors for areas measurably slowing delivery or causing incidents—framing every refactor proposal around concrete velocity and reliability metrics.",
    followUps: [
      "How do you measure the ROI of refactoring technical debt?",
      "What separates healthy pragmatism from reckless shortcuts?"
    ]
  },
  {
    id: "hr-general-10",
    role: "All",
    topic: "HR",
    subtopic: "Career Goals",
    category: "HR",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Where do you want to grow technically over the next two years, and how does this role fit into that plan?",
    expectedConcepts: [
      "Concrete technical growth areas (system scale, architecture, mentorship)",
      "Alignment with the company's engineering challenges",
      "Focus on delivering measurable impact"
    ],
    sampleAnswer: "Over the next two years, I want to deepen my expertise in distributed backend systems, query performance at scale, and end-to-end product ownership while mentoring newer engineers. This role aligns directly because your stack combines high-throughput data workflows with fast-iterating user features where I can contribute immediately and grow into architectural leadership.",
    followUps: [
      "What kind of mentorship or challenges help you grow fastest?",
      "How do you measure your own growth as an engineer?"
    ]
  },
  {
    id: "hr-general-11",
    role: "All",
    topic: "HR",
    subtopic: "Disagreement & Alignment",
    category: "HR",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Tell me about a time a decision went against your recommendation. How did you respond afterward—did you disagree and commit?",
    expectedConcepts: [
      "Expressing concerns clearly with data before decision",
      "Committing fully to execution once decided (Disagree and Commit)",
      "Supporting the team without passive resistance"
    ],
    sampleAnswer: "I once recommended PostgreSQL over a document store for an analytics feature, presenting relational query benchmarks. Leadership chose the document store to match another team's existing deployment pipeline. Once decided, I committed 100%, designed clean indexing strategies to mitigate aggregation bottlenecks, and helped the team launch smoothly.",
    followUps: [
      "When should an engineer NOT disagree and commit?",
      "What happened later with that architectural choice?"
    ]
  }
];
