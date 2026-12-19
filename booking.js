import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocFromServer,
    getDocs,
    setDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    writeBatch,
    updateDoc,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

// Existing EmailJS configuration preserved from script.js.
// NOTE: If you create a dedicated customer confirmation template in EmailJS
// (with "To Email" set to {{to_email}}), paste its template ID below.
const EMAILJS_PUBLIC_KEY = 'K-6Oe9Ojj8g5Sk73b';
const EMAILJS_SERVICE_ID = 'service_o4o2gtq';
const EMAILJS_ADMIN_TEMPLATE_ID = 'template_agkp122';
const EMAILJS_CUSTOMER_TEMPLATE_ID = 'template_kmkrdjq';
const ADMIN_EMAIL = 'hussainllc11@gmail.com';
const WHATSAPP_NUMBER = '923126838112';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const OperationType = {
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write'
};

// Verified services grounded in CV (Advance QT, Freelance Web Dev, Amazon VA) & Portfolio
const SERVICE_CATEGORIES = [
    {
        id: 'fullstack-web',
        group: 'Web & Software',
        title: 'Full-Stack Web Development',
        icon: 'fas fa-layer-group',
        shortDesc: 'End-to-end web apps built with React, Next.js, Node.js, MongoDB, MySQL, and Firebase.',
        dynamicType: 'fullstack',
        options: [
            { title: 'New Web Application', desc: 'Architecture, UI, backend API, and database planning.' },
            { title: 'Custom Dashboard / Portal', desc: 'Admin panels, analytics views, and user management.' },
            { title: 'MVP Planning & Scoping', desc: 'Turn an idea into a clear roadmap and technical plan.' },
            { title: 'Existing App Upgrade', desc: 'Refactor features, improve performance, or fix bugs.' }
        ]
    },
    {
        id: 'frontend-dev',
        group: 'Web & Software',
        title: 'Frontend Development',
        icon: 'fas fa-desktop',
        shortDesc: 'Responsive interfaces with React, Next.js, JavaScript, Tailwind, Bootstrap, and Three.js.',
        options: [
            { title: 'Responsive Website UI', desc: 'Mobile-friendly pages designed for clarity and speed.' },
            { title: 'Interactive 3D / WebGL Experience', desc: 'Three.js scenes and engaging visual product showcases.' },
            { title: 'WordPress Customization', desc: 'Theme setup, layout improvements, and site updates.' },
            { title: 'UI Refinement & Audit', desc: 'Spacing, readability, navigation, and responsiveness fixes.' }
        ]
    },
    {
        id: 'backend-api',
        group: 'Web & Software',
        title: 'Backend and API Development',
        icon: 'fas fa-server',
        shortDesc: 'Node.js, Express, REST APIs, authentication, SQL/MySQL, MongoDB, and Firebase setups.',
        options: [
            { title: 'REST API Design & Build', desc: 'Clean endpoints, validation, and third-party connections.' },
            { title: 'Database Architecture', desc: 'MongoDB, MySQL, or Firestore schema and query design.' },
            { title: 'Authentication & Role Access', desc: 'Secure sign-in flows and admin/user permissions.' },
            { title: 'Performance & Bug Fixing', desc: 'Debug backend issues and optimize API reliability.' }
        ]
    },
    {
        id: 'ecommerce-dev',
        group: 'Web & Software',
        title: 'E-commerce Website Development',
        icon: 'fas fa-shopping-bag',
        shortDesc: 'Online stores with product catalogs, carts, responsive layouts, and order flows.',
        options: [
            { title: 'New Online Store', desc: 'Custom storefront built with React/Node.js or WordPress.' },
            { title: 'Product Catalog & Filters', desc: 'Clean browsing, search, and category organization.' },
            { title: 'Store Redesign & Conversion', desc: 'Improve layout, mobile shopping UX, and trust cues.' },
            { title: 'Store Maintenance & Support', desc: 'Updates, product uploads, and speed improvements.' }
        ]
    },
    {
        id: 'amazon-wholesale',
        group: 'Amazon & E-Commerce',
        title: 'Amazon Wholesale Consultation',
        icon: 'fas fa-boxes-stacked',
        shortDesc: 'Guidance grounded in Amazon seller research, catalog checks, and Helium 10 / Keepa / Jungle Scout.',
        dynamicType: 'amazon-wholesale',
        options: [
            { title: 'Wholesale Readiness Review', desc: 'Evaluate goals, workflow, and research tools needed.' },
            { title: 'Product Evaluation Criteria', desc: 'Check sales velocity, pricing history, and competition.' },
            { title: 'Competitor & Keepa Analysis', desc: 'Read price trends, Buy Box behavior, and stock cues.' },
            { title: 'Listing & Catalog Support', desc: 'Review seller requirements and listing quality basics.' }
        ]
    },
    {
        id: 'amazon-startup',
        group: 'Amazon & E-Commerce',
        title: 'Amazon Business Startup Guidance',
        icon: 'fas fa-rocket',
        shortDesc: 'Practical step-by-step orientation for new Amazon sellers based on VA & e-commerce work.',
        options: [
            { title: 'First-Time Seller Roadmap', desc: 'Understand key stages from research to launch.' },
            { title: 'Tool Stack Walkthrough', desc: 'How to use Helium 10, Jungle Scout, and Keepa effectively.' },
            { title: 'Listing & Keyword Fundamentals', desc: 'Structure titles, bullets, and search terms clearly.' },
            { title: 'Avoiding Common Mistakes', desc: 'Spot risky niches, weak margins, and research gaps.' }
        ]
    },
    {
        id: 'product-research',
        group: 'Amazon & E-Commerce',
        title: 'Product Research and Sourcing Consultation',
        icon: 'fas fa-magnifying-glass-chart',
        shortDesc: 'Keyword research, product research, and listing analysis using Helium 10, Jungle Scout, and Keepa.',
        options: [
            { title: 'Product Opportunity Research', desc: 'Screen niches using demand and competition metrics.' },
            { title: 'Keyword & Listing Research', desc: 'Identify search terms and optimize product copy.' },
            { title: 'Competitor Gap Check', desc: 'Compare pricing, reviews, and listing strengths.' },
            { title: 'Sourcing Prep Checklist', desc: 'Organize specs and criteria before contacting suppliers.' }
        ]
    },
    {
        id: 'digital-marketing',
        group: 'Digital Marketing',
        title: 'Digital Marketing Consultation',
        icon: 'fas fa-bullhorn',
        shortDesc: 'Campaign strategy across Google Ads, Meta Ads, Google Analytics, and Search Console.',
        dynamicType: 'digital-marketing',
        options: [
            { title: 'Google Ads Strategy', desc: 'Search campaign setup, targeting, and budget pacing.' },
            { title: 'Meta Ads (Facebook & Instagram)', desc: 'Audience planning, creative direction, and lead goals.' },
            { title: 'Analytics & Search Console Audit', desc: 'Track visits, enquiries, bookings, and top queries.' },
            { title: 'Website Conversion Review', desc: 'Align landing pages with ads to generate enquiries.' }
        ]
    },
    {
        id: 'social-media-marketing',
        group: 'Digital Marketing',
        title: 'Social Media Marketing',
        icon: 'fas fa-share-nodes',
        shortDesc: 'Social media account management, content planning, posting workflows, and paid promos.',
        options: [
            { title: 'Content Calendar Planning', desc: 'Consistent posting themes tailored to your audience.' },
            { title: 'Profile & Bio Optimization', desc: 'Clear positioning, links, and calls to action.' },
            { title: 'Facebook & Instagram Growth', desc: 'Pair organic content with targeted paid boosts.' },
            { title: 'Monthly Reporting Setup', desc: 'Track reach, clicks, and enquiries clearly.' }
        ]
    },
    {
        id: 'ai-agent-dev',
        group: 'AI & Automation',
        title: 'AI Agent Development',
        icon: 'fas fa-robot',
        shortDesc: 'Custom web assistants and Gemini AI-powered agents connected to real app workflows.',
        dynamicType: 'ai-agent',
        options: [
            { title: 'Website AI Assistant', desc: 'Interactive Q&A, lead capture, or guided support widget.' },
            { title: 'Task-Focused Gemini Agent', desc: 'Structured prompt flows using Google Gemini API.' },
            { title: 'App & Tool Integration', desc: 'Connect AI outputs safely to forms, data, or APIs.' },
            { title: 'Prototype & Feasibility Call', desc: 'Scope capabilities, limits, and API usage cleanly.' }
        ]
    },
    {
        id: 'ai-workflow-automation',
        group: 'AI & Automation',
        title: 'AI Workflow Automation',
        icon: 'fas fa-gears',
        shortDesc: 'Streamline repetitive web, content, and enquiry tasks with Gemini AI and custom scripts.',
        options: [
            { title: 'Lead & Enquiry Routing', desc: 'Automate intake summaries and email notifications.' },
            { title: 'Content & Listing Draft Flows', desc: 'Speed up repeatable writing with human review steps.' },
            { title: 'API & Webhook Automation', desc: 'Connect web forms, databases, and notification tools.' },
            { title: 'Workflow Bottleneck Audit', desc: 'Find manual tasks worth automating first.' }
        ]
    },
    {
        id: 'ai-integration',
        group: 'AI & Automation',
        title: 'AI Integration Consultation',
        icon: 'fas fa-brain',
        shortDesc: 'Add practical Google Gemini AI capabilities into existing React, Node.js, or web apps.',
        options: [
            { title: 'Gemini API Integration Plan', desc: 'Server-side route setup and prompt safety practices.' },
            { title: 'Smart Search & Summaries', desc: 'Add helpful AI features without cluttering UX.' },
            { title: 'Existing App Enhancement', desc: 'Evaluate where AI adds measurable user value.' },
            { title: 'Cost & Security Guidance', desc: 'Protect API keys and manage request limits.' }
        ]
    },
    {
        id: 'general-consultation',
        group: 'Advisory',
        title: 'General Business and Technology Consultation',
        icon: 'fas fa-compass',
        shortDesc: 'Broad planning across websites, online stores, digital marketing, e-commerce, and AI tools.',
        options: [
            { title: 'Website & Growth Roadmap', desc: 'Decide what to build and promote first.' },
            { title: 'Tech Stack Selection', desc: 'Pick practical tools for your budget and goals.' },
            { title: 'Multi-Channel Strategy', desc: 'Connect web, social media, ads, and e-commerce.' },
            { title: 'Project Second Opinion', desc: 'Review a current site, quote, or technical plan.' }
        ]
    }
];

