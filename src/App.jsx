```react
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
  Wifi,
  MessageSquare,
  Users,
  Clock,
  Plus,
  Trash2,
  Check,
  X,
  Send,
  Search,
  Copy,
  UserPlus,
  LogOut,
  Sparkles,
  UserCheck,
} from 'lucide-react';

// ==========================================
// 1. ERROR BOUNDARY FOR STABILITY
// ==========================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('EchoWave ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Ignore storage errors in sandboxed iframes
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <X className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
            <p className="text-sm text-slate-400 mb-6">{this.state.errorMessage}</p>
            <button
              onClick={this.handleReload}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-all active:scale-95"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ==========================================
// 2. SAFE STORAGE HELPERS (SANDBOX-SAFE)
// ==========================================
const STORAGE_KEY = 'echowave_state_v2';

const safeGetStorage = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

const safeSetStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Ignore SecurityError / quota errors in sandboxed iframes
  }
};

// ==========================================
// 3. SAFE WEB AUDIO HELPER
// ==========================================
const playTone = (type = 'alarm') => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'call-start') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === 'call-end') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.14);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1046, now + 0.15);
      osc.frequency.setValueAtTime(880, now + 0.3);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    }
  } catch (e) {
    // Gracefully ignore audio errors on restricted devices
  }
};

// ==========================================
// 4. INITIAL MOCK DATA
// ==========================================
const DEFAULT_DIRECTORY = [
  { id: '#EW-1024', name: 'Ananya Rao', handle: '@ananya_r', online: true, avatar: 'AR' },
  { id: '#EW-2048', name: 'Karthik V', handle: '@karthik_v', online: true, avatar: 'KV' },
  { id: '#EW-3391', name: 'Meera Nair', handle: '@meera_n', online: false, avatar: 'MN' },
  { id: '#EW-5512', name: 'Rohan Dev', handle: '@rohan_d', online: true, avatar: 'RD' },
  { id: '#EW-7780', name: 'Sneha Reddy', handle: '@sneha_r', online: false, avatar: 'SR' },
];

const INITIAL_FRIENDS = ['#EW-1024', '#EW-2048'];
const INITIAL_INCOMING_REQUESTS = [
  { id: '#EW-5512', name: 'Rohan Dev', handle: '@rohan_d', avatar: 'RD', time: '2m ago' },
];

const INITIAL_MESSAGES = {
  '#EW-1024': [
    { id: 'm1', sender: '#EW-1024', text: 'Hey! SIM call waiting rakunda ikkada matladukovachu 😄', time: '10:12 AM' },
    { id: 'm2', sender: 'ME', text: 'Avunu! Live call super clear ga undi.', time: '10:13 AM' },
  ],
  '#EW-2048': [
    { id: 'm3', sender: '#EW-2048', text: 'Bro, offline radar test cheddama?', time: 'Yesterday' },
  ],
};

const INITIAL_ALARMS = [
  { id: 'a1', label: 'Night Call Check-in', time: '22:30', enabled: true, triggered: false },
  { id: 'a2', label: 'Morning Ping', time: '07:15', enabled: false, triggered: false },
];

const formatTimeNow = () => {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return 'Now';
  }
};

const generateGuestId = () => `#EW-${Math.floor(1000 + Math.random() * 8999)}`;

