import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp } from "firebase/app";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { 
  getFirestore, collection, addDoc, doc, updateDoc, deleteDoc, 
  query, orderBy, onSnapshot, serverTimestamp, getDoc, setDoc, getDocs
} from "firebase/firestore";

// ═══════════════════════════════════════════════════════════════════
// FIREBASE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
// Firebase services initialized in App component

// ═══════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════
const styles = `
* { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
:root {
.president-mode {
  --green: #d4af37;
  --green2: #b8860b;
  --green3: #fff8dc;
  --green4: #e6c200;
  --gold: #ffd700;
  --gold2: #ffec80;
  --bg: #fffdf5;
}
  --green: #0a5c2e; --green2: #0d7a3e; --green3: #e8f5e9; --green4: #c8e6c9;
  --gold: #f0c040; --gold2: #d4a017; --gold3: #fff8e1;
  --bg: #f0f4f0; --card: #ffffff; --text: #1a1a1a; --muted: #5a7060; --muted2: #8a9a8a;
  --danger: #c0392b; --danger2: #fdecea; --blue: #1a6faf; --blue2: #e3f2fd;
  --border: #d0e0d0; --border2: #e0e8e0;
  --radius: 14px; --shadow: 0 2px 16px rgba(10,92,46,.10);
}
body { background: var(--bg); color: var(--text); font-family: 'Segoe UI', system-ui, sans-serif; min-height: 100vh; padding-bottom: 80px; }
.urdu { font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif; direction: rtl; text-align: right; line-height: 2; }

.app-container { max-width: 480px; margin: 0 auto; position: relative; }

/* Header */
.header { background: linear-gradient(135deg, var(--green) 0%, var(--green2) 100%); color: #fff; padding: 0 16px; height: 64px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 12px rgba(0,0,0,.2); }
.logo-wrap { display: flex; align-items: center; gap: 10px; }
.logo-img { width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--gold); object-fit: cover; }
.title-block .en { font-size: 12px; font-weight: 800; letter-spacing: .5px; color: var(--gold); }
.title-block .ur { font-family: 'Noto Nastaliq Urdu', serif; font-size: 11px; color: rgba(255,255,255,.75); direction: rtl; }

/* Bottom Nav */
.bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; background: #fff; border-top: 1px solid var(--border); display: flex; z-index: 100; box-shadow: 0 -2px 12px rgba(0,0,0,.08); max-width: 480px; margin: 0 auto; }
.nav-btn { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 8px 2px; background: none; border: none; cursor: pointer; font-size: 9px; color: var(--muted); font-family: inherit; transition: color .2s; }
.nav-btn .nav-icon { font-size: 20px; margin-bottom: 2px; }
.nav-btn.active { color: var(--green); }
.nav-btn.active .nav-icon { transform: scale(1.15); }

/* Pages */
.page { display: none; padding: 16px; animation: fadeUp .3s ease; }
.page.active { display: block; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

/* Cards */
.card { background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow); padding: 16px; margin-bottom: 14px; }
.card-border-green { border-left: 4px solid var(--green); }
.card-border-gold { border-left: 4px solid var(--gold2); }
.card-border-red { border-left: 4px solid var(--danger); }

/* Stats */
.stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
.stat-card { background: var(--card); border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow); text-align: center; }
.stat-icon { font-size: 28px; margin-bottom: 6px; }
.stat-val { font-size: 18px; font-weight: 800; margin-bottom: 2px; }
.stat-label { font-size: 10px; color: var(--muted); font-weight: 600; letter-spacing: .3px; }
.green-val { color: var(--green); } .red-val { color: var(--danger); } .blue-val { color: var(--blue); } .gold-val { color: var(--gold2); }

/* Section Title */
.sec-title { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.sec-title .icon { font-size: 22px; }
.sec-title .en { font-size: 15px; font-weight: 800; color: var(--green); }
.sec-title .ur { font-family: 'Noto Nastaliq Urdu', serif; font-size: 12px; color: var(--muted); }

/* Buttons */
.btn { border: none; border-radius: 10px; padding: 11px 20px; font-weight: 700; cursor: pointer; font-family: inherit; font-size: 13px; transition: all .2s; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.btn:active { transform: scale(.98); opacity: .9; }
.btn-green { background: var(--green); color: #fff; }
.btn-red { background: var(--danger); color: #fff; }
.btn-gold { background: var(--gold); color: var(--green); }
.btn-blue { background: var(--blue); color: #fff; }
.btn-outline { background: transparent; border: 2px solid var(--green); color: var(--green); }
.btn-sm { padding: 6px 12px; font-size: 11px; }
.btn-block { width: 100%; margin-bottom: 10px; }
.btn:disabled { opacity: .5; cursor: not-allowed; }

/* Forms */
.form-group { margin-bottom: 14px; }
.form-group label { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 5px; }
.form-group .required { color: var(--danger); }
input, select, textarea { width: 100%; background: #f7faf7; border: 1.5px solid var(--border); border-radius: 10px; padding: 11px 14px; font-size: 14px; font-family: inherit; color: var(--text); outline: none; transition: border-color .2s; }
input:focus, select:focus, textarea:focus { border-color: var(--green); background: #fff; }
textarea { resize: vertical; min-height: 80px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.form-hint { font-size: 11px; color: var(--muted2); margin-top: 4px; }

/* Badge */
.badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 10px; font-weight: 700; }
.badge-green { background: #e0f5e9; color: var(--green); }
.badge-red { background: #fdecea; color: var(--danger); }
.badge-gold { background: #fef9e7; color: var(--gold2); }
.badge-blue { background: #e8f2fb; color: var(--blue); }

/* Member Card */
.member-card { display: flex; align-items: center; gap: 12px; background: var(--card); border-radius: var(--radius); padding: 14px; box-shadow: var(--shadow); margin-bottom: 10px; position: relative; }
.member-avatar { width: 46px; height: 46px; border-radius: 50%; background: linear-gradient(135deg, var(--green), var(--green2)); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; border: 2px solid var(--gold); color: #fff; font-weight: 700; }
.member-info { flex: 1; min-width: 0; }
.member-info .name { font-weight: 700; font-size: 14px; }
.member-info .role { font-size: 11px; color: var(--muted); margin-top: 2px; }
.hidden-phone { font-size: 12px; color: var(--muted2); font-style: italic; }
.member-actions { display: flex; gap: 6px; flex-shrink: 0; }

/* News Card */
.news-card { background: var(--card); border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow); margin-bottom: 12px; border-top: 3px solid var(--green); }
.news-card .news-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.news-card .news-title { font-weight: 700; font-size: 14px; margin-bottom: 6px; }
.news-card .news-body { font-family: 'Noto Nastaliq Urdu', serif; direction: rtl; font-size: 13px; color: var(--muted); line-height: 2; }

/* Acknowledgement */
.ack-card { background: linear-gradient(135deg, var(--green3), #fff); border-radius: var(--radius); padding: 16px; margin-bottom: 12px; border: 1px solid var(--green4); position: relative; overflow: hidden; }
.ack-card::before { content: "✨"; position: absolute; top: 8px; right: 12px; font-size: 24px; opacity: .3; }
.ack-title { font-weight: 700; font-size: 13px; color: var(--green); margin-bottom: 8px; }
.ack-body { font-family: 'Noto Nastaliq Urdu', serif; direction: rtl; font-size: 13px; color: var(--text); line-height: 2; }
.ack-meta { font-size: 11px; color: var(--muted); margin-top: 8px; }
.ack-amount { font-weight: 800; color: var(--green); font-size: 14px; }

/* Emergency */
.emer-card { display: flex; align-items: center; justify-content: space-between; background: var(--card); border-radius: var(--radius); padding: 14px 16px; margin-bottom: 10px; box-shadow: var(--shadow); border-left: 4px solid var(--danger); }
.emer-name { font-weight: 600; font-size: 13px; }
.emer-num { font-size: 22px; font-weight: 800; color: var(--danger); }
.call-btn { background: var(--danger); color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-weight: 700; font-size: 13px; cursor: pointer; text-decoration: none; font-family: inherit; }

/* Auth Screen */
.auth-screen { position: fixed; inset: 0; background: linear-gradient(180deg, var(--green) 0%, var(--green2) 100%); z-index: 1000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
.auth-box { background: #fff; border-radius: var(--radius); padding: 28px; width: 100%; max-width: 400px; box-shadow: 0 4px 24px rgba(0,0,0,.2); }
.auth-logo { width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--gold); object-fit: cover; margin: 0 auto 16px; display: block; }
.auth-title { text-align: center; font-size: 18px; font-weight: 800; color: var(--green); margin-bottom: 4px; }
.auth-subtitle { text-align: center; font-size: 13px; color: var(--muted); margin-bottom: 20px; font-family: 'Noto Nastaliq Urdu', serif; }

/* Profile */
.profile-card { background: var(--card); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 14px; text-align: center; }
.profile-avatar { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--green), var(--green2)); display: flex; align-items: center; justify-content: center; font-size: 36px; margin: 0 auto 12px; border: 3px solid var(--gold); color: #fff; }
.profile-name { font-size: 16px; font-weight: 800; color: var(--text); margin-bottom: 4px; }
.profile-role { font-size: 12px; color: var(--muted); margin-bottom: 12px; }
.profile-detail { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; color: var(--text); padding: 8px 0; border-top: 1px solid var(--border2); }
.profile-detail .label { color: var(--muted); font-size: 11px; font-weight: 600; }

/* Approval Badge */
.approval-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 10px; font-weight: 700; }
.approval-badge.pending { background: #fff3e0; color: #e65100; }
.approval-badge.approved { background: #e8f5e9; color: var(--green); }
.approval-badge.rejected { background: var(--danger2); color: var(--danger); }

/* Donation Item */
.don-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--border); }
.don-item:last-child { border-bottom: none; }
.don-name { font-weight: 600; font-size: 13px; }
.don-date { font-size: 11px; color: var(--muted); margin-top: 2px; }
.don-amount { font-weight: 800; font-size: 15px; }
.don-actions { display: flex; gap: 6px; align-items: center; }

/* Empty State */
.empty { text-align: center; padding: 30px; color: var(--muted); font-size: 13px; }
.empty .empty-icon { font-size: 40px; margin-bottom: 8px; }

/* Toast */
.toast { position: fixed; top: 70px; left: 50%; transform: translateX(-50%) translateY(-100px); background: var(--green); color: #fff; padding: 12px 20px; border-radius: 10px; font-size: 13px; font-weight: 600; z-index: 300; box-shadow: var(--shadow); transition: transform .3s ease; max-width: 90%; text-align: center; }
.toast.show { transform: translateX(-50%) translateY(0); }
.toast.error { background: var(--danger); }

/* Admin Panel */
.admin-panel { background: var(--card); border-radius: var(--radius); padding: 16px; margin-bottom: 14px; box-shadow: var(--shadow); }
.admin-panel-title { font-size: 14px; font-weight: 700; color: var(--green); margin-bottom: 12px; display: flex; align-items: center; gap: 6px; }
.admin-table { width: 100%; font-size: 12px; border-collapse: collapse; }
.admin-table th { background: var(--green3); color: var(--green); padding: 8px 10px; text-align: left; font-weight: 700; font-size: 11px; }
.admin-table td { padding: 8px 10px; border-bottom: 1px solid var(--border2); }
.admin-table tr:hover td { background: #f7faf7; }

/* Privacy Note */
.privacy-note { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--muted2); padding: 8px 12px; background: var(--blue2); border-radius: 8px; margin-bottom: 12px; }

/* Welcome Banner */
.welcome-banner { background: linear-gradient(135deg, var(--green), var(--green2)); border-radius: var(--radius); padding: 18px; color: #fff; margin-bottom: 16px; display: flex; align-items: center; gap: 14px; }
.welcome-banner img { width: 56px; height: 56px; border-radius: 50%; border: 2px solid var(--gold); object-fit: cover; flex-shrink: 0; }
.welcome-banner .wt { font-size: 13px; font-weight: 800; color: var(--gold); }
.welcome-banner .ws { font-family: 'Noto Nastaliq Urdu', serif; font-size: 12px; color: rgba(255,255,255,.85); margin-top: 3px; }

/* Tabs */
.tabs { display: flex; background: #e8f0ea; border-radius: 10px; padding: 4px; margin-bottom: 16px; gap: 4px; }
.tab { flex: 1; padding: 9px; text-align: center; border-radius: 8px; border: none; background: none; font-weight: 700; font-size: 12px; cursor: pointer; font-family: inherit; color: var(--muted); transition: all .2s; }
.tab.active { background: #fff; color: var(--green); box-shadow: 0 1px 4px rgba(0,0,0,.1); }

/* Loading */
.loading { text-align: center; padding: 40px; color: var(--muted); }
.loading-spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--green); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 12px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Modal */
.modal-bg { display: none; position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 200; align-items: flex-end; justify-content: center; }
.modal-bg.open { display: flex; }
.modal { background: #fff; border-radius: 20px 20px 0 0; width: 100%; max-width: 480px; padding: 24px; max-height: 85vh; overflow-y: auto; animation: slideUp .3s ease; }
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
.modal-title { font-size: 16px; font-weight: 800; color: var(--green); margin-bottom: 18px; display: flex; align-items: center; gap: 8px; }

/* Admin Badge */
.admin-badge { background: var(--gold); color: var(--green); text-align: center; padding: 5px; font-size: 11px; font-weight: 800; letter-spacing: .5px; display: none; }
.admin-badge.show { display: block; }
.user-badge { background: rgba(255,255,255,.15); color: #fff; text-align: center; padding: 4px; font-size: 11px; font-weight: 600; display: none; }
.user-badge.show { display: block; }

/* Scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
`;