const DYNAMIC_FIELD_CONFIG = {
    fullstack: {
        heading: 'Full-Stack Project Details',
        hint: 'Help me prepare technical recommendations for your build.',
        fields: [
            { key: 'websiteRequirements', label: 'Website requirements', type: 'textarea', maxLength: 600, placeholder: 'Describe the pages, user roles, or goals for the web application...' },
            { key: 'keyFeatures', label: 'Key features needed', type: 'textarea', maxLength: 600, placeholder: 'e.g., Login, booking calendar, payments, dashboard, search, uploads...' },
            { key: 'technicalPreferences', label: 'Technical preferences', type: 'input', maxLength: 400, placeholder: 'e.g., React, Next.js, Node.js, MongoDB, MySQL, Firebase, WordPress, or Open to advice' }
        ]
    },
    'amazon-wholesale': {
        heading: 'Amazon Wholesale Details',
        hint: 'Share your current focus so the consultation stays practical.',
        fields: [
            { key: 'businessGoals', label: 'Business goals', type: 'textarea', maxLength: 600, placeholder: 'What targets or milestones are you working toward?' },
            { key: 'businessStage', label: 'Current business stage', type: 'select', maxLength: 200, options: ['', 'Researching / Just starting', 'Seller account created', 'Active seller looking to grow', 'Managing an existing catalog'] },
            { key: 'marketplaceInterests', label: 'Marketplace interests', type: 'input', maxLength: 300, placeholder: 'e.g., Amazon US, UK, Canada, Germany, UAE' }
        ]
    },
    'digital-marketing': {
        heading: 'Digital Marketing Details',
        hint: 'Tell me where you want to reach customers and measure results.',
        fields: [
            { key: 'targetPlatforms', label: 'Target platforms', type: 'input', maxLength: 300, placeholder: 'e.g., Google Ads, Facebook, Instagram, SEO / Search Console' },
            { key: 'businessType', label: 'Business type', type: 'input', maxLength: 200, placeholder: 'e.g., E-commerce store, local service, SaaS, agency, personal brand' },
            { key: 'marketingObjectives', label: 'Marketing objectives', type: 'textarea', maxLength: 600, placeholder: 'e.g., More website visits, enquiries, bookings, online orders, brand awareness...' }
        ]
    },
    'ai-agent': {
        heading: 'AI Agent Details',
        hint: 'Outline what you want the assistant or agent to accomplish.',
        fields: [
            { key: 'agentPurpose', label: 'Intended agent purpose', type: 'textarea', maxLength: 600, placeholder: 'Who will use the agent and what problem should it solve?' },
            { key: 'expectedTasks', label: 'Expected tasks', type: 'textarea', maxLength: 600, placeholder: 'e.g., Answer FAQs, qualify enquiries, summarize docs, draft replies...' },
            { key: 'desiredIntegrations', label: 'Desired integrations', type: 'input', maxLength: 400, placeholder: 'e.g., Website chat, Gemini API, Email, Firestore, CRM, WhatsApp' }
        ]
    }
};

const FIELD_LABELS = {
    websiteRequirements: 'Website requirements',
    keyFeatures: 'Key features',
    technicalPreferences: 'Technical preferences',
    businessGoals: 'Business goals',
    businessStage: 'Business stage',
    marketplaceInterests: 'Marketplace interests',
    targetPlatforms: 'Target platforms',
    businessType: 'Business type',
    marketingObjectives: 'Marketing objectives',
    agentPurpose: 'Agent purpose',
    expectedTasks: 'Expected tasks',
    desiredIntegrations: 'Desired integrations'
};

const TIME_SLOTS = [
    { hhmm: '1000', label: '10:00 AM PKT' },
    { hhmm: '1100', label: '11:00 AM PKT' },
    { hhmm: '1200', label: '12:00 PM PKT' },
    { hhmm: '1400', label: '02:00 PM PKT' },
    { hhmm: '1500', label: '03:00 PM PKT' },
    { hhmm: '1600', label: '04:00 PM PKT' },
    { hhmm: '1700', label: '05:00 PM PKT' },
    { hhmm: '1900', label: '07:00 PM PKT' },
    { hhmm: '2000', label: '08:00 PM PKT' },
    { hhmm: '2100', label: '09:00 PM PKT' }
];

const BUDGET_RANGES = [
    '',
    'Consultation only / Not sure yet',
    'Under $250',
    '$250 – $500',
    '$500 – $1,000',
    '$1,000 – $2,500',
    '$2,500+'
];

const MEETING_TYPES = [
    'Google Meet Video Call',
    'WhatsApp Voice / Video Call',
    'Zoom Video Call',
    'Email Async Consultation'
];

const STEP_LABELS = [
    'Service',
    'Options',
    'Register',
    'Date',
    'Time Slot',
    'Confirm'
];

const GROUP_FILTERS = ['All', 'Web & Software', 'Amazon & E-Commerce', 'Digital Marketing', 'AI & Automation', 'Advisory'];

let db = null;
let auth = null;
let googleProvider = null;
let firebaseReady = false;
let firebaseInitPromise = null;
let currentUser = null;
let isCurrentUserAdmin = false;
let authReady = false;
const slotCache = new Map();

const state = {
    step: 1,
    activeGroup: 'All',
    categoryId: '',
    selectedOptions: [],
    fullName: '',
    email: '',
    companyName: '',
    description: '',
    budgetRange: '',
    meetingType: MEETING_TYPES[0],
    categoryDetails: {},
    date: '',
    timeSlot: '',
    slotHhmm: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    calMonth: new Date().getMonth(),
    calYear: new Date().getFullYear(),
    bookedHhmm: new Set(),
    loadingSlots: false,
    slotError: '',
    error: '',
    submitting: false,
    confirmation: null,
    copyNotice: '',
    adminTab: 'bookings',
    adminBookings: [],
    adminMessages: [],
    adminLoading: false,
    adminError: '',
    adminEmailRelayWarning: '',
    smtpConfigured: false,
    adminCategoryFilter: 'all',
    adminStatusFilter: 'all',
    adminSearch: ''
};

// Safe DOM helper (never uses innerHTML for untrusted data)
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getSelectedCategory() {
    return SERVICE_CATEGORIES.find((c) => c.id === state.categoryId) || null;
}

function toDateStr(year, monthIndex, day) {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function todayStr() {
    const now = new Date();
    return toDateStr(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatReadableDate(dateStr) {
    if (!dateStr) return 'Not selected';
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTimestamp(ts) {
    if (!ts) return 'Just now';
    try {
        const dt = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
        return dt.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    } catch (_err) {
        return '—';
    }
}

function handleFirestoreError(error, operationType, path) {
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: auth?.currentUser?.uid || null,
            email: auth?.currentUser?.email || null,
            emailVerified: auth?.currentUser?.emailVerified ?? null,
            isAnonymous: auth?.currentUser?.isAnonymous ?? null,
            tenantId: auth?.currentUser?.tenantId || null,
            providerInfo: auth?.currentUser?.providerData?.map((p) => ({
                providerId: p.providerId || null,
                email: p.email || null
            })) || []
        },
        operationType,
        path
    };
    console.error('Firestore Error:', JSON.stringify(errInfo));
    return new Error(JSON.stringify(errInfo));
}

async function testConnection() {
    try {
        await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
        if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
            console.error('Please check your Firebase configuration.');
        }
    }
}

function ensureFirebase() {
    if (firebaseInitPromise) return firebaseInitPromise;
    firebaseInitPromise = (async () => {
        try {
            const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
            if (!res.ok) throw new Error('Firebase config file unavailable.');
            const cfg = await res.json();
            const app = getApps().length ? getApp() : initializeApp(cfg);
            db = getFirestore(app, cfg.firestoreDatabaseId);
            auth = getAuth(app);
            googleProvider = new GoogleAuthProvider();
            firebaseReady = true;
            testConnection();

            onAuthStateChanged(auth, async (user) => {
                currentUser = user;
                isCurrentUserAdmin = false;
                if (user) {
                    if (user.email === ADMIN_EMAIL && user.emailVerified === true) {
                        isCurrentUserAdmin = true;
                    } else {
                        try {
                            const adminDoc = await getDoc(doc(db, 'admins', user.uid));
                            if (adminDoc.exists()) isCurrentUserAdmin = true;
                        } catch (_err) {
                            isCurrentUserAdmin = false;
                        }
                    }
                }
                authReady = true;
                const modal = document.getElementById('bookingAdminModal');
                if (modal && modal.classList.contains('is-open')) {
                    if (isCurrentUserAdmin) await loadAdminData();
                    else renderAdminModalBody();
                }
            });
            return true;
        } catch (error) {
            console.error('Failed to initialize Firebase:', error);
            firebaseReady = false;
            return false;
        }
    })();
    return firebaseInitPromise;
}

function generateId(prefix, dateStr) {
    const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')
        ? dateStr.replace(/-/g, '')
        : todayStr().replace(/-/g, '');
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(4);
        crypto.getRandomValues(bytes);
        code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
    } else {
        for (let i = 0; i < 4; i++) {
            code += alphabet[Math.floor(Math.random() * alphabet.length)];
        }
    }
    const label = prefix === 'bk' ? 'BH' : prefix.toUpperCase();
    return `${label}-${cleanDate}-${code}`;
}

// Instant cache-first fetch with silent background refresh
async function fetchBookedSlotsForDate(dateStr, { force = false, silent = false } = {}) {
    if (!dateStr) return;

    const cached = slotCache.get(dateStr);
    if (cached && !force) {
        state.bookedHhmm = new Set(cached);
        if (state.slotHhmm && cached.has(state.slotHhmm)) {
            state.slotHhmm = '';
            state.timeSlot = '';
        }
        state.loadingSlots = false;
        state.slotError = '';
        if (!silent) renderBookingCard();
        // Refresh silently in background so user never waits
        fetchBookedSlotsForDate(dateStr, { force: true, silent: true });
        return;
    }

    if (!silent) {
        state.loadingSlots = true;
        state.slotError = '';
        renderBookingCard();
    }

    await ensureFirebase();
    if (!firebaseReady || !db) {
        if (!silent) {
            state.loadingSlots = false;
            state.slotError = 'Live calendar database is temporarily unavailable. Please try again.';
            renderBookingCard();
        }
        return;
    }

    try {
        const q = query(
            collection(db, 'bookedSlots'),
            where('date', '==', dateStr),
            where('status', '==', 'reserved'),
            limit(20)
        );
        const snap = await getDocs(q);
        const taken = new Set();
        snap.forEach((docSnap) => {
            const parts = docSnap.id.split('__');
            if (parts.length === 2) taken.add(parts[1]);
        });
        slotCache.set(dateStr, taken);
        if (state.date === dateStr) {
            state.bookedHhmm = new Set(taken);
            if (state.slotHhmm && taken.has(state.slotHhmm)) {
                state.slotHhmm = '';
                state.timeSlot = '';
            }
        }
        state.slotError = '';
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookedSlots');
        if (!silent && state.date === dateStr) {
            state.slotError = 'Could not load live slot availability. Please refresh.';
        }
    } finally {
        if (!silent) state.loadingSlots = false;
        if (state.step === 5 && state.date === dateStr) renderBookingCard();
    }
}

