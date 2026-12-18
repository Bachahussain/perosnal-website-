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
    query,
    where,
    orderBy,
    limit,
    writeBatch,
    updateDoc,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

// Existing EmailJS configuration preserved from script.js
const EMAILJS_PUBLIC_KEY = 'SfkXwzBeZdSWrjK8_';
const EMAILJS_SERVICE_ID = 'service_uxve4km';
const EMAILJS_TEMPLATE_ID = 'template_xav24fb';
const ADMIN_EMAIL = 'hussainllc11@gmail.com';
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
    'Details',
    'Date',
    'Time Slot',
    'Confirm'
];

const GROUP_FILTERS = ['All', 'Web & Software', 'Amazon & E-Commerce', 'Digital Marketing', 'AI & Automation', 'Advisory'];

let db = null;
let auth = null;
let googleProvider = null;
let firebaseReady = false;
let currentUser = null;
let isCurrentUserAdmin = false;
let authReady = false;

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
    adminBookings: [],
    adminLoading: false,
    adminError: '',
    adminCategoryFilter: 'all',
    adminStatusFilter: 'all',
    adminSearch: ''
};

// Safe DOM helper (never uses innerHTML for dynamic data)
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
}

function getSelectedCategory() {
    return SERVICE_CATEGORIES.find((c) => c.id === state.categoryId) || null;
}

function toDateStr(year, monthIndex, day) {
    const m = String(monthIndex + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
}

function todayStr() {
    const now = new Date();
    return toDateStr(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatReadableDate(dateStr) {
    if (!dateStr) return 'Not selected';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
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

async function initFirebase() {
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
                if (isCurrentUserAdmin) {
                    await loadAdminBookings();
                } else {
                    renderAdminModalBody();
                }
            }
        });
    } catch (error) {
        console.error('Failed to initialize Firebase for booking system:', error);
        firebaseReady = false;
    }
}

function generateBookingId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return 'bk_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24);
    }
    return 'bk_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 12);
}