// ==========================================
// 5. MAIN APP COMPONENT
// ==========================================
function EchoWaveApp() {
  const persisted = useMemo(() => safeGetStorage(STORAGE_KEY), []);

  // Auth State (One-time persistent Guest Login only)
  const [user, setUser] = useState(persisted?.user || null);
  const [guestNameInput, setGuestNameInput] = useState('');

  // Navigation State
  const [activeTab, setActiveTab] = useState('call'); // 'call' | 'chat' | 'people' | 'alarm' | 'profile'

  // Social / People State
  const [searchQuery, setSearchQuery] = useState('');
  const [friends, setFriends] = useState(persisted?.friends || INITIAL_FRIENDS);
  const [incomingRequests, setIncomingRequests] = useState(
    persisted?.incomingRequests || INITIAL_INCOMING_REQUESTS
  );
  const [sentRequests, setSentRequests] = useState(persisted?.sentRequests || []);

  // Chat State
  const [selectedChatId, setSelectedChatId] = useState(persisted?.selectedChatId || '#EW-1024');
  const [messages, setMessages] = useState(persisted?.messages || INITIAL_MESSAGES);
  const [messageText, setMessageText] = useState('');
  const chatEndRef = useRef(null);

  // Live Call / Offline Radar State
  const [callMode, setCallMode] = useState('online'); // 'online' | 'offline'
  const [selectedCallId, setSelectedCallId] = useState('#EW-1024');
  const [isLiveCallActive, setIsLiveCallActive] = useState(false);
  const [liveCallSeconds, setLiveCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [nearbyDevices, setNearbyDevices] = useState([]);

  // Alarm & Timer State
  const [alarms, setAlarms] = useState(persisted?.alarms || INITIAL_ALARMS);
  const [newAlarmLabel, setNewAlarmLabel] = useState('');
  const [newAlarmTime, setNewAlarmTime] = useState('23:00');
  const [countdownInput, setCountdownInput] = useState(10);
  const [countdownLeft, setCountdownLeft] = useState(0);
  const [countdownActive, setCountdownActive] = useState(false);
  const [ringingBanner, setRingingBanner] = useState(null);

  // Toast Notification
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Persist to localStorage safely
  useEffect(() => {
    safeSetStorage(STORAGE_KEY, {
      user,
      friends,
      incomingRequests,
      sentRequests,
      selectedChatId,
      messages,
      alarms,
    });
  }, [user, friends, incomingRequests, sentRequests, selectedChatId, messages, alarms]);

  // Auto-scroll chat
  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, selectedChatId, activeTab]);

  // Live Call Duplex Timer
  useEffect(() => {
    if (!isLiveCallActive) {
      setLiveCallSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      setLiveCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isLiveCallActive]);

  // Countdown Timer Effect
  useEffect(() => {
    if (!countdownActive) return;
    if (countdownLeft <= 0) {
      setCountdownActive(false);
      playTone('alarm');
      setRingingBanner('Countdown Timer Finished!');
      return;
    }
    const timer = setTimeout(() => {
      setCountdownLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdownActive, countdownLeft]);

  // Real-time Clock Alarm Checker
  useEffect(() => {
    const checker = setInterval(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;

      setAlarms((prev) =>
        prev.map((a) => {
          if (a.enabled && a.time === currentHHMM && !a.triggered) {
            playTone('alarm');
            setRingingBanner(`Alarm: ${a.label || 'EchoWave Alert'} (${a.time})`);
            return { ...a, triggered: true };
          }
          if (a.time !== currentHHMM && a.triggered) {
            return { ...a, triggered: false };
          }
          return a;
        })
      );
    }, 5000);
    return () => clearInterval(checker);
  }, []);

  // Mutual Friends
  const mutualFriends = useMemo(
    () => DEFAULT_DIRECTORY.filter((p) => friends.includes(p.id)),
    [friends]
  );

  // Filtered Search Results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DEFAULT_DIRECTORY;
    return DEFAULT_DIRECTORY.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeChatFriend =
    mutualFriends.find((f) => f.id === selectedChatId) || mutualFriends[0] || null;
  const activeCallFriend =
    mutualFriends.find((f) => f.id === selectedCallId) || mutualFriends[0] || null;

  // ==========================================
  // HANDLERS
  // ==========================================
  const handleGuestLogin = (e) => {
    e?.preventDefault();
    const displayName = guestNameInput.trim() || 'Guest Explorer';
    const id = generateGuestId();
    const initials =
      displayName
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2) || 'EW';

    const newUser = {
      id,
      name: displayName,
      avatar: initials,
      method: 'Persistent Guest Session',
    };
    setUser(newUser);
    setGuestNameInput('');
    showToast(`Logged in! Your ID is ${id}`);
  };

  const handleLogout = () => {
    setUser(null);
    setIsLiveCallActive(false);
    setActiveTab('call');
    showToast('Logged out safely');
  };

  const handleAcceptRequest = (req) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== req.id));
    setFriends((prev) => (prev.includes(req.id) ? prev : [...prev, req.id]));
    showToast(`You & ${req.name} are now mutual friends!`);
  };

  const handleRejectRequest = (id) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== id));
    showToast('Request declined');
  };

  const handleSendFollowRequest = (person) => {
    if (sentRequests.includes(person.id)) return;
    setSentRequests((prev) => [...prev, person.id]);
    showToast(`Follow request sent to ${person.name}`);
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    const trimmed = messageText.trim();
    if (!trimmed || !activeChatFriend) return;
    const targetId = activeChatFriend.id;
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'ME',
      text: trimmed,
      time: formatTimeNow(),
    };
    setMessages((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newMsg],
    }));
    setMessageText('');
  };

  const handleStartLiveCall = () => {
    playTone('call-start');
    setIsLiveCallActive(true);
    setIsMuted(false);
    showToast(`Calling ${activeCallFriend?.name || 'friend'}...`);
  };

  const handleEndLiveCall = () => {
    playTone('call-end');
    const duration = Math.max(1, liveCallSeconds);
    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    setIsLiveCallActive(false);
    setIsMuted(false);
    showToast(`Call ended (${mins}:${String(secs).padStart(2, '0')})`);
  };

  const handleOfflineScan = () => {
    setIsScanning(true);
    setNearbyDevices([]);
    setTimeout(() => {
      setIsScanning(false);
      setNearbyDevices([
        { id: 'BT-8812', name: 'Bestie Phone (Preview)', distance: '~18m', signal: 'Strong' },
        { id: 'WF-3109', name: 'Nearby Wi-Fi Direct', distance: '~52m', signal: 'Medium' },
      ]);
      showToast('Nearby 100m scan complete');
    }, 1500);
  };

  const handleAddAlarm = (e) => {
    e.preventDefault();
    if (!newAlarmTime) return;
    const item = {
      id: `a-${Date.now()}`,
      label: newAlarmLabel.trim() || 'EchoWave Reminder',
      time: newAlarmTime,
      enabled: true,
      triggered: false,
    };
    setAlarms((prev) => [item, ...prev]);
    setNewAlarmLabel('');
    showToast(`Alarm set for ${item.time}`);
  };

  const handleToggleAlarm = (id) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled, triggered: false } : a))
    );
  };

  const handleDeleteAlarm = (id) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
    showToast('Alarm deleted');
  };

  const handleStartCountdown = () => {
    const secs = Math.max(1, Number(countdownInput) || 10);
    setCountdownLeft(secs);
    setCountdownActive(true);
  };

  const handleCopyId = () => {
    if (!user?.id) return;
    try {
      navigator.clipboard.writeText(user.id);
      showToast(`Copied ${user.id}`);
    } catch (e) {
      showToast(`Your ID: ${user.id}`);
    }
  };

  // ==========================================
  // 6. ONE-TIME GUEST LOGIN SCREEN
  // ==========================================
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2rem] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/25 mb-4">
              <Radio className="w-9 h-9" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">EchoWave</h1>
            <p className="text-sm text-slate-400 mt-1">
              One-Time Guest Login • Live Calls & Chat
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-medium">
              <Wifi className="w-3.5 h-3.5" />
              SIM Call Waiting Free VoIP
            </div>
          </div>

          <form onSubmit={handleGuestLogin} className="relative z-10 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Enter Your Display Name
              </label>
              <input
                type="text"
                maxLength={24}
                value={guestNameInput}
                onChange={(e) => setGuestNameInput(e.target.value)}
                placeholder="e.g., Arjun, Bestie, Sai..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              <Sparkles className="w-5 h-5" />
              Start EchoWave
            </button>

            <p className="text-[11px] text-center text-slate-500 pt-2 leading-relaxed">
              Your unique <span className="text-emerald-400 font-mono">#EW-XXXX</span> ID is saved
              automatically on this device so you can talk anytime.
            </p>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // 7. AUTHENTICATED MOBILE-FIRST APP
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex justify-center font-sans">
      <div className="w-full max-w-md min-h-screen bg-slate-950 flex flex-col relative border-x border-slate-900 shadow-2xl">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 px-4 py-3 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 shadow">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">EchoWave</h1>
              <p className="text-[11px] text-emerald-400 font-mono">{user.id}</p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('profile')}
            className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-cyan-300 hover:border-cyan-500 transition"
            title="Profile"
          >
            {user.avatar}
          </button>
        </header>

        {/* RINGING ALARM BANNER */}
        {ringingBanner && (
          <div className="mx-4 mt-3 p-3 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold">
              <Clock className="w-5 h-5" />
              <span>{ringingBanner}</span>
            </div>
            <button
              onClick={() => setRingingBanner(null)}
              className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold"
            >
              Stop
            </button>
          </div>
        )}

        {/* TOAST */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-white shadow-xl">
            {toast}
          </div>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24">
          {/* ==================== TAB 1: LIVE CALL ==================== */}
          {activeTab === 'call' && (
            <div className="space-y-5">
              {/* Online / Offline Mode Toggle */}
              <div className="p-1 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-2 gap-1">
                <button
                  onClick={() => setCallMode('online')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    callMode === 'online'
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Wifi className="w-4 h-4" />
                  Online (VoIP)
                </button>
                <button
                  onClick={() => setCallMode('offline')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    callMode === 'offline'
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                  Offline (100m)
                </button>
              </div>

              {callMode === 'online' ? (
                <div className="space-y-5">
                  {/* Mutual Friend Selector */}
                  <div>
                    <p className="text-xs text-slate-400 mb-2 font-medium">Select Friend to Call</p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {mutualFriends.map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setSelectedCallId(f.id)}
                          className={`shrink-0 px-3 py-2 rounded-2xl border flex items-center gap-2 transition ${
                            activeCallFriend?.id === f.id
                              ? 'bg-slate-800 border-emerald-500 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          <div className="relative w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-[11px] font-bold">
                            {f.avatar}
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${
                                f.online ? 'bg-emerald-400' : 'bg-slate-500'
                              }`}
                            />
                          </div>
                          <span className="text-xs font-medium">{f.name.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dedicated 2-Way Live Call Screen */}
                  <div className="flex flex-col items-center justify-center py-9 space-y-7 bg-slate-900/60 border border-slate-800 rounded-3xl">
                    <div className="relative flex flex-col items-center">
                      {isLiveCallActive && (
                        <>
                          <span className="absolute -inset-6 rounded-full bg-emerald-500/15 animate-ping pointer-events-none" />
                          <span className="absolute -inset-3 rounded-full border border-cyan-400/50 animate-pulse pointer-events-none" />
                        </>
                      )}
                      <div className="w-28 h-28 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center text-slate-950 text-3xl font-extrabold shadow-xl shadow-cyan-500/25 relative z-10">
                        {activeCallFriend?.avatar || 'EW'}
                      </div>
                      <h3 className="mt-5 text-xl font-bold text-white">
                        {activeCallFriend?.name || 'Mutual Friend'}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {activeCallFriend?.id || '#EW-0000'}
                      </p>
                      <p className="text-sm font-mono text-emerald-400 mt-2">
                        {isLiveCallActive
                          ? `Live • ${Math.floor(liveCallSeconds / 60)}:${String(
                              liveCallSeconds % 60
                            ).padStart(2, '0')}`
                          : 'Ready for 2-Way Live Call'}
                      </p>
                    </div>

                    {!isLiveCallActive ? (
                      <button
                        onClick={handleStartLiveCall}
                        className="px-9 py-4 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-sm flex items-center gap-2.5 shadow-lg shadow-emerald-500/25 transition active:scale-95"
                      >
                        <Phone className="w-5 h-5" />
                        Start Call
                      </button>
                    ) : (
                      <div className="flex items-center gap-5">
                        <button
                          onClick={() => setIsMuted((prev) => !prev)}
                          className={`w-14 h-14 rounded-full flex items-center justify-center border transition active:scale-95 ${
                            isMuted
                              ? 'bg-amber-500 text-slate-950 border-amber-300'
                              : 'bg-slate-800 text-slate-200 border-slate-700'
                          }`}
                          title={isMuted ? 'Unmute' : 'Mute'}
                        >
                          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                        </button>

                        <button
                          onClick={handleEndLiveCall}
                          className="w-16 h-16 rounded-full bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center shadow-lg shadow-rose-500/30 transition active:scale-95"
                          title="End Call"
                        >
                          <PhoneOff className="w-7 h-7" />
                        </button>

                        <button
                          onClick={() => setIsSpeakerOn((prev) => !prev)}
                          className={`w-14 h-14 rounded-full flex items-center justify-center border transition active:scale-95 ${
                            isSpeakerOn
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                          title={isSpeakerOn ? 'Speaker On' : 'Speaker Off'}
                        >
                          {isSpeakerOn ? (
                            <Volume2 className="w-6 h-6" />
                          ) : (
                            <VolumeX className="w-6 h-6" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Offline 100m Radar Preview */
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
                    <p className="text-xs text-cyan-200 leading-relaxed">
                      <strong>Offline 100m Radar Preview:</strong> Bluetooth/Wi-Fi Direct requires
                      an Android APK wrapper. Simulated scan below.
                    </p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col items-center">
                    <div className="relative w-40 h-40 rounded-full border border-cyan-500/30 flex items-center justify-center mb-5 bg-slate-950/60">
                      <div className="w-24 h-24 rounded-full border border-cyan-500/25 flex items-center justify-center">
                        <Radio
                          className={`w-8 h-8 text-cyan-400 ${isScanning ? 'animate-spin' : ''}`}
                        />
                      </div>
                      {isScanning && (
                        <span className="absolute inset-0 rounded-full border-2 border-cyan-400/60 animate-ping" />
                      )}
                    </div>

                    <button
                      onClick={handleOfflineScan}
                      disabled={isScanning}
                      className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition active:scale-95"
                    >
                      {isScanning ? 'Scanning 100m...' : 'Scan Nearby Devices'}
                    </button>
                  </div>

                  {nearbyDevices.length > 0 && (
                    <div className="space-y-2">
                      {nearbyDevices.map((d) => (
                        <div
                          key={d.id}
                          className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                        >
                          <div>
                            <p className="text-sm font-semibold">{d.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {d.id} • {d.distance} • {d.signal}
                            </p>
                          </div>
                          <button
                            onClick={() => showToast('Requires Android APK for direct link')}
                            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-300 text-xs font-semibold border border-cyan-500/30"
                          >
                            Pair
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 2: PRIVATE CHAT ==================== */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[calc(100vh-11rem)]">
              <div className="flex gap-2 overflow-x-auto pb-3 border-b border-slate-800 mb-3">
                {mutualFriends.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSelectedChatId(f.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      activeChatFriend?.id === f.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-slate-800'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {(messages[activeChatFriend?.id] || []).map((msg) => {
                  const isMe = msg.sender === 'ME';
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm ${
                          isMe
                            ? 'bg-emerald-500 text-slate-950 rounded-br-sm font-medium'
                            : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-sm'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <div
                          className={`mt-1 text-[10px] text-right ${
                            isMe ? 'text-slate-900/70' : 'text-slate-500'
                          }`}
                        >
                          {msg.time}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Message ${activeChatFriend?.name?.split(' ')[0] || 'friend'}...`}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="w-11 h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center transition active:scale-95 shrink-0"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          )}

          {/* ==================== TAB 3: PEOPLE / FOLLOW REQUESTS ==================== */}
          {activeTab === 'people' && (
            <div className="space-y-5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by #EW-ID or name..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              {incomingRequests.length > 0 && (
                <section className="space-y-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Incoming Requests ({incomingRequests.length})
                  </h2>
                  {incomingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3 rounded-2xl bg-slate-900 border border-amber-500/30 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/15 text-amber-300 flex items-center justify-center font-bold text-xs">
                          {req.avatar}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{req.name}</p>
                          <p className="text-[11px] text-slate-400">{req.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleAcceptRequest(req)}
                          className="p-2 rounded-xl bg-emerald-500 text-slate-950"
                          title="Accept"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRejectRequest(req.id)}
                          className="p-2 rounded-xl bg-slate-800 text-rose-400"
                          title="Decline"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              <section className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Mutual Friends ({mutualFriends.length})
                </h2>
                {mutualFriends.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 text-emerald-300 flex items-center justify-center font-bold text-xs">
                        {f.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{f.name}</p>
                        <p className="text-[11px] text-slate-400">{f.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedChatId(f.id);
                          setActiveTab('chat');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Chat
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              <section className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Discover People
                </h2>
                {searchResults
                  .filter((p) => !friends.includes(p.id))
                  .map((person) => {
                    const isSent = sentRequests.includes(person.id);
                    return (
                      <div
                        key={person.id}
                        className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs">
                            {person.avatar}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{person.name}</p>
                            <p className="text-[11px] text-slate-400">{person.id}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleSendFollowRequest(person)}
                          disabled={isSent}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 ${
                            isSent
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                          }`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          {isSent ? 'Sent' : 'Follow'}
                        </button>
                      </div>
                    );
                  })}
              </section>
            </div>
          )}

          {/* ==================== TAB 4: ALARM & TIMER ==================== */}
          {activeTab === 'alarm' && (
            <div className="space-y-5">
              <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    Countdown Timer
                  </h2>
                  <span className="text-2xl font-mono font-extrabold text-cyan-400">
                    {countdownLeft > 0 ? `${countdownLeft}s` : `${countdownInput}s`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={3600}
                    value={countdownInput}
                    onChange={(e) => setCountdownInput(e.target.value)}
                    className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                  {!countdownActive ? (
                    <button
                      onClick={handleStartCountdown}
                      className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                    >
                      Start Timer
                    </button>
                  ) : (
                    <button
                      onClick={() => setCountdownActive(false)}
                      className="flex-1 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                    >
                      Stop Timer
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setCountdownActive(false);
                      setCountdownLeft(0);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleAddAlarm}
                className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3"
              >
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-400" />
                  Set Daily Alarm
                </h2>
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={newAlarmTime}
                    onChange={(e) => setNewAlarmTime(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    type="text"
                    value={newAlarmLabel}
                    onChange={(e) => setNewAlarmLabel(e.target.value)}
                    placeholder="Label (e.g. Call Time)"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  Add Alarm
                </button>
              </form>

              <div className="space-y-2">
                {alarms.map((a) => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xl font-bold font-mono">{a.time}</p>
                      <p className="text-xs text-slate-400">{a.label}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleAlarm(a.id)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                          a.enabled ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            a.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <button
                        onClick={() => handleDeleteAlarm(a.id)}
                        className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 5: PROFILE ==================== */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 text-xl font-extrabold mb-3">
                  {user.avatar}
                </div>
                <h2 className="text-lg font-bold">{user.name}</h2>
                <p className="text-xs text-slate-400">{user.method}</p>

                <button
                  onClick={handleCopyId}
                  className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400 hover:border-emerald-500 transition"
                >
                  {user.id} <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleLogout}
                className="w-full py-3.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </div>
          )}
        </main>

        {/* BOTTOM NAVIGATION */}
        <nav className="fixed bottom-0 w-full max-w-md bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-2 py-2 grid grid-cols-4 gap-1 z-30">
          {[
            { id: 'call', label: 'Live Call', icon: Phone },
            { id: 'chat', label: 'Chat', icon: MessageSquare },
            { id: 'people', label: 'People', icon: Users, badge: incomingRequests.length },
            { id: 'alarm', label: 'Alarm', icon: Clock },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative py-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${
                  active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute top-1.5 right-5 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[9px] font-extrabold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EchoWaveApp />
    </ErrorBoundary>
  );
}
```