function sanitizeCategoryDetails(category) {
    const out = {};
    if (!category || !category.dynamicType) return out;
    const cfg = DYNAMIC_FIELD_CONFIG[category.dynamicType];
    if (!cfg) return out;
    cfg.fields.forEach((f) => {
        const raw = (state.categoryDetails[f.key] || '').trim();
        if (raw) out[f.key] = raw.slice(0, f.maxLength);
    });
    return out;
}

function validateStep(stepNum) {
    if (stepNum === 1 && !getSelectedCategory()) {
        return 'Please select a service category to continue.';
    }
    if (stepNum === 2 && !state.selectedOptions.length) {
        return 'Please select at least one consultation focus option.';
    }
    if (stepNum === 3) {
        const name = state.fullName.trim();
        const email = state.email.trim();
        const desc = state.description.trim();
        if (name.length < 2 || name.length > 120) return 'Please enter your full name (2–120 characters).';
        if (!EMAIL_REGEX.test(email) || email.length > 160) return 'Please enter a valid email address so we can send your confirmation.';
        if (desc.length < 10 || desc.length > 2000) return 'Please share a brief project or business description (at least 10 characters).';
        if (!MEETING_TYPES.includes(state.meetingType)) return 'Please choose a preferred meeting type.';
    }
    if (stepNum === 4) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(state.date)) return 'Please pick a date from the calendar.';
        if (state.date < todayStr()) return 'Please choose today or a future date.';
    }
    if (stepNum === 5) {
        if (!state.slotHhmm || !state.timeSlot) return 'Please select an available time slot.';
        if (state.bookedHhmm.has(state.slotHhmm)) return 'That time slot is already booked. Please choose another.';
    }
    return '';
}

function goToStep(target) {
    state.error = '';
    if (target > state.step) {
        for (let s = state.step; s < target; s++) {
            const err = validateStep(s);
            if (err) {
                state.error = err;
                renderBookingCard();
                return;
            }
        }
    }
    state.step = target;
    renderBookingCard();
    if (target === 5 && state.date) {
        fetchBookedSlotsForDate(state.date);
    }
}

// Structured plain-text receipt (shared by EmailJS, Copy, WhatsApp, mailto)
function buildPlainBookingReceipt(bookingId, payload) {
    const options = (payload.consultationOptions || []).join(', ');
    const dynLines = Object.entries(payload.categoryDetails || {})
        .map(([k, v]) => `- ${FIELD_LABELS[k] || k}: ${v}`)
        .join('\n');

    return [
        `CONSULTATION BOOKING CONFIRMATION`,
        `========================================`,
        `Reference ID: ${bookingId}`,
        `Status: Slot Reserved (Pending Final Confirmation)`,
        ``,
        `CLIENT DETAILS`,
        `Name: ${payload.fullName}`,
        `Email: ${payload.email}`,
        `Company: ${payload.companyName || 'Not provided'}`,
        ``,
        `BOOKING SLOT DETAILS`,
        `Service Category: ${payload.serviceCategoryTitle}`,
        `Consultation Focus: ${options}`,
        `Date: ${formatReadableDate(payload.date)} (${payload.date})`,
        `Time Slot: ${payload.timeSlot}`,
        `Visitor Timezone: ${payload.timezone}`,
        `Meeting Type: ${payload.meetingType}`,
        `Budget Range: ${payload.budgetRange || 'Not specified'}`,
        ``,
        `PROJECT / BUSINESS BRIEF`,
        payload.description,
        dynLines ? `\nCATEGORY-SPECIFIC DETAILS\n${dynLines}` : '',
        ``,
        `----------------------------------------`,
        `Bacha Hussain | https://bachahussain.me`,
        `WhatsApp: +${WHATSAPP_NUMBER} | Email: ${ADMIN_EMAIL}`
    ].filter(Boolean).join('\n');
}

function buildHtmlBookingReceipt(bookingId, payload) {
    const dynRows = Object.entries(payload.categoryDetails || {})
        .map(([k, v]) => `<tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">${escapeHtml(FIELD_LABELS[k] || k)}</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(v)}</td></tr>`)
        .join('');

    return `
<div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
  <div style="background:#0f172a;color:#f8fafc;padding:20px 24px;">
    <p style="margin:0 0 4px;font-size:12px;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">Consultation Booking Confirmation</p>
    <h2 style="margin:0;font-size:20px;">${escapeHtml(payload.serviceCategoryTitle)}</h2>
    <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Reference ID: <strong>${escapeHtml(bookingId)}</strong></p>
  </div>
  <div style="padding:20px 24px;background:#ffffff;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Client Name</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(payload.fullName)}</strong></td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Client Email</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.email)}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Company</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.companyName || 'Not provided')}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Date</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(formatReadableDate(payload.date))}</strong></td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Time Slot</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(payload.timeSlot)}</strong></td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Meeting Type</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.meetingType)}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Consultation Focus</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml((payload.consultationOptions || []).join(', '))}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Budget Range</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.budgetRange || 'Not specified')}</td></tr>
      ${dynRows}
    </table>
    <div style="margin-top:16px;padding:12px 14px;background:#f8fafc;border-radius:8px;font-size:13px;color:#334155;">
      <strong>Project / Business Brief:</strong><br>${escapeHtml(payload.description).replace(/\n/g, '<br>')}
    </div>
  </div>
</div>`.trim();
}

function sendEmailWithTimeout(templateId, params, timeoutMs = 7000) {
    if (typeof window.emailjs === 'undefined' || !window.emailjs.send) {
        return Promise.resolve({ ok: false, code: 'SDK_MISSING', message: 'Email service script did not load.' });
    }
    window.emailjs.init(EMAILJS_PUBLIC_KEY);
    return Promise.race([
        window.emailjs.send(EMAILJS_SERVICE_ID, templateId, params)
            .then(() => ({ ok: true }))
            .catch((error) => {
                const text = String(error?.text || error?.message || '');
                const status = Number(error?.status || 0);
                const needsReconnect = status === 412 || text.toLowerCase().includes('invalid grant');
                return {
                    ok: false,
                    code: needsReconnect ? 'GMAIL_RECONNECT_REQUIRED' : 'EMAILJS_ERROR',
                    message: needsReconnect
                        ? 'Email relay needs Gmail reconnection in EmailJS.'
                        : (text || 'Email delivery failed.')
                };
            }),
        new Promise((resolve) => setTimeout(() => resolve({ ok: false, code: 'TIMEOUT', message: 'Email relay timed out.' }), timeoutMs))
    ]);
}

async function postJsonWithTimeout(url, payload, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { ok: false, code: data.code || `HTTP_${res.status}`, error: data.error || '' };
        return data;
    } catch (_err) {
        return { ok: false, code: 'NETWORK_ERROR' };
    } finally {
        clearTimeout(timer);
    }
}

async function dispatchBookingEmails(bookingId, payload, slotHhmm) {
    const readableDate = formatReadableDate(payload.date);
    const labeledDetails = {};
    Object.entries(payload.categoryDetails || {}).forEach(([k, v]) => {
        labeledDetails[FIELD_LABELS[k] || k] = v;
    });

    // 1. Prefer free Gmail SMTP backend (branded HTML + .ics attachment, ZERO EmailJS branding)
    const smtpRes = await postJsonWithTimeout('/api/send-booking-email', {
        bookingId,
        fullName: payload.fullName,
        email: payload.email,
        companyName: payload.companyName,
        serviceCategoryTitle: payload.serviceCategoryTitle,
        consultationOptions: payload.consultationOptions,
        description: payload.description,
        date: payload.date,
        slotHhmm,
        timeSlot: payload.timeSlot,
        readableDate,
        timezone: payload.timezone,
        meetingType: payload.meetingType,
        budgetRange: payload.budgetRange,
        categoryDetails: labeledDetails
    });

    if (smtpRes.ok) {
        return { ok: true, provider: smtpRes.provider || 'server_email', customerSent: true };
    }

    // 2. Automatic fallback to EmailJS if Gmail SMTP secrets are not configured yet
    const plain = buildPlainBookingReceipt(bookingId, payload);
    const html = buildHtmlBookingReceipt(bookingId, payload);
    const options = (payload.consultationOptions || []).join(', ');
    const dynText = Object.entries(labeledDetails)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n');

    const params = {
        to_email: payload.email,
        to_name: payload.fullName,
        reply_to: payload.email,
        user_name: payload.fullName,
        user_email: payload.email,
        title: `Booking Confirmed: ${payload.serviceCategoryTitle} (${payload.date} · ${payload.timeSlot})`,
        message: plain,
        html_message: html,
        time: new Date().toLocaleString(),
        booking_id: bookingId,
        service_category: payload.serviceCategoryTitle,
        consultation_options: options,
        booking_date: readableDate,
        booking_time: payload.timeSlot,
        timezone: payload.timezone,
        meeting_type: payload.meetingType,
        budget_range: payload.budgetRange || 'Not specified',
        company_name: payload.companyName || 'Not provided',
        project_description: payload.description,
        category_details: dynText || 'None provided'
    };

    const [adminRes, custRes] = await Promise.all([
        sendEmailWithTimeout(EMAILJS_ADMIN_TEMPLATE_ID, params),
        EMAILJS_CUSTOMER_TEMPLATE_ID
            ? sendEmailWithTimeout(EMAILJS_CUSTOMER_TEMPLATE_ID, params)
            : Promise.resolve({ ok: false })
    ]);
    const customerSent = Boolean(custRes && custRes.ok);

    if (adminRes.code === 'GMAIL_RECONNECT_REQUIRED' || custRes?.code === 'GMAIL_RECONNECT_REQUIRED') {
        state.adminEmailRelayWarning = 'EmailJS returned 412 (Gmail_API: Invalid grant). Set GMAIL_USER and GMAIL_APP_PASSWORD in Secrets for free unbranded Gmail SMTP.';
    }

    return { ...adminRes, provider: 'emailjs', customerSent };
}

