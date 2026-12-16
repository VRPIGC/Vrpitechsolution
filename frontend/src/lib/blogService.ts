import { getSql, isDatabaseConfigured } from "@/lib/db";

export type BlogCategory =
  | "AI & Agentic Systems"
  | "Distributed Cloud"
  | "Zero-Trust Security"
  | "Fintech & High-Throughput";

export interface BacklinkItem {
  label: string;
  url: string;
  rel?: "dofollow" | "nofollow" | "sponsored";
}

export interface ArticleSection {
  subheading: string;
  paragraphs: string[];
  image?: string;
  imageCaption?: string;
  imageSize?: "small" | "medium" | "large" | "full";
  imageFit?: "cover" | "contain";
  links?: BacklinkItem[];
  callout?: {
    title: string;
    body: string;
  };
}

export interface BlogSeoMeta {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
}

export interface BlogPost {
  id: string;
  category: BlogCategory | string;
  title: string;
  summary: string;
  readTime: string;
  publishDate: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  metricsHighlight?: string;
  tags: string[];
  image: string;
  featured?: boolean;
  content: {
    lead: string;
    keyTakeaways: string[];
    architectureNote: string;
    conclusion: string;
    seo?: BlogSeoMeta;
  };
  sections?: ArticleSection[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  "AI & Agentic Systems",
  "Distributed Cloud",
  "Zero-Trust Security",
  "Fintech & High-Throughput",
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: "embodied-ai-neuromorphic-2026",
    category: "AI & Agentic Systems",
    featured: true,
    title: "Embodied AI & Neuromorphic Edge Topologies in 2026 Enterprise Deployments",
    summary:
      "How multi-modal foundation models and sub-5ms neuromorphic edge chips are replacing traditional robotic kinematics pipelines across autonomous logistics and manufacturing.",
    readTime: "7 min read",
    publishDate: "OCT 18, 2026",
    author: {
      name: "Dr. Aris Thorne",
      role: "Chief AI Scientist, VRPI Systems",
      avatar: "/images/avatar-1.jpg",
    },
    metricsHighlight: "< 4.2ms Edge Latency • 99.4% Kinematic Accuracy",
    tags: ["Autonomous Systems", "ROS2", "Neuromorphic AI", "TensorRT"],
    image: "/images/it-showcase/ai-robotics.jpg",
    content: {
      lead:
        "The convergence of multi-modal vision-language-action (VLA) models with ultra-low-power neuromorphic processors has breached the latency barrier required for real-time spatial actuation. Systems that previously required multi-server rack computation can now achieve sub-5ms inference directly on autonomous edge nodes.",
      keyTakeaways: [
        "Elimination of cloud round-trip latency through quantized 4-bit edge weights running locally on dedicated NPU hardware.",
        "Deterministic ROS2 micro-kernel scheduling ensuring strict hard-realtime fail-safes during physical obstacle interactions.",
        "Self-calibrating multi-spectral LiDAR and event camera fusion under erratic ambient lighting environments.",
      ],
      architectureNote:
        "Architecture integrates a dual-ring memory fabric: Ring A handles safety-critical kinematics at 1000Hz, while Ring B streams contextual telemetry to central fleet analytics at 20Hz.",
      conclusion:
        "Enterprise industrial operators adopting this pattern observe a 42% decrease in robotic cycle times and zero unscheduled edge halt events across 12-month operational runs.",
    },
    sections: [
      {
        subheading: "1. Overcoming the Edge Round-Trip Latency Barrier",
        paragraphs: [
          "In industrial robotics and high-velocity automation cells, a latency budget exceeding 10 milliseconds between spatial perception and actuation causes kinematic oscillation. Traditional cloud-tethered foundation models, despite their reasoning capacity, fail catastrophically under erratic WAN jitter.",
          "By mapping quantized 4-bit Vision-Language-Action (VLA) weights onto heterogeneous neuromorphic silicon, our architecture achieves deterministic forward passes in 4.2 milliseconds. Sensory inputs from synchronized event cameras stream spikes directly into asynchronous crossbar arrays, eliminating frame-buffering overhead.",
        ],
        callout: {
          title: "Deterministic Constraint",
          body: "All actuation decisions must resolve before the mechanical delta-T window expires. Fallback kinematic reflex circuits execute on bare-metal ARM Cortex-R52 cores if neuromorphic inference exceeds 6.0ms.",
        },
      },
      {
        subheading: "2. Hard-Realtime ROS2 Micro-Kernel Orchestration",
        paragraphs: [
          "To bridge spatial neural inference with physical motors, we deployed a customized ROS2 Galactic distribution running over a real-time Linux kernel with PREEMPT_RT patches. Lockless ring buffers decouple asynchronous neural weight streaming from synchronous 1000Hz trajectory generation.",
          "Zero-copy shared memory handles multi-modal sensor telemetry across stereo LiDAR, multi-spectral thermal, and ultra-high-speed event sensors without copying buffers across the kernel boundary.",
        ],
      },
      {
        subheading: "3. Dual-Ring Memory Fabric & Operational Telemetry",
        paragraphs: [
          "The architecture implements a split-plane memory architecture: Ring A maintains safety-critical kinematic matrices with zero allocations during runtime, while Ring B multiplexes contextual telemetry to central fleet monitoring at 20Hz over encrypted QUIC tunnels.",
          "Over 12 months in Tier-1 logistics facilities, autonomous mobile units running this stack achieved 99.4% first-pass pick accuracy with zero safety trip-wire disconnections.",
        ],
      },
    ],
  },
  {
    id: "zero-downtime-kubernetes-mesh",
    category: "Distributed Cloud",
    title: "Orchestrating Multi-Region Kubernetes Meshes for 99.999% Service Level Availability",
    summary:
      "A deep architectural post-mortem on our geo-distributed GitOps pipeline handling over 850 million transactions with automated failover under 12 seconds.",
    readTime: "5 min read",
    publishDate: "OCT 14, 2026",
    author: {
      name: "Elena Rostova",
      role: "VP Cloud Engineering",
      avatar: "/images/avatar-2.jpg",
    },
    metricsHighlight: "99.999% Uptime • < 12s Region Failover",
    tags: ["Kubernetes", "eBPF", "GitOps", "Service Mesh"],
    image: "/images/it-showcase/cloud-infrastructure.jpg",
    content: {
      lead:
        "Achieving five-nines uptime in a global multi-tenant environment requires abandoning static DNS routing in favor of active eBPF-driven state inspection and autonomous regional drain controllers.",
      keyTakeaways: [
        "eBPF routing sidecars eliminate Envoy proxy memory overhead, reducing P99 latency by 28%.",
        "Declarative ArgoCD control loops maintain zero-drift policy compliance across AWS, Azure, and bare-metal nodes.",
        "Synthetic health probes conduct continuous chaos validation to trigger failovers before end-users experience degradation.",
      ],
      architectureNote:
        "Inter-region consistency uses a Raft consensus cluster with tuned lease timeouts to prevent split-brain scenarios during Atlantic fiber cut simulations.",
      conclusion:
        "Resilient multi-cloud engineering is no longer an insurance policy; it is the fundamental prerequisite for continuous enterprise market confidence.",
    },
    sections: [
      {
        subheading: "1. The Inherent Fragility of Traditional DNS & Proxy Meshes",
        paragraphs: [
          "Global multi-tenant enterprise platforms processing hundreds of millions of transactions cannot rely on standard DNS TTL failovers or heavyweight sidecar proxies. In our production benchmarking, traditional Envoy sidecar injection introduced up to 14MB of baseline memory overhead per pod and added 3.8ms to P99 inter-service round trips.",
          "When an Atlantic transatlantic submarine fiber strand experienced an unannounced outage, standard routing controllers took 74 seconds to converge, violating our 99.999% availability SLA.",
        ],
        callout: {
          title: "eBPF Socket Redirection",
          body: "By attaching eBPF programs directly to the sockops and tc (traffic control) hooks in the Linux kernel, we bypassed the TCP/IP stack for local container-to-container calls, reducing P99 latency by 28%.",
        },
      },
      {
        subheading: "2. Autonomous Regional Draining & eBPF Routing Fabric",
        paragraphs: [
          "We re-engineered our mesh using Cilium eBPF and declarative GitOps pipelines driven by ArgoCD. Rather than waiting for DNS propagation, eBPF probes continuously evaluate synthetic ingress round-trip health across Frankfurt, Virginia, Tokyo, and Singapore clusters.",
          "When anomalous latency jitter is detected in a target region, regional drain controllers autonomously shift ingress traffic via BGP Anycast routes in under 12 seconds with zero dropped inflight sessions.",
        ],
      },
      {
        subheading: "3. Multi-Cluster Raft Consensus & Drift Prevention",
        paragraphs: [
          "State synchronization across geolocated control planes uses a Raft consensus cluster with tuned heartbeat timers. GitOps pull-based synchronization guarantees that all bare-metal nodes and managed cloud instances adhere strictly to immutable infrastructure manifests.",
          "The resulting topology delivered continuous five-nines uptime throughout peak financial quarters, handling over 850 million transactions with automated failover under 12 seconds.",
        ],
      },
    ],
  },
  {
    id: "zero-trust-cryptography-enclaves",
    category: "Zero-Trust Security",
    title: "Quantum-Resistant Enclaves: Sovereign Security for High-Assurance Financial Data",
    summary:
      "Implementing Kyber and Dilithium lattice cryptography inside isolated hardware enclaves to safeguard confidential banking transactions against harvest-now-decrypt-later vectors.",
    readTime: "8 min read",
    publishDate: "OCT 09, 2026",
    author: {
      name: "Marcus Vance",
      role: "Principal Cryptographic Architect",
      avatar: "/images/avatar-3.jpg",
    },
    metricsHighlight: "Post-Quantum Dilithium • Zero-Knowledge Proofs",
    tags: ["Post-Quantum", "HSM Enclaves", "SOC2 Type II", "mTLS"],
    image: "/images/it-showcase/cyber-defense.jpg",
    content: {
      lead:
        "Adversaries are actively stockpiling encrypted financial and corporate telemetry in anticipation of cryptanalytically relevant quantum computers. Implementing quantum-resistant key encapsulation today is vital.",
      keyTakeaways: [
        "Hybrid post-quantum TLS 1.3 tunnels combining classical ECDH with CRYSTALS-Kyber-768 for defense-in-depth.",
        "Remote attestation validation running exclusively inside AMD SEV-SNP protected execution boundaries.",
        "Continuous automated rotation of sovereign credentials with zero-knowledge cryptographic receipts.",
      ],
      architectureNote:
        "Enclaves operate with no persistent root credentials; ephemeral private keys exist solely within volatile memory registers and self-terminate upon heartbeat loss.",
      conclusion:
        "Financial institutions operating on VRPI security fabrics now meet the upcoming 2030 NIST post-quantum compliance mandate four years ahead of schedule.",
    },
    sections: [
      {
        subheading: "1. The Looming Harvest-Now-Decrypt-Later Vector",
        paragraphs: [
          "Nation-state actors and sophisticated criminal syndicates are systematically capturing and stockpiling encrypted corporate communications and financial clearing transactions. When cryptanalytically relevant quantum computers (CRQCs) come online, classical RSA-4096 and ECDSA-384 cryptographic envelopes will be trivial to invert retrospectively.",
          "Waiting for commercial quantum supremacy to upgrade cryptographic suites exposes decades of sovereign data to retroactive decryption.",
        ],
        callout: {
          title: "Dual-Layer Hybrid Tunnels",
          body: "All communication channels terminate through hybrid TLS 1.3 handshakes combining standard X25519 with CRYSTALS-Kyber-768. Compromising the session requires breaking both classical elliptic curves and lattice mathematics simultaneously.",
        },
      },
      {
        subheading: "2. Lattice Cryptography in AMD SEV-SNP Enclaves",
        paragraphs: [
          "We implemented NIST-standardized CRYSTALS-Kyber (key encapsulation) and CRYSTALS-Dilithium (digital signatures) directly inside AMD Secure Encrypted Virtualization-Secure Nested Paging (SEV-SNP) hardware enclaves.",
          "Even cloud hypervisors and root administrators cannot inspect or dump the contents of enclave registers. Ephemeral private keys exist solely within CPU cache registers and are automatically zeroized upon any hardware heartbeat deviation.",
        ],
      },
      {
        subheading: "3. Zero-Knowledge Remote Attestation & Sovereign Compliance",
        paragraphs: [
          "Prior to dispatching financial settlement batches, external clients receive cryptographic attestation receipts verifiable against trusted hardware roots of trust. The enclave proves its integrity without revealing secrets or underlying tenant states.",
          "Deploying this architecture enables tier-1 financial institutions to meet NIST 2030 post-quantum mandates four years ahead of compliance deadlines.",
        ],
      },
    ],
  },
  {
    id: "high-throughput-event-streaming",
    category: "Fintech & High-Throughput",
    title: "Sub-Millisecond Event Topologies: Processing 1.2M EPS on Memory-Mapped Fabrics",
    summary:
      "How zero-copy ring buffers and kernel-bypass networking enabled real-time fraud scoring for top-tier clearing houses with zero dropped frames.",
    readTime: "6 min read",
    publishDate: "OCT 02, 2026",
    author: {
      name: "Siddharth Verma",
      role: "Lead Systems Architect",
      avatar: "/images/avatar-4.jpg",
    },
    metricsHighlight: "1.2M Events/Sec • 0.35ms P99 Latency",
    tags: ["Rust", "Zero-Copy", "High-Throughput", "Kafka Mesh"],
    image: "/images/it-showcase/data-intelligence.jpg",
    content: {
      lead:
        "When processing clearing house order books, standard JVM garbage collection pauses are disqualifying. By migrating transaction ingestion to bare-metal Rust with DPDK kernel bypass, we reduced P99 latency variance from 12ms to 350 microseconds.",
      keyTakeaways: [
        "Single-writer lockless ring buffers prevent CPU cache thrashing across NUMA nodes.",
        "Hardware-offloaded TCP packet filtering discards malicious telemetry at the NIC layer before CPU context switching.",
        "Parallel snapshotting pipeline writes encrypted audit ledgers to NVMe storage arrays with zero throughput degradation.",
      ],
      architectureNote:
        "Memory-mapped files allow instant crash recovery by retaining buffer state across unexpected process restarts with zero data corruption.",
      conclusion:
        "High-performance architecture is an art of mechanical sympathy: aligning your software abstractions with the underlying silicon architecture.",
    },
    sections: [
      {
        subheading: "1. Dissecting the Microsecond Penalty of Standard JVM Meshes",
        paragraphs: [
          "Standard event-streaming pipelines based on JVM architectures face unpredictable stop-the-world garbage collection pauses ranging from 15ms to several seconds. In high-frequency clearing and settlement systems, a 15ms pause creates order-book divergence and severe slippage.",
          "To achieve guaranteed sub-millisecond execution for 1.2 million events per second, we replaced the intermediate ingestion tier with bare-metal Rust utilizing Data Plane Development Kit (DPDK) kernel bypass.",
        ],
        callout: {
          title: "Mechanical Sympathy & NUMA Binding",
          body: "Worker threads are strictly pinned to dedicated physical CPU cores with isolated L1/L2 caches. Ingestion workers never perform cross-NUMA socket memory accesses, avoiding interconnect contention.",
        },
      },
      {
        subheading: "2. Lockless Ring Buffers & Zero-Copy Deserialization",
        paragraphs: [
          "Data ingested from 100GbE network interfaces streams directly into cache-aligned, single-producer single-consumer (SPSC) ring buffers. Zero-copy deserialization enables the risk-scoring engine to evaluate transaction payloads without moving bytes across memory addresses.",
          "Hardware-offloaded NIC filters discard malformed telemetry and spoofed packets directly at the network card level before triggering any CPU interrupt.",
        ],
      },
      {
        subheading: "3. Memory-Mapped NVMe Persistence & Crash Resilience",
        paragraphs: [
          "Audit ledgers write sequentially to enterprise NVMe arrays through memory-mapped (mmap) persistent files. If an unexpected operating system reboot occurs, the in-memory state is immediately intact upon restart without requiring database rebuild phases.",
          "In production stress simulations, the pipeline maintained a steady 0.35ms P99 latency while processing 1,200,000 events per second with zero dropped frames.",
        ],
      },
    ],
  },
];

