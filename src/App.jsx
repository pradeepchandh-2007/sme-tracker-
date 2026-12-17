```react
import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  History,
  Settings,
  Factory,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Download,
  Trash2,
  Edit3,
  Search,
  RefreshCw,
  Boxes,
  Scale,
  Menu,
  X,
  Plus,
  Truck,
  LogOut,
  Users,
  ShieldCheck,
  UserCheck,
  Lock,
  Mail,
  User,
  Filter,
  Globe
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithCustomToken,
  signInAnonymously
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDoc
} from 'firebase/firestore';

// --- Firebase Initialization ---
const firebaseConfig = {
  apiKey: "AIzaSyAIDiVL0xy3Ffu1p4LJtPzED0-M4ZXS6j0",
  authDomain: "sme-tracker-176bb.firebaseapp.com",
  projectId: "sme-tracker-176bb",
  storageBucket: "sme-tracker-176bb.firebasestorage.app",
  messagingSenderId: "55192477342",
  appId: "1:55192477342:web:263e7544287149aa4c658f",
  measurementId: "G-2R18RSXWSH"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'square-mech-engineers';

// Strict Firestore paths following RULE 1
const USERS_COL = () => collection(db, 'artifacts', appId, 'public', 'data', 'users');
const PARTS_COL = () => collection(db, 'artifacts', appId, 'public', 'data', 'parts');
const LOGS_COL = () => collection(db, 'artifacts', appId, 'public', 'data', 'production_logs');
const SETTINGS_DOC = () => doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'config');

// --- Official Inline SVG Logo ---
function CompanyLogo({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Square Mech Engineers SME Logo"
    >
      <rect width="120" height="120" rx="14" fill="#FFFFFF" />
      {/* Converging perspective-striped forest green triangle */}
      <g clipPath="url(#smeTriClip)">
        <polygon points="60,10 12,86 108,86" fill="#007A33" />
        {/* Perspective white stripes radiating from apex */}
        <polygon points="60,10 20,86 24,86" fill="#FFFFFF" />
        <polygon points="60,10 31,86 35,86" fill="#FFFFFF" />
        <polygon points="60,10 42,86 46,86" fill="#FFFFFF" />
        <polygon points="60,10 53,86 57,86" fill="#FFFFFF" />
        <polygon points="60,10 64,86 68,86" fill="#FFFFFF" />
        <polygon points="60,10 75,86 79,86" fill="#FFFFFF" />
        <polygon points="60,10 86,86 90,86" fill="#FFFFFF" />
        <polygon points="60,10 97,86 101,86" fill="#FFFFFF" />
      </g>
      <defs>
        <clipPath id="smeTriClip">
          <polygon points="60,10 12,86 108,86" />
        </clipPath>
      </defs>
      {/* Solid green rectangular base banner */}
      <rect x="12" y="86" width="96" height="24" rx="2" fill="#007A33" />
      <rect
        x="15"
        y="89"
        width="90"
        height="18"
        rx="1"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.2"
      />
      <text
        x="60"
        y="103.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="bold"
        fontSize="15.5"
        letterSpacing="3"
      >
        SME
      </text>
    </svg>
  );
}

// --- Constants & Role Definitions ---
const ROLES = [
  { id: 'Owner', label: 'Owner (Full Access)', department: 'all', allowedStages: ['CASTING', 'MACHINING', 'INSPECTION', 'DISPATCH'] },
  { id: 'General Manager', label: 'General Manager (View & Modify All)', department: 'all', allowedStages: ['CASTING', 'MACHINING', 'INSPECTION', 'DISPATCH'] },
  { id: 'Die Casting Manager', label: 'Die Casting Manager', department: 'die_casting', allowedStages: ['CASTING'] },
  { id: 'Machining Manager', label: 'Machining Manager', department: 'machining', allowedStages: ['MACHINING'] },
  { id: 'Quality Inspection Manager', label: 'Quality Inspection Manager', department: 'qc', allowedStages: ['INSPECTION'] },
  { id: 'Dispatch Manager', label: 'Dispatch Manager', department: 'dispatch', allowedStages: ['DISPATCH'] }
];

const STAGE_TO_DEPT = {
  CASTING: 'die_casting',
  MACHINING: 'machining',
  INSPECTION: 'qc',
  DISPATCH: 'dispatch'
};

const INITIAL_PARTS = [
  {
    code: 'HNW112',
    name: 'HNW112 Housing',
    unitWeightG: 300,
    tonnage: ''
  },
  {
    code: 'MEC450',
    name: 'Motor End Cover',
    unitWeightG: 450,
    tonnage: ''
  },
  {
    code: 'BMA01',
    name: 'Bracket Mount A1',
    unitWeightG: 220,
    tonnage: ''
  }
];

const DEFAULT_REJECTION_REASONS = [
  'Porosity',
  'Cold Shut',
  'Dimensional',
  'Surface Crack',
  'Flash/Trimming'
];

const STAGE_META = {
  CASTING: { label: 'DIE CASTING', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  MACHINING: { label: 'Machining', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  INSPECTION: { label: 'QC Inspection', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  DISPATCH: { label: 'Dispatch Data', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' }
};

const getToday = () => new Date().toISOString().split('T')[0];

// --- Multi-Language Dictionary (English, Tamil, Hindi) ---
const LANGUAGES = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'ta', label: 'தமிழ்', full: 'தமிழ்' },
  { code: 'hi', label: 'हि', full: 'हिन्दी' }
];

const TRANSLATIONS = {
  en: {
    appTagline: 'Real-Time Plant OS',
    dashboard: 'Dashboard',
    entry: 'Daily Entry',
    dispatch: 'Dispatch Data',
    inventory: 'Inventory & WIP',
    history: 'Production Log',
    parts: 'Part Master',
    team: 'Team / Managers',
    logout: 'Logout',
    logProduction: 'Log Production',
    signIn: 'Sign In',
    createAccount: 'Create Account',
    email: 'Email Address',
    password: 'Password',
    fullName: 'Full Name',
    roleDept: 'Role / Department',
    rememberMe: 'Remember my login details on this phone',
    signInBtn: 'Sign In to Plant Tracker',
    registerBtn: 'Register Account',
    dieCastToday: 'Die Cast Today',
    machinedToday: 'Machined Today',
    qcPassed: 'QC Passed',
    dispatchedToday: 'Dispatched Today',
    scrapRate: 'Scrap Rate %',
    pipelineTitle: 'Manufacturing Stage Pipeline',
    viewLedger: 'View Stock Ledger →',
    chartTitle: 'Production Summary by Part',
    exportCSV: 'Export CSV',
    searchPlaceholder: 'Search date, part, manager, DC...'
  },
  ta: {
    appTagline: 'நேரடி ஆலை மேலாண்மை',
    dashboard: 'முகப்புப் பலகை',
    entry: 'தினசரி பதிவு',
    dispatch: 'அனுப்புதல் தரவு',
    inventory: 'இருப்பு & WIP',
    history: 'உற்பத்திப் பதிவு',
    parts: 'பாகங்கள் பட்டியல்',
    team: 'குழு / மேலாளர்கள்',
    logout: 'வெளியேறு',
    logProduction: 'உற்பத்திப் பதிவு செய்',
    signIn: 'உள்நுழைக',
    createAccount: 'கணக்கு உருவாக்கு',
    email: 'மின்னஞ்சல் முகவரி',
    password: 'கடவுச்சொல்',
    fullName: 'முழுப் பெயர்',
    roleDept: 'பதவி / துறை',
    rememberMe: 'இந்தப் போனில் உள்நுழைவு விவரங்களை நினைவில் வை',
    signInBtn: 'ஆலை கணக்கில் உள்நுழைக',
    registerBtn: 'கணக்கைப் பதிவு செய்',
    dieCastToday: 'இன்று டை காஸ்டிங்',
    machinedToday: 'இன்று மெஷினிங்',
    qcPassed: 'தரப் பரிசோதனை தேர்ச்சி',
    dispatchedToday: 'இன்று அனுப்பியது',
    scrapRate: 'நிராகரிப்பு விகிதம் %',
    pipelineTitle: 'உற்பத்தி நிலை ஓட்டம்',
    viewLedger: 'இருப்பு கணக்கைக் காண்க →',
    chartTitle: 'பாகம் வாரியாக உற்பத்தி சுருக்கம்',
    exportCSV: 'CSV ஏற்றுமதி',
    searchPlaceholder: 'தேதி, பாகம், மேலாளர், DC தேடு...'
  },
  hi: {
    appTagline: 'रियल-टाइम प्लांट ओएस',
    dashboard: 'डैशबोर्ड',
    entry: 'दैनिक प्रविष्टि',
    dispatch: 'डिस्पैच डेटा',
    inventory: 'इन्वेंट्री और WIP',
    history: 'प्रोडक्शन लॉग',
    parts: 'पार्ट मास्टर',
    team: 'टीम / मैनेजर',
    logout: 'लॉगआउट',
    logProduction: 'प्रोडक्शन दर्ज करें',
    signIn: 'साइन इन',
    createAccount: 'खाता बनाएं',
    email: 'ईमेल पता',
    password: 'पासवर्ड',
    fullName: 'पूरा नाम',
    roleDept: 'भूमिका / विभाग',
    rememberMe: 'इस फोन पर मेरा लॉगिन विवरण याद रखें',
    signInBtn: 'प्लांट ट्रैकर में साइन इन करें',
    registerBtn: 'खाता पंजीकृत करें',
    dieCastToday: 'आज डाई कास्टिंग',
    machinedToday: 'आज मशीनिंग',
    qcPassed: 'QC पास',
    dispatchedToday: 'आज डिस्पैच',
    scrapRate: 'स्क्रैप दर %',
    pipelineTitle: 'विनिर्माण चरण पाइपलाइन',
    viewLedger: 'स्टॉक लेजर देखें →',
    chartTitle: 'पार्ट के अनुसार उत्पादन सारांश',
    exportCSV: 'CSV निर्यात करें',
    searchPlaceholder: 'तारीख, पार्ट, मैनेजर, DC खोजें...'
  }
};

function LanguageSwitcher({ lang, setLang, compact = false }) {
  const handleSelect = (code) => {
    setLang(code);
    try {
      localStorage.setItem('sme_lang', code);
    } catch (e) {}
  };
  return (
    <div className={`inline-flex items-center rounded-lg bg-slate-800/80 p-0.5 border border-slate-700 ${compact ? 'text-[10px]' : 'text-xs'}`}>
      <Globe className={`w-3.5 h-3.5 text-emerald-400 mx-1.5 ${compact ? 'hidden sm:block' : ''}`} />
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => handleSelect(l.code)}
          className={`px-2 py-1 rounded-md font-bold transition-colors ${
            lang === l.code
              ? 'bg-[#007A33] text-white'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

// =========================================================================
// MAIN APP COMPONENT
// =========================================================================
export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('sme_lang') || 'en';
    } catch {
      return 'en';
    }
  });
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real-time Firestore state
  const [parts, setParts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [teamUsers, setTeamUsers] = useState([]);
  const [machines, setMachines] = useState([]);
  const [rejectionReasons, setRejectionReasons] = useState(DEFAULT_REJECTION_REASONS);
  const [dataLoading, setDataLoading] = useState(true);

  // Owner Filter State
  const [ownerDeptFilter, setOwnerDeptFilter] = useState('ALL');
  const [ownerManagerFilter, setOwnerManagerFilter] = useState('ALL');

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // 1. Auth Listener (RULE 3)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAuthUser(user);
        try {
          const savedEmail = localStorage.getItem('sme_session_email');
          if (savedEmail) {
            const userDocRef = doc(USERS_COL(), savedEmail);
            const snap = await getDoc(userDocRef);
            if (snap.exists()) {
              setProfile({ uid: snap.data().uid || snap.id, ...snap.data() });
            } else {
              setProfile(null);
            }
          } else {
            const userDocRef = doc(USERS_COL(), user.uid);
            const snap = await getDoc(userDocRef);
            if (snap.exists()) {
              setProfile({ uid: user.uid, ...snap.data() });
            } else {
              setProfile(null);
            }
          }
        } catch (err) {
          console.error('Failed to fetch profile:', err);
          setProfile(null);
        }
        setAuthLoading(false);
      } else {
        setAuthUser(null);
        setProfile(null);
        try {
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
          } else {
            await signInAnonymously(auth);
          }
        } catch (err) {
          console.error('Background auth failed:', err);
          setAuthLoading(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Listeners
  useEffect(() => {
    if (!authUser || !profile) {
      setParts([]);
      setLogs([]);
      setTeamUsers([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);

    const unsubParts = onSnapshot(
      PARTS_COL(),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setParts(list);
      },
      (err) => console.error('Parts listener error:', err)
    );

    const unsubLogs = onSnapshot(
      LOGS_COL(),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || b.date || '').localeCompare(a.createdAt || a.date || ''));
        setLogs(list);
        setDataLoading(false);
      },
      (err) => {
        console.error('Logs listener error:', err);
        setDataLoading(false);
      }
    );

    const unsubUsers = onSnapshot(
      USERS_COL(),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTeamUsers(list);
      },
      (err) => console.error('Users listener error:', err)
    );

    const unsubSettings = onSnapshot(
      SETTINGS_DOC(),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setMachines(Array.isArray(data.machines) ? data.machines : []);
          setRejectionReasons(
            Array.isArray(data.rejectionReasons) && data.rejectionReasons.length > 0
              ? data.rejectionReasons
              : DEFAULT_REJECTION_REASONS
          );
        } else {
          setMachines([]);
          setRejectionReasons(DEFAULT_REJECTION_REASONS);
        }
      },
      (err) => console.error('Settings listener error:', err)
    );

    return () => {
      unsubParts();
      unsubLogs();
      unsubUsers();
      unsubSettings();
    };
  }, [authUser, profile]);

  const isOwner = profile?.role === 'Owner' || profile?.role === 'General Manager';
  const roleConfig = useMemo(
    () => ROLES.find((r) => r.id === profile?.role) || ROLES[2],
    [profile]
  );

  // Strict Data Isolation: Filter logs based on role & Owner's filter
  const visibleLogs = useMemo(() => {
    if (!profile) return [];
    if (isOwner) {
      return logs.filter((l) => {
        if (ownerDeptFilter !== 'ALL' && l.department !== ownerDeptFilter) return false;
        if (ownerManagerFilter !== 'ALL' && l.createdByUid !== ownerManagerFilter) return false;
        return true;
      });
    }
    // Managers strictly see ONLY their own entries & department
    return logs.filter(
      (l) => l.createdByUid === profile.uid || l.department === profile.department
    );
  }, [logs, profile, isOwner, ownerDeptFilter, ownerManagerFilter]);

  // Seed default parts if empty (Owner only)
  const handleSeedParts = async () => {
    if (!isOwner) return;
    try {
      for (const p of INITIAL_PARTS) {
        await addDoc(PARTS_COL(), { ...p, createdAt: new Date().toISOString() });
      }
      showToast('Default parts added to Firestore.');
    } catch (err) {
      showToast('Failed to seed parts.', 'error');
    }
  };

  // Computed Analytics & Inventory Balances
  const stats = useMemo(() => {
    const today = getToday();
    const partStats = {};

    parts.forEach((p) => {
      partStats[p.id] = {
        ...p,
        cast: 0,
        machined: 0,
        inspected: 0,
        passed: 0,
        rejected: 0,
        dispatched: 0
      };
    });

    let totalCast = 0;
    let castToday = 0;
    let totalMachined = 0;
    let machinedToday = 0;
    let totalInspected = 0;
    let totalPassed = 0;
    let totalRejected = 0;
    let totalDispatched = 0;
    let dispatchedToday = 0;
    let totalScrapWeightKg = 0;

    // For overall plant inventory balances, Owner sees filtered; managers see their own isolated logs
    visibleLogs.forEach((log) => {
      if (log.stage === 'CASTING') {
        const q = Number(log.qtyPcs || 0);
        totalCast += q;
        if (log.date === today) castToday += q;
        if (partStats[log.partId]) partStats[log.partId].cast += q;
      } else if (log.stage === 'MACHINING') {
        const q = Number(log.qtyPcs || 0);
        totalMachined += q;
        if (log.date === today) machinedToday += q;
        if (partStats[log.partId]) partStats[log.partId].machined += q;
      } else if (log.stage === 'INSPECTION') {
        const insp = Number(log.inspectedPcs || 0);
        const pass = Number(log.passedPcs || 0);
        const rej = Number(log.rejectedPcs || 0);
        totalInspected += insp;
        totalPassed += pass;
        totalRejected += rej;
        if (partStats[log.partId]) {
          partStats[log.partId].inspected += insp;
          partStats[log.partId].passed += pass;
          partStats[log.partId].rejected += rej;
          totalScrapWeightKg += (rej * (partStats[log.partId].unitWeightG || 0)) / 1000;
        }
      } else if (log.stage === 'DISPATCH') {
        const q = Number(log.qtyPcs || 0);
        totalDispatched += q;
        if (log.date === today) dispatchedToday += q;
        if (partStats[log.partId]) partStats[log.partId].dispatched += q;
      }
    });

    const scrapRatePct =
      totalInspected > 0 ? ((totalRejected / totalInspected) * 100).toFixed(1) : '0.0';
    const wipAwaitingMachining = Math.max(0, totalCast - totalMachined);
    const wipAwaitingInspection = Math.max(0, totalMachined - totalInspected);
    const availableFinishedStock = Math.max(0, totalPassed - totalDispatched);

    const chartData = Object.values(partStats).map((p) => ({
      name: p.code,
      fullName: p.name,
      Cast: p.cast,
      Machined: p.machined,
      Passed: p.passed,
      Dispatched: p.dispatched,
      Rejected: p.rejected
    }));

    return {
      totalCast,
      castToday,
      totalMachined,
      machinedToday,
      totalInspected,
      totalPassed,
      totalRejected,
      totalDispatched,
      dispatchedToday,
      availableFinishedStock,
      scrapRatePct,
      totalScrapWeightKg,
      wipAwaitingMachining,
      wipAwaitingInspection,
      partStats: Object.values(partStats),
      chartData
    };
  }, [visibleLogs, parts]);

  const handleLogout = async () => {
    localStorage.removeItem('sme_session_email');
    setProfile(null);
    setActiveTab('dashboard');
  };

  // Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <CompanyLogo className="w-16 h-16 mb-4 animate-pulse" />
        <p className="text-sm font-semibold text-slate-600">Connecting to Square Mech Engineers...</p>
      </div>
    );
  }

  // Login / Register Screen
  if (!authUser || !profile) {
    return (
      <AuthScreen
        lang={lang}
        setLang={setLang}
        t={t}
        onAuthSuccess={(userProfile) => {
          localStorage.setItem('sme_session_email', userProfile.email);
          setProfile(userProfile);
          showToast(`Welcome, ${userProfile.name} (${userProfile.role})`);
        }}
      />
    );
  }

  // Navigation items based on role
  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'entry', label: t.entry, icon: PlusCir