async function dispatchContactEmail(contactPayload) {
    const smtpRes = await postJsonWithTimeout('/api/send-contact-email', contactPayload);
    if (smtpRes.ok) return { ok: true, provider: 'gmail_smtp' };
    return sendEmailWithTimeout(EMAILJS_ADMIN_TEMPLATE_ID, {
        user_name: contactPayload.fullName,
        user_email: contactPayload.email,
        reply_to: contactPayload.email,
        to_email: contactPayload.email,
        title: contactPayload.subject,
        message: contactPayload.message,
        time: new Date().toLocaleString()
    });
}

// RFC 5545 Calendar Invite (.ics) converter (PKT UTC+5 -> UTC)
function downloadCalendarInvite(c) {
    const [y, m, d] = c.date.split('-').map(Number);
    const hh = Number(c.slotHhmm.slice(0, 2));
    const mm = Number(c.slotHhmm.slice(2, 4));
    const startUtc = new Date(Date.UTC(y, m - 1, d, hh - 5, mm, 0));
    const endUtc = new Date(startUtc.getTime() + 45 * 60 * 1000);
    const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const escIcs = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Bacha Hussain//Consultation Booking//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${c.bookingId}@bachahussain.me`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(startUtc)}`,
        `DTEND:${fmt(endUtc)}`,
        `SUMMARY:${escIcs(`Consultation: ${c.serviceCategoryTitle}`)}`,
        `DESCRIPTION:${escIcs(c.plainReceipt)}`,
        `LOCATION:${escIcs(c.meetingType)}`,
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bacha-hussain-booking-${c.date}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

async function submitBooking() {
    state.error = '';
    for (let s = 1; s <= 5; s++) {
        const err = validateStep(s);
        if (err) {
            state.error = err;
            state.step = s;
            renderBookingCard();
            return;
        }
    }

    await ensureFirebase();
    if (!firebaseReady || !db) {
        state.error = 'The booking database is not connected right now, so your appointment has NOT been saved. Please refresh and try again.';
        renderBookingCard();
        return;
    }

    const category = getSelectedCategory();
    const bookingId = generateId('bk', state.date);
    const slotHhmm = state.slotHhmm;
    const slotKey = `${state.date}__${slotHhmm}`;

    const bookingData = {
        serviceCategoryId: category.id,
        serviceCategoryTitle: category.title.slice(0, 100),
        consultationOptions: state.selectedOptions.slice(0, 8).map((o) => o.slice(0, 120)),
        fullName: state.fullName.trim().slice(0, 120),
        email: state.email.trim().slice(0, 160),
        companyName: state.companyName.trim().slice(0, 120),
        description: state.description.trim().slice(0, 2000),
        budgetRange: state.budgetRange.trim().slice(0, 80),
        meetingType: state.meetingType,
        categoryDetails: sanitizeCategoryDetails(category),
        date: state.date,
        timeSlot: state.timeSlot.slice(0, 30),
        timezone: state.timezone.slice(0, 64),
        slotKey,
        status: 'pending',
        emailStatus: 'pending',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    const slotData = {
        date: state.date,
        timeSlot: state.timeSlot.slice(0, 30),
        status: 'reserved',
        bookingId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    state.submitting = true;
    renderBookingCard();

    try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'bookings', bookingId), bookingData);
        batch.set(doc(db, 'bookedSlots', slotKey), slotData);
        await batch.commit();
    } catch (error) {
        const wrapped = handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
        state.submitting = false;
        const msg = wrapped.message.toLowerCase();
        if (msg.includes('permission') || msg.includes('already exists')) {
            state.error = 'That time slot may have just been booked. Please select another open slot.';
            await fetchBookedSlotsForDate(state.date, { force: true });
            state.step = 5;
        } else {
            state.error = 'Could not save your booking right now, so your slot is NOT confirmed yet. Please check your connection and try again.';
        }
        renderBookingCard();
        return;
    }

    // Update local slot cache immediately so it shows Booked on re-entry
    const cachedSet = slotCache.get(state.date) || new Set();
    cachedSet.add(slotHhmm);
    slotCache.set(state.date, cachedSet);

    const plainReceipt = buildPlainBookingReceipt(bookingId, bookingData);

    // Show confirmation screen INSTANTLY without blocking on EmailJS
    state.submitting = false;
    state.copyNotice = '';
    state.confirmation = {
        bookingId,
        slotHhmm,
        serviceCategoryTitle: bookingData.serviceCategoryTitle,
        consultationOptions: bookingData.consultationOptions,
        fullName: bookingData.fullName,
        email: bookingData.email,
        companyName: bookingData.companyName,
        date: bookingData.date,
        timeSlot: bookingData.timeSlot,
        timezone: bookingData.timezone,
        meetingType: bookingData.meetingType,
        budgetRange: bookingData.budgetRange,
        description: bookingData.description,
        categoryDetails: bookingData.categoryDetails,
        plainReceipt,
        emailState: 'pending',
        emailMessage: 'Sending structured confirmation email...'
    };
    renderBookingCard();

    // Dispatch emails asynchronously (Gmail SMTP first, EmailJS fallback)
    dispatchBookingEmails(bookingId, bookingData, slotHhmm).then((res) => {
        if (!state.confirmation || state.confirmation.bookingId !== bookingId) return;
        if (res.ok) {
            state.confirmation.emailState = 'sent';
            if (res.provider === 'brevo' || res.provider === 'gmail_smtp' || res.provider === 'server_email') {
                state.confirmation.emailMessage = `Branded confirmation email with calendar invite (.ics) sent to ${bookingData.email}.`;
            } else {
                state.confirmation.emailMessage = EMAILJS_CUSTOMER_TEMPLATE_ID && res.customerSent
                    ? `Confirmation email sent to ${bookingData.email} and Bacha Hussain.`
                    : `Notification email sent. Download the .ics invite or copy your summary below for your records.`;
            }
        } else {
            state.confirmation.emailState = 'warning';
            state.confirmation.emailMessage = 'Your booking IS confirmed and your slot is reserved, though automatic email could not be delivered right now. Use the buttons below to save your calendar invite or receipt.';
        }
        renderBookingCard();
    });
}

function resetBookingWizard() {
    state.step = 1;
    state.categoryId = '';
    state.selectedOptions = [];
    state.fullName = '';
    state.email = '';
    state.companyName = '';
    state.description = '';
    state.budgetRange = '';
    state.meetingType = MEETING_TYPES[0];
    state.categoryDetails = {};
    state.date = '';
    state.timeSlot = '';
    state.slotHhmm = '';
    state.bookedHhmm = new Set();
    state.slotError = '';
    state.error = '';
    state.copyNotice = '';
    state.confirmation = null;
    renderBookingCard();
}

// -------------------------------------------------------------------
// Rendering: 6-Step Booking Flow
// -------------------------------------------------------------------
function renderStepper() {
    const nav = el('div', 'booking-stepper');
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-label', 'Booking steps');

    STEP_LABELS.forEach((label, idx) => {
        const num = idx + 1;
        const btn = el('button', 'booking-step-item');
        btn.type = 'button';
        const isActive = num === state.step;
        const isComplete = num < state.step;
        if (isActive) btn.classList.add('is-active');
        if (isComplete) {
            btn.classList.add('is-complete', 'is-reachable');
            btn.addEventListener('click', () => goToStep(num));
        }
        const badge = el('span', 'booking-step-num');
        if (isComplete) badge.appendChild(el('i', 'fas fa-check'));
        else badge.textContent = String(num);
        btn.append(badge, el('span', 'booking-step-label', label));
        nav.appendChild(btn);
    });
    return nav;
}

function renderStep1(wrap) {
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 1: Select a Service Category'),
        el('p', '', 'Choose the consultation area that matches your project or business goal.')
    );
    wrap.appendChild(head);

    const tabs = el('div', 'booking-group-tabs');
    GROUP_FILTERS.forEach((grp) => {
        const b = el('button', 'booking-group-tab', grp);
        b.type = 'button';
        if (state.activeGroup === grp) b.classList.add('is-active');
        b.addEventListener('click', () => {
            state.activeGroup = grp;
            renderBookingCard();
        });
        tabs.appendChild(b);
    });
    wrap.appendChild(tabs);

    const grid = el('div', 'booking-categories-grid');
    SERVICE_CATEGORIES
        .filter((cat) => state.activeGroup === 'All' || cat.group === state.activeGroup)
        .forEach((cat) => {
            const card = el('button', 'booking-cat-card');
            card.type = 'button';
            if (state.categoryId === cat.id) card.classList.add('is-selected');

            const top = el('div', 'booking-cat-top');
            const iconBox = el('span', 'booking-cat-icon');
            iconBox.appendChild(el('i', cat.icon));
            top.append(iconBox, el('span', 'booking-cat-group', cat.group));

            card.append(
                top,
                el('span', 'booking-cat-title', cat.title),
                el('span', 'booking-cat-desc', cat.shortDesc)
            );
            card.addEventListener('click', () => {
                if (state.categoryId !== cat.id) {
                    state.categoryId = cat.id;
                    state.selectedOptions = [];
                    state.categoryDetails = {};
                }
                state.error = '';
                renderBookingCard();
            });
            grid.appendChild(card);
        });
    wrap.appendChild(grid);
}

function renderStep2(wrap) {
    const category = getSelectedCategory();
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 2: Choose Consultation Focus'),
        el('p', '', 'Select one or more topics you want to cover during the session.')
    );
    wrap.appendChild(head);
    if (!category) return;

    const banner = el('div', 'booking-selected-banner');
    const txt = el('span');
    txt.append('Selected service: ', el('strong', '', category.title));
    const changeBtn = el('button', 'booking-btn-secondary', 'Change');
    changeBtn.type = 'button';
    changeBtn.style.padding = '6px 12px';
    changeBtn.style.fontSize = '0.8rem';
    changeBtn.addEventListener('click', () => goToStep(1));
    banner.append(txt, changeBtn);
    wrap.appendChild(banner);

    const grid = el('div', 'booking-options-grid');
    category.options.forEach((opt) => {
        const selected = state.selectedOptions.includes(opt.title);
        const card = el('button', 'booking-option-card');
        card.type = 'button';
        if (selected) card.classList.add('is-selected');

        const chk = el('span', 'booking-option-check');
        chk.appendChild(el('i', 'fas fa-check'));
        const info = el('div', 'booking-option-text');
        info.append(el('strong', '', opt.title), el('span', '', opt.desc));
        card.append(chk, info);
        card.addEventListener('click', () => {
            if (state.selectedOptions.includes(opt.title)) {
                state.selectedOptions = state.selectedOptions.filter((x) => x !== opt.title);
            } else if (state.selectedOptions.length < 8) {
                state.selectedOptions = [...state.selectedOptions, opt.title];
            }
            state.error = '';
            renderBookingCard();
        });
        grid.appendChild(card);
    });
    wrap.appendChild(grid);
}