async function fetchBookedSlotsForDate(dateStr) {
    state.loadingSlots = true;
    state.slotError = '';
    state.bookedHhmm = new Set();
    renderBookingCard();

    if (!firebaseReady || !db) {
        state.loadingSlots = false;
        state.slotError = 'Live calendar database is currently unavailable. Please refresh or use the contact form below.';
        renderBookingCard();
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
        state.bookedHhmm = taken;
        if (state.slotHhmm && taken.has(state.slotHhmm)) {
            state.slotHhmm = '';
            state.timeSlot = '';
        }
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookedSlots');
        state.slotError = 'Could not load live slot availability. Please try again.';
    } finally {
        state.loadingSlots = false;
        renderBookingCard();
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
    if (stepNum === 1) {
        if (!getSelectedCategory()) return 'Please select a service category to continue.';
    }
    if (stepNum === 2) {
        if (!state.selectedOptions.length) return 'Please select at least one consultation focus option.';
    }
    if (stepNum === 3) {
        const name = state.fullName.trim();
        const email = state.email.trim();
        const desc = state.description.trim();
        if (name.length < 2 || name.length > 120) return 'Please enter your full name (2–120 characters).';
        if (!EMAIL_REGEX.test(email) || email.length > 160) return 'Please enter a valid email address.';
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

async function sendBookingEmail(bookingId, payload) {
    if (typeof window.emailjs === 'undefined' || !window.emailjs.send) {
        return { ok: false, reason: 'EmailJS script unavailable.' };
    }
    try {
        window.emailjs.init(EMAILJS_PUBLIC_KEY);
        const optionText = payload.consultationOptions.join(', ');
        const dynamicLines = Object.entries(payload.categoryDetails || {})
            .map(([k, v]) => `- ${FIELD_LABELS[k] || k}: ${v}`)
            .join('\n');

        const summaryMessage = [
            `New Consultation Booking (${bookingId})`,
            `----------------------------------------`,
            `Service Category: ${payload.serviceCategoryTitle}`,
            `Focus Options: ${optionText}`,
            `Date: ${formatReadableDate(payload.date)} (${payload.date})`,
            `Time: ${payload.timeSlot}`,
            `Visitor Timezone: ${payload.timezone}`,
            `Meeting Type: ${payload.meetingType}`,
            `Company: ${payload.companyName || 'Not provided'}`,
            `Budget Range: ${payload.budgetRange || 'Not provided'}`,
            ``,
            `Project / Business Description:`,
            payload.description,
            dynamicLines ? `\nCategory-Specific Details:\n${dynamicLines}` : ''
        ].filter(Boolean).join('\n');

        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            user_name: payload.fullName,
            user_email: payload.email,
            title: `Booking: ${payload.serviceCategoryTitle} — ${payload.date} (${payload.timeSlot})`,
            message: summaryMessage,
            time: new Date().toLocaleString(),
            booking_id: bookingId,
            service_category: payload.serviceCategoryTitle,
            consultation_options: optionText,
            booking_date: payload.date,
            booking_time: payload.timeSlot,
            meeting_type: payload.meetingType,
            budget_range: payload.budgetRange || 'Not specified',
            company_name: payload.companyName || 'Not specified'
        });
        return { ok: true };
    } catch (error) {
        console.error('Booking EmailJS Error:', error);
        return { ok: false, reason: 'Email service could not send notification.' };
    }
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

    if (!firebaseReady || !db) {
        state.error = 'The booking database is not connected right now, so your appointment has NOT been saved. Please refresh and try again.';
        renderBookingCard();
        return;
    }

    const category = getSelectedCategory();
    const bookingId = generateBookingId();
    const slotKey = `${state.date}__${state.slotHhmm}`;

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

    // Atomic batch ensures booking + slot lock succeed or fail together.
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
            state.error = 'That time slot may have just been booked or rejected by validation. Please refresh available slots and pick another time.';
            await fetchBookedSlotsForDate(state.date);
            state.step = 5;
        } else {
            state.error = 'Could not save your booking to the database, so your appointment is NOT confirmed yet. Please check your connection and try again.';
        }
        renderBookingCard();
        return;
    }

    // Saved successfully! Now send notification email via existing EmailJS integration.
    const emailResult = await sendBookingEmail(bookingId, bookingData);

    state.submitting = false;
    state.confirmation = {
        bookingId,
        serviceCategoryTitle: bookingData.serviceCategoryTitle,
        consultationOptions: bookingData.consultationOptions,
        fullName: bookingData.fullName,
        email: bookingData.email,
        companyName: bookingData.companyName,
        date: bookingData.date,
        timeSlot: bookingData.timeSlot,
        meetingType: bookingData.meetingType,
        budgetRange: bookingData.budgetRange,
        emailSent: emailResult.ok
    };
    renderBookingCard();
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
        if (isComplete) {
            const check = el('i', 'fas fa-check');
            badge.appendChild(check);
        } else {
            badge.textContent = String(num);
        }
        const lbl = el('span', 'booking-step-label', label);
        btn.append(badge, lbl);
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
        el('h3', '', 'Step 3: Your Details & Project Context'),
        el('p', '', 'Share just enough information so we can make the consultation focused and useful.')
    );
    wrap.appendChild(head);

    const grid = el('div', 'booking-form-grid');

    const nameInput = el('input', 'booking-input');
    nameInput.type = 'text';
    nameInput.maxLength = 120;
    nameInput.placeholder = 'Your full name';
    nameInput.value = state.fullName;
    nameInput.addEventListener('input', (e) => { state.fullName = e.target.value; });
    grid.appendChild(makeField('Full Name', true, nameInput, false));

    const emailInput = el('input', 'booking-input');
    emailInput.type = 'email';
    emailInput.maxLength = 160;
    emailInput.placeholder = 'you@example.com';
    emailInput.value = state.email;
    emailInput.addEventListener('input', (e) => { state.email = e.target.value; });
    grid.appendChild(makeField('Email Address', true, emailInput, false));

    const companyInput = el('input', 'booking-input');
    companyInput.type = 'text';
    companyInput.maxLength = 120;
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

    // Dynamic category-specific questions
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
    privacy.append(el('i', 'fas fa-shield-halved'), ' Only basic booking details are collected—no payment info, passwords, or ID numbers.');
    wrap.appendChild(privacy);
}