let initPromise: Promise<void> | null = null;

function mapRowToBlogPost(row: Record<string, any>): BlogPost {
  return {
    id: String(row.id),
    category: String(row.category),
    title: String(row.title),
    summary: String(row.summary),
    readTime: String(row.read_time),
    publishDate: String(row.publish_date),
    author: {
      name: String(row.author_name || "VRPI Systems Research"),
      role: String(row.author_role || "Principal Engineering Council"),
      avatar: String(row.author_avatar || "/images/avatar-1.jpg"),
    },
    metricsHighlight: row.metrics_highlight ? String(row.metrics_highlight) : undefined,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    image: String(row.image || "/images/it-showcase/ai-robotics.jpg"),
    featured: Boolean(row.featured),
    content: row.content || {
      lead: "",
      keyTakeaways: [],
      architectureNote: "",
      conclusion: "",
    },
    sections: Array.isArray(row.sections) ? row.sections : [],
  };
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `publication-${Date.now()}`;
}

/**
 * Ensures the `blogs` table exists in Neon PostgreSQL and seeds initial posts if empty.
 */
export async function ensureBlogsTableAndSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!initPromise) {
    initPromise = (async () => {
      const sql = getSql();

      await sql.query(`
        CREATE TABLE IF NOT EXISTS blogs (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          title TEXT NOT NULL,
          summary TEXT NOT NULL,
          read_time TEXT NOT NULL,
          publish_date TEXT NOT NULL,
          author_name TEXT NOT NULL DEFAULT 'VRPI Systems Research',
          author_role TEXT NOT NULL DEFAULT 'Principal Engineering Council',
          author_avatar TEXT NOT NULL DEFAULT '/images/avatar-1.jpg',
          metrics_highlight TEXT,
          tags JSONB NOT NULL DEFAULT '[]'::jsonb,
          image TEXT NOT NULL DEFAULT '/images/it-showcase/ai-robotics.jpg',
          featured BOOLEAN NOT NULL DEFAULT false,
          content JSONB NOT NULL,
          sections JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      const countRows = (await sql.query(
        `SELECT COUNT(*)::int AS count FROM blogs`
      )) as Array<{ count: number }>;

      const count = countRows[0]?.count ?? 0;
      if (count === 0) {
        for (const post of DEFAULT_BLOG_POSTS) {
          await sql.query(
            `
            INSERT INTO blogs (
              id, category, title, summary, read_time, publish_date,
              author_name, author_role, author_avatar, metrics_highlight,
              tags, image, featured, content, sections
            ) VALUES (
              $1, $2, $3, $4, $5, $6,
              $7, $8, $9, $10,
              $11::jsonb, $12, $13, $14::jsonb, $15::jsonb
            )
            ON CONFLICT (id) DO NOTHING
            `,
            [
              post.id,
              post.category,
              post.title,
              post.summary,
              post.readTime,
              post.publishDate,
              post.author.name,
              post.author.role,
              post.author.avatar,
              post.metricsHighlight ?? null,
              JSON.stringify(post.tags),
              post.image,
              Boolean(post.featured),
              JSON.stringify(post.content),
              JSON.stringify(post.sections ?? []),
            ]
          );
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  return initPromise;
}

export async function fetchAllBlogs(): Promise<BlogPost[]> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_BLOG_POSTS;
  }

  await ensureBlogsTableAndSeed();
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT * FROM blogs ORDER BY featured DESC, created_at DESC`
  )) as Record<string, any>[];

  return rows.map(mapRowToBlogPost);
}

export async function fetchBlogById(id: string): Promise<BlogPost | null> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_BLOG_POSTS.find((p) => p.id.toLowerCase() === id.toLowerCase()) || null;
  }

  await ensureBlogsTableAndSeed();
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT * FROM blogs WHERE LOWER(id) = LOWER($1) LIMIT 1`,
    [id]
  )) as Record<string, any>[];

  if (rows.length === 0) return null;
  return mapRowToBlogPost(rows[0]);
}

export interface CreateBlogInput {
  id?: string;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  publishDate: string;
  metricsHighlight?: string;
  tags: string[];
  image: string;
  featured?: boolean;
  content: {
    lead: string;
    keyTakeaways: string[];
    architectureNote: string;
    conclusion: string;
    seo?: BlogSeoMeta;
  };
  sections?: ArticleSection[];
}

export async function createBlog(input: CreateBlogInput): Promise<BlogPost> {
  await ensureBlogsTableAndSeed();
  const sql = getSql();

  const baseSlug = input.id?.trim() ? slugifyTitle(input.id) : slugifyTitle(input.title);
  const existing = (await sql.query(
    `SELECT id FROM blogs WHERE id = $1 LIMIT 1`,
    [baseSlug]
  )) as Record<string, any>[];

  const finalId = existing.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  if (input.featured) {
    await sql.query(`UPDATE blogs SET featured = false WHERE featured = true`);
  }

  const rows = (await sql.query(
    `
    INSERT INTO blogs (
      id, category, title, summary, read_time, publish_date,
      author_name, author_role, author_avatar, metrics_highlight,
      tags, image, featured, content, sections
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9, $10,
      $11::jsonb, $12, $13, $14::jsonb, $15::jsonb
    )
    RETURNING *
    `,
    [
      finalId,
      input.category,
      input.title,
      input.summary,
      input.readTime,
      input.publishDate,
      "VRPI Systems Research",
      "Principal Engineering Council",
      "/images/avatar-1.jpg",
      input.metricsHighlight?.trim() || null,
      JSON.stringify(input.tags),
      input.image || "/images/it-showcase/ai-robotics.jpg",
      Boolean(input.featured),
      JSON.stringify(input.content),
      JSON.stringify(input.sections ?? []),
    ]
  )) as Record<string, any>[];

  return mapRowToBlogPost(rows[0]);
}

export async function updateBlog(
  id: string,
  updates: Partial<CreateBlogInput>
): Promise<BlogPost> {
  await ensureBlogsTableAndSeed();
  const sql = getSql();

  const current = await fetchBlogById(id);
  if (!current) {
    throw new Error(`Blog post "${id}" not found in database.`);
  }

  if (updates.featured) {
    await sql.query(`UPDATE blogs SET featured = false WHERE featured = true AND id <> $1`, [id]);
  }

  const merged = {
    category: updates.category ?? current.category,
    title: updates.title ?? current.title,
    summary: updates.summary ?? current.summary,
    readTime: updates.readTime ?? current.readTime,
    publishDate: updates.publishDate ?? current.publishDate,
    metricsHighlight:
      updates.metricsHighlight !== undefined
        ? updates.metricsHighlight?.trim() || null
        : current.metricsHighlight ?? null,
    tags: updates.tags ?? current.tags,
    image: updates.image ?? current.image,
    featured: updates.featured !== undefined ? Boolean(updates.featured) : Boolean(current.featured),
    content: updates.content ?? current.content,
    sections: updates.sections ?? current.sections ?? [],
  };

  const rows = (await sql.query(
    `
    UPDATE blogs
    SET
      category = $2,
      title = $3,
      summary = $4,
      read_time = $5,
      publish_date = $6,
      metrics_highlight = $7,
      tags = $8::jsonb,
      image = $9,
      featured = $10,
      content = $11::jsonb,
      sections = $12::jsonb,
      updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [
      id,
      merged.category,
      merged.title,
      merged.summary,
      merged.readTime,
      merged.publishDate,
      merged.metricsHighlight,
      JSON.stringify(merged.tags),
      merged.image,
      merged.featured,
      JSON.stringify(merged.content),
      JSON.stringify(merged.sections),
    ]
  )) as Record<string, any>[];

  return mapRowToBlogPost(rows[0]);
}

export async function deleteBlog(id: string): Promise<void> {
  await ensureBlogsTableAndSeed();
  const sql = getSql();
  await sql.query(`DELETE FROM blogs WHERE id = $1`, [id]);
}