function makeField(labelText, required, control, isFull) {
    const f = el('div', 'booking-field' + (isFull ? ' is-full' : ''));
    const lbl = el('label');
    lbl.append(labelText, ' ');
    lbl.append(el('span', required ? 'booking-req' : 'booking-opt', required ? '*' : '(optional)'));
    f.append(lbl, control);
    return f;
}

function renderStep3(wrap) {
    const category = getSelectedCategory();
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 3: Client Registration & Project Details'),
        el('p', '', 'Register your name and email address so your booking receipt and slot details are tied to your consultation.')
    );
    wrap.appendChild(head);

    const grid = el('div', 'booking-form-grid');

    const nameInput = el('input', 'booking-input');
    nameInput.type = 'text';
    nameInput.maxLength = 120;
    nameInput.autocomplete = 'name';
    nameInput.placeholder = 'Your full name';
    nameInput.value = state.fullName;
    nameInput.addEventListener('input', (e) => { state.fullName = e.target.value; });
    grid.appendChild(makeField('Full Name', true, nameInput, false));

    const emailInput = el('input', 'booking-input');
    emailInput.type = 'email';
    emailInput.maxLength = 160;
    emailInput.autocomplete = 'email';
    emailInput.placeholder = 'you@example.com';
    emailInput.value = state.email;
    emailInput.addEventListener('input', (e) => { state.email = e.target.value; });
    grid.appendChild(makeField('Email Address (for confirmation)', true, emailInput, false));

    const companyInput = el('input', 'booking-input');
    companyInput.type = 'text';
    companyInput.maxLength = 120;
    companyInput.autocomplete = 'organization';
    companyInput.placeholder = 'Company, store, or brand name';
    companyInput.value = state.companyName;
    companyInput.addEventListener('input', (e) => { state.companyName = e.target.value; });
    grid.appendChild(makeField('Company Name', false, companyInput, false));

    const budgetSelect = el('select', 'booking-select');
    BUDGET_RANGES.forEach((b) => {
        const opt = el('option', '', b || 'Select a budget range (optional)');
        opt.value = b;
        if (state.budgetRange === b) opt.selected = true;
        budgetSelect.appendChild(opt);
    });
    budgetSelect.addEventListener('change', (e) => { state.budgetRange = e.target.value; });
    grid.appendChild(makeField('Budget Range', false, budgetSelect, false));

    const meetingSelect = el('select', 'booking-select');
    MEETING_TYPES.forEach((m) => {
        const opt = el('option', '', m);
        opt.value = m;
        if (state.meetingType === m) opt.selected = true;
        meetingSelect.appendChild(opt);
    });
    meetingSelect.addEventListener('change', (e) => { state.meetingType = e.target.value; });
    grid.appendChild(makeField('Preferred Meeting Type', true, meetingSelect, true));

    const descInput = el('textarea', 'booking-textarea');
    descInput.maxLength = 2000;
    descInput.placeholder = 'Briefly describe your project, challenge, or goals (at least 10 characters)...';
    descInput.value = state.description;
    descInput.addEventListener('input', (e) => { state.description = e.target.value; });
    grid.appendChild(makeField('Project or Business Description', true, descInput, true));

    wrap.appendChild(grid);

    const dynKey = category?.dynamicType;
    if (dynKey && DYNAMIC_FIELD_CONFIG[dynKey]) {
        const cfg = DYNAMIC_FIELD_CONFIG[dynKey];
        const dynBox = el('div', 'booking-dynamic-box');
        dynBox.append(
            el('h4', 'booking-dynamic-title', cfg.heading),
            el('p', 'booking-dynamic-hint', cfg.hint)
        );
        const dynGrid = el('div', 'booking-form-grid');
        cfg.fields.forEach((f) => {
            let control;
            if (f.type === 'textarea') {
                control = el('textarea', 'booking-textarea');
                control.maxLength = f.maxLength;
                control.placeholder = f.placeholder || '';
                control.value = state.categoryDetails[f.key] || '';
                control.addEventListener('input', (e) => { state.categoryDetails[f.key] = e.target.value; });
            } else if (f.type === 'select') {
                control = el('select', 'booking-select');
                f.options.forEach((o) => {
                    const opt = el('option', '', o || 'Select current stage');
                    opt.value = o;
                    if ((state.categoryDetails[f.key] || '') === o) opt.selected = true;
                    control.appendChild(opt);
                });
                control.addEventListener('change', (e) => { state.categoryDetails[f.key] = e.target.value; });
            } else {
                control = el('input', 'booking-input');
                control.type = 'text';
                control.maxLength = f.maxLength;
                control.placeholder = f.placeholder || '';
                control.value = state.categoryDetails[f.key] || '';
                control.addEventListener('input', (e) => { state.categoryDetails[f.key] = e.target.value; });
            }
            dynGrid.appendChild(makeField(f.label, false, control, f.type === 'textarea'));
        });
        dynBox.appendChild(dynGrid);
        wrap.appendChild(dynBox);
    }

    const privacy = el('p', 'booking-privacy-note');
    privacy.append(el('i', 'fas fa-shield-halved'), ' No password or payment info required—only essential consultation details are saved.');
    wrap.appendChild(privacy);
}

function renderStep4(wrap) {
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 4: Select a Consultation Date'),
        el('p', '', 'Pick any upcoming date. Available time slots load instantly as soon as you choose a date.')
    );
    wrap.appendChild(head);

    const cal = el('div', 'booking-calendar-wrap');
    const nav = el('div', 'booking-cal-nav');

    const now = new Date();
    const isCurrentMonth = state.calYear === now.getFullYear() && state.calMonth === now.getMonth();

    const prevBtn = el('button', 'booking-cal-btn');
    prevBtn.type = 'button';
    prevBtn.disabled = isCurrentMonth;
    prevBtn.setAttribute('aria-label', 'Previous month');
    prevBtn.appendChild(el('i', 'fas fa-chevron-left'));
    prevBtn.addEventListener('click', () => {
        if (state.calMonth === 0) {
            state.calMonth = 11;
            state.calYear -= 1;
        } else {
            state.calMonth -= 1;
        }
        renderBookingCard();
    });

    const monthName = new Date(state.calYear, state.calMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    const nextBtn = el('button', 'booking-cal-btn');
    nextBtn.type = 'button';
    nextBtn.setAttribute('aria-label', 'Next month');
    nextBtn.appendChild(el('i', 'fas fa-chevron-right'));
    nextBtn.addEventListener('click', () => {
        if (state.calMonth === 11) {
            state.calMonth = 0;
            state.calYear += 1;
        } else {
            state.calMonth += 1;
        }
        renderBookingCard();
    });

    nav.append(prevBtn, el('span', 'booking-cal-month', monthName), nextBtn);
    cal.appendChild(nav);

    const weekdays = el('div', 'booking-cal-weekdays');
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((wd) => weekdays.appendChild(el('span', '', wd)));
    cal.appendChild(weekdays);

    const daysGrid = el('div', 'booking-cal-days');
    const firstDayIdx = new Date(state.calYear, state.calMonth, 1).getDay();
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const today = todayStr();

    for (let i = 0; i < firstDayIdx; i++) {
        daysGrid.appendChild(el('span', 'booking-cal-day is-empty'));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dStr = toDateStr(state.calYear, state.calMonth, day);
        const btn = el('button', 'booking-cal-day', String(day));
        btn.type = 'button';
        const isPast = dStr < today;
        const isSun = new Date(state.calYear, state.calMonth, day).getDay() === 0;
        btn.disabled = isPast || isSun;
        if (dStr === today) btn.classList.add('is-today');
        if (dStr === state.date) btn.classList.add('is-selected');
        btn.addEventListener('click', () => {
            if (state.date !== dStr) {
                state.date = dStr;
                state.slotHhmm = '';
                state.timeSlot = '';
                // Pre-fetch silently so Step 5 renders instantly!
                fetchBookedSlotsForDate(dStr, { silent: true });
            }
            state.error = '';
            renderBookingCard();
        });
        daysGrid.appendChild(btn);
    }

    cal.appendChild(daysGrid);

    const legend = el('div', 'booking-cal-legend');
    legend.append(
        el('span', '', state.date ? `Selected: ${formatReadableDate(state.date)}` : 'Sundays are closed for consultations'),
        el('span', '', `Your timezone: ${state.timezone}`)
    );
    cal.appendChild(legend);
    wrap.appendChild(cal);
}

function renderStep5(wrap) {
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 5: Pick an Available Time Slot'),
        el('p', '', 'Reserved slots are synced with Firestore to prevent double-booking.')
    );
    wrap.appendChild(head);

    const meta = el('div', 'booking-slots-meta');
    meta.append(
        el('span', '', `Date: ${formatReadableDate(state.date)}`),
        el('span', '', 'All slots shown in PKT (UTC+5)')
    );
    const refreshBtn = el('button', 'booking-btn-secondary', 'Refresh Slots');
    refreshBtn.type = 'button';
    refreshBtn.style.padding = '6px 12px';
    refreshBtn.style.fontSize = '0.8rem';
    refreshBtn.addEventListener('click', () => fetchBookedSlotsForDate(state.date, { force: true }));
    meta.appendChild(refreshBtn);
    wrap.appendChild(meta);

    if (state.slotError) {
        const err = el('div', 'booking-alert is-error');
        err.append(el('i', 'fas fa-circle-exclamation'), ` ${state.slotError}`);
        wrap.appendChild(err);
    }

    // Show slots immediately using cached state (no blocking full-screen spinner)
    const grid = el('div', 'booking-slots-grid');
    TIME_SLOTS.forEach((slot) => {
        const taken = state.bookedHhmm.has(slot.hhmm);
        const btn = el('button', 'booking-slot-btn');
        btn.type = 'button';
        btn.disabled = taken;
        if (state.slotHhmm === slot.hhmm && !taken) btn.classList.add('is-selected');
        btn.append(
            el('span', '', slot.label),
            el('small', '', taken ? 'Booked' : 'Available')
        );
        btn.addEventListener('click', () => {
            state.slotHhmm = slot.hhmm;
            state.timeSlot = slot.label;
            state.error = '';
            renderBookingCard();
        });
        grid.appendChild(btn);
    });
    wrap.appendChild(grid);

    if (state.loadingSlots) {
        wrap.appendChild(el('p', 'booking-step-hint', 'Syncing latest reservations in the background...'));
    }
}