// ═══════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════
const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("ur-PK");
const fmtDate = (d) => {
  if (!d) return '-';
  try {
    const date = d.toDate ? d.toDate() : new Date(d);
    return date.toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });
  } catch { return d; }
};
const catColors = { Development: "#0a5c2e", Health: "#1a6faf", Infrastructure: "#b7770d", Education: "#6c3483", Religious: "#148f77", Social: "#a04000", Other: "#5d6d7e" };
const generateThankYouMessage = (name, amount) => `JazakAllah, ${name}, for your generous donation of ${fmt(amount)}. May Allah bless you, increase your رزق, and accept your contribution for the welfare of the community.`;

const EMERGENCY = [
  { name: "Police", number: "15" }, { name: "Rescue / Ambulance", number: "1122" },
  { name: "Fire Brigade", number: "16" }, { name: "Edhi Foundation", number: "115" },
  { name: "Chippa Ambulance", number: "1020" }, { name: "Sui Gas Emergency", number: "1199" },
  { name: "WAPDA / Bijli", number: "118" }, { name: "Child Helpline", number: "1098" },
  { name: "Flood Helpline", number: "1700" }, { name: "NADRA", number: "1800-123-5029" },
];

// ═══════════════════════════════════════════════════════════════════
// TOAST COMPONENT