function renderStep4(wrap) {
    const head = el('div', 'booking-panel-head');
    head.append(
        el('h3', '', 'Step 4: Select a Consultation Date'),
        el('p', '', 'Pick any available upcoming date. Times in the next step are displayed in PKT (UTC+5).')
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
        const empty = el('span', 'booking-cal-day is-empty');
        daysGrid.appendChild(empty);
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
        el('p', '', 'Reserved slots are pulled live from the database to prevent double-booking.')
    );
    wrap.appendChild(head);

    const meta = el('div', 'booking-slots-meta');
    meta.append(
        el('span', '', `Date: ${formatReadableDate(state.date)}`),
        el('span', '', `All slots shown in PKT (UTC+5)`)
    );
    const refreshBtn = el('button', 'booking-btn-secondary', 'Refresh Slots');
    refreshBtn.type = 'button';
    refreshBtn.style.padding = '6px 12px';
    refreshBtn.style.fontSize = '0.8rem';
    refreshBtn.addEventListener('click', () => fetchBookedSlotsForDate(state.date));
    meta.appendChild(refreshBtn);
    wrap.appendChild(meta);

    if (state.loadingSlots) {
        const msg = el('div', 'booking-alert is-info');
        msg.append(el('i', 'fas fa-circle-notch fa-spin'), ' Checking live slot availability...');
        wrap.appendChild(msg);
        return;
    }

    if (state.slotError) {
        const err = el('div', 'booking-alert is-error');
        err.append(el('i', 'fas fa-circle-exclamation'), ` ${state.slotError}`);
        wrap.appendChild(err);
    }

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
        el('p', '', 'Please verify your details before submitting. Your appointment is only confirmed after it saves to the database.')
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
    block2.appendChild(el('h4', '', 'Your Information'));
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
    const dyn = sanitizeCategoryDetails(category);
    Object.entries(dyn).forEach(([k, v]) => addReviewRow(dl3, FIELD_LABELS[k] || k, v));
    block3.appendChild(dl3);

    grid.append(block1, block2, block3);
    wrap.appendChild(grid);
}

function renderConfirmation(wrap) {
    const c = state.confirmation;
    const box = el('div', 'booking-confirmation-card');
    const icon = el('div', 'booking-confirmation-icon');
    icon.appendChild(el('i', 'fas fa-check'));

    box.append(
        icon,
        el('h3', '', 'Booking Request Saved'),
        el('p', '', 'Your consultation slot has been reserved in the database.'),
        el('div', 'booking-confirmation-ref', `Reference: ${c.bookingId}`)
    );

    const summary = el('div', 'booking-confirmation-summary');
    const dl = el('dl', 'booking-review-dl');
    addReviewRow(dl, 'Service Category', c.serviceCategoryTitle);
    addReviewRow(dl, 'Consultation Focus', c.consultationOptions.join(', '));
    addReviewRow(dl, 'Date', formatReadableDate(c.date));
    addReviewRow(dl, 'Time Slot', c.timeSlot);
    addReviewRow(dl, 'Meeting Type', c.meetingType);
    addReviewRow(dl, 'Email', c.email);
    summary.appendChild(dl);
    box.appendChild(summary);

    const emailAlert = el('div', 'booking-alert ' + (c.emailSent ? 'is-success' : 'is-info'));
    emailAlert.style.maxWidth = '560px';
    emailAlert.style.margin = '0 auto 20px';
    emailAlert.style.textAlign = 'left';
    emailAlert.append(
        el('i', c.emailSent ? 'fas fa-envelope-circle-check' : 'fas fa-circle-info'),
        c.emailSent
            ? ' A booking notification was sent via EmailJS. Bacha will follow up to finalize your meeting link.'
            : ' Your booking IS saved in the database, but the automatic EmailJS notification could not be sent right now. Please keep your reference ID or message on WhatsApp if urgent.'
    );
    box.appendChild(emailAlert);

    const newBtn = el('button', 'booking-btn-primary', 'Book Another Consultation');
    newBtn.type = 'button';
    newBtn.addEventListener('click', resetBookingWizard);
    box.appendChild(newBtn);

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
        nextBtn.append(el('i', 'fas fa-circle-notch fa-spin'), ' Saving Booking...');
    } else {
        nextBtn.append(el('i', 'fas fa-calendar-check'), ' Confirm Appointment');
        nextBtn.addEventListener('click', submitBooking);
    }

    footer.append(backBtn, nextBtn);
    root.appendChild(footer);
}