function addReviewRow(dl, label, value) {
    const row = el('div', 'booking-review-row');
    row.append(el('dt', '', label), el('dd', '', value || 'Not provided'));
    dl.appendChild(row);
}

function renderStep6(wrap) {
    const category = getSelectedCategory();
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 6: Review & Confirm Appointment'),
        el('p', '', 'Confirm your booking below to lock your slot immediately and generate your complete confirmation receipt.')
    );
    wrap.appendChild(head);

    const grid = el('div', 'booking-review-grid');

    const block1 = el('div', 'booking-review-block');
    block1.appendChild(el('h4', '', 'Service & Schedule'));
    const dl1 = el('dl', 'booking-review-dl');
    addReviewRow(dl1, 'Service Category', category?.title || '');
    addReviewRow(dl1, 'Consultation Focus', state.selectedOptions.join(', '));
    addReviewRow(dl1, 'Date', formatReadableDate(state.date));
    addReviewRow(dl1, 'Time Slot', state.timeSlot);
    addReviewRow(dl1, 'Meeting Type', state.meetingType);
    block1.appendChild(dl1);

    const block2 = el('div', 'booking-review-block');
    block2.appendChild(el('h4', '', 'Registered Client Details'));
    const dl2 = el('dl', 'booking-review-dl');
    addReviewRow(dl2, 'Full Name', state.fullName.trim());
    addReviewRow(dl2, 'Email', state.email.trim());
    addReviewRow(dl2, 'Company', state.companyName.trim() || 'Not provided');
    addReviewRow(dl2, 'Budget Range', state.budgetRange || 'Not specified');
    block2.appendChild(dl2);

    const block3 = el('div', 'booking-review-block is-full');
    block3.appendChild(el('h4', '', 'Project / Business Brief'));
    const dl3 = el('dl', 'booking-review-dl');
    addReviewRow(dl3, 'Description', state.description.trim());
    Object.entries(sanitizeCategoryDetails(category)).forEach(([k, v]) => addReviewRow(dl3, FIELD_LABELS[k] || k, v));
    block3.appendChild(dl3);

    grid.append(block1, block2, block3);
    wrap.appendChild(grid);
}

function renderConfirmation(wrap) {
    const c = state.confirmation;
    const box = el('div', 'booking-confirmation-card');
    const icon = el('div', 'booking-confirmation-icon');
    icon.appendChild(el('i', 'fas fa-check'));

    const refBtn = el('button', 'booking-confirmation-ref');
    refBtn.type = 'button';
    refBtn.title = 'Click to copy Booking ID';
    refBtn.append(
        el('span', 'booking-ref-label', 'Booking ID'),
        el('strong', 'booking-ref-code', c.bookingId),
        el('i', 'fas fa-copy booking-ref-copy')
    );
    refBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(c.bookingId);
            state.copyNotice = `Booking ID ${c.bookingId} copied!`;
        } catch (_err) {
            state.copyNotice = `Booking ID: ${c.bookingId}`;
        }
        renderBookingCard();
    });

    box.append(
        icon,
        el('h3', '', 'Booking Confirmed'),
        el('p', '', 'Your consultation time slot is reserved. A summary of your booking is ready below.'),
        refBtn
    );

    const emailBanner = el('div', `booking-email-banner is-${c.emailState === 'sent' ? 'success' : c.emailState === 'pending' ? 'pending' : 'warning'}`);
    const emailIcon = c.emailState === 'sent'
        ? 'fas fa-envelope-circle-check'
        : c.emailState === 'pending'
            ? 'fas fa-circle-notch fa-spin'
            : 'fas fa-circle-info';
    emailBanner.append(el('i', emailIcon), el('span', '', c.emailMessage));
    box.appendChild(emailBanner);

    const summary = el('div', 'booking-confirmation-summary');
    const dl = el('dl', 'booking-review-dl');
    addReviewRow(dl, 'Full Name', c.fullName);
    addReviewRow(dl, 'Email', c.email);
    addReviewRow(dl, 'Company', c.companyName || 'Not provided');
    addReviewRow(dl, 'Service Category', c.serviceCategoryTitle);
    addReviewRow(dl, 'Consultation Focus', c.consultationOptions.join(', '));
    addReviewRow(dl, 'Date', formatReadableDate(c.date));
    addReviewRow(dl, 'Time Slot', c.timeSlot);
    addReviewRow(dl, 'Your Timezone', c.timezone);
    addReviewRow(dl, 'Meeting Type', c.meetingType);
    addReviewRow(dl, 'Budget Range', c.budgetRange || 'Not specified');
    addReviewRow(dl, 'Description', c.description);
    Object.entries(c.categoryDetails || {}).forEach(([k, v]) => addReviewRow(dl, FIELD_LABELS[k] || k, v));
    summary.appendChild(dl);
    box.appendChild(summary);

    const actions = el('div', 'booking-confirmation-actions');

    const icsBtn = el('button', 'booking-btn-primary');
    icsBtn.type = 'button';
    icsBtn.append(el('i', 'fas fa-calendar-plus'), ' Download Calendar (.ics)');
    icsBtn.addEventListener('click', () => downloadCalendarInvite(c));

    const copyBtn = el('button', 'booking-btn-secondary');
    copyBtn.type = 'button';
    copyBtn.append(el('i', 'fas fa-copy'), ' Copy Receipt');
    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(c.plainReceipt);
            state.copyNotice = 'Receipt copied to clipboard!';
        } catch (_err) {
            state.copyNotice = 'Select and copy the summary above if clipboard access is blocked.';
        }
        renderBookingCard();
    });

    const waBtn = el('a', 'booking-btn-secondary');
    waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(c.plainReceipt)}`;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.append(el('i', 'fab fa-whatsapp'), ' Send on WhatsApp');

    const mailBtn = el('a', 'booking-btn-secondary');
    mailBtn.href = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(`Booking ${c.bookingId}: ${c.serviceCategoryTitle}`)}&body=${encodeURIComponent(c.plainReceipt)}`;
    mailBtn.append(el('i', 'fas fa-envelope'), ' Email Copy');

    actions.append(icsBtn, copyBtn, waBtn, mailBtn);
    box.appendChild(actions);

    if (state.copyNotice) {
        box.appendChild(el('p', 'booking-step-hint', state.copyNotice));
    }

    const newWrap = el('div', '');
    newWrap.style.marginTop = '22px';
    const newBtn = el('button', 'booking-btn-secondary', 'Book Another Consultation');
    newBtn.type = 'button';
    newBtn.addEventListener('click', resetBookingWizard);
    newWrap.appendChild(newBtn);
    box.appendChild(newWrap);

    wrap.appendChild(box);
}

function renderBookingCard() {
    const root = document.getElementById('bookingCardRoot');
    if (!root) return;
    root.textContent = '';

    if (state.confirmation) {
        renderConfirmation(root);
        return;
    }

    root.appendChild(renderStepper());

    const body = el('div', 'booking-step-body');
    if (state.step === 1) renderStep1(body);
    else if (state.step === 2) renderStep2(body);
    else if (state.step === 3) renderStep3(body);
    else if (state.step === 4) renderStep4(body);
    else if (state.step === 5) renderStep5(body);
    else if (state.step === 6) renderStep6(body);
    root.appendChild(body);

    if (state.error) {
        const alert = el('div', 'booking-alert is-error');
        alert.setAttribute('role', 'alert');
        alert.append(el('i', 'fas fa-triangle-exclamation'), ` ${state.error}`);
        root.appendChild(alert);
    }

    const footer = el('div', 'booking-nav-footer');
    const backBtn = el('button', 'booking-btn-secondary');
    backBtn.type = 'button';
    backBtn.disabled = state.step === 1 || state.submitting;
    backBtn.append(el('i', 'fas fa-arrow-left'), ' Back');
    backBtn.addEventListener('click', () => goToStep(state.step - 1));

    const nextBtn = el('button', 'booking-btn-primary');
    nextBtn.type = 'button';
    nextBtn.disabled = state.submitting;

    if (state.step < 6) {
        nextBtn.append('Continue ', el('i', 'fas fa-arrow-right'));
        nextBtn.addEventListener('click', () => goToStep(state.step + 1));
    } else if (state.submitting) {
        nextBtn.append(el('i', 'fas fa-circle-notch fa-spin'), ' Reserving Slot...');
    } else {
        nextBtn.append(el('i', 'fas fa-calendar-check'), ' Confirm Appointment');
        nextBtn.addEventListener('click', submitBooking);
    }

    footer.append(backBtn, nextBtn);
    root.appendChild(footer);
}

