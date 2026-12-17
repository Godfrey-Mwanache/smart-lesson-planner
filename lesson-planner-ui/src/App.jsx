import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
const TCPT_LOGO = '/tcpt_emblem.png';

import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  History,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Printer,
  RefreshCw,
  School,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
  XCircle,
  BookMarked,
  CircleHelp,
  LockKeyhole,
  CheckCheck,
  ChartNoAxesCombined,
  Receipt,
  Plus,
  Send,
  AlertTriangle,
} from 'lucide-react';

/* =========================================================
   SMART TEACHING TOOLS
   Main application configuration
========================================================= */

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http' + '://' + '127.0.0.1:8000'
).replace(/\/$/, '');

const ADMIN_EMAIL = 'godfrey1.mw@gmail.com';
const SESSION_KEY = 'tcpt_session';

const APP_NAME = 'Smart Teaching Tools';
const APP_SHORT_NAME = 'SLP';

const PRODUCT_PRICES = {
  lesson_plan: 500,
  scheme_of_work: 1000,
  unlimited_30_days: 10000,
};

const PRODUCT_LABELS = {
  lesson_plan: 'Lesson Plan',
  scheme_of_work: 'Scheme of Work',
  unlimited_30_days: '30-Day Unlimited Subscription',
};

const SUBJECT_OPTIONS_BY_LEVEL = {
  'Pre-Primary': [
  'Culture, Religious Education, Arts and Sports',
  'Language and Communication',
  'Early Life Skills',
  'Health and Environment',
  'Early Numeracy Skills, Science and ICT Skills',
],

  'Primary': [
    'Kiswahili',
    'English',
    'Mathematics',
    'Science',
    'Social Studies',
    'History and Ethics',
    'Geography and Environment',
    'Arts and Sports',
    'Arabic',
    'Chinese',
    'French',
  ],

  'Ordinary Level (O-Level)': [
    'Basic Mathematics',
    'Biology',
    'Chemistry',
    'Physics',
    'Civics',
    'History',
    'Geography',
    'Kiswahili',
    'English Language',
    'Literature in English',
    'Computer Science',
    'Information and Computer Studies',
    'Commerce',
    'Book Keeping',
    'Business Studies',
    'Agriculture',
    'Food and Human Nutrition',
    'Fine Art',
    'Music',
    'Theatre Arts',
    'Sports Studies',
    'French',
    'Arabic',
    'Chinese',
    'Islamic Religious Education',
    'Textile and Garment Construction',
  ],

  'Advanced Level (A-Level)': [
    'Advanced Mathematics',
    'Basic Applied Mathematics',
    'Biology',
    'Chemistry',
    'Physics',
    'Geography',
    'History',
    'Kiswahili',
    'English Language',
    'Literature in English',
    'Computer Science',
    'Economics',
    'Accountancy',
    'Business Studies',
    'Agriculture',
    'Food and Human Nutrition',
    'Fine Art',
    'Music',
    'Theatre Arts',
    'Sports Studies',
    'French',
    'Arabic',
    'Chinese',
    'Islamic Knowledge',
    'Divinity',
    'Academic Communication',
    'Historia ya Tanzania na Maadili',
    'Kiswahili Literature',
    'Textiles and Garment Construction',
    'Tourism',
  ],
    
  'Vocational Secondary': [
    'Agromechanics',
    'Animal Health and Production',
    'Aquaculture and Fish Processing',
    'Field Crop Production',
    'Horticultural Production',
    'Auto Body Repair',
    'Auto-Electric',
    'Motor Vehicle Mechanics',
    'Motorcycle Mechanics',
    'Refrigeration and Air Conditioning',
    'Carpentry and Joinery with Metal Works',
    'Civil Draughting',
    'Electrical Installation',
    'Electronics',
    'Engineering Science',
    'Masonry and Bricklaying',
    'Plumbing and Pipe Fitting',
    'Solar Power Installation',
    'Technical Drawing',
    'Welding and Metal Fabrication',
    'Art and Design',
    'Carving',
    'Computer Application',
    'Computer Programming',
    'Costume and Makeup Design',
    'Drawing and Painting',
    'Graphic Design',
    'Textile Design and Small-Scale Printing',
    'Wood Processing',
    'Food and Beverage Services and Sales',
    'Food Production',
    'Front Office Operations',
    'Housekeeping',
    'Leather Goods and Footwear',
    'Meat Processing Technology',
    'Pottery and Ceramics',
    'Tour Guiding',
    'Design, Sewing and Cloth Technology',
    'Handloom Weaving',
    'Music and Sound Technology',
    'Music Performance',
    'Ngoma Performance',
    'Netball',
    'Football',
    'Track Event',
    'Acting',
    'Final Life Skills',
  ],

  'Certificate': [
    'Computer Studies',
    'Information Technology',
    'Business Studies',
    'Accountancy',
    'Mathematics',
    'English',
    'Kiswahili',
    'Other',
  ],

  'Diploma': [
    'Computer Science',
    'Information Technology',
    'Education',
    'Business Administration',
    'Accountancy',
    'Mathematics',
    'English',
    'Kiswahili',
    'Other',
  ],

  'Other': [
    'Other',
  ],
};

const LEVEL_OPTIONS = [
  'Pre-Primary',
  'Primary',
  'Ordinary Level (O-Level)',
  'Advanced Level (A-Level)',
  'Vocational Secondary',
  'Certificate',
  'Diploma',
  'Other',
];
const CLASS_OPTIONS_BY_LEVEL = {
  'Pre-Primary': [
    'Pre-Primary',
  ],

  'Primary': [
    'Standard I',
    'Standard II',
    'Standard III',
    'Standard IV',
    'Standard V',
    'Standard VI',
    'Standard VII',
  ],

  'Ordinary Level (O-Level)': [
    'Form I',
    'Form II',
    'Form III',
    'Form IV',
  ],

  'Advanced Level (A-Level)': [
    'Form V',
    'Form VI',
  ],

    'Vocational Secondary': [
    'Form I',
    'Form II',
    'Form III',
    'Form IV',
  ],
};

const TERM_OPTIONS = [
  'Term I',
  'Term II',
  'Term I & II',
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'All payments' },
  { value: 'pending', label: 'Pending review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const DEFAULT_AUTH_FORM = {
  full_name: '',
  email: '',
  school: '',
  password: '',
  confirm_password: '',
};

const DEFAULT_LESSON_FORM = {
  teacher_name: '',
  school: '',
  date: new Date().toISOString().slice(0, 10),
  subject: '',
  subject_other: '',
  level: '',
  level_other: '',
  class_name: '',
  duration: '40 minutes',
  start_time: '',
  registered_boys: 0,
  registered_girls: 0,
  present_boys: 0,
  present_girls: 0,
  main_competence: '',
  specific_competence: '',
  main_activity: '',
  specific_activity: '',
  teaching_activities: '',
};

const DEFAULT_SCHEME_FORM = {
  teacher_name: '',
  school: '',
  level: '',
  class_name: '',
  subject: '',
  academic_year: new Date().getFullYear(),
  term: 'Term I',
  start_date: '',
  end_date: '',
  number_of_weeks: 12,
  additional_instructions: '',
};

const DEFAULT_PAYMENT_FORM = {
  product_type: 'lesson_plan',
  quantity: 1,
  transaction_reference: '',
  payer_name: '',
  phone_number: '',
  amount: PRODUCT_PRICES.lesson_plan,
};

const DEFAULT_PAYMENT_INSTRUCTIONS = {
  merchant_name: 'Godfrey Mwanache',
  till_number: '70101315',
  payment_method: 'Selcom',
  qr_image_url: '',
  products: [],
  instructions: [],
};

const EMPTY_USAGE = {
  lesson_plan_credits: 0,
  scheme_credits: 0,
  unlimited_subscription: false,
  plan_tier: 'Free',
  subscription_started_at: null,
  subscription_expires_at: null,
};

const EMPTY_ADMIN_DASHBOARD = {
  total_users: 0,
  total_lessons: 0,
  total_schemes: 0,
  total_payments: 0,
  pending_payments: 0,
  approved_payments: 0,
  rejected_payments: 0,
  pending_amount: 0,
};

/* =========================================================
   GENERAL HELPERS
========================================================= */

const money = (value) =>
  `TSh ${Number(value || 0).toLocaleString('en-TZ')}`;

const dateText = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const dateTimeText = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'SL';

const normaliseStatus = (status = '') =>
  String(status).toLowerCase().replaceAll('_', ' ');

const readStoredSession = () => {
  try {
    const localValue = localStorage.getItem(SESSION_KEY);
    const sessionValue = sessionStorage.getItem(SESSION_KEY);
    const stored = localValue || sessionValue;

    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const getErrorMessage = (data, fallback = 'Something went wrong.') => {
  if (!data) return fallback;

  if (typeof data.detail === 'string') return data.detail;
  if (typeof data.message === 'string') return data.message;
  if (typeof data.error === 'string') return data.error;

  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) => item.msg || item.message || 'Invalid input')
      .join(', ');
  }

  return fallback;
};

const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

const buildQuery = (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });

  const result = query.toString();
  return result ? `?${result}` : '';
};

const formatDuration = (value) => {
  if (!value) return '—';
  return String(value);
};

const statusTone = (status) => {
  const value = normaliseStatus(status);

  if (['approved', 'active', 'completed', 'success'].includes(value)) {
    return 'success';
  }

  if (['pending', 'processing', 'under review'].includes(value)) {
    return 'warning';
  }

  if (['rejected', 'failed', 'cancelled', 'inactive'].includes(value)) {
    return 'danger';
  }

  return 'neutral';
};

/* =========================================================
   APPLICATION COMPONENT
========================================================= */
const FormField = ({
    label,
    children,
    hint,
    required = false,
    className = '',
  }) => (
    <div className={`form-field ${className}`}>
      {label && (
        <label>
          {label}
          {required && <span className="required-star"> *</span>}
        </label>
      )}
      {children}
      {hint && <small className="field-hint">{hint}</small>}
    </div>
  );

  const PrimaryButton = ({
    children,
    onClick,
    type = 'button',
    disabled = false,
    icon: Icon,
    loading = false,
    variant = 'primary',
    className = '',
  }) => (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {loading ? (
        <span className="button-loading-content">
          <span className="three-dot-loader" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>{children}</span>
        </span>
      ) : (
        <>
          {Icon && <Icon size={17} />}
          {children}
        </>
      )}
    </button>
  );