// ═══════════════════════════════════════════════════════════════════
// FLASH ANNOUNCEMENT
// ═══════════════════════════════════════════════════════════════════
function FlashAnnouncement({ announcement, onClose }) {
  if (!announcement) return null;
  return (
    <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,zIndex:9999,background:'rgba(0,0,0,0.85)',display:'flex',alignItems:'center',justifyContent:'center',padding:'20px',animation:'fadeIn 0.5s ease'}}>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
      <div style={{background:'#fff',borderRadius:16,maxWidth:400,width:'100%',overflow:'hidden',boxShadow:'0 20px 60px rgba(0,0,0,0.5)'}}>
        <div style={{background:'linear-gradient(135deg,#0a5c2e,#0d7a3e)',padding:'12px 16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div style={{color:'#f0c040',fontWeight:800,fontSize:14}}>📢 {announcement.title || 'اعلان'}</div>
          <button onClick={onClose} style={{background:'rgba(255,255,255,0.2)',border:'none',color:'#fff',borderRadius:'50%',width:28,height:28,cursor:'pointer',fontSize:16}}>✕</button>
        </div>
        {announcement.imageUrl && <img src={announcement.imageUrl} alt="announcement" style={{width:'100%',maxHeight:250,objectFit:'cover'}} />}
        {announcement.text && <div style={{padding:'16px',fontSize:14,color:'#1a1a1a',lineHeight:1.6}}>{announcement.text}</div>}
        <div style={{padding:'0 16px 16px'}}>
          <button onClick={onClose} style={{width:'100%',padding:'10px',background:'#0a5c2e',color:'#fff',border:'none',borderRadius:10,fontWeight:700,cursor:'pointer',fontSize:14}}>ٹھیک ہے</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
function Toast({ message, type, onClose }) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div className={`toast ${type} show`} style={{ transform: message ? 'translateX(-50%) translateY(0)' : '' }}>
      {message}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// AUTH SCREEN COMPONENT
// ═══════════════════════════════════════════════════════════════════
function AuthScreen({ onComplete, logo }) {
  const [mode, setMode] = useState('choice'); // choice, register, login, setpin
  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newPin2, setNewPin2] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [foundUser, setFoundUser] = useState(null);

  // New registration
  const handleRegister = async () => {
    if (!fullName.trim()) { setError('Naam zaroori hai!'); return; }
    if (!fatherName.trim()) { setError('Father/Husband naam zaroori hai!'); return; }
    if (!pin || pin.length < 4) { setError('PIN kam az kam 4 numbers ka hona chahiye!'); return; }
    setLoading(true); setError('');
    try {
      const deviceId = 'user_' + Date.now();
      const userData = {
        id: deviceId, name: fullName.trim(), fatherName: fatherName.trim(),
        phone: phone.trim() || null, pin: pin.trim(), bloodGroup: bloodGroup || null, role: 'Member',
        joined: serverTimestamp(), createdAt: serverTimestamp()
      };
      await setDoc(doc(db, 'users', deviceId), userData);
      await setDoc(doc(db, 'members', deviceId), userData);
      localStorage.setItem('demo_device_id', deviceId);
      onComplete({ id: deviceId, ...userData });
    } catch (err) { setError('Error: ' + err.message); }
    setLoading(false);
  };

  // Login with name + PIN
  const handleLogin = async () => {
    if (!loginName.trim()) { setError('Naam likhen!'); return; }
    setLoading(true); setError('');
    try {
      // Search in members collection (covers old members)
      const snap = await getDocs(collection(db, 'members'));
      const match = snap.docs.map(d => ({ id: d.id, ...d.data() })).find(
        u => u.name.toLowerCase().trim() === loginName.toLowerCase().trim()
      );
      if (!match) { setError('❌ Yeh naam registered nahi hai!'); setLoading(false); return; }
      
      // Purana member - PIN nahi hai
      if (!match.pin) {
        setFoundUser(match);
        setMode('setpin');
        setLoading(false);
        return;
      }
      
      // PIN check
      if (loginPin.trim() !== match.pin.trim()) {
        setError('❌ PIN galat hai!');
        setLoading(false);
        return;
      }
      
      localStorage.setItem('demo_device_id', match.id);
      onComplete(match);
    } catch (err) { setError('Error: ' + err.message); }
    setLoading(false);
  };

  // Purane member ka PIN set karna
  const handleSetPin = async () => {
    if (!newPin || newPin.length < 4) { setError('PIN kam az kam 4 numbers!'); return; }
    if (newPin !== newPin2) { setError('❌ PIN match nahi kar raha!'); return; }
    setLoading(true); setError('');
    try {
      // Update both collections, create if not exists
      await setDoc(doc(db, 'users', foundUser.id), { ...foundUser, pin: newPin.trim() }, { merge: true });
      await setDoc(doc(db, 'members', foundUser.id), { ...foundUser, pin: newPin.trim() }, { merge: true });
      localStorage.setItem('demo_device_id', foundUser.id);
      onComplete({ ...foundUser, pin: newPin.trim() });
    } catch (err) { setError('Error: ' + err.message); }
    setLoading(false);
  };

  return (
    <div className="auth-screen">
      <div className="auth-box">
        <img src={logo} alt="Logo" className="auth-logo" />
        <div className="auth-title">Demo Welfare</div>
        <div className="auth-subtitle">ویلفیئر کمیونٹی میں خوش آمدید</div>

        {/* Choice */}
        {mode === 'choice' && (
          <div style={{textAlign:'center'}}>
            <button className="btn btn-green btn-block" onClick={() => { setMode('register'); setError(''); }}>
              👤 Naya Registration
            </button>
            <button className="btn btn-outline btn-block" onClick={() => { setMode('login'); setError(''); }} style={{marginBottom:0}}>
              🔐 Login Karein (Pehle se registered)
            </button>
          </div>
        )}

        {/* Register */}
        {mode === 'register' && (
          <>
            <div style={{fontSize:14,fontWeight:700,color:'var(--green)',marginBottom:16,textAlign:'center'}}>👤 Naya Registration</div>
            <div className="form-group">
              <label>Full Name <span className="required">*</span></label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Apna poora naam..." />
            </div>
            <div className="form-group">
              <label>Father / Husband Name <span className="required">*</span></label>
              <input value={fatherName} onChange={e => setFatherName(e.target.value)} placeholder="Father ya Husband ka naam..." />
            </div>
            <div className="form-group">
              <label>Phone <span style={{color:'var(--muted2)',fontWeight:400}}>(Optional)</span></label>
              <input value={phone} onChange={e => setPhone(e.target.value)} type="tel" placeholder="03XX-XXXXXXX" />
            </div>
            <div className="form-group">
              <label>Blood Group <span style={{color:'var(--muted2)',fontWeight:400}}>(Optional)</span></label>
              <select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
                <option value="">-- Select Blood Group --</option>
                <option>A+</option><option>A-</option>
                <option>B+</option><option>B-</option>
                <option>AB+</option><option>AB-</option>
                <option>O+</option><option>O-</option>
              </select>
            </div>
            <div className="form-group">
              <label>PIN (4-6 digits) <span className="required">*</span></label>
              <input value={pin} onChange={e => setPin(e.target.value)} type="password" placeholder="4-6 digit PIN set karein..." maxLength={6} inputMode="numeric" />
              <div className="form-hint">🔒 Yeh PIN login ke liye use hoga</div>
            </div>
            {error && <div style={{color:'var(--danger)',fontSize:12,marginBottom:10}}>{error}</div>}
            <button className="btn btn-green btn-block" onClick={handleRegister} disabled={loading}>
              {loading ? 'Loading...' : '✓ Register Ho Jain'}
            </button>
            <button className="btn btn-block" style={{background:'#eee',color:'#555'}} onClick={() => { setMode('choice'); setError(''); }}>← Wapas</button>
          </>
        )}

        {/* Login */}
        {mode === 'login' && (
          <>
            <div style={{fontSize:14,fontWeight:700,color:'var(--green)',marginBottom:16,textAlign:'center'}}>🔐 Login Karein</div>
            <div className="form-group">
              <label>Apna Full Name <span className="required">*</span></label>
              <input value={loginName} onChange={e => { setLoginName(e.target.value); setError(''); }} placeholder="Registered naam likhen..." />
            </div>
            <div className="form-group">
              <label>PIN <span className="required">*</span></label>
              <input value={loginPin} onChange={e => { setLoginPin(e.target.value); setError(''); }} type="password" placeholder="Apna PIN..." maxLength={6} inputMode="numeric" />
              <div className="form-hint">💡 Agar pehli baar login kar rahe hain toh PIN set karna hoga</div>
            </div>
            {error && <div style={{color:'var(--danger)',fontSize:12,marginBottom:10}}>{error}</div>}
            <button className="btn btn-green btn-block" onClick={handleLogin} disabled={loading}>
              {loading ? 'Dhoondh raha hoon...' : '🔓 Login Karein'}
            </button>
            <button className="btn btn-block" style={{background:'#eee',color:'#555'}} onClick={() => { setMode('choice'); setError(''); }}>← Wapas</button>
              <button className="btn btn-block" style={{background:"#fff3cd",color:"#856404",marginTop:"8px"}} onClick={()=>alert("🔑 PIN Bhool Gaye?\n\nAdmin se rabta karein:\n📞 Admin\n0300-XXXXXXX\n\nWhatsApp karein - Admin aapka PIN reset kar dega ✅")}>🔑 PIN Bhool Gaye؟</button>
          </>
        )}

        {/* Set PIN for old members */}
        {mode === 'setpin' && foundUser && (
          <>
            <div style={{fontSize:14,fontWeight:700,color:'var(--green)',marginBottom:8,textAlign:'center'}}>✅ {foundUser.name}</div>
            <div style={{fontSize:13,color:'var(--muted)',textAlign:'center',marginBottom:16,padding:'8px 12px',background:'var(--green3)',borderRadius:8}}>
              Aapka account mila! Pehli baar login kar rahe hain — please ek <b>naya PIN</b> set karein
            </div>
            <div className="form-group">
              <label>Naya PIN (4-6 digits) <span className="required">*</span></label>
              <input value={newPin} onChange={e => { setNewPin(e.target.value); setError(''); }} type="password" placeholder="PIN set karein..." maxLength={6} inputMode="numeric" />
            </div>
            <div className="form-group">
              <label>PIN Confirm Karein <span className="required">*</span></label>
              <input value={newPin2} onChange={e => { setNewPin2(e.target.value); setError(''); }} type="password" placeholder="Dobara likhen..." maxLength={6} inputMode="numeric" />
            </div>
            {error && <div style={{color:'var(--danger)',fontSize:12,marginBottom:10}}>{error}</div>}
            <button className="btn btn-green btn-block" onClick={handleSetPin} disabled={loading}>
              {loading ? 'Saving...' : '💾 PIN Set Karein'}
            </button>
            <button className="btn btn-block" style={{background:'#eee',color:'#555'}} onClick={() => { setMode('login'); setError(''); setFoundUser(null); }}>← Wapas</button>
          </>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// BLOOD GROUP SECTION
// ═══════════════════════════════════════════════════════════════════
function BloodGroupSection({ members, isAdmin }) {
  const [openGroup, setOpenGroup] = React.useState(null);
  const bloodGroups = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
  const totalDonors = members.filter(m => m.bloodGroup).length;

  if (totalDonors === 0) {
    return (
      <div className="empty" style={{marginBottom:16}}>
        <div style={{fontSize:32,marginBottom:8}}>🩸</div>
        Abhi tak kisi ne blood group register nahi kiya
      </div>
    );
  }

  return (
    <div style={{marginBottom:16}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {bloodGroups.map(bg => {
          const donors = members.filter(m => m.bloodGroup === bg);
          if (donors.length === 0) return null;
          const isOpen = openGroup === bg;
          return (
            <div key={bg}>
              <div onClick={() => setOpenGroup(isOpen ? null : bg)}
                style={{background:'#fff',borderRadius:12,padding:'14px',boxShadow:'0 2px 12px rgba(10,92,46,.08)',cursor:'pointer',border:isOpen?'2px solid var(--danger)':'2px solid transparent'}}>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:6}}>
                  <div style={{background:'var(--danger)',color:'#fff',borderRadius:8,padding:'3px 10px',fontWeight:900,fontSize:15}}>{bg}</div>
                  <div style={{fontSize:12}}>{isOpen?'▲':'▼'}</div>
                </div>
                <div style={{fontWeight:800,fontSize:24,color:'var(--danger)'}}>{donors.length}</div>
                <div style={{fontSize:10,color:'var(--muted)',fontWeight:600}}>DONOR{donors.length>1?'S':''}</div>
              </div>
              {isOpen && (
                <div style={{background:'#fff',borderRadius:'0 0 12px 12px',padding:'10px',boxShadow:'0 4px 12px rgba(10,92,46,.08)',border:'2px solid var(--danger)',borderTop:'none',marginTop:-4}}>
                  {donors.map(d => (
                    <div key={d.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'6px 4px',borderBottom:'1px solid var(--border2)'}}>
                      <div>
                        <div style={{fontSize:12,fontWeight:700}}>👤 {d.name}</div>
                        {isAdmin && <div style={{fontSize:10,color:'var(--muted)'}}>👨 {d.fatherName||'-'}</div>}
                      </div>
                      {isAdmin && (d.phone
                        ? <a href={`tel:${d.phone}`} style={{background:'var(--green)',color:'#fff',borderRadius:6,padding:'4px 8px',fontSize:10,fontWeight:700,textDecoration:'none'}}>📞</a>
                        : <span style={{fontSize:10,color:'var(--muted2)'}}>No #</span>)
                      }
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Dashboard({ members, donations, expenses, news, acknowledgements, logo, isAdmin }) {
  const totalDon = donations.filter(d => d.status === 'approved').reduce((s, d) => s + Number(d.amount || 0), 0);
  const totalExp = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const balance = totalDon - totalExp;

  const recentAcks = [...acknowledgements].reverse().slice(0, 3);
  const recentNews = [...news].reverse().slice(0, 3);
  const recentDons = [...donations].filter(d => d.status === 'approved').reverse().slice(0, 5);

  return (
    <div className="page active">
      <div className="welcome-banner">
        <img src={logo} alt="Logo" />
        <div>
          <div className="wt">Demo Welfare Community</div>
          <div className="ws">خوش آمدید — آپ کی کمیونٹی ایپ</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-val green-val">{fmt(totalDon)}</div>
          <div className="stat-label">KUL DONATION آئی</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📤</div>
          <div className="stat-val red-val">{fmt(totalExp)}</div>
          <div className="stat-label">KUL KHARCHA ہوا</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏦</div>
          <div className="stat-val blue-val">{fmt(balance)}</div>
          <div className="stat-label">BAQI RAQAM بقیہ</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-val gold-val">{members.length}</div>
          <div className="stat-label">REGISTERED اراکین</div>
        </div>
      </div>

      <div className="sec-title"><span className="icon">🩸</span><div><div className="en">Blood Donors</div><div className="ur">خون کے عطیہ دہندگان</div></div></div>
      <BloodGroupSection members={members} isAdmin={isAdmin} />

      <div className="sec-title"><span className="icon">✨</span><div><div className="en">Donation Thanks</div><div className="ur">چندہ کا شکریہ</div></div></div>
      {recentAcks.length === 0 ? (
        <div className="empty"><div className="empty-icon">✨</div>Abhi tak koi donation acknowledgement nahi</div>
      ) : (
        recentAcks.map(a => (
          <div className="ack-card" key={a.id}>
            <div className="ack-title">✨ JazakAllah {a.donorName}!</div>
            <div className="ack-body">{a.message}</div>
            <div className="ack-meta"><span className="ack-amount">{fmt(a.amount)}</span> · {fmtDate(a.date)}</div>
          </div>
        ))
      )}

      <div className="sec-title" style={{ marginTop: 6 }}><span className="icon">📰</span><div><div className="en">Latest News</div><div className="ur">تازہ خبریں</div></div></div>
      {recentNews.length === 0 ? (
        <div className="empty"><div className="empty-icon">📰</div>Koi khabar nahi</div>
      ) : (
        recentNews.map(n => (
          <div className="news-card" key={n.id} style={{ borderTopColor: catColors[n.category] || 'var(--green)' }}>
            <div className="news-top">
              <span className="badge" style={{ background: (catColors[n.category] || '#0a5c2e') + '22', color: catColors[n.category] || 'var(--green)' }}>{n.category}</span>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>{fmtDate(n.date)}</span>
            </div>
            <div className="news-title">{n.title}</div>
            <div className="news-body">{n.body || ''}</div>
          </div>
        ))
      )}



      <div className="sec-title" style={{ marginTop: 6 }}><span className="icon">💰</span><div><div className="en">Recent Donations</div><div className="ur">حالیہ چندہ</div></div></div>
      <div className="card" style={{ padding: '8px 12px' }}>
        {recentDons.length === 0 ? (
          <div className="empty"><div className="empty-icon">💸</div>Koi approved donation nahi abhi tak</div>
        ) : (
          recentDons.map(d => (
            <div className="don-item" key={d.id}>
              <div><div className="don-name">💰 {d.donor}</div><div className="don-date">{fmtDate(d.date)}{d.note ? ' · ' + d.note : ''}</div></div>
              <div className="don-amount" style={{ color: 'var(--green)' }}>{fmt(d.amount)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MEMBERS COMPONENT
// ═══════════════════════════════════════════════════════════════════
function Members({ members, isAdmin, onAddMember, onDeleteMember, onEditMember, user, onLogout, onSwitchAccount, pendingMembers, onApproveMember, onRejectMember, onResetPin }) {
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Member');
  const [bloodGroup, setBloodGroup] = useState('');
  const [showVolForm, setShowVolForm] = useState(false);
  const [volName, setVolName] = useState('');
  const [volFather, setVolFather] = useState('');
  const [volPhone, setVolPhone] = useState('');
  const [volBlood, setVolBlood] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !fatherName.trim()) return;
    onAddMember({ name: name.trim(), fatherName: fatherName.trim(), phone: phone.trim() || null, bloodGroup: bloodGroup || null, role });
    setName(''); setFatherName(''); setPhone(''); setRole('Member'); setBloodGroup(''); setShowAdminForm(false);
  };

  const handleVolSubmit = () => {
    if (!volName.trim() || !volFather.trim()) { alert('Naam aur Father naam zaroori hai!'); return; }
    onAddMember({ name: volName.trim(), fatherName: volFather.trim(), phone: volPhone.trim() || null, bloodGroup: volBlood || null, role: 'Member', pendingApproval: true, addedBy: user?.name });
    setVolName(''); setVolFather(''); setVolPhone(''); setVolBlood('');
    setShowVolForm(false);
    alert('Member request bhej di gayi! Admin approve karega.');
  };

  const isVolunteer = user?.role === 'Volunteer';

  if (!isAdmin) {
    return (
      <div className="page active">
        <div className="sec-title"><span className="icon">👥</span><div><div className="en">Community Members</div><div className="ur">کمیونٹی کے اراکین</div></div></div>
        <div className="privacy-note"><span>🔒</span><span>Members list sirf admin dekh sakta hai.</span></div>
        <div className="card" style={{textAlign:'center',padding:24}}>
          <div style={{fontSize:48,marginBottom:12}}>👤</div>
          <div style={{fontWeight:800,fontSize:16,color:'var(--green)',marginBottom:4}}>{user?.name}</div>
          <div style={{fontSize:12,color:'var(--muted)',marginBottom:4}}>👤 {user?.fatherName}</div>
          <div style={{marginBottom:20}}><span className="badge badge-green">{user?.role||'Member'}</span></div>
          <button className="btn btn-red btn-block" onClick={onLogout}>🚪 Logout Karein</button>
          <button className="btn btn-outline btn-block" onClick={onSwitchAccount} style={{marginBottom:0}}>🔄 Dusra Account</button>
        </div>
        {isVolunteer && (
          <div>
            <div className="sec-title" style={{marginTop:8}}><span className="icon">➕</span><div><div className="en">Add New Member</div><div className="ur">نیا رکن شامل کریں</div></div></div>
            <div className="card" style={{background:'var(--gold3)',border:'1px solid var(--gold)'}}>
              <div style={{fontSize:12,color:'var(--gold2)',fontWeight:700,marginBottom:12}}>⚡ Volunteer — Admin approval ke baad add hoga</div>
              <button className="btn btn-gold btn-block" onClick={() => setShowVolForm(!showVolForm)}>
                {showVolForm ? 'Cancel' : '+ Naya Member Add Karein'}
              </button>
              {showVolForm && (
                <div style={{marginTop:12}}>
                  <div className="form-group"><label>Full Name <span className="required">*</span></label><input value={volName} onChange={e => setVolName(e.target.value)} placeholder="Member ka naam..." /></div>
                  <div className="form-group"><label>Father/Husband Name <span className="required">*</span></label><input value={volFather} onChange={e => setVolFather(e.target.value)} placeholder="Father/Husband naam..." /></div>
                  <div className="form-group"><label>Phone</label><input value={volPhone} onChange={e => setVolPhone(e.target.value)} type="tel" placeholder="03XX-XXXXXXX" /></div>
                  <div className="form-group"><label>Blood Group</label>
                    <select value={volBlood} onChange={e => setVolBlood(e.target.value)}>
                      <option value="">-- Select --</option>
                      <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                      <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
                    </select>
                  </div>
                  <button className="btn btn-green btn-block" onClick={handleVolSubmit}>📤 Request Bhejein</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="page active">
      <div className="sec-title"><span className="icon">👥</span><div><div className="en">Community Members</div><div className="ur">کمیونٹی کے اراکین</div></div></div>
      <div className="privacy-note"><span>🔒</span><span>Admin Mode: Aap sab members dekh aur manage kar sakte hain.</span></div>
      <div className="card" style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px'}}>
        <div><span style={{fontSize:24,fontWeight:800,color:'var(--green)'}}>{members.length}</span> <span style={{fontSize:12,color:'var(--muted)'}}>registered members</span></div>
        <button className="btn btn-green btn-sm" onClick={() => setShowAdminForm(!showAdminForm)}>+ Add</button>
      </div>

      {/* Pending approval */}
      {pendingMembers && pendingMembers.length > 0 && (
        <div className="card card-border-gold" style={{marginBottom:14}}>
          <div style={{fontWeight:700,fontSize:14,color:'var(--gold2)',marginBottom:10}}>⏳ Pending Approval ({pendingMembers.length})</div>
          {pendingMembers.map(m => (
            <div key={m.id} style={{padding:'10px 0',borderBottom:'1px solid var(--border2)'}}>
              <div style={{fontWeight:600,fontSize:13}}>👤 {m.name}</div>
              <div style={{fontSize:11,color:'var(--muted)'}}>👨 {m.fatherName} · 📱 {m.phone||'N/A'} {m.bloodGroup && '· 🩸 '+m.bloodGroup}</div>
              {m.addedBy && <div style={{fontSize:10,color:'var(--muted2)',marginTop:2}}>Added by: {m.addedBy}</div>}
              <div style={{display:'flex',gap:8,marginTop:8}}>
                <button className="btn btn-sm btn-green" onClick={() => onApproveMember(m)}>✓ Approve</button>
                <button className="btn btn-sm btn-red" onClick={() => onRejectMember(m.id)}>✕ Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdminForm && (
        <div className="card">
          <div style={{fontSize:14,fontWeight:700,color:'var(--green)',marginBottom:14}}>✏️ Naya Member</div>
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Full Name <span className="required">*</span></label><input value={name} onChange={e => setName(e.target.value)} placeholder="Naam..." /></div>
            <div className="form-group"><label>Father/Husband Name <span className="required">*</span></label><input value={fatherName} onChange={e => setFatherName(e.target.value)} placeholder="Father/Husband..." /></div>
            <div className="form-group"><label>Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} type="tel" placeholder="03XX-XXXXXXX" /></div>
            <div className="form-group"><label>Blood Group</label><select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}><option value="">-- Select --</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></div>
            <div className="form-group"><label>Role</label><select value={role} onChange={e => setRole(e.target.value)}><option>Member</option><option>Volunteer</option><option>President</option><option>Secretary</option><option>Treasurer</option></select></div>
            <div style={{display:'flex',gap:10}}>
              <button type="submit" className="btn btn-green" style={{flex:1}}>Register ✓</button>
              <button type="button" className="btn" style={{background:'#eee',color:'#555'}} onClick={() => setShowAdminForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {members.length === 0 ? <div className="empty"><div className="empty-icon">👥</div>Koi member nahi</div> : members.map(m => (
        <div className="member-card" key={m.id}>
          <div className="member-avatar">{m && m.name ? m.name.charAt(0).toUpperCase() : '?'}</div>
          <div className="member-info">
            <div className="name" style={{color: m.role === 'President' ? 'var(--gold2)' : 'var(--text)', fontWeight: m.role === 'President' ? 900 : 700}}>{m.role === 'President' ? '👑 ' : ''}{m.name}</div>
            <div className="role"><span className="badge badge-green">{m.role}</span>{m.bloodGroup && <span className="badge badge-red" style={{marginLeft:4}}>🩸 {m.bloodGroup}</span>}</div>
            <div style={{fontSize:11,color:'var(--muted)',marginTop:2}}>👤 {m.fatherName||'N/A'}</div>
            <div style={{fontSize:12,color:'var(--blue)',marginTop:3}}><a href={`tel:${m.phone}`} style={{color:'var(--blue)',textDecoration:'none'}}>📞 {m.phone||'N/A'}</a></div>
            <div style={{fontSize:10,color:'var(--muted)',marginTop:3}}>🗓 {fmtDate(m.joined)}</div>
          </div>
          <div className="member-actions">
            <button className="btn btn-sm btn-blue" onClick={() => onEditMember(m)}>✏️</button>
            <button className="btn btn-sm btn-red" onClick={() => onDeleteMember(m.id)}>✕</button>
            <button className="btn btn-sm" style={{background:"#8e44ad",color:"#fff"}} onClick={() => onResetPin(m.id)}>🔑</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Donations({ donations, expenses, isAdmin, onAddDonation, onAddExpense, onApproveDonation, onRejectDonation, onDeleteDonation, onDeleteExpense }) {
  const [activeTab, setActiveTab] = useState('donations');
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [showExpForm, setShowExpForm] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [donAmount, setDonAmount] = useState('');
  const [donDate, setDonDate] = useState(new Date().toISOString().split('T')[0]);
  const [donNote, setDonNote] = useState('');
  const [waLink, setWaLink] = useState('');
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCat, setExpCat] = useState('Infrastructure');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expNote, setExpNote] = useState('');

  const totalDon = donations.filter(d => d.status === 'approved').reduce((s, d) => s + Number(d.amount || 0), 0);
  const totalExp = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const balance = totalDon - totalExp;
  const pendingDons = donations.filter(d => d.status === 'pending');
  const approvedDons = donations.filter(d => d.status === 'approved');

  const handleSubmitDonation = (e) => {
    e.preventDefault();
    if (!donorName.trim() || !donAmount) return;
    const msg = encodeURIComponent(`Dear President DEMO WELFARE COMMUNITY,\n\nMera naam ${donorName.trim()} hai.\nMein Rs ${Number(donAmount).toLocaleString()} ki donation dena chahta hoon.\nMujhe guide karein.\n\nShukria`);
    setWaLink(`https://wa.me/92XXXXXXXXXX?text=${msg}`);
    onAddDonation({ donor: donorName.trim(), amount: Number(donAmount), date: donDate, note: donNote.trim() || '' });
    setDonorName(''); setDonAmount(''); setDonNote(''); setShowSubmitForm(false);
  };

  const handleSubmitExpense = (e) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAmount) return;
    onAddExpense({ title: expTitle.trim(), amount: Number(expAmount), category: expCat, date: expDate, note: expNote.trim() || '' });
    setExpTitle(''); setExpAmount(''); setExpNote(''); setShowExpForm(false);
  };

  return (
    <div className="page active">
      <div className="sec-title"><span className="icon">💰</span><div><div className="en">Donations & Expenses</div><div className="ur">چندہ اور اخراجات</div></div></div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon">💰</div><div className="stat-val green-val">{fmt(totalDon)}</div><div className="stat-label">KUL DONATION</div></div>
        <div className="stat-card"><div className="stat-icon">📤</div><div className="stat-val red-val">{fmt(totalExp)}</div><div className="stat-label">KUL KHARCHA</div></div>
        <div className="stat-card" style={{ gridColumn: 'span 2' }}><div className="stat-icon">🏦</div><div className="stat-val blue-val">{fmt(balance)}</div><div className="stat-label">BAQI BALANCE</div></div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'donations' ? 'active' : ''}`} onClick={() => setActiveTab('donations')}>💰 Donations</button>
        <button className={`tab ${activeTab === 'expenses' ? 'active' : ''}`} onClick={() => setActiveTab('expenses')}>📤 Expenses</button>
      </div>

      {activeTab === 'donations' && (
        <>
          <div style={{ marginBottom: 12 }}>
            <button className="btn btn-green btn-block" onClick={() => setShowSubmitForm(!showSubmitForm)}>💰 Donation Jama Karwayein</button>
            {showSubmitForm && (
              <div className="card">
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)', marginBottom: 14 }}>💰 Donation Details</div>
                <form onSubmit={handleSubmitDonation}>
                  <div className="form-group"><label>Donor ka Naam <span className="required">*</span></label><input value={donorName} onChange={e => setDonorName(e.target.value)} placeholder="Apna naam..." /></div>
                  <div className="form-row">
                    <div className="form-group"><label>Raqam (Rs) <span className="required">*</span></label><input value={donAmount} onChange={e => setDonAmount(e.target.value)} type="number" placeholder="50000" /></div>
                    <div className="form-group"><label>Date</label><input value={donDate} onChange={e => setDonDate(e.target.value)} type="date" /></div>
                  </div>
                  <div className="form-group"><label>Note (ikhtiyari)</label><input value={donNote} onChange={e => setDonNote(e.target.value)} placeholder="Koi note..." /></div>
                  <div className="form-hint" style={{ marginBottom: 12 }}>⚠️ Donation admin ki approval ke baad hi show hogi</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-green" style={{ flex: 1 }}>Submit Karein ✓</button>
                    <button type="button" className="btn" style={{ background: '#eee', color: '#555' }} onClick={() => setShowSubmitForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {isAdmin && pendingDons.length > 0 && (
            <div className="card card-border-gold" style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--gold2)', marginBottom: 10 }}>⏳ Pending Donations ({pendingDons.length})</div>
              {pendingDons.map(d => (
                <div className="don-item" key={d.id} style={{ borderBottom: '1px solid var(--border2)', padding: '12px 0' }}>
                  <div>
                    <div className="don-name">👤 {d.donor}</div>
                    <div className="don-date">{fmtDate(d.date)} · {fmt(d.amount)} · {d.note || ''}</div>
                    <div style={{ marginTop: 4 }}><span className="approval-badge pending">⏳ Pending</span></div>
                  </div>
                  <div className="don-actions">
                    <button className="btn btn-sm btn-green" onClick={() => onApproveDonation(d)}>✓ Approve</button>
                    <button className="btn btn-sm btn-red" onClick={() => onRejectDonation(d.id)}>✕ Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="card" style={{ padding: '8px 12px' }}>
            {approvedDons.length === 0 ? (
              <div className="empty"><div className="empty-icon">💸</div>Koi approved donation nahi abhi tak</div>
            ) : (
              approvedDons.slice().reverse().map(d => (
                <div className="don-item" key={d.id}>
                  <div>
                    <div className="don-name">👤 {d.donor}</div>
                    <div className="don-date">{fmtDate(d.date)}{d.note ? ' · ' + d.note : ''}</div>
                    <div style={{ marginTop: 4 }}><span className="approval-badge approved">✓ Approved</span></div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="don-amount" style={{ color: 'var(--green)' }}>{fmt(d.amount)}</div>
                    {isAdmin && <button onClick={() => onDeleteDonation(d.id)} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: 16 }}>✕</button>}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {activeTab === 'expenses' && (
        <>
          {isAdmin && (
            <div style={{ marginBottom: 12 }}>
              <button className="btn btn-red btn-block" onClick={() => setShowExpForm(!showExpForm)}>+ Kharcha Darj Karein</button>
              {showExpForm && (
                <div className="card">
                  <div className="form-group"><label>Kharcha ki Wajah <span className="required">*</span></label><input value={expTitle} onChange={e => setExpTitle(e.target.value)} placeholder="Maslan: Road repair..." /></div>
                  <div className="form-row">
                    <div className="form-group"><label>Raqam (Rs) <span className="required">*</span></label><input value={expAmount} onChange={e => setExpAmount(e.target.value)} type="number" placeholder="20000" /></div>
                    <div className="form-group"><label>Category</label><select value={expCat} onChange={e => setExpCat(e.target.value)}><option>Infrastructure</option><option>Education</option><option>Health</option><option>Religious</option><option>Social</option><option>Other</option></select></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label>Date</label><input value={expDate} onChange={e => setExpDate(e.target.value)} type="date" /></div>
                    <div className="form-group"><label>Note</label><input value={expNote} onChange={e => setExpNote(e.target.value)} placeholder="Details..." /></div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-red" style={{ flex: 1 }} onClick={handleSubmitExpense}>Save Karein ✓</button>
                    <button className="btn" style={{ background: '#eee', color: '#555' }} onClick={() => setShowExpForm(false)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="card" style={{ padding: '8px 12px' }}>
            {expenses.length === 0 ? (
              <div className="empty"><div className="empty-icon">📊</div>Koi kharcha nahi abhi tak</div>
            ) : (
              expenses.slice().reverse().map(e => (
                <div className="don-item" key={e.id}>
                  <div>
                    <div className="don-name">📤 {e.title}</div>
                    <div className="don-date">{fmtDate(e.date)} · <span className="badge badge-gold">{e.category}</span></div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="don-amount" style={{ color: 'var(--danger)' }}>{fmt(e.amount)}</div>
                    {isAdmin && <button onClick={() => onDeleteExpense(e.id)} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: 16 }}>✕</button>}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// NEWS COMPONENT
// ═══════════════════════════════════════════════════════════════════
function News({ news, isAdmin, onAddNews, onDeleteNews }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Development');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [body, setBody] = useState('');
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      alert('Maximum 5 images allowed');
      return;
    }
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages(prev => [...prev, { file, preview: ev.target.result, id: Date.now() + Math.random() }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setUploading(true);
    const imageData = images.map(img => img.preview);

    await onAddNews({ 
      title: title.trim(), 
      category, 
      date, 
      body: body.trim(),
      images: imageData
    });

    setTitle(''); 
    setBody(''); 
    setImages([]);
    setShowForm(false);
    setUploading(false);
  };

  return (
    <div className="page active">
      <div className="sec-title"><span className="icon">📰</span><div><div className="en">Village News</div><div className="ur">گاؤں کی خبریں</div></div></div>

      {isAdmin && (
        <div style={{ marginBottom: 12 }}>
          <button className="btn btn-green btn-block" onClick={() => setShowForm(!showForm)}>+ Khabar Post Karein</button>
          {showForm && (
            <div className="card">
              <div className="form-group"><label>Khabar ka Title <span className="required">*</span></label><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Khabar likhen..." /></div>
              <div className="form-row">
                <div className="form-group"><label>Category</label><select value={category} onChange={e => setCategory(e.target.value)}><option>Development</option><option>Health</option><option>Infrastructure</option><option>Education</option><option>Religious</option><option>Social</option></select></div>
                <div className="form-group"><label>Date</label><input value={date} onChange={e => setDate(e.target.value)} type="date" /></div>
              </div>
              <div className="form-group"><label>Poori Khabar (Urdu mein)</label><textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Khabar ki details..."></textarea></div>

              <div className="form-group">
                <label>Photos <span style={{color:'var(--muted2)', fontWeight:400}}>(Optional, max 5)</span></label>
                <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{padding: 8}} />
              </div>

              {images.length > 0 && (
                <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14}}>
                  {images.map(img => (
                    <div key={img.id} style={{position: 'relative', width: 80, height: 80}}>
                      <img src={img.preview} alt="preview" style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: '2px solid var(--green)'}} />
                      <button onClick={() => removeImage(img.id)} style={{position: 'absolute', top: -4, right: -4, background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: '50%', width: 20, height: 20, fontSize: 12, cursor: 'pointer'}}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-green" style={{ flex: 1 }} onClick={handleSubmit} disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Post Karein ✓'}
                </button>
                <button className="btn" style={{ background: '#eee', color: '#555' }} onClick={() => { setShowForm(false); setImages([]); }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      )}

      {news.length === 0 ? (
        <div className="empty"><div className="empty-icon">📰</div>Koi khabar nahi abhi tak</div>
      ) : (
        news.slice().reverse().map(n => (
          <div className="news-card" key={n.id} style={{ borderTopColor: catColors[n.category] || 'var(--green)' }}>
            <div className="news-top">
              <span className="badge" style={{ background: (catColors[n.category] || '#0a5c2e') + '22', color: catColors[n.category] || 'var(--green)' }}>{n.category}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{fmtDate(n.date)}</span>
                {isAdmin && <button onClick={() => onDeleteNews(n.id)} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: 16 }}>✕</button>}
              </div>
            </div>
            <div className="news-title">{n.title}</div>

            {n.images && n.images.length > 0 && (
              <div style={{display: 'grid', gridTemplateColumns: n.images.length === 1 ? '1fr' : '1fr 1fr', gap: 8, marginBottom: 12}}>
                {n.images.map((img, idx) => (
                  <img key={idx} src={img} alt={`News ${idx + 1}`} style={{width: '100%', height: n.images.length === 1 ? 200 : 120, objectFit: 'cover', borderRadius: 8}} />
                ))}
              </div>
            )}

            <div className="news-body">{n.body || ''}</div>
          </div>
        ))
      )}
    </div>
  );
}
function Emergency({ members }) {
  const keyMembers = members.filter(m => ["President", "Secretary", "Treasurer"].includes(m.role));

  return (
    <div className="page active">
      <div className="sec-title"><span className="icon">🆘</span><div><div className="en">Emergency Numbers</div><div className="ur">ایمرجنسی نمبر</div></div></div>

      <div className="card" style={{background:'#fdecea',textAlign:'center',padding:14,marginBottom:16}}>
        <div style={{fontWeight:800,color:'var(--danger)',fontSize:13}}>🚨 EMERGENCY MEIN FORAN CALL KAREIN</div>
        <div className="urdu" style={{fontSize:12,color:'#a93226',marginTop:4}}>ایمرجنسی میں فوری مدد کے لیے کال کریں</div>
      </div>

      {/* KEY MEMBERS — TOP, sab ko visible */}
      <div className="sec-title"><span className="icon">📱</span><div><div className="en">Community Leaders</div><div className="ur">کمیونٹی رہنما</div></div></div>
      {keyMembers.length === 0 ? (
        <div className="empty" style={{marginBottom:16}}>Koi key member registered nahi</div>
      ) : (
        keyMembers.map(m => (
          <div className="emer-card" key={m.id} style={{borderLeftColor:'var(--green)',marginBottom:10}}>
            <div>
              <div style={{fontWeight:800,fontSize:13,color: m.role==='President' ? 'var(--gold2)' : 'var(--green)'}}>{m.role === 'President' ? '👑 ' : ''}{m.role}</div>
              <div style={{fontWeight:700,fontSize:15,color: m.role==='President' ? 'var(--gold2)' : 'var(--text)',marginTop:2}}>{m.name}</div>
              <div style={{fontSize:11,color:'var(--muted)',marginTop:2}}>👤 {m.fatherName||''}</div>
              {m.phone
                ? <div style={{fontSize:16,fontWeight:800,color:'var(--green)',marginTop:4}}>{m.phone}</div>
                : <div style={{fontSize:11,color:'var(--muted2)',marginTop:4}}>Number darj nahi</div>
              }
            </div>
            {m.phone && <a href={`tel:${m.phone}`} className="call-btn" style={{background:'var(--green)'}}>📞 Call</a>}
          </div>
        ))
      )}

      {/* NATIONAL EMERGENCY */}
      <div className="sec-title" style={{marginTop:8}}><span className="icon">🚨</span><div><div className="en">National Emergency</div><div className="ur">قومی ایمرجنسی</div></div></div>
      {EMERGENCY.map(e => (
        <div className="emer-card" key={e.number}>
          <div><div className="emer-name">{e.name}</div><div className="emer-num">{e.number}</div></div>
          <a href={`tel:${e.number}`} className="call-btn">📞 Call</a>
        </div>
      ))}
    </div>
  );
}

function Profile({ user, isAdmin, members, donations, onUpdatePhone, onLogout }) {
  const [phone, setPhone] = useState(user?.phone || '');

  const handleUpdate = () => {
    onUpdatePhone(phone.trim() || null);
  };

  return (
    <div className="page active">
      <div className="sec-title"><span className="icon">👤</span><div><div className="en">My Profile</div><div className="ur">میری پروفائل</div></div></div>

      <div className="profile-card">
        <div className="profile-avatar">👤</div>
        <div className="profile-name">{user?.name || 'Guest'}</div>
        <div className="profile-role">{user?.role || 'Member'}</div>
        <div className="profile-detail">
          <span className="label">Father/Husband:</span>
          <span>{user?.fatherName || '-'}</span>
        </div>
        {user?.phone && (
          <div className="profile-detail">
            <span className="label">Phone:</span>
            <span>{user.phone}</span>
          </div>
        )}
        <div className="profile-detail">
          <span className="label">Member since:</span>
          <span>{fmtDate(user?.joined)}</span>
        </div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)', marginBottom: 14 }}>✏️ Profile Edit Karein</div>
        <div className="form-group">
          <label>Phone Number <span style={{ color: 'var(--muted2)', fontWeight: 400 }}>(Optional)</span></label>
          <input value={phone} onChange={e => setPhone(e.target.value)} type="tel" placeholder="03XX-XXXXXXX" />
          <div className="form-hint">Phone number sirf admin dekh sakta hai</div>
        </div>
        <button className="btn btn-green btn-block" onClick={handleUpdate}>💾 Save Changes</button>
      </div>

      {isAdmin && (
        <div>
          <div className="sec-title" style={{ marginTop: 16 }}><span className="icon">⚡</span><div><div className="en">Admin Panel</div><div className="ur">ایڈمن پینل</div></div></div>

          <div className="admin-panel">
            <div className="admin-panel-title">👥 All Members</div>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Father/Husband</th><th>Phone</th><th>Role</th></tr></thead>
                <tbody>
                  {members.map(m => (
                    <tr key={m.id}>
                      <td>{m.name}</td>
                      <td>{m.fatherName || '-'}</td>
                      <td>{m.phone || '-'}</td>
                      <td><span className="badge badge-green">{m.role}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-title">💰 All Donations</div>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead><tr><th>Donor</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {donations.map(d => (
                    <tr key={d.id}>
                      <td>{d.donor}</td>
                      <td>{fmt(d.amount)}</td>
                      <td>{fmtDate(d.date)}</td>
                      <td><span className={`approval-badge ${d.status}`}>{d.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <button className="btn btn-red btn-block" onClick={onLogout} style={{ marginTop: 20 }}>🚪 Logout</button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// SETTINGS COMPONENT
// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// ROLE MANAGEMENT COMPONENT (Admin Only)
// ═══════════════════════════════════════════════════════════════════
function RoleManagement({ members, onUpdateRole }) {
  const [updating, setUpdating] = useState(null);

  const handleRoleChange = async (memberId, newRole) => {
    setUpdating(memberId);
    await onUpdateRole(memberId, newRole);
    setUpdating(null);
  };

  return (
    <div className="page active">
      <div className="sec-title">
        <span className="icon">⚡</span>
        <div>
          <div className="en">Role Management</div>
          <div className="ur">رول مینجمنٹ</div>
        </div>
      </div>

      <div className="privacy-note">
        <span>🔐</span>
        <span>Sirf admin members ke roles change kar sakta hai.</span>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', marginBottom: 14 }}>
        <div>
          <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--green)' }}>{members.length}</span>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}> total members</span>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">👥</div>
          Koi member nahi
        </div>
      ) : (
        members.map(m => (
          <div className="member-card" key={m.id} style={{ alignItems: 'flex-start' }}>
            <div className="member-avatar">{m.name ? m.name.charAt(0).toUpperCase() : '?'}</div>
            <div className="member-info" style={{ flex: 1 }}>
              <div className="name">{m.name}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>👤 {m.fatherName || 'N/A'}</div>
              <div style={{ fontSize: 12, color: 'var(--blue)', marginTop: 3 }}>📞 {m.phone || 'N/A'}</div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 3 }}>🗓 {fmtDate(m.joined)}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
              <select
                value={m.role || 'Member'}
                onChange={(e) => handleRoleChange(m.id, e.target.value)}
                disabled={updating === m.id}
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1.5px solid var(--green)',
                  background: '#f7faf7',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--green)',
                  fontFamily: 'inherit',
                  cursor: 'pointer'
                }}
              >
                <option value="Member">👤 Member</option>
                <option value="Volunteer">🤝 Volunteer</option>
                <option value="President">👑 President</option>
                <option value="Secretary">📝 Secretary</option>
                <option value="Treasurer">💰 Treasurer</option>
                <option value="Admin">⚡ Admin</option>
              </select>
              {updating === m.id && (
                <span style={{ fontSize: 10, color: 'var(--green)' }}>Updating...</span>
              )}
              <span className="badge" style={{
                background: m.role === 'Admin' ? '#fdecea' : m.role === 'President' ? '#fef9e7' : '#e0f5e9',
                color: m.role === 'Admin' ? 'var(--danger)' : m.role === 'President' ? 'var(--gold2)' : 'var(--green)'
              }}>
                {m.role || 'Member'}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function Settings({ logo, onSaveLogo, onChangePassword, onSaveAnnouncement }) {
  const [annTitle, setAnnTitle] = useState('');
  const [annText, setAnnText] = useState('');
  const [annImage, setAnnImage] = useState(null);
  const [annUploading, setAnnUploading] = useState(false);
  const [annMsg, setAnnMsg] = useState('');

  const handleSaveAnn = async () => {
    if (!annTitle.trim() && !annText.trim()) { setAnnMsg('Title ya text zaroori hai!'); return; }
    setAnnUploading(true);
    try {
      let imageUrl = '';
      if (annImage) {
        const storageRef = ref(storage, 'announcements/' + Date.now());
        await uploadBytes(storageRef, annImage);
        imageUrl = await getDownloadURL(storageRef);
      }
      await onSaveAnnouncement({ title: annTitle, text: annText, imageUrl, active: true });
      setAnnMsg('✅ Announcement save ho gayi!');
      setAnnTitle(''); setAnnText(''); setAnnImage(null);
      setTimeout(() => setAnnMsg(''), 3000);
    } catch(e) { setAnnMsg('❌ Error: ' + e.message); }
    setAnnUploading(false);
  };

  const handleClearAnn = async () => {
    await onSaveAnnouncement({ active: false });
    setAnnMsg('✅ Announcement band ho gayi!');
    setTimeout(() => setAnnMsg(''), 3000);
  };
  const [newLogo, setNewLogo] = useState(null);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newPass2, setNewPass2] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [currentAdminPass, setCurrentAdminPass] = useState('admin1234');

  useEffect(() => {
    getDoc(doc(db, 'settings', 'adminPassword')).then(d => {
      if (d.exists()) setCurrentAdminPass(d.data().password);
    }).catch(()=>{});
  }, []);

  const handleLogoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => setNewLogo(ev.target.result);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSaveLogo = () => {
    if (newLogo) {
      onSaveLogo(newLogo);
      setNewLogo(null);
    }
  };

  const handleChangePassword = async () => {
    if (oldPass !== (currentAdminPass || 'admin1234')) { setPassMsg('❌ Purana password galat hai!'); return; }
    if (newPass.length < 6) { setPassMsg('❌ Password kam az kam 6 characters ka hona chahiye!'); return; }
    if (newPass !== newPass2) { setPassMsg('❌ Naya password match nahi kar raha!'); return; }
    try {
      await onChangePassword(newPass);
      setCurrentAdminPass(newPass);
      setOldPass(''); setNewPass(''); setNewPass2('');
      setPassMsg('✅ Password tabdeel ho gaya!');
      setTimeout(() => setPassMsg(''), 3000);
    } catch(e) {
      setPassMsg('❌ Error: ' + e.message);
    }
  };

  return (
    <div className="page active">
      <div className="sec-title"><span className="icon">⚙️</span><div><div className="en">Admin Settings</div><div className="ur">ایڈمن سیٹنگز</div></div></div>

      <div className="card card-border-green" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)', marginBottom: 12 }}>🖼️ Logo Tabdeel Karein</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14 }}>
          <img src={logo} alt="Logo" style={{ width: 72, height: 72, borderRadius: '50%', border: '3px solid var(--gold)', objectFit: 'cover' }} />
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>Maujooda logo. Naya logo upload karein:</div>
        </div>
        <div className="form-group">
          <label>Apne phone se naya logo chunein</label>
          <input type="file" accept="image/*" onChange={handleLogoChange} style={{ padding: 8 }} />
        </div>
        {newLogo && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>Naya logo preview:</div>
            <img src={newLogo} alt="New" style={{ width: 80, height: 80, borderRadius: '50%', border: '3px solid var(--green)', objectFit: 'cover' }} />
          </div>
        )}
        {newLogo && <button className="btn btn-green" onClick={handleSaveLogo}>✓ Logo Save Karein</button>}
      </div>

      <div className="card card-border-gold" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--gold2)', marginBottom: 12 }}>🔐 Admin Password Tabdeel Karein</div>
        <div className="form-group"><label>Purana Password</label><input type="password" value={oldPass} onChange={e => setOldPass(e.target.value)} placeholder="Purana password..." /></div>
        <div className="form-group"><label>Naya Password</label><input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Naya password..." /></div>
        <div className="form-group"><label>Naya Password Confirm Karein</label><input type="password" value={newPass2} onChange={e => setNewPass2(e.target.value)} placeholder="Dobara likhen..." /></div>
        {passMsg && <div style={{ fontSize: 12, marginBottom: 8, color: passMsg.includes('✅') ? 'var(--green)' : 'var(--danger)' }}>{passMsg}</div>}
        <button className="btn btn-gold" onClick={handleChangePassword}>🔐 Password Tabdeel Karein</button>
      </div>

      <div className="card card-border-gold" style={{marginBottom:16}}>
        <div style={{fontWeight:700,fontSize:14,color:'var(--gold2)',marginBottom:12}}>📢 Flash Announcement</div>
        <div className="form-group"><label>Title</label><input value={annTitle} onChange={e=>setAnnTitle(e.target.value)} placeholder="Announcement ka title..." /></div>
        <div className="form-group"><label>Message</label><textarea value={annText} onChange={e=>setAnnText(e.target.value)} placeholder="Announcement ka text..." rows={3} /></div>
        <div className="form-group"><label>Picture (Optional)</label><input type="file" accept="image/*" onChange={e=>setAnnImage(e.target.files[0])} /></div>
        {annMsg && <div style={{fontSize:12,color:annMsg.includes('✅')?'var(--green)':'var(--danger)',marginBottom:8}}>{annMsg}</div>}
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-gold" style={{flex:1}} onClick={handleSaveAnn} disabled={annUploading}>{annUploading ? 'Uploading...' : '📢 Publish'}</button>
          <button className="btn btn-red btn-sm" onClick={handleClearAnn}>Band Karein</button>
        </div>
      </div>

      <div className="card" style={{ textAlign: 'center', padding: 20 }}>
        <img src={logo} alt="Logo" style={{ width: 56, height: 56, borderRadius: '50%', marginBottom: 8 }} />
        <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--green)' }}>Demo Welfare Community</div>
        <div className="urdu" style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>ڈیمو ویلفیئر کمیونٹی</div>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>Version 2.0 — Firebase Powered</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ADMIN LOGIN MODAL
// ═══════════════════════════════════════════════════════════════════
function AdminLoginModal({ isOpen, onClose, onLogin }) {
  const [pass, setPass] = useState('');
  const [err, setErr] = useState(false);

  const handleLogin = async () => {
    try {
      const passDoc = await getDoc(doc(db, 'settings', 'adminPassword'));
      const correctPass = passDoc.exists() ? passDoc.data().password : 'admin1234';
      if (pass === correctPass) {
        onLogin();
        setPass('');
        setErr(false);
      } else {
        setErr(true);
      }
    } catch(e) {
      if (pass === 'admin1234') { onLogin(); setPass(''); setErr(false); }
      else setErr(true);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="modal-bg open">
      <div className="modal">
        <div className="modal-title">🔐 Admin Login</div>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 18 }} className="urdu">ایڈمن پاس ورڈ درج کریں</p>
        <div className="form-group"><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Password..." onKeyDown={e => e.key === 'Enter' && handleLogin()} /></div>
        {err && <div style={{ color: 'var(--danger)', fontSize: 12, marginBottom: 10 }}>❌ Galat password!</div>}
        <button className="btn btn-green btn-block" onClick={handleLogin}>Login</button>
        <button className="btn btn-block" style={{ background: '#eee', color: '#555', marginTop: 8 }} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// EDIT MEMBER MODAL
// ═══════════════════════════════════════════════════════════════════
function EditMemberModal({ member, isOpen, onClose, onSave }) {
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Member');
  const [bloodGroup, setBloodGroup] = useState('');

  useEffect(() => {
    if (member) {
      setName(member.name || '');
      setFatherName(member.fatherName || '');
      setPhone(member.phone || '');
      setRole(member.role || 'Member');
      setBloodGroup(member.bloodGroup || '');
    }
  }, [member]);

  const handleSave = () => {
    onSave({ ...member, name: name.trim(), fatherName: fatherName.trim(), phone: phone.trim() || null, bloodGroup: bloodGroup || null, role });
    onClose();
  };

  if (!isOpen || !member) return null;
  return (
    <div className="modal-bg open">
      <div className="modal">
        <div className="modal-title">✏️ Member Edit Karein</div>
        <div className="form-group"><label>Full Name</label><input value={name} onChange={e => setName(e.target.value)} /></div>
        <div className="form-group"><label>Father/Husband Name</label><input value={fatherName} onChange={e => setFatherName(e.target.value)} /></div>
        <div className="form-group"><label>Phone Number</label><input value={phone} onChange={e => setPhone(e.target.value)} type="tel" /></div>
        <div className="form-group"><label>Blood Group</label><select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}><option value="">-- Select --</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></div>
        <div className="form-group"><label>Role</label><select value={role} onChange={e => setRole(e.target.value)}><option>Member</option><option>Volunteer</option><option>President</option><option>Secretary</option><option>Treasurer</option></select></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-green" style={{ flex: 1 }} onClick={handleSave}>💾 Save</button>
          <button className="btn" style={{ background: '#eee', color: '#555' }} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN APP COMPONENT
// ═══════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState('dashboard');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPresident, setIsPresident] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ msg: '', type: 'success' });

  const [members, setMembers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [news, setNews] = useState([]);
  const [acknowledgements, setAcknowledgements] = useState([]);
  const [logo, setLogo] = useState(null);
  const [adminPassword, setAdminPassword] = useState('admin1234');
  const [flashAnnouncement, setFlashAnnouncement] = useState(null);
  const [showFlash, setShowFlash] = useState(false);

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [pendingMembers, setPendingMembers] = useState([]);

  // Show toast helper
  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3000);
  }, []);

  // ═══════════════════════════════════════════════════════════════════
  // FIREBASE DATA LOADING
  // ═══════════════════════════════════════════════════════════════════
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Load all data in parallel
        const [membersSnap, donsSnap, expSnap, newsSnap, ackSnap, logoDoc, passDoc] = await Promise.all([
          getDocs(query(collection(db, 'members'), orderBy('joined', 'desc'))),
          getDocs(query(collection(db, 'donations'), orderBy('date', 'desc'))),
          getDocs(query(collection(db, 'expenses'), orderBy('date', 'desc'))),
          getDocs(query(collection(db, 'news'), orderBy('date', 'desc'))),
          getDocs(query(collection(db, 'acknowledgements'), orderBy('createdAt', 'desc'))),
          getDoc(doc(db, 'settings', 'logo')),
          getDoc(doc(db, 'settings', 'adminPassword'))
        ]);
        setMembers(membersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setDonations(donsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setExpenses(expSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setNews(newsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setAcknowledgements(ackSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        if (logoDoc.exists()) setLogo(logoDoc.data().url);
        if (passDoc.exists()) setAdminPassword(passDoc.data().password);
        // Load flash announcement
        const annDoc = await getDoc(doc(db, 'settings', 'flashAnnouncement'));
        if (annDoc.exists() && annDoc.data().active) {
          setFlashAnnouncement(annDoc.data());
          setShowFlash(true);
        }

        // Check for existing user
        const deviceId = localStorage.getItem('demo_device_id');
        if (deviceId) {
          const userDoc = await getDoc(doc(db, 'users', deviceId));
          if (userDoc.exists()) {
            const userData = { id: deviceId, ...userDoc.data() };
            setUser(userData);
            if (userData.role === 'President') setIsPresident(true);
          }
        }
      } catch (err) {
        console.error('Error loading data:', err);
        showToast('Data load error: ' + err.message, 'error');
      }
      setLoading(false);
    };

    loadData();
    const loadingTimeout = setTimeout(() => setLoading(false), 12000);

    // Real-time listeners
    const unsubMembers = onSnapshot(collection(db, 'members'), snap => {
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setMembers(all.filter(m => !m.pendingApproval));
      setPendingMembers(all.filter(m => m.pendingApproval));
    });
    const unsubDons = onSnapshot(collection(db, 'donations'), snap => {
      setDonations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubExp = onSnapshot(collection(db, 'expenses'), snap => {
      setExpenses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubNews = onSnapshot(collection(db, 'news'), snap => {
      setNews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubAck = onSnapshot(collection(db, 'acknowledgements'), snap => {
      setAcknowledgements(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubMembers();
      unsubDons();
      unsubExp();
      unsubNews();
      unsubAck();
    };
  }, [showToast]);

  // ═══════════════════════════════════════════════════════════════════
  // AUTH & REGISTRATION HANDLERS
  // ═══════════════════════════════════════════════════════════════════
  const handleRegistrationComplete = (userData) => {
    setUser(userData);
    if (userData.role === 'President') setIsPresident(true);
    showToast('Registration complete! Welcome!');
  };

  const handleLogout = () => {
    localStorage.removeItem('demo_device_id');
    setUser(null);
    setIsAdmin(false);
    setIsPresident(false);
    showToast('Logout successful');
  };

  const handleSwitchAccount = () => {
    localStorage.removeItem('demo_device_id');
    setUser(null);
    setIsAdmin(false);
  };

  // ═══════════════════════════════════════════════════════════════════
  // MEMBER CRUD
  // ═══════════════════════════════════════════════════════════════════
  const handleApproveMember = async (member) => {
    try {
      await updateDoc(doc(db, 'members', member.id), { pendingApproval: false });
      showToast(member.name + ' approve ho gaya!');
    } catch (err) { showToast('Error: ' + err.message, 'error'); }
  };

  const handleRejectMember = async (id) => {
    if (!window.confirm('Is request ko reject karein?')) return;
    try {
      await deleteDoc(doc(db, 'members', id));
      showToast('Request reject kar di gayi.');
    } catch (err) { showToast('Error: ' + err.message, 'error'); }
  };

  const handleAddMember = async (memberData) => {
    try {
      await addDoc(collection(db, 'members'), {
        ...memberData,
        joined: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      showToast('Member registered successfully!');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleResetPin = async (id) => {
    if (!window.confirm("Kya aap is member ka PIN reset karna chahte hain?")) return;
    try {
      await updateDoc(doc(db, "members", id), { pin: null });
      await updateDoc(doc(db, "users", id), { pin: null });
      showToast("PIN reset ho gaya!");
    } catch(err) { showToast("Error: " + err.message, "error"); }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Is member ko remove karein?')) return;
    try {
      await deleteDoc(doc(db, 'members', id));
      showToast('Member removed successfully');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleEditMember = (member) => {
    setEditMember(member);
    setShowEditModal(true);
  };

  const handleSaveMemberEdit = async (updatedMember) => {
    try {
      const { id, ...data } = updatedMember;
      await updateDoc(doc(db, 'members', id), data);
      showToast('Member updated successfully!');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  
  // ═══════════════════════════════════════════════════════════════════
  // UPDATE MEMBER ROLE
  // ═══════════════════════════════════════════════════════════════════
  const handleUpdateRole = async (memberId, newRole) => {
    try {
      await updateDoc(doc(db, 'members', memberId), { role: newRole });

      // Also update in users collection if exists
      try {
        await updateDoc(doc(db, 'users', memberId), { role: newRole });
      } catch (e) {
        // User doc may not exist, ignore
      }

      showToast(`Role updated to ${newRole}!`);
    } catch (err) {
      showToast('Error updating role: ' + err.message, 'error');
    }
  };

// ═══════════════════════════════════════════════════════════════════
  // DONATION CRUD WITH APPROVAL
  // ═══════════════════════════════════════════════════════════════════
  const handleAddDonation = async (donationData) => {
    try {
      await addDoc(collection(db, 'donations'), {
        ...donationData,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      // WhatsApp to President
      const waMsg = encodeURIComponent(
        `Dear President DEMO WELFARE COMMUNITY,\n\nMera naam ${donationData.donor} hai.\nMein Rs ${Number(donationData.amount).toLocaleString()} ki donation dena chahta hoon.\nMujhe guide karein.\n\nShukria`
      );
      window.open(`https://wa.me/92XXXXXXXXXX?text=${waMsg}`, '_blank');
      showToast('Donation submit! President ko WhatsApp message bheja gaya.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleApproveDonation = async (donation) => {
    try {
      // Update donation status
      await updateDoc(doc(db, 'donations', donation.id), {
        status: 'approved',
        approvedAt: serverTimestamp(),
        approvedBy: 'Admin'
      });

      // Create acknowledgement
      await addDoc(collection(db, 'acknowledgements'), {
        donorName: donation.donor,
        amount: donation.amount,
        date: donation.date,
        message: generateThankYouMessage(donation.donor, donation.amount),
        createdAt: serverTimestamp()
      });

      showToast('Donation approved! Thank-you post created.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleRejectDonation = async (id) => {
    try {
      await updateDoc(doc(db, 'donations', id), { status: 'rejected' });
      showToast('Donation rejected.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleDeleteDonation = async (id) => {
    if (!window.confirm('Is donation ko delete karein?')) return;
    try {
      await deleteDoc(doc(db, 'donations', id));
      showToast('Donation deleted.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  // ═══════════════════════════════════════════════════════════════════
  // EXPENSE CRUD
  // ═══════════════════════════════════════════════════════════════════
  const handleAddExpense = async (expenseData) => {
    try {
      await addDoc(collection(db, 'expenses'), {
        ...expenseData,
        createdAt: serverTimestamp()
      });
      showToast('Expense saved successfully!');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Is kharche ko delete karein?')) return;
    try {
      await deleteDoc(doc(db, 'expenses', id));
      showToast('Expense deleted.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  // ═══════════════════════════════════════════════════════════════════
  // NEWS CRUD
  // ═══════════════════════════════════════════════════════════════════
  const handleAddNews = async (newsData) => {
    try {
      await addDoc(collection(db, 'news'), {
        ...newsData,
        createdAt: serverTimestamp()
      });

      // Send push notification to all members
      await sendPushNotification(
        '📰 New News: ' + newsData.title,
        newsData.body ? newsData.body.substring(0, 100) + '...' : 'New news posted in the community',
        'news'
      );

      showToast('News posted! Notification sent to all members.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

const handleDeleteNews = async (id) => {
    if (!window.confirm('Is khabar ko delete karein?')) return;
    try {
      await deleteDoc(doc(db, 'news', id));
      showToast('News deleted.');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  // ═══════════════════════════════════════════════════════════════════
  // PROFILE & SETTINGS
  // ═══════════════════════════════════════════════════════════════════
  const handleUpdatePhone = async (phone) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.id), { phone });
      await updateDoc(doc(db, 'members', user.id), { phone });
      setUser({ ...user, phone });
      showToast('Profile updated!');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleSaveLogo = async (logoUrl) => {
    try {
      await setDoc(doc(db, 'settings', 'logo'), { url: logoUrl, updatedAt: serverTimestamp() });
      setLogo(logoUrl);
      showToast('Logo saved!');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  };

  const handleSaveAnnouncement = async (data) => {
    await setDoc(doc(db, 'settings', 'flashAnnouncement'), data);
    setFlashAnnouncement(data);
    if (data.active) {
      setShowFlash(true);
    } else {
      setShowFlash(false);
    }
  };


  const handleChangePassword = async (newPass) => {
    try {
      await setDoc(doc(db, "settings", "adminPassword"), { password: newPass });
      setAdminPassword(newPass);
      showToast("Password tabdeel ho gaya!");
    } catch(e) {
      showToast("Error: " + e.message, "error");
    }
  };

  
  // ═══════════════════════════════════════════════════════════════════
  // PUSH NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════════
  const [notifications, setNotifications] = useState([]);
  const [notifCount, setNotifCount] = useState(0);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  // Initialize push notifications
  useEffect(() => {
    const initNotifications = async () => {
      try {
        if (!('Notification' in window)) {
          console.log('Browser does not support notifications');
          return;
        }
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          console.log('Notification permission granted');
        }
      } catch (err) {
        console.error('Notification init error:', err);
      }
    };
    initNotifications();
  }, []);

  // Send push notification to all members
  const sendPushNotification = async (title, body, type = 'news') => {
    try {
      // Store in Firestore for all users
      await addDoc(collection(db, 'notifications'), {
        title,
        body,
        type,
        read: false,
        createdAt: serverTimestamp(),
        sentBy: isAdmin ? 'Admin' : (user?.name || 'Member')
      });

      // Show local browser notification
      if (Notification.permission === 'granted') {
        new Notification(title, {
          body: body,
          icon: '/logo192.png',
          badge: '/logo192.png',
          tag: type,
          requireInteraction: type === 'announcement'
        });
      }

      showToast('📢 Notification sent to all members!');
    } catch (err) {
      showToast('Error sending notification: ' + err.message, 'error');
    }
  };

  // Load notifications
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const notifs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotifications(notifs);
      const unread = notifs.filter(n => !n.read).length;
      setNotifCount(unread);
    });
    return () => unsub();
  }, [user]);

// ═══════════════════════════════════════════════════════════════════
  // ADMIN LOGIN
  // ═══════════════════════════════════════════════════════════════════
  const handleAdminLogin = () => {
    setIsAdmin(true);
    setShowAdminLogin(false);
    showToast('Admin login successful!');
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    showToast('Admin logout successful');
  };

  // Secret tap handler
  const [tapCount, setTapCount] = useState(0);
  const handleLogoTap = () => {
    const newCount = tapCount + 1;
    setTapCount(newCount);
    setTimeout(() => setTapCount(0), 2000);
    if (newCount >= 5 && !isAdmin) {
      setShowAdminLogin(true);
      setTapCount(0);
    }
  };

  // Default logo
  const defaultLogo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%230a5c2e'/%3E%3Ctext x='50' y='60' text-anchor='middle' fill='%23f0c040' font-size='35' font-family='serif'%3EDW%3C/text%3E%3C/svg%3E";
  const currentLogo = logo || defaultLogo;

  // ═══════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════
  const slidesData = [
    { img: "https://i.ibb.co/4nZ62542/image.jpg", title: "ڈیمو ویلفیئر کمیونٹی", text: "🏡 ہمارا گاؤں، ہماری ذمہ داری\n🤝 اتحاد ہماری طاقت 🌱 خدمت ہمارا مشن" },
    { img: "https://i.ibb.co/kV6hBGch/image.jpg", title: "🛡️ محفوظ گاؤں، روشن مستقبل", text: "آئیں مل کر اپنے گاؤں کو صاف، محفوظ اور مثالی بنائیں\n✨ ایک مضبوط کمیونٹی، ایک روشن مستقبل ✨" },
  ];
  const [slideIdx, setSlideIdx] = React.useState(0);
  React.useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setSlideIdx(s => (s+1) % slidesData.length), 5000);
    return () => clearInterval(t);
  }, [loading]);

  if (loading) {
    const s = slidesData[slideIdx];
    return (
      <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",backgroundImage:`url(${s.img})`,backgroundSize:"cover",backgroundPosition:"center",position:"relative",transition:"all 1.5s ease"}}>
        <style>{`@keyframes dot{0%,100%{opacity:0.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1.2)}} @keyframes fadeIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
        <div style={{position:"absolute",inset:0,background:"rgba(0,30,10,0.68)"}}></div>
        <div style={{position:"relative",zIndex:1,textAlign:"center",padding:"30px 20px",animation:"fadeIn 1s"}}>
          <div style={{color:"#f0c040",fontSize:"20px",fontWeight:"900",letterSpacing:"3px",marginBottom:"16px"}}>DEMO WELFARE</div>
          <div style={{color:"#ffffff",fontSize:"20px",fontWeight:"800",fontFamily:"Noto Nastaliq Urdu,serif",direction:"rtl",marginBottom:"12px"}}>{s.title}</div>
          <div style={{color:"rgba(255,255,255,0.85)",fontSize:"13px",fontFamily:"Noto Nastaliq Urdu,serif",direction:"rtl",marginBottom:"24px",lineHeight:"2"}}>{s.text.split("\n").map((t,i)=><div key={i}>{t}</div>)}</div>
          <div style={{color:"rgba(240,192,64,0.8)",fontSize:"12px",fontFamily:"Noto Nastaliq Urdu,serif",direction:"rtl",marginBottom:"16px"}}>⏳ براہِ کرم انتظار فرمائیں...</div>
          <div style={{display:"flex",gap:"10px",justifyContent:"center",marginBottom:"16px"}}>
            {[0,1,2].map(i=><div key={i} style={{width:"10px",height:"10px",borderRadius:"50%",background:"rgba(240,192,64,0.7)",animation:"dot 1.2s infinite",animationDelay:(i*0.25)+"s"}}></div>)}
          </div>
          <div style={{display:"flex",gap:"6px",justifyContent:"center"}}>
            {slidesData.map((_,i)=><div key={i} style={{width:i===slideIdx?20:8,height:8,borderRadius:4,background:i===slideIdx?"#f0c040":"rgba(255,255,255,0.4)",transition:"all 0.3s"}}></div>)}
          </div>
        </div>
      </div>
    );

  }
  if (!user) {
    return (
      <div className={`app-container ${user?.role === 'President' ? 'president-mode' : ''}`}>
        <style>{styles}</style>
        <AuthScreen onComplete={handleRegistrationComplete} logo={currentLogo} />
      </div>
    );
  }

  return (
    <div className={`app-container ${user?.role === 'President' ? 'president-mode' : ''}`}>
      <style>{styles}</style>

      <Toast message={toast.msg} type={toast.type} onClose={() => setToast({ msg: '', type: '' })} />
      <FlashAnnouncement announcement={showFlash ? flashAnnouncement : null} onClose={() => setShowFlash(false)} />

      {/* Header */}
      <div className="header">
        <div className="logo-wrap">
          <img src={currentLogo} alt="Logo" className="logo-img" />
          <div className="title-block">
            <div className="en">DEMO WELFARE</div>
            <div className="ur">ویلفیئر کمیونٹی</div>
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          {/* Notification Bell */}
          {isAdmin && (
            <button 
              onClick={() => setShowNotifPanel(!showNotifPanel)} 
              style={{background: 'none', border: 'none', color: '#fff', fontSize: 20, cursor: 'pointer', position: 'relative'}}
            >
              🔔
              {notifCount > 0 && (
                <span style={{position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'}}>
                  {notifCount}
                </span>
              )}
            </button>
          )}
          {isAdmin && (
            <button className="btn btn-gold btn-sm" onClick={handleAdminLogout}>🔓 Logout</button>
          )}
        </div>
        <div onClick={handleLogoTap} style={{ cursor: 'pointer', position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', width: 40, height: 40, borderRadius: '50%', opacity: 0 }}></div>
      </div>

      <div className={`admin-badge ${isAdmin ? 'show' : ''}`}>⚡ ADMIN MODE — Aap ko poori access hai</div>
      <div className={`user-badge ${!isAdmin ? 'show' : ''}`}>👤 Member Mode</div>

      {/* Notification Panel */}
      {showNotifPanel && isAdmin && (
        <div className="card" style={{position: 'fixed', top: 70, right: 10, zIndex: 250, width: 300, maxHeight: 400, overflowY: 'auto'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
            <div style={{fontWeight: 700, fontSize: 14, color: 'var(--green)'}}>📢 Notifications</div>
            <button onClick={() => setShowNotifPanel(false)} style={{background: 'none', border: 'none', fontSize: 18, cursor: 'pointer'}}>✕</button>
          </div>

          {/* Send Notification Form */}
          <div style={{marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--border2)'}}>
            <div className="form-group">
              <label style={{fontSize: 11}}>Title</label>
              <input id="notif-title" placeholder="Notification title..." style={{padding: '8px 10px', fontSize: 12}} />
            </div>
            <div className="form-group">
              <label style={{fontSize: 11}}>Message</label>
              <textarea id="notif-body" placeholder="Message..." style={{minHeight: 60, padding: '8px 10px', fontSize: 12}}></textarea>
            </div>
            <button 
              className="btn btn-green btn-sm btn-block" 
              onClick={() => {
                const title = document.getElementById('notif-title').value;
                const body = document.getElementById('notif-body').value;
                if (title && body) {
                  sendPushNotification(title, body, 'announcement');
                  document.getElementById('notif-title').value = '';
                  document.getElementById('notif-body').value = '';
                }
              }}
            >
              Send Notification 📢
            </button>
          </div>

          {/* Recent Notifications */}
          <div style={{fontSize: 11, color: 'var(--muted)', marginBottom: 8}}>Recent</div>
          {notifications.slice(0, 5).map(n => (
            <div key={n.id} style={{padding: '8px 0', borderBottom: '1px solid var(--border2)', fontSize: 12}}>
              <div style={{fontWeight: 600}}>{n.title}</div>
              <div style={{color: 'var(--muted)', fontSize: 10}}>{n.body?.substring(0, 50)}...</div>
              <div style={{fontSize: 9, color: 'var(--muted2)', marginTop: 2}}>{fmtDate(n.createdAt)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Pages */}
      {page === 'dashboard' && <Dashboard members={members} donations={donations} expenses={expenses} news={news} acknowledgements={acknowledgements} logo={currentLogo} isAdmin={isAdmin} />}
      {page === 'members' && <Members members={members} isAdmin={isAdmin || isPresident} onAddMember={handleAddMember} onDeleteMember={handleDeleteMember} onEditMember={handleEditMember} user={user} onLogout={handleLogout} onSwitchAccount={handleSwitchAccount} pendingMembers={pendingMembers} onApproveMember={handleApproveMember} onRejectMember={handleRejectMember} onResetPin={handleResetPin} />}
      {page === 'donations' && <Donations donations={donations} expenses={expenses} isAdmin={isAdmin || isPresident} onAddDonation={handleAddDonation} onAddExpense={handleAddExpense} onApproveDonation={handleApproveDonation} onRejectDonation={handleRejectDonation} onDeleteDonation={handleDeleteDonation} onDeleteExpense={handleDeleteExpense} />}
      {page === 'news' && <News news={news} isAdmin={isAdmin} onAddNews={handleAddNews} onDeleteNews={handleDeleteNews} />}
      {page === 'emergency' && <Emergency members={members} isAdmin={isAdmin} />}
      {page === 'profile' && <Profile user={user} isAdmin={isAdmin} members={members} donations={donations} onUpdatePhone={handleUpdatePhone} onLogout={handleLogout} />}
      {page === 'roles' && isAdmin && <RoleManagement members={members} onUpdateRole={handleUpdateRole} />}
      {page === 'settings' && isAdmin && <Settings logo={currentLogo} onSaveLogo={handleSaveLogo} onChangePassword={handleChangePassword} onSaveAnnouncement={handleSaveAnnouncement} />}

      {/* Bottom Nav */}
      <div className="bottom-nav">
        <button className={`nav-btn ${page === 'dashboard' ? 'active' : ''}`} onClick={() => setPage('dashboard')}><span className="nav-icon">🏠</span>Home</button>
        <button className={`nav-btn ${page === 'members' ? 'active' : ''}`} onClick={() => setPage('members')}><span className="nav-icon">👥</span>Members</button>
        <button className={`nav-btn ${page === 'donations' ? 'active' : ''}`} onClick={() => setPage('donations')}><span className="nav-icon">💰</span>Donations</button>
        <button className={`nav-btn ${page === 'news' ? 'active' : ''}`} onClick={() => setPage('news')}><span className="nav-icon">📰</span>News</button>
        <button className={`nav-btn ${page === 'emergency' ? 'active' : ''}`} onClick={() => setPage('emergency')}><span className="nav-icon">🆘</span>Emergency</button>
        <button className={`nav-btn ${page === 'profile' ? 'active' : ''}`} onClick={() => setPage('profile')}><span className="nav-icon">👤</span>Profile</button>
        
      {isAdmin && <button className={`nav-btn ${page === 'settings' ? 'active' : ''}`} onClick={() => setPage('settings')}><span className="nav-icon">⚙️</span>Settings</button>}
      </div>

      {/* Modals */}
      <AdminLoginModal isOpen={showAdminLogin} onClose={() => setShowAdminLogin(false)} onLogin={handleAdminLogin} />
      <EditMemberModal member={editMember} isOpen={showEditModal} onClose={() => setShowEditModal(false)} onSave={handleSaveMemberEdit} />
    </div>
  );
}