// -------------------------------------------------------------------
// Bottom Contact Form (#portfolio-contact-form): Firestore + EmailJS
// -------------------------------------------------------------------
function wireContactForm() {
    const form = document.getElementById('portfolio-contact-form');
    const statusBox = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');
    if (!form || !submitBtn || !statusBox) return;

    form.dataset.managedByBooking = 'true';
    const originalBtnText = submitBtn.textContent || 'Send Message';

    let noteEl = document.getElementById('contact-inline-note');
    if (!noteEl) {
        noteEl = el('div', 'contact-inline-note');
        noteEl.id = 'contact-inline-note';
        form.appendChild(noteEl);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        noteEl.textContent = '';

        const fullName = (form.user_name?.value || '').trim().slice(0, 120);
        const email = (form.user_email?.value || '').trim().slice(0, 160);
        const subject = (form.title?.value || '').trim().slice(0, 180);
        const message = (form.message?.value || '').trim().slice(0, 3000);

        if (fullName.length < 2 || !EMAIL_REGEX.test(email) || subject.length < 2 || message.length < 5) {
            statusBox.textContent = 'Please complete all fields with a valid email address.';
            statusBox.className = 'status-message error visible';
            statusBox.style.display = 'block';
            return;
        }

        const timeInput = document.getElementById('contact-time');
        if (timeInput) timeInput.value = new Date().toLocaleString();

        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        statusBox.style.display = 'none';

        let savedToDb = false;
        const msgId = generateId('msg');

        await ensureFirebase();
        if (firebaseReady && db) {
            try {
                await setDoc(doc(db, 'contactMessages', msgId), {
                    fullName,
                    email,
                    subject,
                    message,
                    status: 'new',
                    emailStatus: 'pending',
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
                savedToDb = true;
            } catch (error) {
                handleFirestoreError(error, OperationType.CREATE, `contactMessages/${msgId}`);
            }
        }

        if (savedToDb) {
            // Instant success UX — message is safely persisted in Firestore inbox!
            submitBtn.textContent = 'Message Sent!';
            submitBtn.style.background = '#10b981';
            statusBox.textContent = 'Thank you! Your message has been received and saved directly to Bacha’s inbox.';
            statusBox.className = 'status-message success visible';
            statusBox.style.display = 'block';
            form.reset();

            setTimeout(() => {
                submitBtn.textContent = originalBtnText;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 3500);

            // Try free Gmail SMTP first, EmailJS fallback
            dispatchContactEmail({ fullName, email, subject, message }).then((emailRes) => {
                if (emailRes.ok) {
                    noteEl.textContent = 'Email notification delivered as well.';
                } else {
                    if (emailRes.code === 'GMAIL_RECONNECT_REQUIRED') {
                        state.adminEmailRelayWarning = 'Configure GMAIL_USER and GMAIL_APP_PASSWORD in Secrets for free unbranded Gmail SMTP.';
                    }
                    noteEl.textContent = '';
                    const waLink = el('a', '', 'message on WhatsApp');
                    waLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Bacha, I sent a message on your website about: ${subject}`)}`;
                    waLink.target = '_blank';
                    waLink.rel = 'noopener noreferrer';
                    noteEl.append('Saved safely to inbox (instant email alert is currently paused). Need a faster reply? You can also ', waLink, '.');
                }
            });
            return;
        }

        // Fallback if Firestore wasn't reachable — try SMTP/EmailJS directly
        const emailRes = await dispatchContactEmail({ fullName, email, subject, message });

        if (emailRes.ok) {
            submitBtn.textContent = 'Message Sent!';
            submitBtn.style.background = '#10b981';
            statusBox.textContent = 'Thank you! Your message has been emailed to Bacha.';
            statusBox.className = 'status-message success visible';
            statusBox.style.display = 'block';
            form.reset();
        } else {
            submitBtn.textContent = 'Try WhatsApp or Email';
            submitBtn.style.background = '#d97706';
            statusBox.textContent = 'Could not reach the server right now. Please reach out directly via WhatsApp or email.';
            statusBox.className = 'status-message error visible';
            statusBox.style.display = 'block';
        }

        setTimeout(() => {
            submitBtn.textContent = originalBtnText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
        }, 4000);
    });
}

// -------------------------------------------------------------------
// Admin Dashboard (Consultations + Contact Messages)
// -------------------------------------------------------------------
function openAdminModal() {
    const modal = document.getElementById('bookingAdminModal');
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    fetch('/api/email-status')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
            if (data && typeof data.configured === 'boolean') {
                state.smtpConfigured = data.configured;
                if (isCurrentUserAdmin) renderAdminModalBody();
            }
        })
        .catch(() => {});
    ensureFirebase().then(() => {
        if (isCurrentUserAdmin) loadAdminData();
        else renderAdminModalBody();
    });
}

function closeAdminModal() {
    const modal = document.getElementById('bookingAdminModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function handleAdminSignIn() {
    if (!firebaseReady || !auth || !googleProvider) {
        state.adminError = 'Authentication is still initializing. Please wait a moment and click Sign in again.';
        ensureFirebase();
        renderAdminModalBody();
        return;
    }
    state.adminError = '';
    // Call signInWithPopup synchronously inside the click event so browsers preserve the user gesture.
    signInWithPopup(auth, googleProvider).catch((error) => {
        const code = error?.code || '';
        if (code === 'auth/popup-blocked') {
            state.adminError = 'Your browser blocked the Google Sign-In popup. Allow popups for this site in the address bar (or open the app in a full browser tab) and click Sign in again.';
        } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
            state.adminError = 'Sign-in window was closed before completing login. Click Sign in with Google to try again.';
        } else if (code === 'auth/unauthorized-domain') {
            state.adminError = 'This domain is not yet authorized in Firebase Authentication. Add it under Authentication → Settings → Authorized domains in the Firebase Console.';
        } else {
            state.adminError = error instanceof Error ? error.message : 'Sign-in failed. Please try again.';
        }
        renderAdminModalBody();
    });
}

async function handleAdminSignOut() {
    if (!auth) return;
    await signOut(auth);
    state.adminBookings = [];
    state.adminMessages = [];
    renderAdminModalBody();
}

async function loadAdminData() {
    if (!isCurrentUserAdmin || !db) {
        renderAdminModalBody();
        return;
    }
    state.adminLoading = true;
    state.adminError = '';
    renderAdminModalBody();

    try {
        const [bookingsSnap, messagesSnap] = await Promise.all([
            getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(100))),
            getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(100)))
        ]);
        state.adminBookings = bookingsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        state.adminMessages = messagesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookings/contactMessages');
        state.adminError = 'Could not load admin records from Firestore.';
    } finally {
        state.adminLoading = false;
        renderAdminModalBody();
    }
}

async function saveAdminBookingUpdate(booking, nextStatus, nextEmailStatus, nextNotes) {
    if (!isCurrentUserAdmin || !db) return;
    state.adminError = '';
    const ref = doc(db, 'bookings', booking.id);
    try {
        if (nextStatus === 'cancelled' && booking.slotKey) {
            const batch = writeBatch(db);
            batch.update(ref, {
                status: nextStatus,
                emailStatus: nextEmailStatus,
                adminNotes: nextNotes.trim().slice(0, 1000),
                updatedAt: serverTimestamp()
            });
            const slotRef = doc(db, 'bookedSlots', booking.slotKey);
            const slotSnap = await getDoc(slotRef);
            if (slotSnap.exists() && slotSnap.data().bookingId === booking.id) {
                batch.delete(slotRef);
            }
            await batch.commit();
            slotCache.delete(booking.date);
        } else {
            await updateDoc(ref, {
                status: nextStatus,
                emailStatus: nextEmailStatus,
                adminNotes: nextNotes.trim().slice(0, 1000),
                updatedAt: serverTimestamp()
            });
        }
        await loadAdminData();
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
        state.adminError = 'Failed to update booking status.';
        renderAdminModalBody();
    }
}

async function deleteBookingAndReleaseSlot(booking) {
    if (!isCurrentUserAdmin || !db) return;
    state.adminError = '';
    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'bookings', booking.id));
        if (booking.slotKey) {
            const slotRef = doc(db, 'bookedSlots', booking.slotKey);
            const slotSnap = await getDoc(slotRef);
            if (slotSnap.exists() && slotSnap.data().bookingId === booking.id) {
                batch.delete(slotRef);
            }
        }
        await batch.commit();
        slotCache.delete(booking.date);
        await loadAdminData();
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `bookings/${booking.id}`);
        state.adminError = 'Could not delete booking and release its time slot.';
        renderAdminModalBody();
    }
}