function App() {
  /* -----------------------------
     Authentication and session
  ----------------------------- */

  const [session, setSession] = useState(readStoredSession);
  const [authMode, setAuthMode] = useState('login');
  const [authStep, setAuthStep] = useState('credentials');
  const [authForm, setAuthForm] = useState(DEFAULT_AUTH_FORM);
  const [otpCode, setOtpCode] = useState('');
  const otpAutoSubmitRef = useRef('');
  const otpInFlightRef = useRef(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [resetEmail, setResetEmail] = useState('');
  const [resetTokenRequested, setResetTokenRequested] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showConfirmResetPassword, setShowConfirmResetPassword] = useState(false);
  const user = session?.user || null;
  const accessToken = session?.access_token || null;

  // The frontend checks both role and configured administrator email.
  // The backend must still enforce administrator permissions on every
  // protected administrator endpoint.
  const isAdmin =
    user?.role === 'admin' &&
    String(user?.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();

  /* -----------------------------
     Application navigation
  ----------------------------- */

  const [activePage, setActivePage] = useState('dashboard');
  const [noCreditPrompt, setNoCreditPrompt] = useState(null);
  const [noCreditAnchor, setNoCreditAnchor] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [generationSuccess, setGenerationSuccess] = useState(null);
  const [pageLoading, setPageLoading] = useState(false);

  /* -----------------------------
     Teacher account data
  ----------------------------- */

  const [usage, setUsage] = useState(EMPTY_USAGE);
  const [lessons, setLessons] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentInstructions, setPaymentInstructions] = useState(
    DEFAULT_PAYMENT_INSTRUCTIONS,
  );

  /* -----------------------------
     Document generation
  ----------------------------- */

  const [lessonForm, setLessonForm] = useState(DEFAULT_LESSON_FORM);
  const [schemeForm, setSchemeForm] = useState(DEFAULT_SCHEME_FORM);
  const [tieCurriculum, setTieCurriculum] = useState(null);
  const [tieCurriculumLoading, setTieCurriculumLoading] = useState(false);
  const [tieCurriculumError, setTieCurriculumError] = useState('');
  const [teachingActivitiesOpen, setTeachingActivitiesOpen] = useState(false);
  const [selectedTeachingActivities, setSelectedTeachingActivities] = useState([]);
  const [customTeachingActivity, setCustomTeachingActivity] = useState('');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedScheme, setSelectedScheme] = useState(null);

  /* -----------------------------
     Payments
  ----------------------------- */

  const [paymentForm, setPaymentForm] = useState(DEFAULT_PAYMENT_FORM);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);

  /* -----------------------------
     Administrator workspace
  ----------------------------- */

  const [adminDashboard, setAdminDashboard] = useState(
    EMPTY_ADMIN_DASHBOARD,
  );
  const [adminPayments, setAdminPayments] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [paymentFilter, setPaymentFilter] = useState('pending');
  const [adminNote, setAdminNote] = useState({});
  const [creditGrant, setCreditGrant] = useState({
    user_id: '',
    credit_type: 'lesson_plan',
    credits: 1,
    note: '',
  });
  const [adminBusyId, setAdminBusyId] = useState(null);
  const [gmailStatus, setGmailStatus] = useState(null);
  const [gmailBusy, setGmailBusy] = useState(false);
  const [gmailNotice, setGmailNotice] = useState(null);

  /* =======================================================
     NOTIFICATIONS
  ======================================================= */

  const showNotice = useCallback((type, message) => {
    setNotice({
      type: type || 'info',
      message: message || '',
      id: `${Date.now()}-${Math.random()}`,
    });
  }, []);

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  /* =======================================================
     API REQUEST HELPERS
  ======================================================= */

  const api = useCallback(
    async (path, options = {}) => {
      const headers = {
        ...(options.headers || {}),
      };

      if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }

      const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
      });

      const data = await parseResponse(response);

      if (response.status === 401) {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
        setSession(null);
        setActivePage('dashboard');
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, `Request failed (${response.status}).`),
        );
      }

      return data;
    },
    [accessToken],
  );

  const authRequest = useCallback(async (path, payload) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await parseResponse(response);

    if (!response.ok) {
      throw new Error(
        getErrorMessage(data, `Authentication failed (${response.status}).`),
      );
    }

    return data;
  }, []);

  const saveSession = useCallback((sessionData) => {
    if (!sessionData?.access_token || !sessionData?.user) {
      throw new Error('The server did not return a valid login session.');
    }

    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);

    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    setSession(sessionData);
    setAuthForm(DEFAULT_AUTH_FORM);
    setOtpCode('');
    setAuthError('');
    setAuthMessage('');
    setAuthStep('credentials');
    setActivePage('dashboard');
  }, [rememberMe]);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);

    setSession(null);
    setActivePage('dashboard');
    setMobileNavOpen(false);
    setSelectedLesson(null);
    setSelectedScheme(null);
    setLessons([]);
    setSchemes([]);
    setPayments([]);
    setUsage(EMPTY_USAGE);
    setAdminDashboard(EMPTY_ADMIN_DASHBOARD);
    setAdminPayments([]);
    setAdminUsers([]);
    setAuthMode('login');
    setAuthStep('credentials');
    setAuthMessage('You have been signed out successfully.');
  }, []);
  
  /* =======================================================
     AUTHENTICATION ACTIONS
  ======================================================= */

  const updateAuthForm = (field, value) => {
  setAuthForm((current) => ({
    ...current,
    [field]: value,
  }));
};

  const handleRegister = async (event) => {
    event?.preventDefault();

    setAuthError('');
    setAuthMessage('');

    if (!authForm.full_name.trim()) {
      setAuthError('Please enter your full name.');
      return;
    }

    if (!authForm.email.trim()) {
      setAuthError('Please enter your email address.');
      return;
    }

    if (!authForm.school.trim()) {
      setAuthError('Please enter your school or institution.');
      return;
    }

    if (authForm.password.length < 8) {
      setAuthError('Your password must contain at least 8 characters.');
      return;
    }

    if (authForm.password !== authForm.confirm_password) {
      setAuthError('The passwords do not match.');
      return;
    }

    setAuthBusy(true);

    try {
      await authRequest('/register/', {
        full_name: authForm.full_name.trim(),
        email: authForm.email.trim().toLowerCase(),
        school: authForm.school.trim(),
        password: authForm.password,
      });

      setAuthMode('login');
      setAuthStep('credentials');
      setAuthForm({
  ...DEFAULT_AUTH_FORM,
  email: authForm.email.trim().toLowerCase(),
     });

      setAuthMessage(
        'Account created! Check your email and click the activation link before signing in.',
      );
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (event) => {
    event?.preventDefault();

    setAuthError('');
    setAuthMessage('');

    if (!authForm.email.trim() || !authForm.password) {
      setAuthError('Enter your email address and password.');
      return;
    }

    setAuthBusy(true);

    try {
      const result = await authRequest('/login/', {
        email: authForm.email.trim().toLowerCase(),
        password: authForm.password,
        remember_me: rememberMe,
      });

      if (result.requires_otp) {
        setOtpCode('');
        setAuthStep('otp');
        setAuthMessage(result.message || 'A sign-in code has been sent to your email.');
      } else {
        throw new Error('The sign-in verification step could not be started. Please try again.');
      }
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event?.preventDefault();

    if (otpInFlightRef.current) return;

    setAuthError('');
    setAuthMessage('');

    const code = otpCode.trim();

    if (!/^\d{6}$/.test(code)) {
      setAuthError('Enter the six-digit verification code sent to your email.');
      return;
    }

    otpInFlightRef.current = true;
    setAuthBusy(true);

    try {
      const result = await authRequest('/auth/verify-otp', {
        email: authForm.email.trim().toLowerCase(),
        code,
        remember_me: rememberMe,
      });

      saveSession(result);
      showNotice('success', 'Your email has been verified. Welcome!');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      otpInFlightRef.current = false;
      setAuthBusy(false);
    }
  };

  useEffect(() => {
    if (
      authStep === 'otp' &&
      /^\d{6}$/.test(otpCode) &&
      !authBusy &&
      !otpInFlightRef.current &&
      otpAutoSubmitRef.current !== otpCode
    ) {
      otpAutoSubmitRef.current = otpCode;
      handleVerifyOtp();
    }
  }, [authStep, otpCode, authBusy]);

  const handleResendOtp = async () => {
    setAuthError('');
    setAuthMessage('');
    otpAutoSubmitRef.current = '';
    otpInFlightRef.current = false;
    setOtpCode('');
    setAuthBusy(true);

    try {
      const result = await authRequest('/auth/resend-otp', {
        email: authForm.email.trim().toLowerCase(),
      });

      setAuthMessage(
        result.message || 'A new verification code has been sent.',
      );
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendActivation = async () => {
    setAuthError('');
    setAuthMessage('');

    if (!authForm.email.trim()) {
      setAuthError('Enter your email address first.');
      return;
    }

    setAuthBusy(true);

    try {
      const result = await authRequest('/auth/resend-activation', {
        email: authForm.email.trim().toLowerCase(),
      });

      setAuthMessage(
        result.message || 'If an unverified account exists, an activation email will be sent.',
      );
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotPassword = async (event) => {
    event?.preventDefault();

    setAuthError('');
    setAuthMessage('');

    if (!resetEmail.trim()) {
      setAuthError('Enter the email address associated with your account.');
      return;
    }

    setResetTokenRequested(false);
    setAuthBusy(true);

    try {
      const result = await authRequest('/auth/forgot-password', {
        email: resetEmail.trim().toLowerCase(),
      });

      setResetTokenRequested(true);
      setAuthMessage(
        result.message ||
          'If an account exists for this email, password reset instructions have been sent.',
      );
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async (event) => {
    event?.preventDefault();

    setAuthError('');
    setAuthMessage('');

    if (!resetToken.trim()) {
      setAuthError('Enter the password reset token from your email.');
      return;
    }

    if (newPassword.length < 8) {
      setAuthError('Your new password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setAuthError('The new passwords do not match.');
      return;
    }
    
    setAuthBusy(true);
   
    try {
      const result = await authRequest('/auth/reset-password', {
        email: resetEmail.trim().toLowerCase(),
        code: resetToken.trim(),
        new_password: newPassword,
      });

      setAuthMode('login');
      setAuthStep('credentials');
      setAuthForm({
  ...DEFAULT_AUTH_FORM,
     email: resetEmail.trim().toLowerCase(),
     });
      setResetToken('');
      setNewPassword('');
      setConfirmNewPassword('');

      setAuthMessage(
        result.message || 'Your password has been reset. You can now sign in.',
      );
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  /* =======================================================
     LOAD TEACHER DATA
  ======================================================= */

  const loadCore = useCallback(async () => {
    if (!accessToken) return;

    setPageLoading(true);

    try {
      const [
        usageResult,
        lessonResult,
        schemeResult,
        paymentResult,
        instructionsResult,
      ] = await Promise.all([
        api('/account/usage'),
        api('/lessons/'),
        api('/schemes/'),
        api('/payments/my'),
        api('/payments/instructions'),
      ]);

      setUsage({
        ...EMPTY_USAGE,
        ...(usageResult || {}),
      });

      setLessons(
        Array.isArray(lessonResult)
          ? lessonResult
          : lessonResult?.lessons || lessonResult?.items || [],
      );

      setSchemes(
        Array.isArray(schemeResult)
          ? schemeResult
          : schemeResult?.schemes || schemeResult?.items || [],
      );

      setPayments(
        Array.isArray(paymentResult)
          ? paymentResult
          : paymentResult?.payments || paymentResult?.items || [],
      );

      setPaymentInstructions({
        ...DEFAULT_PAYMENT_INSTRUCTIONS,
        ...(instructionsResult || {}),
      });
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setPageLoading(false);
    }
  }, [accessToken, api, showNotice]);

  const loadAdmin = useCallback(async () => {
    if (!accessToken || !isAdmin) return;

    try {
      const [dashboardResult, paymentResult, userResult] = await Promise.all([
        api('/admin/dashboard'),
        api(`/admin/payments${buildQuery({ status: paymentFilter })}`),
        api('/admin/users'),
      ]);

      setAdminDashboard({
        ...EMPTY_ADMIN_DASHBOARD,
        ...(dashboardResult || {}),
      });

      setAdminPayments(
        Array.isArray(paymentResult)
          ? paymentResult
          : paymentResult?.payments || paymentResult?.items || [],
      );

      setAdminUsers(
        Array.isArray(userResult)
          ? userResult
          : userResult?.users || userResult?.items || [],
      );
    } catch (error) {
      showNotice('error', `Administrator data: ${error.message}`);
    }
  }, [accessToken, api, isAdmin, paymentFilter, showNotice]);

  const loadGmailStatus = useCallback(async () => {
    if (!accessToken || !isAdmin) return;

    try {
      const result = await api('/admin/gmail/status');
      setGmailStatus({
        connected: Boolean(result?.connected),
        sender_email: result?.sender_email || null,
      });
    } catch (error) {
      setGmailNotice({
        type: 'error',
        message: `Could not check Gmail connection: ${error.message}`,
      });
    }
  }, [accessToken, api, isAdmin]);

  const connectGmail = async () => {
    setGmailBusy(true);
    setGmailNotice(null);

    try {
      const result = await api('/admin/gmail/connect');

      if (!result?.authorization_url) {
        throw new Error('Google authorization URL was not returned.');
      }

      window.location.assign(result.authorization_url);
    } catch (error) {
      setGmailNotice({ type: 'error', message: error.message });
      setGmailBusy(false);
    }
  };

  const refreshAll = useCallback(async () => {
    await loadCore();

    if (isAdmin) {
      await Promise.all([loadAdmin(), loadGmailStatus()]);
    }
  }, [isAdmin, loadAdmin, loadCore, loadGmailStatus]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('gmail_connected') === '1') {
      setGmailNotice({
        type: 'success',
        message: 'Gmail account connected successfully.',
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.has('gmail_error')) {
      const messages = {
        authorization_denied: 'Google authorization was cancelled or denied.',
        invalid_callback: 'The Google authorization response was incomplete.',
        connection_failed: 'Gmail connection failed. Check backend logs and try again.',
      };

      setGmailNotice({
        type: 'error',
        message: messages[params.get('gmail_error')] || 'Gmail connection failed.',
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (accessToken) {
      loadCore();
    }
  }, [accessToken, loadCore]);

  useEffect(() => {
    if (accessToken && isAdmin) {
      loadAdmin();
      loadGmailStatus();
    }
  }, [accessToken, isAdmin, loadAdmin, loadGmailStatus, paymentFilter]);
 
  // Load verified curriculum for the selected level, class and subject.
  useEffect(() => {
    let cancelled = false;

    const loadTieCurriculum = async () => {
      const selectedLevel = String(lessonForm.level || '').trim();
      const selectedClass = String(lessonForm.class_name || '').trim();
      const selectedSubject = String(lessonForm.subject || '').trim();

      // Wait until all three curriculum selections are available.
      if (!selectedLevel || !selectedClass || !selectedSubject) {
        setTieCurriculum(null);
        setTieCurriculumError('');
        setTieCurriculumLoading(false);
        return;
      }

      setTieCurriculumLoading(true);
      setTieCurriculumError('');

      try {
        const result = await api('/curriculum-options/', {
          method: 'POST',
          body: JSON.stringify({
            level: selectedLevel,
            class_name: selectedClass,
            subject: selectedSubject,
          }),
        });

        if (!cancelled) {
          setTieCurriculum(result);
        }
      } catch (error) {
        if (!cancelled) {
          setTieCurriculum(null);
          setTieCurriculumError(error.message);
        }
      } finally {
        if (!cancelled) {
          setTieCurriculumLoading(false);
        }
      }
    };

    loadTieCurriculum();

    return () => {
      cancelled = true;
    };
  }, [
    api,
    lessonForm.level,
    lessonForm.subject,
    lessonForm.class_name,
  ]);

  /* =======================================================
     LESSON PLAN GENERATION
  ======================================================= */

  const updateLessonForm = (field, value) => {
    if ([
    'level',
    'class_name',
    'subject',
    'main_competence',
    'specific_competence',
  ].includes(field)) {
    setSelectedTeachingActivities([]);
    setCustomTeachingActivity('');
    setTeachingActivitiesOpen(false);
  }
  setLessonForm((current) => {
    const updated = {
      ...current,
      [field]: value,
    };

    // Changing education level resets class and curriculum selections.
    if (field === 'level') {
      updated.class_name = '';
      updated.subject = '';
      updated.subject_other = '';
      updated.main_competence = '';
      updated.specific_competence = '';
      updated.main_activity = '';
      updated.specific_activity = '';
      setSelectedTeachingActivities([]);
      setCustomTeachingActivity('');
      setTeachingActivitiesOpen(false);
    }

    // Changing class resets curriculum selections.
    if (field === 'class_name') {
      updated.main_competence = '';
      updated.specific_competence = '';
      updated.main_activity = '';
      updated.specific_activity = '';
      setSelectedTeachingActivities([]);
      setCustomTeachingActivity('');
      setTeachingActivitiesOpen(false);
    }

    // Changing subject resets curriculum selections.
    if (field === 'subject') {
      updated.main_competence = '';
      updated.specific_competence = '';
      updated.main_activity = '';
      updated.specific_activity = '';
      setSelectedTeachingActivities([]);
      setCustomTeachingActivity('');
      setTeachingActivitiesOpen(false);
    }

    // Changing main competence resets dependent fields.
    if (field === 'main_competence') {
      updated.specific_competence = '';
      updated.main_activity = '';
      updated.specific_activity = '';
      setSelectedTeachingActivities([]);
      setCustomTeachingActivity('');
      setTeachingActivitiesOpen(false);
    }
   
    // Changing specific competence resets dependent activities.
    if (field === 'specific_competence') {
      updated.main_activity = '';
      updated.specific_activity = '';
      setSelectedTeachingActivities([]);
      setCustomTeachingActivity('');
      setTeachingActivitiesOpen(false);
    }

    return updated;
  });
};
  // Identify the selected TIE main competence.
const selectedMainCompetenceCode = Object.entries(
  tieCurriculum?.main_competences || {}
).find(
  ([, description]) =>
    description === lessonForm.main_competence
)?.[0] || '';

// Get specific competences belonging to the selected main competence.
const tieSpecificCompetences = (
  tieCurriculum?.entries || []
).filter((entry) => {
  // Keep the existing filtering behaviour when a main competence is selected.
  if (selectedMainCompetenceCode) {
    return entry.main_competence === selectedMainCompetenceCode;
  }

  // Support datasets whose entries do not use main competence codes.
  return !entry.main_competence;
});

// Find the activities belonging to the selected specific competence.
const selectedTieEntry = (
  tieCurriculum?.entries || []
).find(
  (entry) =>
    entry.specific_competence === lessonForm.specific_competence
);

const tieLearningActivities = selectedTieEntry?.activities || [];
const toggleTeachingActivity = (activity) => {
  setSelectedTeachingActivities((current) =>
    current.includes(activity)
      ? current.filter((item) => item !== activity)
      : [...current, activity]
  );
};

const addCustomTeachingActivity = () => {
  const activity = customTeachingActivity.trim();

  if (!activity) return;

  setSelectedTeachingActivities((current) =>
    current.includes(activity) ? current : [...current, activity]
  );

  setCustomTeachingActivity('');
};
  const generateLesson = async (event) => {
    event?.preventDefault();

    if (!lessonForm.teacher_name.trim()) {
      showNotice('error', 'Enter the teacher name.');
      return;
    }

    if (!lessonForm.school.trim()) {
      showNotice('error', 'Enter the school or institution name.');
      return;
    }

    if (!lessonForm.subject) {
      showNotice('error', 'Select the subject.');
      return;
    }

    if (lessonForm.subject === 'Other' && !lessonForm.subject_other.trim()) {
      showNotice('error', 'Enter the subject name.');
      return;
    }

    if (!lessonForm.level) {
      showNotice('error', 'Select the education level.');
      return;
    }

    if (lessonForm.level === 'Other' && !lessonForm.level_other.trim()) {
      showNotice('error', 'Enter the education level.');
      return;
    }

    setGenerationSuccess(null);
    setBusy(true);

    try {
      const payload = {
        ...lessonForm,
        specific_activity:
  selectedTeachingActivities.length > 0
    ? selectedTeachingActivities.join('\n')
    : lessonForm.specific_activity,
        subject:
          lessonForm.subject === 'Other'
            ? lessonForm.subject_other.trim()
            : lessonForm.subject,
        level:
          lessonForm.level === 'Other'
            ? lessonForm.level_other.trim()
            : lessonForm.level,
        registered_boys: Number(lessonForm.registered_boys || 0),
        registered_girls: Number(lessonForm.registered_girls || 0),
        present_boys: Number(lessonForm.present_boys || 0),
        present_girls: Number(lessonForm.present_girls || 0),
        start_time: lessonForm.start_time || null,
      };

      delete payload.subject_other;
      delete payload.level_other;

      const result = await api('/generate-lesson/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const generated = result.lesson || result.document || result;
      showNotice('success', 'Your lesson plan has been generated.');

      setLessonForm((current) => ({
        ...DEFAULT_LESSON_FORM,
        teacher_name: current.teacher_name,
        school: current.school,
        date: current.date,
        subject: current.subject,
        level: current.level,
        class_name: current.class_name,
      }));

      await loadCore();

      setGenerationSuccess('lesson');
      window.setTimeout(() => setGenerationSuccess(null), 4000);
      await new Promise((resolve) => window.setTimeout(resolve, 1200));

      if (generated?.id) {
        setSelectedLesson(generated);
        setActivePage('lesson-view');
      } else {
        setActivePage('lessons');
      }
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteLesson = async (lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson plan?')) {
      return;
    }

    setBusy(true);

    try {
      await api(`/lessons/${lessonId}`, {
        method: 'DELETE',
      });

      setLessons((current) =>
        current.filter((lesson) => lesson.id !== lessonId),
      );

      if (selectedLesson?.id === lessonId) {
        setSelectedLesson(null);
        setActivePage('lessons');
      }

      showNotice('success', 'Lesson plan deleted successfully.');
      await loadCore();
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setBusy(false);
    }
  };

  /* =======================================================
     SCHEME OF WORK GENERATION
  ======================================================= */

  const updateSchemeForm = (field, value) => {
  setSchemeForm((current) => {
    const updated = {
      ...current,
      [field]: value,
    };

    if (field === 'level') {
      updated.class_name = '';
      updated.subject = '';
    }

    return updated;
  });
};

  const generateScheme = async (event) => {
    event?.preventDefault();

    if (!schemeForm.teacher_name.trim()) {
      showNotice('error', 'Enter the teacher name.');
      return;
    }

    if (!schemeForm.school.trim()) {
      showNotice('error', 'Enter the school or institution name.');
      return;
    }

    if (!schemeForm.subject.trim()) {
      showNotice('error', 'Enter the subject.');
      return;
    }

    if (!schemeForm.level) {
      showNotice('error', 'Select the education level.');
      return;
    }

    setGenerationSuccess(null);
    setBusy(true);

    try {
      const payload = {
        ...schemeForm,
        academic_year: Number(schemeForm.academic_year),
        number_of_weeks: Number(schemeForm.number_of_weeks),
        start_date: schemeForm.start_date || null,
        end_date: schemeForm.end_date || null,
      };

      const result = await api('/generate-scheme/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const generated = result.scheme || result.document || result;
      showNotice('success', 'Your Scheme of Work has been generated.');

      setSchemeForm((current) => ({
        ...DEFAULT_SCHEME_FORM,
        teacher_name: current.teacher_name,
        school: current.school,
        level: current.level,
        class_name: current.class_name,
        subject: current.subject,
        academic_year: current.academic_year,
        term: current.term,
      }));

      await loadCore();

      setGenerationSuccess('scheme');
      window.setTimeout(() => setGenerationSuccess(null), 4000);
      await new Promise((resolve) => window.setTimeout(resolve, 1200));

      if (generated?.id) {
        setSelectedScheme(generated);
        setActivePage('scheme-view');
      } else {
        setActivePage('schemes');
      }
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteScheme = async (schemeId) => {
    if (!window.confirm('Are you sure you want to delete this Scheme of Work?')) {
      return;
    }

    setBusy(true);

    try {
      await api(`/schemes/${schemeId}`, {
        method: 'DELETE',
      });

      setSchemes((current) =>
        current.filter((scheme) => scheme.id !== schemeId),
      );

      if (selectedScheme?.id === schemeId) {
        setSelectedScheme(null);
        setActivePage('schemes');
      }

      showNotice('success', 'Scheme of Work deleted successfully.');
      await loadCore();
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setBusy(false);
    }
  };

  /* =======================================================
     PAYMENT ACTIONS
  ======================================================= */

  const updatePaymentProduct = (productType) => {
    const amount = PRODUCT_PRICES[productType] || 0;

    setPaymentForm((current) => ({
      ...current,
      product_type: productType,
      quantity: 1,
      amount,
    }));
  };

  const updatePaymentQuantity = (quantityValue) => {
    const quantity = Math.max(1, Number(quantityValue || 1));
    const unitPrice = PRODUCT_PRICES[paymentForm.product_type] || 0;

    setPaymentForm((current) => ({
      ...current,
      quantity,
      amount:
        current.product_type === 'unlimited_30_days'
          ? unitPrice
          : unitPrice * quantity,
    }));
  };

  const submitPayment = async (event) => {
    event?.preventDefault();

    if (!paymentForm.transaction_reference.trim()) {
      showNotice('error', 'Enter the Selcom transaction reference.');
      return;
    }

    if (!paymentForm.payer_name.trim()) {
      showNotice('error', 'Enter the name used to make the payment.');
      return;
    }

    setPaymentSubmitted(false);
    setPaymentSubmitting(true);

    try {
      const payload = {
        ...paymentForm,
        quantity:
          paymentForm.product_type === 'unlimited_30_days'
            ? 1
            : Number(paymentForm.quantity || 1),
        amount: Number(paymentForm.amount || 0),
      };

      await api('/payments/submit', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setPaymentForm(DEFAULT_PAYMENT_FORM);

      showNotice(
        'success',
        'Payment submitted. Your administrator will review the transaction.',
      );

      await loadCore();
      setActivePage('payments');

      setPaymentSubmitted(true);
      window.setTimeout(() => setPaymentSubmitted(false), 4000);
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setPaymentSubmitting(false);
    }
  };

  /* =======================================================
     ADMINISTRATOR ACTIONS
  ======================================================= */

  const reviewPayment = async (paymentId, status) => {
    const note = adminNote[paymentId] || '';

    if (
      status === 'rejected' &&
      !note.trim() &&
      !window.confirm('Reject this payment without adding an administrator note?')
    ) {
      return;
    }

    setAdminBusyId(paymentId);

    try {
      await api(`/admin/payments/${paymentId}/review`, {
        method: 'POST',
        body: JSON.stringify({
          status,
          admin_note: note,
        }),
      });

      showNotice(
        'success',
        status === 'approved'
          ? 'Payment approved successfully.'
          : 'Payment rejected.',
      );

      setAdminNote((current) => ({
        ...current,
        [paymentId]: '',
      }));

      await Promise.all([loadAdmin(), loadCore()]);
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setAdminBusyId(null);
    }
  };

  const grantCredits = async (event) => {
    event?.preventDefault();

    if (!creditGrant.user_id) {
      showNotice('error', 'Select a user first.');
      return;
    }

    const credits = Number(creditGrant.credits);

    if (!Number.isInteger(credits) || credits < 1) {
      showNotice('error', 'Enter a valid credit quantity.');
      return;
    }

    setBusy(true);

    try {
      await api('/admin/users/credits', {
        method: 'POST',
        body: JSON.stringify({
          user_id: Number(creditGrant.user_id),
          product_type: creditGrant.credit_type,
          credits,
          admin_note: creditGrant.note,
        }),
      });

      setCreditGrant({
        user_id: '',
        credit_type: 'lesson_plan',
        credits: 1,
        note: '',
      });

      showNotice('success', 'Credits granted successfully.');
      await Promise.all([loadAdmin(), loadCore()]);
    } catch (error) {
      showNotice('error', error.message);
    } finally {
      setBusy(false);
    }
  };

  /* =======================================================
     NAVIGATION AND COMPUTED VALUES
  ======================================================= */

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      section: 'Workspace',
      icon: LayoutDashboard,
    },
    {
      id: 'lessons',
      label: 'My Lesson Plans',
      section: 'Workspace',
      icon: BookOpen,
      count: lessons.length,
    },
    {
      id: 'schemes',
      label: 'Schemes of Work',
      section: 'Workspace',
      icon: ClipboardList,
      count: schemes.length,
    },
    {
      id: 'payments',
      label: 'Payments & Credits',
      section: 'Account',
      icon: Wallet,
    },
    {
      id: 'account',
      label: 'My Account',
      section: 'Account',
      icon: User,
    },
    ...(isAdmin
      ? [
          {
            id: 'admin',
            label: 'Administration',
            section: 'Management',
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  const lessonCredits = Number(usage.lesson_plan_credits || 0);
  const schemeCredits = Number(usage.scheme_credits || 0);
  const hasUnlimited = Boolean(usage.unlimited_subscription);

  const totalLearners = (lesson) =>
    Number(lesson.registered_boys || 0) +
    Number(lesson.registered_girls || 0);

  const recentLessons = [...lessons]
    .sort(
      (a, b) =>
        new Date(b.created_at || b.timestamp || 0) -
        new Date(a.created_at || a.timestamp || 0),
    )
    .slice(0, 5);

  const recentSchemes = [...schemes]
    .sort(
      (a, b) =>
        new Date(b.created_at || b.timestamp || 0) -
        new Date(a.created_at || a.timestamp || 0),
    )
    .slice(0, 5);

  const filteredLessons = lessons.filter((lesson) => {
    const search = globalSearch.toLowerCase().trim();

    if (!search) return true;

    return [
      lesson.subject,
      lesson.teacher_name,
      lesson.school,
      lesson.class_name,
      lesson.level,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(search));
  });

  const filteredSchemes = schemes.filter((scheme) => {
    const search = globalSearch.toLowerCase().trim();

    if (!search) return true;

    return [
      scheme.subject,
      scheme.teacher_name,
      scheme.school,
      scheme.class_name,
      scheme.level,
      scheme.term,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(search));
  });

  const pendingUserPayments = payments.filter(
    (payment) => normaliseStatus(payment.status) === 'pending',
  ).length;

  const approvedUserPayments = payments.filter(
    (payment) => normaliseStatus(payment.status) === 'approved',
  ).length;

  const openPage = (page, event) => {
    if (
      page === 'generate-lesson' &&
      !hasUnlimited &&
      lessonCredits < 1
    ) {
      const rect = event?.currentTarget?.getBoundingClientRect();
      setNoCreditPrompt('lesson');
      setNoCreditAnchor(
        rect
          ? {
              top:
                rect.bottom + 190 > window.innerHeight
                  ? Math.max(12, rect.top - 175)
                  : rect.bottom + 12,
              left: Math.max(
                12,
                Math.min(rect.left, window.innerWidth - 332),
              ),
            }
          : {
              top: Math.max(12, window.innerHeight / 2 - 85),
              left: Math.max(12, window.innerWidth / 2 - 160),
            },
      );
      return;
    }

    if (
      page === 'generate-scheme' &&
      !hasUnlimited &&
      schemeCredits < 1
    ) {
      const rect = event?.currentTarget?.getBoundingClientRect();
      setNoCreditPrompt('scheme');
      setNoCreditAnchor(
        rect
          ? {
              top:
                rect.bottom + 190 > window.innerHeight
                  ? Math.max(12, rect.top - 175)
                  : rect.bottom + 12,
              left: Math.max(
                12,
                Math.min(rect.left, window.innerWidth - 332),
              ),
            }
          : {
              top: Math.max(12, window.innerHeight / 2 - 85),
              left: Math.max(12, window.innerWidth / 2 - 160),
            },
      );
      return;
    }

    setNoCreditPrompt(null);
    setNoCreditAnchor(null);
    setActivePage(page);
    setMobileNavOpen(false);
    setGlobalSearch('');
    setSelectedLesson(null);
    setSelectedScheme(null);
  };

  const openLesson = (lesson) => {
    setNoCreditPrompt(null);
    setNoCreditAnchor(null);
    setSelectedLesson(lesson);
    setActivePage('lesson-view');
    setMobileNavOpen(false);
  };

  const openScheme = (scheme) => {
    setNoCreditPrompt(null);
    setNoCreditAnchor(null);
    setSelectedScheme(scheme);
    setActivePage('scheme-view');
    setMobileNavOpen(false);
  };

  /* =======================================================
     PRINTING
  ======================================================= */

  const printDocument = () => {
  window.print();
};

const downloadDocumentPDF = async (type) => {
  const selector = type === 'lesson' ? '.lesson-print' : '.scheme-print';
  const element = document.querySelector(selector);

  if (!element) {
    alert('Document not found. Please reopen the document and try again.');
    return;
  }

  const subject = type === 'lesson'
    ? selectedLesson?.subject
    : selectedScheme?.subject;

  const safeSubject = (subject || 'Document')
    .replace(/[^a-z0-9]/gi, '_')
    .replace(/_+/g, '_');

  const filename = type === 'lesson'
    ? `Lesson_Plan_${safeSubject}.pdf`
    : `Scheme_of_Work_${safeSubject}.pdf`;

  const options = {
    margin: type === 'scheme' ? [8, 8, 12, 8] : [12, 12, 12, 12],
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: type === 'scheme' ? 'landscape' : 'portrait',
    },
    pagebreak: {
      mode: ['css', 'legacy'],
      before: type === 'lesson'
        ? ['.lesson-development-start']
        : [],
    },
  };

  try {
    await html2pdf()
      .set(options)
      .from(element)
      .toPdf()
      .get('pdf')
      .then((pdf) => {
        const totalPages = pdf.internal.getNumberOfPages();
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        pdf.setFontSize(9);
        pdf.setTextColor(90, 90, 90);

        for (let page = 1; page <= totalPages; page += 1) {
          pdf.setPage(page);
          pdf.text(
            `Page ${page} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 6,
            { align: 'center' }
          );
        }
      })
      .save();
  } catch (error) {
    console.error('PDF download failed:', error);
    alert('Unable to download the PDF. Please try again.');
  }
};
  
const renderLessonPrint = (lesson) => {
  if (!lesson) return null;

  const stages = Array.isArray(lesson.lesson_stages)
    ? lesson.lesson_stages
    : Array.isArray(lesson.stages)
      ? lesson.stages
      : [];

  const registeredBoys = Number(lesson.registered_boys || 0);
  const registeredGirls = Number(lesson.registered_girls || 0);
  const presentBoys = Number(lesson.present_boys || 0);
  const presentGirls = Number(lesson.present_girls || 0);

  const absentBoys = Math.max(0, registeredBoys - presentBoys);
  const absentGirls = Math.max(0, registeredGirls - presentGirls);
  const tpack = lesson.tpack_ict_activities || {};
  return (
    <div className="print-document lesson-print">
      <div className="print-heading">
        <h2>UNITED REPUBLIC OF TANZANIA</h2>
        <h3>LESSON PLAN</h3>
        <p>{lesson.school || 'School / Institution'}</p>
      </div>

            <div className="print-teacher-info">
        <div><strong>Teacher's Name:</strong> {lesson.teacher_name || '—'}</div>
        <div><strong>School:</strong> {lesson.school || '—'}</div>
        <div><strong>Level:</strong> {lesson.level || '—'}</div>
        <div><strong>Date:</strong> {dateText(lesson.date || lesson.lesson_date)}</div>
        <div><strong>Subject:</strong> {lesson.subject || '—'}</div>
        <div><strong>Duration:</strong> {formatDuration(lesson.duration)}</div>
        <div><strong>Class:</strong> {lesson.class_name || '—'}</div>
        <div><strong>Start Time:</strong> {lesson.start_time || '—'}</div>
              </div>

      <h4 className="lesson-section-heading attendance-heading">LEARNERS' ATTENDANCE</h4>
      <table className="print-content-table attendance-summary-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Registered</th>
            <th>Present</th>
            <th>Absent</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Boys</th>
            <td>{registeredBoys}</td>
            <td>{presentBoys}</td>
            <td>{absentBoys}</td>
          </tr>
          <tr>
            <th>Girls</th>
            <td>{registeredGirls}</td>
            <td>{presentGirls}</td>
            <td>{absentGirls}</td>
          </tr>
        </tbody>
      </table>

      <p className="attendance-total">
        <strong>Total:</strong>
        {' '}Registered: {registeredBoys + registeredGirls}
        {' | '}Present: {presentBoys + presentGirls}
        {' | '}Absent: {absentBoys + absentGirls}
      </p>

      <h4>COMPETENCES AND LEARNING ACTIVITIES</h4>

      <div className="print-competence-section">
        <p>
          <strong>Main Competence:</strong>{' '}
          {lesson.main_competence || '—'}
        </p>

        <p>
          <strong>Specific Competence:</strong>{' '}
          {lesson.specific_competence || '—'}
        </p>

        <p>
          <strong>Main Activity:</strong>{' '}
          {lesson.main_activity || '—'}
        </p>

        <p>
          <strong>Specific Activity:</strong>{' '}
          {lesson.specific_activity || '—'}
        </p>

        {lesson.teaching_activities && (
          <p>
            <strong>Teaching Activities:</strong>{' '}
            {lesson.teaching_activities}
          </p>
        )}
      </div>

      <h4>TEACHING AND LEARNING MATERIALS</h4>
      <p className="print-paragraph">
        {lesson.t_learning_materials || '—'}
      </p>

      <h4>REFERENCES</h4>
      <p className="print-paragraph">
        {lesson.references || '—'}
      </p>

      <h4 className="lesson-development-start lesson-section-heading">LESSON DEVELOPMENT</h4>

      <table className="print-content-table lesson-development-table">
        <colgroup>
          <col style={{ width: '10%' }} />
          <col style={{ width: '16%' }} />
          <col style={{ width: '25%' }} />
          <col style={{ width: '25%' }} />
          <col style={{ width: '24%' }} />
        </colgroup>

        <thead>
          <tr>
            <th>TIME</th>
            <th>STAGES</th>
            <th>TEACHING ACTIVITIES</th>
            <th>LEARNING ACTIVITIES</th>
            <th>ASSESSMENT</th>
          </tr>
        </thead>

        <tbody>
          {stages.length ? (
            stages.map((stage, index) => (
              <tr key={stage.id || index}>
                <td className="lesson-time-cell">
                  {stage.time || stage.duration || '—'}
                </td>

                <td>
                  {stage.stage ||
                    stage.name ||
                    stage.lesson_stage ||
                    `Stage ${index + 1}`}
                </td>

                <td>
                  {stage.teaching_activities ||
                    stage.teacher_activities ||
                    stage.teacher_activity ||
                    '—'}
                </td>

                <td>
                  {stage.learning_activities ||
                    stage.learner_activities ||
                    stage.student_activities ||
                    '—'}
                </td>

                <td>
                  {stage.assessment ||
                    stage.assessment_activities ||
                    '—'}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">
                {lesson.lesson_development ||
                  lesson.generated_content ||
                  lesson.content ||
                  'Refer to the generated lesson content.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <h4>EVALUATION</h4>
      <div className="print-writing-space"></div>

      <h4>REMARK</h4>
      <div className="print-writing-space"></div>

      <h4>TPACK & ICT INTEGRATION GUIDE</h4>

      <div className="print-tpack-section">
        <p>
          <strong>Technological Knowledge:</strong>{' '}
          {tpack.technological_knowledge || '—'}
        </p>

        <p>
          <strong>Pedagogical Knowledge:</strong>{' '}
          {tpack.pedagogical_knowledge || '—'}
        </p>

        <p>
          <strong>Content Knowledge:</strong>{' '}
          {tpack.content_knowledge || '—'}
        </p>
      </div>
    </div>
  );
};


  const renderSchemePrint = (scheme) => {
    if (!scheme) return null;

    const weeklyPlan = Array.isArray(scheme.weekly_plan)
      ? scheme.weekly_plan
      : Array.isArray(scheme.weeks)
        ? scheme.weeks
        : [];

    const formatSchemeCell = (value) => {
      if (Array.isArray(value)) {
        const cleaned = value.filter(
          (item) => item !== null && item !== undefined && String(item).trim()
        );
        return cleaned.length ? cleaned.join('; ') : '—';
      }

      return value !== null && value !== undefined && String(value).trim()
        ? value
        : '—';
    };

    return (
      <div className="print-document scheme-print">
        <div className="print-heading">
          <h2>UNITED REPUBLIC OF TANZANIA</h2>
          <h3>SCHEME OF WORK</h3>
          <p>{scheme.school || 'School / Institution'}</p>
        </div>

        <table className="print-info-table">
          <tbody>
            <tr>
              <th>Teacher's Name</th>
              <td>{scheme.teacher_name || '—'}</td>
              <th>Academic Year</th>
              <td>{scheme.academic_year || '—'}</td>
            </tr>
            <tr>
              <th>Subject</th>
              <td>{scheme.subject || '—'}</td>
              <th>Class</th>
              <td>{scheme.class_name || '—'}</td>
            </tr>
            <tr>
              <th>Education Level</th>
              <td>{scheme.level || '—'}</td>
              <th>Term</th>
              <td>{scheme.term || '—'}</td>
            </tr>
            <tr>
              <th>Start Date</th>
              <td>{dateText(scheme.start_date)}</td>
              <th>End Date</th>
              <td>{dateText(scheme.end_date)}</td>
            </tr>
          </tbody>
        </table>

        <div className="scheme-weekly-section">
  <h4>WEEKLY TEACHING AND LEARNING PLAN</h4>
  <table className="print-content-table scheme-week-table">
          <thead>
            <tr>
              <th>Main Competence</th>
              <th>Specific Competence</th>
              <th>Main Learning Activities</th>
              <th>Specific Learning Activities</th>
              <th>Month</th>
              <th>Weeks</th>
              <th>Number of Periods</th>
              <th>Teaching and Learning Activities</th>
              <th>Teaching and Learning Resources</th>
              <th>Assessment Tools</th>
              <th>References</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {weeklyPlan.length ? (
              weeklyPlan.map((week, index) => {
                const specificActivities =
                  Array.isArray(week.specific_learning_activities) &&
                  week.specific_learning_activities.length
                    ? week.specific_learning_activities
                    : week.learning_activities;

                const weekReferences =
                  week.references && (
                    Array.isArray(week.references)
                      ? week.references.length
                      : String(week.references).trim()
                  )
                    ? week.references
                    : index === 0
                      ? scheme.references
                      : '—';

                const competenceDetails = [
                  week.topic,
                  week.subtopic,
                  week.week_title,
                ].filter(Boolean).join(' / ');

                return (
                  <tr key={week.id || week.week_number || index}>
                    <td>
                      <div>{formatSchemeCell(week.main_competence)}</div>
                      {competenceDetails && (
                        <div className="scheme-topic-note">
                          {competenceDetails}
                        </div>
                      )}
                    </td>
                    <td>{formatSchemeCell(week.specific_competence)}</td>
                    <td>{formatSchemeCell(week.main_learning_activities)}</td>
                    <td>{formatSchemeCell(specificActivities)}</td>
                    <td>{formatSchemeCell(week.month)}</td>
                    <td>{week.week_number || index + 1}</td>
                    <td>{week.periods || '—'}</td>
                    <td>{formatSchemeCell(week.teaching_activities)}</td>
                    <td>{formatSchemeCell(week.teaching_learning_materials)}</td>
                    <td>{formatSchemeCell(week.assessment_activities)}</td>
                    <td>{formatSchemeCell(weekReferences)}</td>
                    <td>{formatSchemeCell(week.remarks)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="12">
                  {scheme.generated_content ||
                    scheme.content ||
                    'Refer to the generated Scheme of Work content.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
        <table className="print-sign-table">
          <tbody>
            <tr>
              <th>Prepared by</th>
              <td>{scheme.teacher_name || '—'}</td>
              <th>Signature</th>
              <td></td>
            </tr>
            <tr>
              <th>Checked by</th>
              <td></td>
              <th>Date</th>
              <td></td>
            </tr>
            <tr>
              <th>Approved by</th>
              <td></td>
              <th>Date</th>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  };
  /* =======================================================
     SHARED UI COMPONENTS
  ======================================================= */

  const PageHeader = ({ eyebrow, title, description, action }) => (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="page-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );

  const StatusBadge = ({ status }) => {
    const tone = statusTone(status);

    return (
      <span className={`status-badge status-${tone}`}>
        <span className="status-dot" />
        {normaliseStatus(status || 'unknown')}
      </span>
    );
  };

  const StatCard = ({
    label,
    value,
    icon: Icon,
    description,
    tone = 'navy',
  }) => (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-card-top">
        <span>{label}</span>
        <div className="stat-icon">
          <Icon size={19} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      {description && <div className="stat-description">{description}</div>}
    </div>
  );

  const EmptyState = ({
    icon: Icon = FileText,
    title,
    description,
    action,
  }) => (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={27} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );

  const SectionTitle = ({ title, description, action }) => (
    <div className="section-title-row">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );

  

  const SearchBox = ({
    value,
    onChange,
    placeholder = 'Search records...',
  }) => (
    <div className="search-box">
      <Search size={17} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );

  /* =======================================================
     AUTHENTICATION SCREENS
  ======================================================= */

  const renderAuthScreen = () => {
    const isRegister = authMode === 'register';
    const isForgot = authMode === 'forgot';
    const isReset = authMode === 'reset';
    const isOtp = authStep === 'otp' && !isRegister && !isForgot && !isReset;

    const authTitle = isRegister
      ? 'Create your teacher account'
      : isForgot
        ? 'Recover your account'
        : isReset
          ? 'Create a new password'
          : isOtp
            ? 'Verify your email address'
            : 'Welcome back';

    const authDescription = isRegister
      ? 'Register to access professional teaching preparation tools.'
      : isForgot
        ? 'Enter your registered email to receive password recovery instructions.'
        : isReset
          ? 'Enter the reset token from your email and choose a new password.'
          : isOtp
            ? `Enter the verification code sent to ${authForm.email}.`
            : 'Sign in to continue to your teaching workspace.';

    return (
      <div className="auth-layout">
        <div className="auth-stars" aria-hidden="true">
  {Array.from({ length: 24 }, (_, i) => (
    <span
      key={i}
      className={`auth-star auth-star-${(i % 4) + 1}`}
      style={{
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        animationDelay: `${(i % 8) * 0.6}s`,
        animationDuration: `${3 + (i % 5)}s`,
      }}
    />
  ))}

{[0, 1, 2].map((meteor) => (
  <span
    key={`meteor-${meteor}`}
    className={`auth-meteor auth-meteor-${meteor + 1}`}
  />
))}

</div>
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="brand-emblem">
              <img
  src={TCPT_LOGO}
  alt="TCPT Emblem"
  className="sidebar-brand-logo auth-logo-rotation"
/>
            </div>

            <div className="brand-title">
              <span>SMART</span>
              <strong>TEACHING TOOLS</strong>
            </div>

            <div className="auth-brand-divider" />

            <div className="auth-brand-message">
              <div className="auth-kicker">TEACHING EXCELLENCE</div>
              <h1>Plan better.<br />Teach smarter.</h1>
              <p>
                A digital workspace designed to help teachers prepare
                curriculum-aligned lesson plans and schemes of work with
                greater efficiency.
              </p>
            </div>

            <div className="auth-benefits">
              <div>
                <CheckCircle2 size={19} />
                <span>Professional lesson planning</span>
              </div>
              <div>
                <CheckCircle2 size={19} />
                <span>Structured Schemes of Work</span>
              </div>
              <div>
                <CheckCircle2 size={19} />
                <span>Secure teacher workspace</span>
              </div>
            </div>
          </div>

          <div className="auth-brand-footer">
            <span>SMART TEACHING TOOLS</span>
            <span> & Digital Teaching Support Platform</span>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-mobile-brand">
           <img
  src={TCPT_LOGO}
  alt="TCPT Emblem"
  className="sidebar-brand-logo auth-logo-rotation"
/> 
            <div>
              <strong>SMART TEACHING TOOLS</strong>
              <small>Teaching Support Platform</small>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-heading">
              <div className="auth-kicker">TEACHER PORTAL</div>
              <h2>{authTitle}</h2>
              <p>{authDescription}</p>
            </div>

            {authMessage && (
              <div className="auth-message auth-message-success">
                <CheckCircle2 size={18} />
                <span>{authMessage}</span>
              </div>
            )}

            {authError && (
              <div className="auth-message auth-message-error">
                <AlertCircle size={18} />
                <span>{authError}</span>
              </div>
            )}

            {isRegister && (
              <form onSubmit={handleRegister} className="auth-form">
                <FormField label="Full name" required>
                  <div className="input-icon-wrap">
                    <User size={17} />
                    <input
                      value={authForm.full_name}
                      onChange={(event) =>
                        updateAuthForm('full_name', event.target.value)
                      }
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                    />
                  </div>
                </FormField>

                <FormField label="Email address" required>
                  <div className="input-icon-wrap">
                    <Mail size={17} />
                    <input
                      type="email"
                      value={authForm.email}
                      onChange={(event) =>
                        updateAuthForm('email', event.target.value)
                      }
                      placeholder="name@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </FormField>

                <FormField label="School / Institution" required>
                  <div className="input-icon-wrap">
                    <School size={17} />
                    <input
                      value={authForm.school}
                      onChange={(event) =>
                        updateAuthForm('school', event.target.value)
                      }
                      placeholder="Enter school or institution"
                      required
                    />
                  </div>
                </FormField>

                <FormField label="Password" required>
                  <div className="password-input-wrapper">
  <input
    type={showPassword ? 'text' : 'password'}
    name="password"
    value={authForm.password}
    onChange={(event) => updateAuthForm('password', event.target.value)}
    placeholder="Enter your password"
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
    aria-label={showPassword ? 'Hide password' : 'Show password'}
  >
    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
  </button>
</div>
                </FormField>

                <FormField label="Confirm password" required>
                  <div className="input-icon-wrap">
                    <LockKeyhole size={17} />
                    <input
                      type="password"
                      value={authForm.confirm_password}
                      onChange={(event) =>
                        updateAuthForm('confirm_password', event.target.value)
                      }
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </FormField>

                <PrimaryButton
                  type="submit"
                  disabled={authBusy}
                  icon={UserPlus}
                  className="auth-submit"
                >
                  {authBusy ? 'Creating account...' : 'Create account'}
                </PrimaryButton>

                <div className="auth-switch">
                  Already registered?
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setAuthMessage('');
                    }}
                  >
                    Sign in
                  </button>
                </div>
              </form>
            )}

            {!isRegister && !isForgot && !isReset && !isOtp && (
              <form onSubmit={handleLogin} className="auth-form">
                <FormField label="Email address" required>
                  <div className="input-icon-wrap">
                    <Mail size={17} />
                    <input
                      type="email"
                      value={authForm.email}
                      onChange={(event) =>
                        updateAuthForm('email', event.target.value)
                      }
                      placeholder="name@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </FormField>

               <FormField label="Password" required>
  <div className="password-input-wrapper">
    <LockKeyhole size={17} className="password-lock-icon" />

    <input
      type={showLoginPassword ? 'text' : 'password'}
      value={authForm.password}
      onChange={(event) =>
        updateAuthForm('password', event.target.value)
      }
      placeholder="Enter your password"
      autoComplete="current-password"
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowLoginPassword((current) => !current)}
      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
    >
      {showLoginPassword ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
</FormField>

                <div className="auth-options">
                  <label className="remember-option">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setAuthMode('forgot');
                      setResetEmail(authForm.email);
                      setResetTokenRequested(false);
                      setAuthError('');
                      setAuthMessage('');
                    }}
                  >
                    Forgot password?
                  </button>

                </div>

                <PrimaryButton
                  type="submit"
                  disabled={authBusy}
                  loading={authBusy}
                  icon={LockKeyhole}
                  className="auth-submit"
                >
                  {authBusy ? 'Signing in...' : 'Sign in securely'}
                </PrimaryButton>

                <button
                  type="button"
                  className="text-link"
                  disabled={authBusy}
                  onClick={handleResendActivation}
                >
                  Resend activation email
                </button>

                <div className="auth-switch">
                  Don't have an account?
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                      setAuthMessage('');
                    }}
                  >
                    Register here
                  </button>
                </div>
              </form>
            )}

            {isOtp && (
              <form onSubmit={handleVerifyOtp} className="auth-form">
                <div className="otp-icon">
                  <Mail size={28} />
                </div>

                <FormField label="Email verification code" required>
                  <input
                    className="otp-input"
                    value={otpCode}
                    onChange={(event) => {
                      const code = event.target.value.replace(/\D/g, '').slice(0, 6);
                      otpAutoSubmitRef.current = '';
                      setOtpCode(code);
                    }}
                    placeholder="Enter 6-digit OTP"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    required
                  />
                </FormField>

                <PrimaryButton
                  type="submit"
                  disabled={authBusy}
                  icon={ShieldCheck}
                  className="auth-submit"
                >
                  {authBusy ? 'Verifying...' : 'Verify and continue'}
                </PrimaryButton>

                <div className="auth-switch">
                  Didn't receive the code?
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleResendOtp}
                  >
                    Resend code
                  </button>
                </div>

                <button
                  type="button"
                  className="back-auth-link"
                  onClick={() => {
                    setAuthStep('credentials');
                    setOtpCode('');
                    otpAutoSubmitRef.current = '';
                    otpInFlightRef.current = false;
                    setAuthError('');
                    setAuthMessage('');
                  }}
                >
                  <ArrowLeft size={15} /> Back to sign in
                </button>
              </form>
            )}

            {isForgot && (
              <form onSubmit={handleForgotPassword} className="auth-form">
                <FormField label="Registered email address" required>
                  <div className="input-icon-wrap">
                    <Mail size={17} />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(event) => setResetEmail(event.target.value)}
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                </FormField>

                <PrimaryButton
                  type="submit"
                  disabled={authBusy}
                  icon={Send}
                  className="auth-submit"
                >
                  {authBusy ? 'Sending...' : 'Send Password Reset Token'}
                </PrimaryButton>

                <button
                  type="button"
                  className="back-auth-link"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthMessage('');
                  }}
                >
                  <ArrowLeft size={15} /> Back to sign in
                </button>

                {resetTokenRequested && (
                  <button
                    type="button"
                    className="text-link reset-alternative"
                    onClick={() => {
                      setAuthMode('reset');
                      setAuthError('');
                      setAuthMessage('');
                    }}
                  >
                    I have received my token – Create a New Password
                  </button>
                )}
              </form>
            )}

            {isReset && (
              <form onSubmit={handleResetPassword} className="auth-form">
                <FormField label="Email address" required>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(event) => setResetEmail(event.target.value)}
                    required
                  />
                </FormField>

                <FormField label="Password reset token" required>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(event) =>
                      setResetToken(event.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="Enter 6-digit reset code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    required
                  />
                </FormField>

                <FormField label="New password" required>
                  <div className="password-input-wrapper">
                    <input
                      type={showResetPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowResetPassword((current) => !current)}
                      aria-label={showResetPassword ? 'Hide new password' : 'Show new password'}
                    >
                      {showResetPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </FormField>

                <FormField label="Confirm new password" required>
                  <div className="password-input-wrapper">
                    <input
                      type={showConfirmResetPassword ? 'text' : 'password'}
                      value={confirmNewPassword}
                      onChange={(event) =>
                        setConfirmNewPassword(event.target.value)
                      }
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmResetPassword((current) => !current)}
                      aria-label={showConfirmResetPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                    >
                      {showConfirmResetPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </FormField>

                <PrimaryButton
                  type="submit"
                  disabled={authBusy}
                  icon={KeyRound}
                  className="auth-submit"
                >
                  {authBusy ? 'Saving password...' : 'Save New Password'}
                </PrimaryButton>

                <button
                  type="button"
                  className="back-auth-link"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthMessage('');
                  }}
                >
                  <ArrowLeft size={15} /> Back to sign in
                </button>
              </form>
            )}

            <div className="auth-security-note">
              <ShieldCheck size={16} />
              <span>Protected teacher account and secure email verification</span>
            </div>
          </div>

          <div className="auth-footer">
            © {new Date().getFullYear()} Smart Teaching Tools. All rights reserved.
          </div>
        </div>
      </div>
    );
  };

  /* =======================================================
     MAIN APPLICATION HEADER
  ======================================================= */

  const renderHeader = () => (
    <header className="top-header">
      <div className="header-left">
        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setMobileNavOpen((current) => !current)}
          aria-label="Toggle navigation"
        >
          {mobileNavOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <div className="header-breadcrumb">
          <span>Teacher Portal</span>
          <ChevronRight size={14} />
          <strong>
            {navItems.find((item) => item.id === activePage)?.label ||
              (activePage.includes('lesson')
                ? 'Lesson Plan'
                : activePage.includes('scheme')
                  ? 'Scheme of Work'
                  : activePage === 'admin'
                    ? 'Administration'
                    : 'Workspace')}
          </strong>
        </div>
      </div>

      <div className="header-right">
        <div className="header-date">
          <Calendar size={15} />
          <span>
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'short',
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>

        <button
          type="button"
          className="header-icon-button"
          onClick={refreshAll}
          title="Refresh data"
        >
          <RefreshCw size={17} />
        </button>

        <div className="header-user">
          <div className="header-avatar">
            {getInitials(user?.full_name || user?.name || user?.email)}
          </div>
          <div className="header-user-details">
            <strong>{user?.full_name || user?.name || 'Teacher'}</strong>
            <small>{isAdmin ? 'Administrator' : 'Teacher account'}</small>
          </div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );

  /* =======================================================
     SIDEBAR NAVIGATION
  ======================================================= */

  const renderSidebar = () => {
    const sections = [...new Set(navItems.map((item) => item.section))];

    return (
      <>
        {mobileNavOpen && (
          <button
            className="sidebar-overlay"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        <aside
          className={[
            'app-sidebar',
            sidebarCollapsed ? 'sidebar-collapsed' : '',
            mobileNavOpen ? 'sidebar-mobile-open' : '',
          ].join(' ')}
        >
          <div className="sidebar-brand">
           <img
  src={TCPT_LOGO}
  alt="TCPT Logo"
  className="sidebar-brand-logo"
/>

            {!sidebarCollapsed && (
              <div className="sidebar-brand-text">
                <strong>SMART TEACHING</strong>
                <span>TOOLS</span>
                <small>TEACHER PORTAL</small>
              </div>
            )}

            <button
              className="sidebar-collapse-button"
              type="button"
              onClick={() => setSidebarCollapsed((current) => !current)}
              title="Collapse sidebar"
            >
              {sidebarCollapsed ? (
                <ChevronRight size={16} />
              ) : (
                <ChevronLeft size={16} />
              )}
            </button>
          </div>

          <div className="sidebar-profile">
            <div className="sidebar-profile-avatar">
              {getInitials(user?.full_name || user?.name || user?.email)}
            </div>

            {!sidebarCollapsed && (
              <div className="sidebar-profile-info">
                <strong>{user?.full_name || user?.name || 'Teacher'}</strong>
                <span>{isAdmin ? 'System Administrator' : 'Registered Teacher'}</span>
              </div>
            )}
          </div>

          <div className="sidebar-navigation">
            {sections.map((section) => (
              <div className="nav-section" key={section}>
                {!sidebarCollapsed && (
                  <div className="nav-section-label">{section}</div>
                )}

                {navItems
                  .filter((item) => item.section === section)
                  .map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`nav-item ${active ? 'nav-item-active' : ''}`}
                        onClick={(event) => openPage(item.id, event)}
                        title={sidebarCollapsed ? item.label : undefined}
                      >
                        <Icon size={19} />
                        {!sidebarCollapsed && (
                          <>
                            <span>{item.label}</span>
                            {item.count > 0 && (
                              <small>{item.count}</small>
                            )}
                          </>
                        )}
                        {sidebarCollapsed && (
                          <span className="nav-tooltip">{item.label}</span>
                        )}
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>

          {!sidebarCollapsed && (
            <div className="sidebar-credit-panel">
              <div className="sidebar-credit-heading">
                <Wallet size={17} />
                <span>Available credits</span>
              </div>

              <div className="sidebar-credit-line">
                <span>Lesson plans</span>
                <strong>{hasUnlimited ? '∞' : lessonCredits}</strong>
              </div>

              <div className="sidebar-credit-line">
                <span>Schemes of Work</span>
                <strong>{hasUnlimited ? '∞' : schemeCredits}</strong>
              </div>

              <button
                type="button"
                onClick={() => openPage('payments')}
                className="sidebar-credit-link"
              >
                Manage credits <ArrowRight size={14} />
              </button>
            </div>
          )}

          <div className="sidebar-bottom">
            <button
              type="button"
              className="sidebar-bottom-link"
              onClick={() => openPage('account')}
              title="Account settings"
            >
              <Settings size={18} />
              {!sidebarCollapsed && <span>Account settings</span>}
            </button>

            <button
              type="button"
              className="sidebar-bottom-link sidebar-logout"
              onClick={logout}
              title="Sign out"
            >
              <LogOut size={18} />
              {!sidebarCollapsed && <span>Sign out</span>}
            </button>
          </div>
        </aside>
      </>
    );
  };

  /* =======================================================
     DASHBOARD OVERVIEW
  ======================================================= */

  const renderDashboard = () => (
    <>
      <PageHeader
        eyebrow="OVERVIEW"
        title={`Welcome, ${(user?.full_name || user?.name || 'Teacher').split(' ')[0]}`}
        description="Your teaching preparation workspace. Manage lesson plans, schemes of work and account activity."
        action={
          <PrimaryButton
            onClick={(event) => openPage('generate-lesson', event)}
            icon={Plus}
          >
            New Lesson Plan
          </PrimaryButton>
        }
      />

      <div className="dashboard-welcome-banner">
        <div className="welcome-banner-content">
          <div className="welcome-banner-label">
            <Sparkles size={15} /> TEACHING PREPARATION WORKSPACE
          </div>
          <h2>Prepare with purpose.<br />Deliver with confidence.</h2>
          <p>
            Create structured teaching documents and keep your academic
            preparation organised in one secure workspace.
          </p>
          <div className="welcome-banner-actions">
            <button
              type="button"
              onClick={(event) => openPage('generate-lesson', event)}
            >
              Create Lesson Plan <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={(event) => openPage('generate-scheme', event)}
            >
              Create Scheme of Work
            </button>
          </div>
        </div>

        <div className="welcome-banner-illustration">
          <div className="illustration-circle illustration-circle-one" />
          <div className="illustration-circle illustration-circle-two" />
          <div className="illustration-document">
            <div className="illustration-document-icon">
              <BookOpen size={33} />
            </div>
            <div className="illustration-lines">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="illustration-check">
              <Check size={19} />
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-stats-grid">
        <StatCard
          label="Lesson Plans"
          value={lessons.length}
          icon={BookOpen}
          description="Documents generated"
          tone="navy"
        />

        <StatCard
          label="Schemes of Work"
          value={schemes.length}
          icon={ClipboardList}
          description="Academic schemes"
          tone="teal"
        />

        <StatCard
          label="Lesson Credits"
          value={hasUnlimited ? 'Unlimited' : lessonCredits}
          icon={FileCheck2}
          description="Available to generate"
          tone="gold"
        />

        <StatCard
          label="Scheme Credits"
          value={hasUnlimited ? 'Unlimited' : schemeCredits}
          icon={Wallet}
          description="Available to generate"
          tone="purple"
        />
      </div>

      {hasUnlimited && (
        <div className="subscription-banner">
          <div className="subscription-banner-icon">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <strong>Unlimited subscription is active</strong>
            <p>
              Your account currently has unlimited document generation.
              {usage.subscription_expires_at
                ? ` Expires on ${dateText(usage.subscription_expires_at)}.`
                : ''}
            </p>
          </div>
          <span className="subscription-active-label">ACTIVE</span>
        </div>
      )}

      <div className="dashboard-content-grid">
        <div className="dashboard-main-column">
          <section className="content-panel">
            <SectionTitle
              title="Quick access"
              description="Start preparing your teaching documents."
            />

            <div className="quick-access-grid">
              <button
                type="button"
                className="quick-access-card quick-access-lesson"
                onClick={(event) => openPage('generate-lesson', event)}
              >
                <div className="quick-access-icon">
                  <BookOpen size={23} />
                </div>
                <strong>Generate Lesson Plan</strong>
                <span>Create a lesson plan</span>
                <div className="quick-access-arrow">
                  <ArrowRight size={15} />
                </div>
              </button>

              <button
                type="button"
                className="quick-access-card quick-access-scheme"
                onClick={(event) => openPage('generate-scheme', event)}
              >
                <div className="quick-access-icon">
                  <ClipboardList size={23} />
                </div>
                <strong>Generate Scheme of Work</strong>
                <span>Create a Scheme</span>
                <div className="quick-access-arrow">
                  <ArrowRight size={15} />
                </div>
              </button>

              <button
                type="button"
                className="quick-access-card quick-access-payment"
                onClick={() => openPage('payments')}
              >
                <div className="quick-access-icon">
                  <CreditCard size={23} />
                </div>
                <strong>Purchase Credits</strong>
                <span>Manage your payments and subscription.</span>
                <div className="quick-access-arrow">
                   <ArrowRight size={15} />
                </div>
              </button>
            </div>
          </section>

          <section className="content-panel">
            <SectionTitle
              title="Recently generated lesson plans"
              description="Your latest teaching documents."
              action={
                <button
                  type="button"
                  className="section-link"
                  onClick={() => openPage('lessons')}
                >
                  View all <ArrowRight size={15} />
                </button>
              }
            />

            {recentLessons.length ? (
              <div className="recent-document-list">
                {recentLessons.map((lesson) => (
                  <div className="recent-document-row" key={lesson.id}>
                    <div className="recent-document-icon">
                      <FileText size={20} />
                    </div>
                    <div className="recent-document-details">
                      <strong>{lesson.subject || 'Lesson Plan'}</strong>
                      <span>
                        {lesson.class_name || 'Class not specified'} ·{' '}
                        {lesson.school || 'School not specified'}
                      </span>
                    </div>
                    <div className="recent-document-date">
                      {dateText(lesson.created_at || lesson.date)}
                    </div>
                    <button
                      type="button"
                      className="table-icon-button"
                      title="Open lesson plan"
                      onClick={() => openLesson(lesson)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={BookOpen}
                title="No lesson plans yet"
                description="Your generated lesson plans will appear here."
                action={
                  <PrimaryButton
                    onClick={(event) => openPage('generate-lesson', event)}
                    icon={Plus}
                  >
                    Create your first lesson
                  </PrimaryButton>
                }
              />
            )}
          </section>
        </div>

        <div className="dashboard-side-column">
          <section className="content-panel account-summary-panel">
            <SectionTitle
              title="Account summary"
              description="Your current account status."
            />

            <div className="account-summary-row">
              <div className="account-summary-icon">
                <User size={18} />
              </div>
              <div>
                <span>Account holder</span>
                <strong>{user?.full_name || user?.name || 'Teacher'}</strong>
              </div>
            </div>

            <div className="account-summary-row">
              <div className="account-summary-icon">
                <Mail size={18} />
              </div>
              <div>
                <span>Email address</span>
                <strong>{user?.email || '—'}</strong>
              </div>
            </div>

            <div className="account-summary-row">
              <div className="account-summary-icon">
                <School size={18} />
              </div>
              <div>
                <span>School / Institution</span>
                <strong>{user?.school || user?.institution || '—'}</strong>
              </div>
            </div>

            <div className="account-summary-row">
              <div className="account-summary-icon">
                <ShieldCheck size={18} />
              </div>
              <div>
                <span>Account status</span>
                <strong className="account-status-text">
                  {user?.email_verified === false
                    ? 'Verification required'
                    : 'Registered account'}
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="account-summary-link"
              onClick={() => openPage('account')}
            >
              View account details <ArrowRight size={15} />
            </button>
          </section>

          <section className="content-panel activity-panel">
            <SectionTitle
              title="Recent activity"
              description="Your document activity."
            />

            <div className="activity-timeline">
              <div className="activity-item">
                <span className="activity-marker activity-marker-teal">
                  <BookOpen size={13} />
                </span>
                <div>
                  <strong>{lessons.length} lesson plans</strong>
                  <p>Available in your workspace</p>
                </div>
              </div>

              <div className="activity-item">
                <span className="activity-marker activity-marker-blue">
                  <ClipboardList size={13} />
                </span>
                <div>
                  <strong>{schemes.length} schemes of work</strong>
                  <p>Saved academic documents</p>
                </div>
              </div>

              <div className="activity-item">
                <span className="activity-marker activity-marker-gold">
                  <Receipt size={13} />
                </span>
                <div>
                  <strong>{pendingUserPayments} pending payments</strong>
                  <p>Awaiting administrator review</p>
                </div>
              </div>

              <div className="activity-item">
                <span className="activity-marker activity-marker-green">
                  <CheckCheck size={13} />
                </span>
                <div>
                  <strong>{approvedUserPayments} approved payments</strong>
                  <p>Successfully reviewed payments</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="account-summary-link"
              onClick={() => openPage('payments')}
            >
              View payment history <ArrowRight size={15} />
            </button>
          </section>
        </div>
      </div>
    </>
  );

  /* =======================================================
     LESSON PLAN GENERATION FORM
  ======================================================= */

  const renderGenerateLesson = () => (
    <>
      <PageHeader
        eyebrow="DOCUMENT GENERATION"
        title="Generate Lesson Plan"
        description="Provide the teaching details below to generate a structured lesson plan."
        action={
          <PrimaryButton
            variant="outline"
            icon={History}
            onClick={() => openPage('lessons')}
          >
            My lesson plans
          </PrimaryButton>
        }
      />

      <div className="workspace-layout">
        <form onSubmit={generateLesson} className="form-workspace">
          <div className="form-workspace-heading">
            <div className="form-heading-icon">
              <BookOpen size={23} />
            </div>
            <div>
              <h2>Lesson information</h2>
              <p>Complete the details required for your lesson plan.</p>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">01</span>
              <div>
                <h3>Teacher and institution details</h3>
                <p>Identify the teacher and the learning institution.</p>
              </div>
            </div>

            <div className="form-grid two-columns">
              <FormField label="Teacher's name" required>
                <input
                  value={lessonForm.teacher_name}
                  onChange={(event) =>
                    updateLessonForm('teacher_name', event.target.value)
                  }
                  placeholder="Enter teacher's full name"
                  required
                />
              </FormField>

              <FormField label="School / Institution" required>
                <input
                  value={lessonForm.school}
                  onChange={(event) =>
                    updateLessonForm('school', event.target.value)
                  }
                  placeholder="Enter institution name"
                  required
                />
              </FormField>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">02</span>
              <div>
                <h3>Lesson identification</h3>
                <p>Set the subject, class, date and duration.</p>
              </div>
            </div>

            <div className="form-grid two-columns">
              <FormField label="Education level" required>
                <select
                  value={lessonForm.level}
                  onChange={(event) =>
                    updateLessonForm('level', event.target.value)
                  }
                  required
                >
                  <option value="">Select education level</option>
                  {LEVEL_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Subject" required>
                <select
                  value={lessonForm.subject}
                  onChange={(event) =>
                    updateLessonForm('subject', event.target.value)
                  }
                  required
                >
                  <option value="">
  {lessonForm.level
    ? 'Select subject'
    : 'Select education level first'}
</option>
                  {(SUBJECT_OPTIONS_BY_LEVEL[lessonForm.level] || []).map(
  (subject) => (
    <option key={subject} value={subject}>
      {subject}
    </option>
  ),
)}
                </select>
              </FormField>

              {lessonForm.subject === 'Other' && (
                <FormField label="Specify subject" required>
                  <input
                    value={lessonForm.subject_other}
                    onChange={(event) =>
                      updateLessonForm('subject_other', event.target.value)
                    }
                    placeholder="Enter subject"
                    required
                  />
                </FormField>
              )}

              {lessonForm.level === 'Other' && (
                <FormField label="Specify education level" required>
                  <input
                    value={lessonForm.level_other}
                    onChange={(event) =>
                      updateLessonForm('level_other', event.target.value)
                    }
                    placeholder="Enter education level"
                    required
                  />
                </FormField>
              )}

              <FormField label="Class / Stream" required>
  
  {lessonForm.level === 'Other' ? (
    <input
      value={lessonForm.class_name}
      onChange={(event) =>
        updateLessonForm('class_name', event.target.value)
      }
      placeholder="Enter class / stream"
      required
    />
  ) : (
    <select
      value={lessonForm.class_name}
      onChange={(event) =>
        updateLessonForm('class_name', event.target.value)
      }
      required
    >
      <option value="">Select class / stream</option>
      {(CLASS_OPTIONS_BY_LEVEL[lessonForm.level] || []).map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  )}
</FormField>

              <FormField label="Lesson date" required>
                <input
                  type="date"
                  value={lessonForm.date}
                  onChange={(event) =>
                    updateLessonForm('date', event.target.value)
                  }
                  required
                />
              </FormField>

              <FormField label="Duration" required>
                <select
                  value={lessonForm.duration}
                  onChange={(event) =>
                    updateLessonForm('duration', event.target.value)
                  }
                  required
                >
                  {[
                    '20 minutes',
                    '30 minutes',
                    '40 minutes',
                    '45 minutes',
                    '60 minutes',
                    '80 minutes',
                    '90 minutes',
                    '120 minutes',
                  ].map((duration) => (
                    <option key={duration} value={duration}>
                      {duration}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Start time">
                <input
                  type="time"
                  value={lessonForm.start_time}
                  onChange={(event) =>
                    updateLessonForm('start_time', event.target.value)
                  }
                />
              </FormField>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">03</span>
              <div>
                <h3>Class attendance</h3>
                <p>Enter registered and present learners.</p>
              </div>
            </div>

            <div className="form-grid four-columns">
              <FormField label="Registered boys">
                <input
                  type="number"
                  min="0"
                  value={lessonForm.registered_boys}
                  onChange={(event) =>
                    updateLessonForm('registered_boys', event.target.value)
                  }
                />
              </FormField>

              <FormField label="Registered girls">
                <input
                  type="number"
                  min="0"
                  value={lessonForm.registered_girls}
                  onChange={(event) =>
                    updateLessonForm('registered_girls', event.target.value)
                  }
                />
              </FormField>

              <FormField label="Present boys">
                <input
                  type="number"
                  min="0"
                  value={lessonForm.present_boys}
                  onChange={(event) =>
                    updateLessonForm('present_boys', event.target.value)
                  }
                />
              </FormField>

              <FormField label="Present girls">
                <input
                  type="number"
                  min="0"
                  value={lessonForm.present_girls}
                  onChange={(event) =>
                    updateLessonForm('present_girls', event.target.value)
                  }
                />
              </FormField>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">04</span>
              <div>
                <h3>Curriculum and competence</h3>
                <p>Describe the intended learning outcomes and activities.</p>
              </div>
            </div>

            <div className="form-grid one-column">
            {tieCurriculumLoading && (
  <p className="form-hint">
    Preparing curriculum options for your selection...
  </p>
)}

{tieCurriculumError && (
  <p className="form-hint">
    Curriculum options could not be prepared. Please try changing
    your selection or try again later.
  </p>
)}

{tieCurriculum && (
  <p className="form-hint">
    {tieCurriculum.source_type === 'verified'
      ? 'Options from registered, verified curriculum.'
      : 'Please choose the competences and activities.'}
  </p>
)}

<FormField
  label="Main competence"
  required
  hint={
    tieCurriculum
      ? tieCurriculum.source_type === 'verified' ? 'Select a main competence from the verified curriculum.' : 'Select a main competence.'
      : 'Enter the main competence.'
  }
>
  {tieCurriculum ? (
    <select
      value={lessonForm.main_competence}
      onChange={(event) =>
        updateLessonForm('main_competence', event.target.value)
      }
      required
    >
      <option value="">Select main competence</option>

      {Object.entries(tieCurriculum.main_competences || {}).map(
        ([code, description]) => (
          <option key={code} value={description}>
            {code} - {description}
          </option>
        )
      )}
    </select>
  ) : (
    <textarea
      rows="2"
      value={lessonForm.main_competence}
      onChange={(event) =>
        updateLessonForm('main_competence', event.target.value)
      }
      placeholder="Enter the main competence..."
      required
    />
  )}
</FormField>

<FormField
  label="Specific competence"
  required
  hint={
    tieCurriculum
      ? 'Options are filtered by the selected main competence.'
      : 'Enter the specific competence.'
  }
>
  {tieCurriculum ? (
    <select
      value={lessonForm.specific_competence}
      onChange={(event) =>
        updateLessonForm('specific_competence', event.target.value)
      }
      disabled={!lessonForm.main_competence}
      required
    >
      <option value="">Select specific competence</option>

      {tieSpecificCompetences.map((entry) => (
        <option
          key={entry.specific_competence}
          value={entry.specific_competence}
        >
          {entry.specific_competence}
        </option>
      ))}
    </select>
  ) : (
    <textarea
      rows="2"
      value={lessonForm.specific_competence}
      onChange={(event) =>
        updateLessonForm('specific_competence', event.target.value)
      }
      placeholder="Enter the specific competence..."
      required
    />
  )}
</FormField>

<FormField
  label="Main activity"
  hint="Select the principal learning activity for this specific competence."
>
  {tieLearningActivities.length > 0 ? (
  <select
    value={lessonForm.main_activity}
    onChange={(event) =>
      updateLessonForm('main_activity', event.target.value)
    }
  >
    <option value="">Select the main activity</option>
    {tieLearningActivities.map((activity, index) => (
      <option key={`${index}-${activity}`} value={activity}>
        {activity}
      </option>
    ))}
  </select>
) : (
  <textarea
    rows="2"
    value={lessonForm.main_activity}
    onChange={(event) =>
      updateLessonForm('main_activity', event.target.value)
    }
    placeholder="Describe the main activity..."
  />
)}
</FormField>

<FormField
  label="Teaching and learning activities"
  hint="Choose all activities that will be used during this lesson."
>
  {tieLearningActivities.length > 0 ? (
  <div className="teaching-activities-selector">
    <button
      type="button"
      className="secondary-button"
      onClick={() => setTeachingActivitiesOpen((current) => !current)}
      disabled={!tieLearningActivities.length}
    >
      {teachingActivitiesOpen ? 'Close activity list' : 'Choose teaching and learning activities'}
      <span>
        {selectedTeachingActivities.length} selected
      </span>
    </button>


    {teachingActivitiesOpen && (
      <div className="teaching-activities-popup">
        <div className="teaching-activities-popup-header">
          <strong>Available learning activities</strong>
          <span>{selectedTeachingActivities.length} selected</span>
        </div>


        {tieLearningActivities.map((activity, index) => (
          <label
            className="teaching-activity-option"
            key={`${index}-${activity}`}
          >
            <input
              type="checkbox"
              checked={selectedTeachingActivities.includes(activity)}
              onChange={() => toggleTeachingActivity(activity)}
            />
            <span>{activity}</span>
          </label>
        ))}
        
        <div className="custom-teaching-activity">
          <label>Add another activity</label>
          <div className="custom-teaching-activity-input">
            <input
              type="text"
              value={customTeachingActivity}
              onChange={(event) =>
                setCustomTeachingActivity(event.target.value)
              }
              placeholder="Enter a custom activity..."
            />
            <button
              type="button"
              className="add-custom-activity-button"
              onClick={addCustomTeachingActivity}
            >
              <Plus size={16} />
              Add Activity
            </button>
          </div>
        </div>

        <button
          type="button"
          className="done-activity-button"
          onClick={() => setTeachingActivitiesOpen(false)}
        >
          <Check size={17} />
          Done
        </button>
      </div>
    )}
    
      {selectedTeachingActivities.length > 0 && (
        <div className="selected-teaching-activities">
          <strong>Selected activities</strong>

          {selectedTeachingActivities.map((activity, index) => (
            <div
              className="selected-teaching-activity"
              key={`${index}-${activity}`}
            >
              <span>{activity}</span>

              <button
                type="button"
                onClick={() => toggleTeachingActivity(activity)}
                aria-label={`Remove ${activity}`}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  ) : (
    <textarea
      rows="4"
      value={lessonForm.specific_activity}
      onChange={(event) =>
        updateLessonForm('specific_activity', event.target.value)
      }
      placeholder="Describe the teaching and learning activities..."
    />
  )}
</FormField>

              <FormField
                label="Teaching activities and additional instructions"
                hint="Include teaching methods, resources, learner participation, assessment or other requirements."
              >
                <textarea
                  rows="5"
                  value={lessonForm.teaching_activities}
                  onChange={(event) =>
                    updateLessonForm('teaching_activities', event.target.value)
                  }
                  placeholder="Provide additional teaching instructions..."
                />
              </FormField>
            </div>
          </div>

          <div className="form-submit-panel">
            <div>
              <ShieldCheck size={20} />
              <div>
                <strong>Ready to generate?</strong>
                <span>
                  Your information will be used to prepare your lesson plan.
                </span>
              </div>
            </div>

            <PrimaryButton
              type="submit"
              disabled={busy}
              loading={busy}
              icon={generationSuccess === 'lesson' ? CheckCircle2 : Sparkles}
              variant={generationSuccess === 'lesson' ? 'success' : 'primary'}
            >
              {generationSuccess === 'lesson'
                ? 'Lesson plan generated!'
                : busy ? 'Generating lesson plan...' : 'Generate Lesson Plan'}
            </PrimaryButton>
          </div>
        </form>

        <aside className="workspace-aside">
          <div className="workspace-help-card">
            <div className="workspace-help-icon">
              <CircleHelp size={22} />
            </div>
            <h3>Planning guidance</h3>
            <p>
              Provide clear curriculum information to help generate a
              well-structured lesson plan.
            </p>

            <ul>
              <li>Use the approved curriculum competence.</li>
              <li>Specify the correct class and education level.</li>
              <li>Include practical learner activities.</li>
              <li>Describe assessment methods where applicable.</li>
            </ul>
          </div>

          <div className="workspace-credit-card">
            <div className="workspace-credit-icon">
              <Wallet size={20} />
            </div>
            <span>Available lesson credits</span>
            <strong>{hasUnlimited ? 'Unlimited' : lessonCredits}</strong>
            <p>
              {hasUnlimited
                ? 'Your unlimited subscription is active.'
                : 'One credit is used for each generated lesson plan.'}
            </p>
            {!hasUnlimited && (
              <button
                type="button"
                onClick={() => openPage('payments')}
              >
                Get more credits <ArrowRight size={15} />
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );

  /* =======================================================
     SCHEME OF WORK GENERATION FORM
  ======================================================= */

  const renderGenerateScheme = () => (
    <>
      <PageHeader
        eyebrow="DOCUMENT GENERATION"
        title="Generate Scheme of Work"
        description="Prepare a structured academic teaching plan organised by weeks."
        action={
          <PrimaryButton
            variant="outline"
            icon={History}
            onClick={() => openPage('schemes')}
          >
            My schemes
          </PrimaryButton>
        }
      />

      <div className="workspace-layout">
        <form onSubmit={generateScheme} className="form-workspace">
          <div className="form-workspace-heading">
            <div className="form-heading-icon scheme-heading-icon">
              <ClipboardList size={23} />
            </div>
            <div>
              <h2>Scheme information</h2>
              <p>Complete the academic and curriculum planning details.</p>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">01</span>
              <div>
                <h3>Teacher and institution</h3>
                <p>Identify the teacher and school.</p>
              </div>
            </div>

            <div className="form-grid two-columns">
              <FormField label="Teacher's name" required>
                <input
                  value={schemeForm.teacher_name}
                  onChange={(event) =>
                    updateSchemeForm('teacher_name', event.target.value)
                  }
                  placeholder="Enter teacher's full name"
                  required
                />
              </FormField>

              <FormField label="School / Institution" required>
                <input
                  value={schemeForm.school}
                  onChange={(event) =>
                    updateSchemeForm('school', event.target.value)
                  }
                  placeholder="Enter school name"
                  required
                />
              </FormField>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">02</span>
              <div>
                <h3>Academic information</h3>
                <p>Specify the subject, level and academic term.</p>
              </div>
            </div>

            <div className="form-grid two-columns">
              <FormField label="Education level" required>
                <select
                  value={schemeForm.level}
                  onChange={(event) =>
                    updateSchemeForm('level', event.target.value)
                  }
                  required
                >
                  <option value="">Select education level</option>
                  {LEVEL_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Subject" required>
                <select
                  value={schemeForm.subject}
                  onChange={(event) =>
                    updateSchemeForm('subject', event.target.value)
                  }
                  required
                >
                 <option value="">
  {schemeForm.level
    ? 'Select subject'
    : 'Select education level first'}
</option>
                  {(SUBJECT_OPTIONS_BY_LEVEL[schemeForm.level] || [])
  .filter((subject) => subject !== 'Other')
  .map((subject) => (
    <option key={subject} value={subject}>
      {subject}
    </option>
  ))}
                </select>
              </FormField>

              <FormField label="Class / Stream" required>
  
  {schemeForm.level === 'Other' ? (
    <input
      value={schemeForm.class_name}
      onChange={(event) =>
        updateSchemeForm('class_name', event.target.value)
      }
      placeholder="Enter class / stream"
      required
    />
  ) : (
    <select
      value={schemeForm.class_name}
      onChange={(event) =>
        updateSchemeForm('class_name', event.target.value)
      }
      required
    >
      <option value="">Select class / stream</option>
      {(CLASS_OPTIONS_BY_LEVEL[schemeForm.level] || []).map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  )}
</FormField>

              <FormField label="Academic year" required>
                <input
                  type="number"
                  min="2020"
                  max="2100"
                  value={schemeForm.academic_year}
                  onChange={(event) =>
                    updateSchemeForm('academic_year', event.target.value)
                  }
                  required
                />
              </FormField>

              <FormField label="Academic term" required>
                <select
                  value={schemeForm.term}
                  onChange={(event) =>
                    updateSchemeForm('term', event.target.value)
                  }
                  required
                >
                  {TERM_OPTIONS.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Number of weeks" required>
                <input
                  type="number"
                  min="1"
                  max="52"
                  value={schemeForm.number_of_weeks}
                  onChange={(event) =>
                    updateSchemeForm('number_of_weeks', event.target.value)
                  }
                  required
                />
              </FormField>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">03</span>
              <div>
                <h3>Academic calendar</h3>
                <p>Set the expected start and end dates.</p>
              </div>
            </div>

            <div className="form-grid two-columns">
              <FormField label="Start date">
                <input
                  type="date"
                  value={schemeForm.start_date}
                  onChange={(event) =>
                    updateSchemeForm('start_date', event.target.value)
                  }
                />
              </FormField>

              <FormField label="End date">
                <input
                  type="date"
                  value={schemeForm.end_date}
                  onChange={(event) =>
                    updateSchemeForm('end_date', event.target.value)
                  }
                />
              </FormField>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-heading">
              <span className="form-section-number">04</span>
              <div>
                <h3>Additional planning instructions</h3>
                <p>Include requirements to guide the generated scheme.</p>
              </div>
            </div>

            <FormField
              label="Additional instructions"
              hint="For example, curriculum requirements, practical activities, assessment approaches, available resources or special teaching considerations."
            >
              <textarea
                rows="6"
                value={schemeForm.additional_instructions}
                onChange={(event) =>
                  updateSchemeForm(
                    'additional_instructions',
                    event.target.value,
                  )
                }
                placeholder="Enter additional instructions for the Scheme of Work..."
              />
            </FormField>
          </div>

          <div className="form-submit-panel">
            <div>
              <ShieldCheck size={20} />
              <div>
                <strong>Ready to generate?</strong>
                <span>
                  Your scheme will be organised according to the selected
                  academic period.
                </span>
              </div>
            </div>

            <PrimaryButton
              type="submit"
              disabled={busy}
              loading={busy}
              icon={generationSuccess === 'scheme' ? CheckCircle2 : Sparkles}
              variant={generationSuccess === 'scheme' ? 'success' : 'primary'}
            >
              {generationSuccess === 'scheme'
                ? 'Scheme generated successfully!'
                : busy ? 'Generating scheme...' : 'Generate Scheme of Work'}
            </PrimaryButton>
          </div>
        </form>

        <aside className="workspace-aside">
          <div className="workspace-help-card">
            <div className="workspace-help-icon scheme-help-icon">
              <ClipboardCheck size={22} />
            </div>
            <h3>Scheme planning guidance</h3>
            <p>
              A Scheme of Work provides an organised overview of teaching
              activities throughout an academic period.
            </p>

            <ul>
              <li>Choose the correct subject and class.</li>
              <li>Set a realistic number of teaching weeks.</li>
              <li>Provide relevant curriculum requirements.</li>
              <li>Review the generated weekly activities.</li>
            </ul>
          </div>

          <div className="workspace-credit-card">
            <div className="workspace-credit-icon">
              <Wallet size={20} />
            </div>
            <span>Available scheme credits</span>
            <strong>{hasUnlimited ? 'Unlimited' : schemeCredits}</strong>
            <p>
              {hasUnlimited
                ? 'Your unlimited subscription is active.'
                : 'One credit is used for each generated Scheme of Work.'}
            </p>
            {!hasUnlimited && (
              <button
                type="button"
                onClick={() => openPage('payments')}
              >
                Get more credits <ArrowRight size={15} />
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
    /* =======================================================
     LESSON PLAN LIST
  ======================================================= */

  const renderLessons = () => (
    <>
      <PageHeader
        eyebrow="DOCUMENT LIBRARY"
        title="My Lesson Plans"
        description="View, search, print and manage your generated lesson plans."
        action={
          <PrimaryButton
            onClick={(event) => openPage('generate-lesson', event)}
            icon={Plus}
          >
            New Lesson Plan
          </PrimaryButton>
        }
      />

      <section className="content-panel document-library-panel">
        <div className="library-toolbar">
          <div>
            <strong>{filteredLessons.length} lesson plans</strong>
            <span>Saved in your account</span>
          </div>

          <SearchBox
            value={globalSearch}
            onChange={setGlobalSearch}
            placeholder="Search by subject, class or school..."
          />
        </div>

        {filteredLessons.length ? (
          <div className="document-list">
            {filteredLessons.map((lesson) => (
              <div className="document-card" key={lesson.id}>
                <div className="document-card-icon">
                  <FileText size={24} />
                </div>

                <div className="document-card-main">
                  <div className="document-card-title-row">
                    <h3>{lesson.subject || 'Lesson Plan'}</h3>
                    <StatusBadge status={lesson.status || 'completed'} />
                  </div>

                  <div className="document-card-meta">
                    <span>
                      <School size={14} />
                      {lesson.school || 'School not specified'}
                    </span>
                    <span>
                      <Users size={14} />
                      {lesson.class_name || 'Class not specified'}
                    </span>
                    <span>
                      <Calendar size={14} />
                      {dateText(lesson.date || lesson.created_at)}
                    </span>
                  </div>

                  <p>
                    {lesson.level || 'Education level not specified'}
                    {' · '}
                    {lesson.teacher_name || user?.full_name || 'Teacher'}
                  </p>
                </div>

                <div className="document-card-actions">
                  <button
                    type="button"
                    className="table-action-button"
                    onClick={() => openLesson(lesson)}
                  >
                    <Eye size={16} /> View
                  </button>

                  <button
                    type="button"
                    className="table-icon-button danger-icon-button"
                    onClick={() => deleteLesson(lesson.id)}
                    title="Delete lesson plan"
                    disabled={busy}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title={globalSearch ? 'No matching lesson plans' : 'No lesson plans available'}
            description={
              globalSearch
                ? 'Try another search term.'
                : 'Generate your first lesson plan to start building your document library.'
            }
            action={
              !globalSearch && (
                <PrimaryButton
                  onClick={(event) => openPage('generate-lesson', event)}
                  icon={Plus}
                >
                  Generate Lesson Plan
                </PrimaryButton>
              )
            }
          />
        )}
      </section>
    </>
  );

  /* =======================================================
     SCHEME OF WORK LIST
  ======================================================= */

  const renderSchemes = () => (
    <>
      <PageHeader
        eyebrow="DOCUMENT LIBRARY"
        title="My Schemes of Work"
        description="Manage your academic teaching plans and weekly schedules."
        action={
          <PrimaryButton
            onClick={(event) => openPage('generate-scheme', event)}
            icon={Plus}
          >
            New Scheme
          </PrimaryButton>
        }
      />

      <section className="content-panel document-library-panel">
        <div className="library-toolbar">
          <div>
            <strong>{filteredSchemes.length} schemes</strong>
            <span>Saved in your account</span>
          </div>

          <SearchBox
            value={globalSearch}
            onChange={setGlobalSearch}
            placeholder="Search by subject, class or term..."
          />
        </div>

        {filteredSchemes.length ? (
          <div className="document-list">
            {filteredSchemes.map((scheme) => (
              <div className="document-card" key={scheme.id}>
                <div className="document-card-icon scheme-document-icon">
                  <ClipboardList size={24} />
                </div>

                <div className="document-card-main">
                  <div className="document-card-title-row">
                    <h3>{scheme.subject || 'Scheme of Work'}</h3>
                    <StatusBadge status={scheme.status || 'completed'} />
                  </div>

                  <div className="document-card-meta">
                    <span>
                      <School size={14} />
                      {scheme.school || 'School not specified'}
                    </span>
                    <span>
                      <Users size={14} />
                      {scheme.class_name || 'Class not specified'}
                    </span>
                    <span>
                      <Calendar size={14} />
                      {scheme.academic_year || 'Year not specified'}
                    </span>
                  </div>

                  <p>
                    {scheme.level || 'Education level'}
                    {' · '}
                    {scheme.term || 'Term not specified'}
                    {' · '}
                    {scheme.teacher_name || user?.full_name || 'Teacher'}
                  </p>
                </div>

                <div className="document-card-actions">
                  <button
                    type="button"
                    className="table-action-button"
                    onClick={() => openScheme(scheme)}
                  >
                    <Eye size={16} /> View
                  </button>

                  <button
                    type="button"
                    className="table-icon-button danger-icon-button"
                    onClick={() => deleteScheme(scheme.id)}
                    title="Delete Scheme of Work"
                    disabled={busy}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ClipboardList}
            title={globalSearch ? 'No matching schemes' : 'No Schemes of Work available'}
            description={
              globalSearch
                ? 'Try another search term.'
                : 'Generate a Scheme of Work to organise your teaching activities.'
            }
            action={
              !globalSearch && (
                <PrimaryButton
                  onClick={(event) => openPage('generate-scheme', event)}
                  icon={Plus}
                >
                  Generate Scheme of Work
                </PrimaryButton>
              )
            }
          />
        )}
      </section>
    </>
  );

  /* =======================================================
     LESSON PLAN DETAIL VIEW
  ======================================================= */

  const renderLessonView = () => {
    if (!selectedLesson) {
      return (
        <EmptyState
          icon={FileText}
          title="No lesson plan selected"
          description="Choose a lesson plan from your document library."
          action={
            <PrimaryButton onClick={() => openPage('lessons')}>
              View lesson plans
            </PrimaryButton>
          }
        />
      );
    }

    const lesson = selectedLesson;

    return (
      <>
        <PageHeader
          eyebrow="DOCUMENT PREVIEW"
          title="Lesson Plan Details"
          description="Review your generated lesson plan and prepare a printable copy."
          action={
  <div className="heading-actions">
    <PrimaryButton
      variant="outline"
      onClick={() => openPage('lessons')}
      icon={ArrowLeft}
    >
      Back
    </PrimaryButton>

    <PrimaryButton onClick={printDocument} icon={Printer}>
      Print / Save PDF
    </PrimaryButton>

    <PrimaryButton
      onClick={() => downloadDocumentPDF('lesson')}
      icon={Download}
    >
      Download PDF
    </PrimaryButton>
  </div>
}
        />

        <div className="document-preview-toolbar">
          <div>
            <FileCheck2 size={20} />
            <div>
              <strong>{lesson.subject || 'Lesson Plan'}</strong>
              <span>
                Generated document · {dateText(lesson.created_at || lesson.date)}
              </span>
            </div>
          </div>
          <StatusBadge status={lesson.status || 'completed'} />
        </div>

        <div className="document-preview-container">
          {renderLessonPrint(lesson)}
        </div>
      </>
    );
  };

  /* =======================================================
     SCHEME OF WORK DETAIL VIEW
  ======================================================= */

  const renderSchemeView = () => {
    if (!selectedScheme) {
      return (
        <EmptyState
          icon={ClipboardList}
          title="No Scheme of Work selected"
          description="Choose a scheme from your document library."
          action={
            <PrimaryButton onClick={() => openPage('schemes')}>
              View schemes
            </PrimaryButton>
          }
        />
      );
    }

    const scheme = selectedScheme;

    return (
      <>
        <PageHeader
          eyebrow="DOCUMENT PREVIEW"
          title="Scheme of Work Details"
          description="Review your weekly teaching plan and prepare a printable copy."
        action={
  <div className="heading-actions">
    <PrimaryButton
      variant="outline"
      onClick={() => openPage('schemes')}
      icon={ArrowLeft}
    >
      Back
    </PrimaryButton>

    <PrimaryButton onClick={printDocument} icon={Printer}>
      Print / Save PDF
    </PrimaryButton>

    <PrimaryButton
      onClick={() => downloadDocumentPDF('scheme')}
      icon={Download}
    >
      Download PDF
    </PrimaryButton>
  </div>
}
        />

        <div className="document-preview-toolbar">
          <div>
            <ClipboardList size={20} />
            <div>
              <strong>{scheme.subject || 'Scheme of Work'}</strong>
              <span>
                {scheme.academic_year || 'Academic year'} · {scheme.term || 'Term'}
              </span>
            </div>
          </div>
          <StatusBadge status={scheme.status || 'completed'} />
        </div>

        <div className="document-preview-container">
          {renderSchemePrint(scheme)}
        </div>
      </>
    );
  };

  /* =======================================================
     PAYMENTS AND CREDITS PAGE
  ======================================================= */

  const renderPayments = () => (
    <>
      <PageHeader
        eyebrow="ACCOUNT SERVICES"
        title="Payments & Credits"
        description="Purchase document credits, activate a subscription and track your payment submissions."
      />

      <div className="payment-balance-banner">
        <div className="payment-balance-main">
          <div className="payment-balance-icon">
            <Wallet size={25} />
          </div>
          <div>
            <span>YOUR ACCOUNT BALANCE</span>
            <h2>{hasUnlimited ? 'Unlimited access' : 'Available credits'}</h2>
            <p>
              {hasUnlimited
                ? 'Your 30-day unlimited subscription is active.'
                : 'Credits are used when you generate teaching documents.'}
            </p>
          </div>
        </div>

        <div className="payment-balance-credits">
          <div>
            <span>Lesson plans</span>
            <strong>{hasUnlimited ? '∞' : lessonCredits}</strong>
          </div>
          <div>
            <span>Schemes of Work</span>
            <strong>{hasUnlimited ? '∞' : schemeCredits}</strong>
          </div>
        </div>
      </div>

      <div className="payment-product-grid">
        <div className="payment-product-card">
          <div className="payment-product-icon payment-product-blue">
            <BookOpen size={23} />
          </div>
          <span className="product-category">DOCUMENT CREDIT</span>
          <h3>Lesson Plan</h3>
          <p>Generate one structured lesson plan.</p>
          <div className="product-price">
            {money(PRODUCT_PRICES.lesson_plan)}
            <small> / document</small>
          </div>
          <button
            type="button"
            onClick={() => {
              updatePaymentProduct('lesson_plan');
              document.getElementById('payment-submission')?.scrollIntoView({
                behavior: 'smooth',
              });
            }}
          >
            Purchase lesson credits <ArrowRight size={16} />
          </button>
        </div>

        <div className="payment-product-card">
          <div className="payment-product-icon payment-product-teal">
            <ClipboardList size={23} />
          </div>
          <span className="product-category">DOCUMENT CREDIT</span>
          <h3>Scheme of Work</h3>
          <p>Generate one complete Scheme of Work.</p>
          <div className="product-price">
            {money(PRODUCT_PRICES.scheme_of_work)}
            <small> / document</small>
          </div>
          <button
            type="button"
            onClick={() => {
              updatePaymentProduct('scheme_of_work');
              document.getElementById('payment-submission')?.scrollIntoView({
                behavior: 'smooth',
              });
            }}
          >
            Purchase scheme credits <ArrowRight size={16} />
          </button>
        </div>

        <div className="payment-product-card payment-product-featured">
          <div className="featured-product-label">UNLIMITED ACCESS</div>
          <div className="payment-product-icon payment-product-gold">
            <Sparkles size={23} />
          </div>
          <span className="product-category">SUBSCRIPTION</span>
          <h3>30-Day Unlimited</h3>
          <p>Unlimited lesson plan and Scheme of Work generation for 30 days.</p>
          <div className="product-price">
            {money(PRODUCT_PRICES.unlimited_30_days)}
            <small> / 30 days</small>
          </div>
          <button
            type="button"
            onClick={() => {
              updatePaymentProduct('unlimited_30_days');
              document.getElementById('payment-submission')?.scrollIntoView({
                behavior: 'smooth',
              });
            }}
          >
            Get unlimited access <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="payment-content-grid">
        <section className="content-panel payment-instructions-panel">
          <SectionTitle
            title="Payment instructions"
            description="Use the merchant details below to complete your Selcom payment."
          />

          <div className="merchant-details-card">
            <div className="merchant-details-top">
              <div className="selcom-mark">S</div>
              <div>
                <strong>{paymentInstructions.merchant_name || 'Godfrey Mwanache'}</strong>
                <span>{paymentInstructions.payment_method || 'Selcom'} Merchant</span>
              </div>
              <StatusBadge status="active" />
            </div>

            <div className="merchant-till-number">
              <span>PAYMENT TILL / LIPA NAMBA</span>
              <strong>
                {paymentInstructions.till_number || '70101315'}
              </strong>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    String(paymentInstructions.till_number || '70101315'),
                  );
                  showNotice('success', 'Till number copied.');
                }}
              >
                Copy number
              </button>
            </div>

            {paymentInstructions.qr_image_url && (
              <div className="payment-qr-section">
                <span>SCAN TO PAY</span>
                <img
                  src={`${API_BASE_URL}${paymentInstructions.qr_image_url}`}
                  alt="Selcom payment QR code"
                  className="payment-qr-image"
                />
              </div>
            )}
          </div>

          <div className="payment-steps">
            <h3>How to make your payment</h3>

            <div className="payment-step">
              <span>01</span>
              <div>
                <strong>Choose your product</strong>
                <p>Select the document credits or subscription you need.</p>
              </div>
            </div>

            <div className="payment-step">
              <span>02</span>
              <div>
                <strong>Make payment through Selcom</strong>
                <p>
                  Use the Till / Lipa Namba displayed above and enter the
                  correct payment amount.
                </p>
              </div>
            </div>

            <div className="payment-step">
              <span>03</span>
              <div>
                <strong>Submit your transaction reference</strong>
                <p>
                  Complete the payment form with your Selcom transaction
                  reference and payer details.
                </p>
              </div>
            </div>

            <div className="payment-step">
              <span>04</span>
              <div>
                <strong>Wait for administrator verification</strong>
                <p>
                  Credits or subscription access are activated after manual
                  payment verification.
                </p>
              </div>
            </div>
          </div>

          {Array.isArray(paymentInstructions.instructions) &&
            paymentInstructions.instructions.length > 0 && (
              <div className="additional-payment-instructions">
                <h3>Additional instructions</h3>
                {paymentInstructions.instructions.map((instruction, index) => (
                  <p key={index}>
                    {typeof instruction === 'string'
                      ? instruction
                      : instruction.text || instruction.description || ''}
                  </p>
                ))}
              </div>
            )}
        </section>

        <section
          className="content-panel payment-submission-panel"
          id="payment-submission"
        >
          <SectionTitle
            title="Submit payment"
            description="Provide your transaction details for administrator review."
          />

          <form onSubmit={submitPayment} className="payment-form">
            <FormField label="Select product" required>
              <select
                value={paymentForm.product_type}
                onChange={(event) =>
                  updatePaymentProduct(event.target.value)
                }
              >
                <option value="lesson_plan">
                  Lesson Plan — TSh 500
                </option>
                <option value="scheme_of_work">
                  Scheme of Work — TSh 1,000
                </option>
                <option value="unlimited_30_days">
                  30-Day Unlimited — TSh 10,000
                </option>
              </select>
            </FormField>

            {paymentForm.product_type !== 'unlimited_30_days' && (
              <FormField label="Number of credits" required>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={paymentForm.quantity}
                  onChange={(event) =>
                    updatePaymentQuantity(event.target.value)
                  }
                  required
                />
              </FormField>
            )}

            <div className="payment-amount-display">
              <span>Total payment amount</span>
              <strong>{money(paymentForm.amount)}</strong>
            </div>

            <FormField label="Selcom transaction reference" required>
              <input
                value={paymentForm.transaction_reference}
                onChange={(event) =>
                  setPaymentForm((current) => ({
                    ...current,
                    transaction_reference: event.target.value,
                  }))
                }
                placeholder="Enter transaction reference"
                required
              />
            </FormField>

            <FormField label="Payer's name" required>
              <input
                value={paymentForm.payer_name}
                onChange={(event) =>
                  setPaymentForm((current) => ({
                    ...current,
                    payer_name: event.target.value,
                  }))
                }
                placeholder="Name used to make payment"
                required
              />
            </FormField>

            <FormField label="Payer's phone number">
              <input
                value={paymentForm.phone_number}
                onChange={(event) =>
                  setPaymentForm((current) => ({
                    ...current,
                    phone_number: event.target.value,
                  }))
                }
                placeholder="Optional"
              />
            </FormField>

            <div className="payment-review-note">
              <AlertCircle size={18} />
              <p>
                Submission does not activate credits immediately. Your
                administrator must verify the transaction first.
              </p>
            </div>

            <PrimaryButton
              type="submit"
              disabled={paymentSubmitting}
              icon={paymentSubmitted ? CheckCircle2 : Send}
              variant={paymentSubmitted ? 'success' : 'primary'}
              className="payment-submit-button"
            >
              {paymentSubmitted
                ? 'Payment submitted successfully!'
                : paymentSubmitting ? 'Submitting...' : 'Submit payment for review'}
            </PrimaryButton>
          </form>
        </section>
      </div>

      <section className="content-panel payment-history-panel">
        <SectionTitle
          title="My payment history"
          description="Track the status of your submitted transactions."
        />

        {payments.length ? (
          <div className="responsive-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction reference</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Date submitted</th>
                  <th>Status</th>
                  <th>Administrator note</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="reference-cell">
                      {payment.transaction_reference || payment.reference || '—'}
                    </td>
                    <td>
                      {PRODUCT_LABELS[payment.product_type] ||
                        payment.product_type ||
                        '—'}
                    </td>
                    <td>{money(payment.amount_tzs ?? payment.amount ?? 0)}</td>
                    <td>{dateTimeText(payment.created_at || payment.timestamp)}</td>
                    <td>
                      <StatusBadge status={payment.status} />
                    </td>
                    <td>{payment.admin_note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No payment records"
            description="Your submitted payment transactions will appear here."
          />
        )}
      </section>
    </>
  );

  /* =======================================================
     ACCOUNT PAGE
  ======================================================= */

  const renderAccount = () => (
    <>
      <PageHeader
        eyebrow="PERSONAL WORKSPACE"
        title="My Account"
        description="View your profile information, account status and subscription details."
      />

      <div className="account-page-grid">
        <section className="content-panel account-profile-panel">
          <div className="account-profile-banner">
            <div className="account-large-avatar">
              {getInitials(user?.full_name || user?.name || user?.email)}
            </div>
            <div>
              <h2>{user?.full_name || user?.name || 'Teacher'}</h2>
              <p>{user?.email || '—'}</p>
              <span className="profile-role-badge">
                {isAdmin ? 'Administrator' : 'Registered Teacher'}
              </span>
            </div>
          </div>

          <SectionTitle
            title="Profile information"
            description="Your registered account details."
          />

          <div className="profile-information-grid">
            <div className="profile-information-item">
              <span>Full name</span>
              <strong>{user?.full_name || user?.name || '—'}</strong>
            </div>

            <div className="profile-information-item">
              <span>Email address</span>
              <strong>{user?.email || '—'}</strong>
            </div>

            <div className="profile-information-item">
              <span>School / Institution</span>
              <strong>{user?.school || user?.institution || '—'}</strong>
            </div>

            <div className="profile-information-item">
              <span>Account role</span>
              <strong>{isAdmin ? 'Administrator' : 'Teacher'}</strong>
            </div>

            <div className="profile-information-item">
              <span>Email verification</span>
              <strong>
                {user?.email_verified === false
                  ? 'Verification required'
                  : 'Registered / verified account'}
              </strong>
            </div>

            <div className="profile-information-item">
              <span>Account ID</span>
              <strong>{user?.id ?? user?.user_id ?? '—'}</strong>
            </div>
          </div>

          <div className="account-security-information">
            <ShieldCheck size={22} />
            <div>
              <strong>Account security</strong>
              <p>
                Your account is protected by email-based verification and
                authenticated access.
              </p>
            </div>
          </div>
        </section>

        <div className="account-side-column">
          <section className="content-panel subscription-details-panel">
            <SectionTitle
              title="Subscription"
              description="Your current access plan."
            />

            <div className="subscription-plan-card">
              <div className="subscription-plan-icon">
                <Sparkles size={24} />
              </div>

              <span>YOUR CURRENT PLAN</span>

              <h3>
                {hasUnlimited
                  ? '30-Day Unlimited'
                  : usage.plan_tier || 'Standard / Free'}
              </h3>

              <StatusBadge status={hasUnlimited ? 'active' : 'registered'} />

              <div className="subscription-date-row">
                <span>Started</span>
                <strong>{dateText(usage.subscription_started_at)}</strong>
              </div>

              <div className="subscription-date-row">
                <span>Expires</span>
                <strong>{dateText(usage.subscription_expires_at)}</strong>
              </div>

              <button
                type="button"
                onClick={() => openPage('payments')}
              >
                Manage subscription <ArrowRight size={15} />
              </button>
            </div>
          </section>

          <section className="content-panel account-credits-panel">
            <SectionTitle
              title="Available credits"
              description="Your current document generation balance."
            />

            <div className="credit-balance-row">
              <div className="credit-balance-icon">
                <BookOpen size={19} />
              </div>
              <div>
                <strong>Lesson Plans</strong>
                <span>Available credits</span>
              </div>
              <b>{hasUnlimited ? '∞' : lessonCredits}</b>
            </div>

            <div className="credit-balance-row">
              <div className="credit-balance-icon credit-scheme-icon">
                <ClipboardList size={19} />
              </div>
              <div>
                <strong>Schemes of Work</strong>
                <span>Available credits</span>
              </div>
              <b>{hasUnlimited ? '∞' : schemeCredits}</b>
            </div>

            <button
              type="button"
              className="account-summary-link"
              onClick={() => openPage('payments')}
            >
              Purchase credits <ArrowRight size={15} />
            </button>
          </section>

          <section className="content-panel account-session-panel">
            <div className="account-session-heading">
              <LockKeyhole size={19} />
              <strong>Session management</strong>
            </div>
            <p>
              Sign out when you finish using the Smart Teaching Tools on a
              shared device.
            </p>
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={logout}
            >
              <LogOut size={16} /> Sign out
            </button>
          </section>
        </div>
      </div>
    </>
  );

  /* =======================================================
     ADMINISTRATOR DASHBOARD
  ======================================================= */

  const renderAdmin = () => {
    if (!isAdmin) {
      return (
        <EmptyState
          icon={ShieldCheck}
          title="Access restricted"
          description="This workspace is available to authorised administrators only."
          action={
            <PrimaryButton onClick={() => openPage('dashboard')}>
              Return to dashboard
            </PrimaryButton>
          }
        />
      );
    }

    return (
      <>
        <PageHeader
          eyebrow="SYSTEM MANAGEMENT"
          title="Administration"
          description="Manage platform activity, verify payments, allocate credits and monitor registered users."
          action={
            <PrimaryButton
              variant="outline"
              onClick={refreshAll}
              icon={RefreshCw}
            >
              Refresh data
            </PrimaryButton>
          }
        />

        <div className="admin-security-banner">
          <div className="admin-security-icon">
            <ShieldCheck size={23} />
          </div>
          <div>
            <strong>Administrator control centre</strong>
            <p>
              Signed in as {ADMIN_EMAIL}. Payment approvals and credit
              allocations are restricted to the authorised administrator.
            </p>
          </div>
          <span>SECURE ADMIN</span>
        </div>

        <section className="gmail-connection-card">
          <div className="gmail-connection-heading">
            <div>
              <span className="gmail-connection-eyebrow">EMAIL DELIVERY</span>
              <h3>Administrator Gmail connection</h3>
              <p>
                Connect the authorised Gmail account used to send activation,
                verification and password-reset emails.
              </p>
            </div>
            <span className={
              gmailStatus?.connected
                ? 'gmail-status-pill connected'
                : 'gmail-status-pill disconnected'
            }>
              {gmailStatus === null
                ? 'Checking status'
                : gmailStatus.connected ? 'Connected' : 'Not connected'}
            </span>
          </div>

          <div className="gmail-connection-details">
            <span>Sender account</span>
            <strong>
              {gmailStatus === null
                ? 'Checking Gmail connection...'
                : gmailStatus.sender_email || 'No Gmail account connected'}
            </strong>
          </div>

          {gmailNotice && (
            <div className={`gmail-connection-message ${gmailNotice.type}`}
                 role="status">
              {gmailNotice.message}
            </div>
          )}

          <div className="gmail-connection-actions">
            <button type="button" className="btn btn-primary"
                    onClick={connectGmail} disabled={gmailBusy}>
              {gmailBusy ? 'Connecting...' :
                gmailStatus?.connected ? 'Reconnect Gmail' : 'Connect Gmail'}
            </button>
            <button type="button" className="btn btn-outline"
                    onClick={loadGmailStatus}>
              Refresh status
            </button>
          </div>

          <p className="gmail-connection-footnote">
            Google will ask you to authorise email sending. Only the connected
            administrator account can manage this setting.
          </p>
        </section>

        <div className="admin-stats-grid">
          <StatCard
            label="Registered users"
            value={adminDashboard.total_users || adminUsers.length}
            icon={Users}
            description="Platform accounts"
            tone="navy"
          />

          <StatCard
            label="Total lesson plans"
            value={adminDashboard.total_lessons || 0}
            icon={BookOpen}
            description="Generated documents"
            tone="teal"
          />

          <StatCard
            label="Schemes of Work"
            value={adminDashboard.total_schemes || 0}
            icon={ClipboardList}
            description="Generated schemes"
            tone="purple"
          />

          <StatCard
            label="Pending payments"
            value={adminDashboard.pending_payments || 0}
            icon={Clock}
            description="Awaiting verification"
            tone="gold"
          />
        </div>

        <div className="admin-summary-grid">
          <div className="admin-summary-card">
            <span>Total payments</span>
            <strong>{adminDashboard.total_payments || 0}</strong>
          </div>
          <div className="admin-summary-card">
            <span>Approved payments</span>
            <strong>{adminDashboard.approved_payments || 0}</strong>
          </div>
          <div className="admin-summary-card">
            <span>Rejected payments</span>
            <strong>{adminDashboard.rejected_payments || 0}</strong>
          </div>
          <div className="admin-summary-card admin-summary-highlight">
            <span>Pending payment value</span>
            <strong>{money(adminDashboard.pending_amount || 0)}</strong>
          </div>
        </div>

        <section className="content-panel admin-payments-panel">
          <SectionTitle
            title="Payment verification"
            description="Review submitted Selcom transactions and approve or reject them."
          />

          <div className="admin-toolbar">
            <div className="admin-filter-control">
              <label htmlFor="admin-payment-filter">Payment status</label>
              <select
                id="admin-payment-filter"
                value={paymentFilter}
                onChange={(event) => setPaymentFilter(event.target.value)}
              >
                {PAYMENT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <span className="admin-record-count">
              {adminPayments.length} records
            </span>
          </div>

          {adminPayments.length ? (
            <div className="admin-payment-list">
              {adminPayments.map((payment) => {
                const paymentId = payment.id;
                const paymentStatus = normaliseStatus(payment.status);
                const isPending = paymentStatus === 'pending';

                return (
                  <div className="admin-payment-card" key={paymentId}>
                    <div className="admin-payment-top">
                      <div className="admin-payment-icon">
                        <Receipt size={21} />
                      </div>

                      <div className="admin-payment-primary">
                        <strong>
                          {payment.user?.full_name ||
                            payment.user_name ||
                            payment.payer_name ||
                            'Customer'}
                        </strong>
                        <span>
                          {payment.user?.email ||
                            payment.email ||
                            'Email not available'}
                        </span>
                      </div>

                      <StatusBadge status={payment.status} />
                    </div>

                    <div className="admin-payment-details">
                      <div>
                        <span>Transaction reference</span>
                        <strong>
                          {payment.transaction_reference ||
                            payment.reference ||
                            '—'}
                        </strong>
                      </div>

                      <div>
                        <span>Product</span>
                        <strong>
                          {PRODUCT_LABELS[payment.product_type] ||
                            payment.product_type ||
                            '—'}
                        </strong>
                      </div>

                      <div>
                        <span>Quantity</span>
                        <strong>{payment.quantity || 1}</strong>
                      </div>

                      <div>
                        <span>Amount</span>
                        <strong>{money(payment.amount_tzs ?? payment.amount ?? 0)}</strong>
                      </div>

                      <div>
                        <span>Submitted</span>
                        <strong>
                          {dateTimeText(payment.created_at || payment.timestamp)}
                        </strong>
                      </div>

                      <div>
                        <span>Payer's name</span>
                        <strong>{payment.payer_name || '—'}</strong>
                      </div>
                    </div>

                    {payment.admin_note && (
                      <div className="admin-existing-note">
                        <strong>Previous administrator note:</strong>
                        <span>{payment.admin_note}</span>
                      </div>
                    )}

                    {isPending && (
                      <div className="admin-payment-review">
                        <FormField label="Administrator note">
                          <textarea
                            rows="2"
                            value={adminNote[paymentId] || ''}
                            onChange={(event) =>
                              setAdminNote((current) => ({
                                ...current,
                                [paymentId]: event.target.value,
                              }))
                            }
                            placeholder="Optional verification note..."
                          />
                        </FormField>

                        <div className="admin-review-actions">
                          <button
                            type="button"
                            className="btn btn-success"
                            disabled={adminBusyId === paymentId}
                            onClick={() =>
                              reviewPayment(paymentId, 'approved')
                            }
                          >
                            <CheckCircle2 size={16} />
                            {adminBusyId === paymentId
                              ? 'Processing...'
                              : 'Approve payment'}
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger-outline"
                            disabled={adminBusyId === paymentId}
                            onClick={() =>
                              reviewPayment(paymentId, 'rejected')
                            }
                          >
                            <XCircle size={16} />
                            Reject payment
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Receipt}
              title="No payments found"
              description="There are no payment records matching this filter."
            />
          )}
        </section>

        <div className="admin-management-grid">
          <section className="content-panel credit-grant-panel">
            <SectionTitle
              title="Grant document credits"
              description="Allocate credits to a registered user."
            />

            <form onSubmit={grantCredits} className="credit-grant-form">
              <FormField label="Select user" required>
                <select
                  value={creditGrant.user_id}
                  onChange={(event) =>
                    setCreditGrant((current) => ({
                      ...current,
                      user_id: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Choose a registered user</option>
                  {adminUsers.map((registeredUser) => (
                    <option
                      key={registeredUser.id || registeredUser.user_id}
                      value={registeredUser.id || registeredUser.user_id}
                    >
                      {registeredUser.full_name ||
                        registeredUser.name ||
                        registeredUser.email}
                      {' — '}
                      {registeredUser.email}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Credit type" required>
                <select
                  value={creditGrant.credit_type}
                  onChange={(event) =>
                    setCreditGrant((current) => ({
                      ...current,
                      credit_type: event.target.value,
                    }))
                  }
                >
                  <option value="lesson_plan">Lesson Plan credits</option>
                  <option value="scheme_of_work">Scheme of Work credits</option>
                </select>
              </FormField>

              <FormField label="Number of credits" required>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={creditGrant.credits}
                  onChange={(event) =>
                    setCreditGrant((current) => ({
                      ...current,
                      credits: event.target.value,
                    }))
                  }
                  required
                />
              </FormField>

              <FormField label="Administrator note">
                <textarea
                  rows="3"
                  value={creditGrant.note}
                  onChange={(event) =>
                    setCreditGrant((current) => ({
                      ...current,
                      note: event.target.value,
                    }))
                  }
                  placeholder="Reason for credit allocation..."
                />
              </FormField>

              <PrimaryButton
                type="submit"
                disabled={busy || adminUsers.length === 0}
                icon={Plus}
              >
                {busy ? 'Allocating...' : 'Grant credits'}
              </PrimaryButton>
            </form>
          </section>

          <section className="content-panel admin-user-summary">
            <SectionTitle
              title="Registered users"
              description="Recently registered platform accounts."
              action={
                <span className="user-count-badge">
                  {adminUsers.length} users
                </span>
              }
            />

            {adminUsers.length ? (
              <div className="admin-user-list">
                {adminUsers.slice(0, 8).map((registeredUser) => (
                  <div
                    className="admin-user-row"
                    key={registeredUser.id || registeredUser.user_id}
                  >
                    <div className="admin-user-avatar">
                      {getInitials(
                        registeredUser.full_name ||
                          registeredUser.name ||
                          registeredUser.email,
                      )}
                    </div>

                    <div className="admin-user-details">
                      <strong>
                        {registeredUser.full_name ||
                          registeredUser.name ||
                          'Registered user'}
                      </strong>
                      <span>{registeredUser.email || '—'}</span>
                    </div>

                    <span className="admin-user-role">
                      {registeredUser.role || 'Teacher'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="No registered users"
                description="Registered platform users will appear here."
              />
            )}
          </section>
        </div>
      </>
    );
  };

  /* =======================================================
     PAGE CONTENT ROUTER
  ======================================================= */

  const renderPageContent = () => {
    switch (activePage) {
      case 'dashboard':
        return renderDashboard();

      case 'lessons':
        return renderLessons();

      case 'schemes':
        return renderSchemes();

      case 'generate-lesson':
        return renderGenerateLesson();

      case 'generate-scheme':
        return renderGenerateScheme();

      case 'lesson-view':
        return renderLessonView();

      case 'scheme-view':
        return renderSchemeView();

      case 'payments':
        return renderPayments();

      case 'account':
        return renderAccount();

      case 'admin':
        return renderAdmin();

      default:
        return renderDashboard();
    }
  };

  /* =======================================================
     APPLICATION ROOT
  ======================================================= */

  if (!session?.access_token || !session?.user) {
    return renderAuthScreen();
  }

  return (
    <div
      className={[
        'app-shell',
        sidebarCollapsed ? 'app-shell-collapsed' : '',
      ].join(' ')}
    >
      {renderSidebar()}

      <div className="app-main">
        {renderHeader()}

        <main className="app-content">
          {notice && (
            <div
              className={`global-notice global-notice-${notice.type}`}
              role="status"
            >
              <div className="global-notice-content">
                {notice.type === 'success' ? (
                  <CheckCircle2 size={19} />
                ) : notice.type === 'error' ? (
                  <AlertCircle size={19} />
                ) : (
                  <Activity size={19} />
                )}
                <span>{notice.message}</span>
              </div>

              <button
                type="button"
                onClick={clearNotice}
                aria-label="Dismiss notification"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {noCreditPrompt && noCreditAnchor && (
            <div
              className="no-credit-bubble"
              role="alert"
              style={{
                top: `${noCreditAnchor.top}px`,
                left: `${noCreditAnchor.left}px`,
              }}
            >
              <button
                type="button"
                className="no-credit-dismiss"
                onClick={() => {
                  setNoCreditPrompt(null);
                  setNoCreditAnchor(null);
                }}
                aria-label="Dismiss message"
              >
                <X size={16} />
              </button>

              <strong>
                {noCreditPrompt === 'lesson'
                  ? 'No lesson credits available'
                  : 'No scheme credits available'}
              </strong>

              <p>No credit, go and make payment to proceed.</p>

              <button
                type="button"
                className="no-credit-action"
                onClick={() => openPage('payments')}
              >
                Payments &amp; Credits <ArrowRight size={15} />
              </button>
            </div>
          )}

          {pageLoading && (
            <div className="page-loading-indicator">
              <RefreshCw size={16} className="spin-icon" />
              <span>Loading your workspace...</span>
            </div>
          )}
        
          {renderPageContent()}
        </main>

        <footer className="app-footer">
          <div>
            <strong>SMART TEACHING TOOLS</strong>
            <span>Powered by TCPt Software Lab</span>
            <span>☎️Tel:+255 755676729</span>
            <span>📧Email: tcpt.verified@gmail.com</span>
          </div>
          <span>
            © {new Date().getFullYear()} Smart Teaching Tools. All rights reserved.
          </span>
        </footer>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          .print-document,
          .print-document * {
            visibility: visible !important;
          }

          .print-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 10mm !important;
            background: white !important;
            color: black !important;
          }

          .print-document table {
            width: 100% !important;
            border-collapse: collapse !important;
            page-break-inside: auto;
          }

          .print-document tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }

          .print-document th,
          .print-document td {
            border: 1px solid #333 !important;
            padding: 6px !important;
            color: black !important;
            font-size: 10px !important;
          }

          .print-document h2,
          .print-document h3,
          .print-document h4,
          .print-document p {
            color: black !important;
          }

          @page {
            size: A4 portrait;
            margin: 12mm;
            @bottom-center {
              content: "Page " counter(page) " of " counter(pages);
              font-size: 9pt;
              color: #555;
            }
          }
        }

        .spin-icon {
          animation: slp-spin 1s linear infinite;
        }

        @keyframes slp-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

/* =========================================================
   REUSABLE DOCUMENT LIST COMPONENT
========================================================= */

function DocumentList({
  items = [],
  type = 'lesson',
  onOpen,
  onDelete,
}) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <FileText size={28} />
        <h3>No documents available</h3>
        <p>Your generated documents will appear here.</p>
      </div>
    );
  }

  return (
    <div className="document-list">
      {items.map((item) => (
        <div className="document-card" key={item.id}>
          <div className="document-card-icon">
            {type === 'scheme' ? (
              <ClipboardList size={23} />
            ) : (
              <FileText size={23} />
            )}
          </div>

          <div className="document-card-main">
            <h3>{item.subject || 'Teaching document'}</h3>
            <p>
              {item.class_name || 'Class not specified'}
              {' · '}
              {item.school || 'School not specified'}
            </p>
            <span>{dateText(item.created_at || item.date)}</span>
          </div>

          <div className="document-card-actions">
            <button
              type="button"
              className="table-action-button"
              onClick={() => onOpen?.(item)}
            >
              <Eye size={16} /> View
            </button>

            <button
              type="button"
              className="table-icon-button danger-icon-button"
              onClick={() => onDelete?.(item.id)}
              title="Delete document"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   REUSABLE PAYMENT LIST COMPONENT
========================================================= */

function PaymentList({ payments = [] }) {
  if (!payments.length) {
    return (
      <div className="empty-state">
        <Receipt size={28} />
        <h3>No payment records</h3>
        <p>Your payment history will appear here.</p>
      </div>
    );
  }

  return (
    <div className="responsive-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Product</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td>
                {payment.transaction_reference ||
                  payment.reference ||
                  '—'}
              </td>
              <td>
                {PRODUCT_LABELS[payment.product_type] ||
                  payment.product_type ||
                  '—'}
              </td>
              <td>{money(payment.amount_tzs ?? payment.amount ?? 0)}</td>
              <td>{dateText(payment.created_at || payment.timestamp)}</td>
              <td>
                <span
                  className={`status-badge status-${statusTone(payment.status)}`}
                >
                  <span className="status-dot" />
                  {normaliseStatus(payment.status)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* =========================================================
   EXPORT APPLICATION
========================================================= */

export default App;