// -------------------------------------------------------------------
// Admin Dashboard (Google Sign-In + Firestore RBAC)
// -------------------------------------------------------------------
function openAdminModal() {
    const modal = document.getElementById('bookingAdminModal');
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (isCurrentUserAdmin) {
        loadAdminBookings();
    } else {
        renderAdminModalBody();
    }
}

function closeAdminModal() {
    const modal = document.getElementById('bookingAdminModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

async function handleAdminSignIn() {
    if (!firebaseReady || !auth || !googleProvider) {
        state.adminError = 'Firebase Authentication is not ready yet.';
        renderAdminModalBody();
        return;
    }
    state.adminError = '';
    try {
        await signInWithPopup(auth, googleProvider);
    } catch (error) {
        state.adminError = error instanceof Error ? error.message : 'Sign-in was cancelled or failed.';
        renderAdminModalBody();
    }
}

async function handleAdminSignOut() {
    if (!auth) return;
    await signOut(auth);
    state.adminBookings = [];
    renderAdminModalBody();
}

async function loadAdminBookings() {
    if (!isCurrentUserAdmin || !db) {
        renderAdminModalBody();
        return;
    }
    state.adminLoading = true;
    state.adminError = '';
    renderAdminModalBody();

    try {
        const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(100));
        const snap = await getDocs(q);
        state.adminBookings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
        state.adminError = 'Could not load bookings from Firestore. Verify your admin sign-in permissions.';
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
        } else {
            await updateDoc(ref, {
                status: nextStatus,
                emailStatus: nextEmailStatus,
                adminNotes: nextNotes.trim().slice(0, 1000),
                updatedAt: serverTimestamp()
            });
        }
        await loadAdminBookings();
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
        await loadAdminBookings();
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `bookings/${booking.id}`);
        state.adminError = 'Could not delete booking and release its time slot.';
        renderAdminModalBody();
    }
}

function renderAdminModalBody() {
    const body = document.getElementById('adminModalBody');
    const signOutBtn = document.getElementById('adminSignOutBtn');
    if (!body) return;
    body.textContent = '';

    if (signOutBtn) {
        signOutBtn.style.display = currentUser ? 'inline-flex' : 'none';
    }

    if (!authReady) {
        body.appendChild(el('div', 'admin-empty', 'Checking authentication status...'));
        return;
    }

    if (!currentUser) {
        const gate = el('div', 'admin-auth-gate');
        gate.append(
            el('i', 'fas fa-lock'),
            el('h4', '', 'Administrator Sign-In Required'),
            el('p', '', 'Sign in with your authorized Google account to view, filter, and manage consultation bookings.')
        );
        const btn = el('button', 'booking-btn-primary');
        btn.type = 'button';
        btn.append(el('i', 'fab fa-google'), ' Sign in with Google');
        btn.addEventListener('click', handleAdminSignIn);
        gate.appendChild(btn);
        if (state.adminError) {
            const err = el('div', 'booking-alert is-error', state.adminError);
            gate.appendChild(err);
        }
        body.appendChild(gate);
        return;
    }

    if (!isCurrentUserAdmin) {
        const gate = el('div', 'admin-auth-gate');
        gate.append(
            el('i', 'fas fa-user-shield'),
            el('h4', '', 'Access Restricted'),
            el('p', '', `Signed in as ${currentUser.email || 'unknown user'}. Only the authorized administrator account can read private bookings.`)
        );
        const btn = el('button', 'booking-btn-secondary', 'Sign Out');
        btn.type = 'button';
        btn.addEventListener('click', handleAdminSignOut);
        gate.appendChild(btn);
        body.appendChild(gate);
        return;
    }

    if (state.adminError) {
        body.appendChild(el('div', 'booking-alert is-error', state.adminError));
    }

    // KPI Row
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

    // Filter Bar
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
    refreshBtn.addEventListener('click', loadAdminBookings);

    filters.append(searchInput, catSelect, statusSelect, refreshBtn);
    body.appendChild(filters);

    const listWrap = el('div', 'admin-bookings-list');
    listWrap.id = 'adminBookingsListWrap';
    body.appendChild(listWrap);

    renderAdminBookingsList();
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

document.addEventListener('DOMContentLoaded', () => {
    renderBookingCard();
    wireEvents();
    initFirebase();
});