async function updateContactMessageStatus(msg, nextStatus) {
    if (!isCurrentUserAdmin || !db) return;
    try {
        await updateDoc(doc(db, 'contactMessages', msg.id), {
            status: nextStatus,
            emailStatus: msg.emailStatus || 'pending',
            updatedAt: serverTimestamp()
        });
        await loadAdminData();
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${msg.id}`);
        state.adminError = 'Failed to update message status.';
        renderAdminModalBody();
    }
}

async function deleteContactMessage(msg) {
    if (!isCurrentUserAdmin || !db) return;
    try {
        await deleteDoc(doc(db, 'contactMessages', msg.id));
        await loadAdminData();
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `contactMessages/${msg.id}`);
        state.adminError = 'Failed to delete contact message.';
        renderAdminModalBody();
    }
}

function renderAdminModalBody() {
    const body = document.getElementById('adminModalBody');
    const signOutBtn = document.getElementById('adminSignOutBtn');
    if (!body) return;
    body.textContent = '';

    if (signOutBtn) signOutBtn.style.display = currentUser ? 'inline-flex' : 'none';

    if (!authReady) {
        body.appendChild(el('div', 'admin-empty', 'Checking authentication status...'));
        return;
    }

    if (!currentUser) {
        const gate = el('div', 'admin-auth-gate');
        gate.append(
            el('i', 'fas fa-lock'),
            el('h4', '', 'Administrator Sign-In Required'),
            el('p', '', 'Sign in with your authorized Google account to manage consultation bookings and contact form messages.')
        );
        const btn = el('button', 'booking-btn-primary');
        btn.type = 'button';
        btn.append(el('i', 'fab fa-google'), ' Sign in with Google');
        btn.addEventListener('click', handleAdminSignIn);
        gate.appendChild(btn);
        if (state.adminError) gate.appendChild(el('div', 'booking-alert is-error', state.adminError));
        body.appendChild(gate);
        return;
    }

    if (!isCurrentUserAdmin) {
        const gate = el('div', 'admin-auth-gate');
        gate.append(
            el('i', 'fas fa-user-shield'),
            el('h4', '', 'Access Restricted'),
            el('p', '', `Signed in as ${currentUser.email || 'unknown user'}. Only the authorized administrator account can read private bookings and messages.`)
        );
        const btn = el('button', 'booking-btn-secondary', 'Sign Out');
        btn.type = 'button';
        btn.addEventListener('click', handleAdminSignOut);
        gate.appendChild(btn);
        body.appendChild(gate);
        return;
    }

    // Email provider status notice
    const relay = el('div', 'admin-relay-notice');
    relay.append(
        el('strong', '', 'Email Delivery: '),
        state.smtpConfigured
            ? 'Free branded email service is active — HTML confirmations with .ics calendar invites send with zero EmailJS branding.'
            : (state.adminEmailRelayWarning || 'Currently using EmailJS fallback (includes EmailJS footer). Add BREVO_API_KEY + BREVO_SENDER_EMAIL (free, no App Password needed) in Settings → Secrets for zero-branding branded emails.')
    );
    body.appendChild(relay);

    if (state.adminError) body.appendChild(el('div', 'booking-alert is-error', state.adminError));

    // Tabs
    const tabs = el('div', 'admin-tabs');
    const bookingsTab = el('button', 'admin-tab-btn' + (state.adminTab === 'bookings' ? ' is-active' : ''));
    bookingsTab.type = 'button';
    bookingsTab.append('Consultations ', el('span', 'admin-tab-count', String(state.adminBookings.length)));
    bookingsTab.addEventListener('click', () => {
        state.adminTab = 'bookings';
        renderAdminModalBody();
    });

    const newMsgCount = state.adminMessages.filter((m) => m.status === 'new').length;
    const msgsTab = el('button', 'admin-tab-btn' + (state.adminTab === 'messages' ? ' is-active' : ''));
    msgsTab.type = 'button';
    msgsTab.append('Contact Messages ', el('span', 'admin-tab-count', `${newMsgCount}/${state.adminMessages.length}`));
    msgsTab.addEventListener('click', () => {
        state.adminTab = 'messages';
        renderAdminModalBody();
    });
    tabs.append(bookingsTab, msgsTab);
    body.appendChild(tabs);

    if (state.adminTab === 'messages') {
        renderAdminMessagesTab(body);
        return;
    }

    // Consultations KPI Row
    const all = state.adminBookings;
    const kpiRow = el('div', 'admin-kpi-row');
    [
        ['Total Bookings', all.length],
        ['Pending', all.filter((b) => b.status === 'pending').length],
        ['Confirmed', all.filter((b) => b.status === 'confirmed').length],
        ['Completed', all.filter((b) => b.status === 'completed').length]
    ].forEach(([label, val]) => {
        const k = el('div', 'admin-kpi-card');
        k.append(el('span', '', label), el('strong', '', String(val)));
        kpiRow.appendChild(k);
    });
    body.appendChild(kpiRow);

    const filters = el('div', 'admin-filter-bar');
    const searchInput = el('input', 'booking-input');
    searchInput.type = 'search';
    searchInput.placeholder = 'Search client, email, company, or ref...';
    searchInput.value = state.adminSearch;
    searchInput.addEventListener('input', (e) => {
        state.adminSearch = e.target.value;
        renderAdminBookingsList();
    });

    const catSelect = el('select', 'booking-select');
    const allCatOpt = el('option', '', 'All Service Categories');
    allCatOpt.value = 'all';
    catSelect.appendChild(allCatOpt);
    SERVICE_CATEGORIES.forEach((cat) => {
        const o = el('option', '', cat.title);
        o.value = cat.id;
        if (state.adminCategoryFilter === cat.id) o.selected = true;
        catSelect.appendChild(o);
    });
    catSelect.addEventListener('change', (e) => {
        state.adminCategoryFilter = e.target.value;
        renderAdminBookingsList();
    });

    const statusSelect = el('select', 'booking-select');
    [['all', 'All Statuses'], ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['cancelled', 'Cancelled']].forEach(([v, l]) => {
        const o = el('option', '', l);
        o.value = v;
        if (state.adminStatusFilter === v) o.selected = true;
        statusSelect.appendChild(o);
    });
    statusSelect.addEventListener('change', (e) => {
        state.adminStatusFilter = e.target.value;
        renderAdminBookingsList();
    });

    const refreshBtn = el('button', 'booking-btn-secondary', 'Refresh');
    refreshBtn.type = 'button';
    refreshBtn.addEventListener('click', loadAdminData);

    filters.append(searchInput, catSelect, statusSelect, refreshBtn);
    body.appendChild(filters);

    const listWrap = el('div', 'admin-bookings-list');
    listWrap.id = 'adminBookingsListWrap';
    body.appendChild(listWrap);

    renderAdminBookingsList();
}

function renderAdminMessagesTab(body) {
    if (state.adminLoading) {
        body.appendChild(el('div', 'admin-empty', 'Loading contact messages...'));
        return;
    }
    if (!state.adminMessages.length) {
        body.appendChild(el('div', 'admin-empty', 'No contact form messages saved yet.'));
        return;
    }
    const list = el('div', 'admin-bookings-list');
    state.adminMessages.forEach((m) => {
        const item = el('article', 'admin-booking-item');
        const top = el('div', 'admin-booking-top');
        const heading = el('div');
        heading.append(
            el('h4', 'admin-booking-title', m.subject || 'Contact Message'),
            el('div', 'admin-booking-sub', `${m.fullName} · ${m.email} · ${formatTimestamp(m.createdAt)}`)
        );
        const badge = el('span', `admin-status-badge status-${m.status === 'replied' ? 'confirmed' : m.status === 'read' ? 'completed' : 'pending'}`, (m.status || 'new').toUpperCase());
        top.append(heading, badge);
        item.append(top, el('p', 'admin-booking-desc', m.message || ''));

        const ctrl = el('div', 'admin-msg-controls');
        const statusSel = el('select', 'booking-select');
        ['new', 'read', 'replied'].forEach((s) => {
            const o = el('option', '', `Status: ${s}`);
            o.value = s;
            if (m.status === s) o.selected = true;
            statusSel.appendChild(o);
        });
        const saveBtn = el('button', 'booking-btn-primary', 'Update Status');
        saveBtn.type = 'button';
        saveBtn.style.padding = '10px 16px';
        saveBtn.addEventListener('click', () => updateContactMessageStatus(m, statusSel.value));

        const delBtn = el('button', 'booking-btn-danger', 'Delete');
        delBtn.type = 'button';
        delBtn.style.padding = '10px 14px';
        delBtn.addEventListener('click', () => deleteContactMessage(m));

        ctrl.append(statusSel, saveBtn, delBtn);
        item.appendChild(ctrl);
        list.appendChild(item);
    });
    body.appendChild(list);
}

function renderAdminBookingsList() {
    const wrap = document.getElementById('adminBookingsListWrap');
    if (!wrap) return;
    wrap.textContent = '';

    if (state.adminLoading) {
        wrap.appendChild(el('div', 'admin-empty', 'Loading bookings...'));
        return;
    }

    const q = state.adminSearch.trim().toLowerCase();
    const filtered = state.adminBookings.filter((b) => {
        if (state.adminCategoryFilter !== 'all' && b.serviceCategoryId !== state.adminCategoryFilter) return false;
        if (state.adminStatusFilter !== 'all' && b.status !== state.adminStatusFilter) return false;
        if (q) {
            const hay = `${b.id} ${b.fullName} ${b.email} ${b.companyName} ${b.serviceCategoryTitle} ${b.description}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    if (!filtered.length) {
        wrap.appendChild(el('div', 'admin-empty', 'No bookings match the selected filters.'));
        return;
    }

    filtered.forEach((b) => {
        const item = el('article', 'admin-booking-item');
        const top = el('div', 'admin-booking-top');
        const heading = el('div');
        heading.append(
            el('h4', 'admin-booking-title', `${b.fullName} — ${b.email}`),
            el('div', 'admin-booking-sub', `Ref: ${b.id}${b.companyName ? ` · ${b.companyName}` : ''}`)
        );
        const badges = el('div', 'admin-badges');
        badges.append(
            el('span', 'admin-cat-badge', b.serviceCategoryTitle || b.serviceCategoryId),
            el('span', `admin-status-badge status-${b.status}`, (b.status || 'pending').toUpperCase())
        );
        top.append(heading, badges);
        item.appendChild(top);

        const meta = el('div', 'admin-booking-meta');
        meta.append(
            el('div', '', `Date: ${b.date || '—'} · ${b.timeSlot || '—'}`),
            el('div', '', `Meeting: ${b.meetingType || '—'}`),
            el('div', '', `Budget: ${b.budgetRange || 'Not specified'}`)
        );
        item.appendChild(meta);

        if (Array.isArray(b.consultationOptions) && b.consultationOptions.length) {
            item.appendChild(el('div', 'admin-booking-sub', `Focus: ${b.consultationOptions.join(', ')}`));
        }
        item.appendChild(el('p', 'admin-booking-desc', b.description || ''));

        const dynEntries = Object.entries(b.categoryDetails || {});
        if (dynEntries.length) {
            const dynBox = el('div', 'admin-dynamic-summary');
            dynEntries.forEach(([k, v]) => {
                const line = el('div');
                line.append(el('strong', '', `${FIELD_LABELS[k] || k}: `), String(v));
                dynBox.appendChild(line);
            });
            item.appendChild(dynBox);
        }

        const ctrl = el('div', 'admin-controls-row');
        const statusSel = el('select', 'booking-select');
        ['pending', 'confirmed', 'completed', 'cancelled'].forEach((s) => {
            const o = el('option', '', `Status: ${s}`);
            o.value = s;
            if (b.status === s) o.selected = true;
            statusSel.appendChild(o);
        });
        const emailSel = el('select', 'booking-select');
        [['pending', 'Email: pending'], ['sent', 'Email: sent'], ['failed', 'Email: failed']].forEach(([v, l]) => {
            const o = el('option', '', l);
            o.value = v;
            if (b.emailStatus === v) o.selected = true;
            emailSel.appendChild(o);
        });
        const notesInput = el('input', 'booking-input');
        notesInput.type = 'text';
        notesInput.maxLength = 1000;
        notesInput.placeholder = 'Admin notes (meeting link, follow-up)...';
        notesInput.value = b.adminNotes || '';

        const saveBtn = el('button', 'booking-btn-primary', 'Save');
        saveBtn.type = 'button';
        saveBtn.style.padding = '10px 16px';
        saveBtn.addEventListener('click', () => saveAdminBookingUpdate(b, statusSel.value, emailSel.value, notesInput.value));

        const delBtn = el('button', 'booking-btn-danger', 'Delete & Free Slot');
        delBtn.type = 'button';
        delBtn.style.padding = '10px 14px';
        delBtn.addEventListener('click', () => deleteBookingAndReleaseSlot(b));

        ctrl.append(statusSel, emailSel, notesInput, saveBtn, delBtn);
        item.appendChild(ctrl);
        wrap.appendChild(item);
    });
}

function wireEvents() {
    document.getElementById('openBookingAdminBtn')?.addEventListener('click', openAdminModal);
    document.getElementById('closeBookingAdminBtn')?.addEventListener('click', closeAdminModal);
    document.getElementById('bookingAdminBackdrop')?.addEventListener('click', closeAdminModal);
    document.getElementById('adminSignOutBtn')?.addEventListener('click', handleAdminSignOut);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('bookingAdminModal');
            if (modal && modal.classList.contains('is-open')) closeAdminModal();
        }
    });
}

function applyBookingQueryPreset() {
    try {
        const params = new URLSearchParams(window.location.search);
        const requestedId = (params.get('book') || '').trim();
        if (!requestedId) return;
        const matched = SERVICE_CATEGORIES.find((c) => c.id === requestedId);
        if (!matched) return;
        state.activeGroup = matched.group || 'All';
        state.categoryId = matched.id;
        state.selectedOptions = [];
        state.step = 2;
        if (window.location.hash === '#booking') {
            setTimeout(() => {
                document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 180);
        }
    } catch (_err) {
        // Ignore malformed URLs safely
    }
}

document.addEventListener('DOMContentLoaded', () => {
    applyBookingQueryPreset();
    renderBookingCard();
    wireContactForm();
    wireEvents();
    ensureFirebase();
});
