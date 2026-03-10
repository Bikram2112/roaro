import { useState, useEffect, useRef } from "react";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ─── Supabase Client ──────────────────────────────────────────────────────────
const SUPABASE_URL  = "https://bqkznbstahktyzcjprgs.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxa3puYnN0YWhrdHl6Y2pwcmdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2MjE4OTMsImV4cCI6MjA4ODE5Nzg5M30.ts0MYeLvFfOdEq_uCgWw1nJE3ImhWAeSjo3HFICsjDA";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

// ─── Moderation — categorised detection ──────────────────────────────────────
const MOD_CATEGORIES = [
  { id:"violence",    label:"Violence / Threats",    icon:"⚔️",  color:"#FF006E",
    keywords:["kill","murder","shoot","stab","bomb","attack","massacre","slaughter","threaten","destroy"] },
  { id:"hate",        label:"Hate Speech",            icon:"🚫",  color:"#FF3300",
    keywords:["nigger","faggot","cunt","chink","spic","kike","tranny","retard","subhuman","vermin"] },
  { id:"sexual",      label:"Sexual Content",         icon:"🔞",  color:"#CC00FF",
    keywords:["rape","porn","nude","naked","nsfw","explicit","genitals","orgasm","masturbat","sexualise"] },
  { id:"political",   label:"Political Content",      icon:"🏛️",  color:"#FF8C00",
    keywords:["vote for","elect","maga","antifa","republican","democrat","liberal","conservative","propaganda","regime"] },
  { id:"religious",   label:"Religious Content",      icon:"✝️",  color:"#FFD600",
    keywords:["allah","jesus","god is","praise god","holy war","jihad","crusade","infidel","blasphemy","haram"] },
  { id:"harassment",  label:"Harassment",             icon:"😤",  color:"#FF4466",
    keywords:["you are worthless","shut up","go die","nobody likes","loser","ugly","fat","stupid bitch","idiot","trash"] },
  { id:"extremist",   label:"Extremist Content",      icon:"☢️",  color:"#AA0000",
    keywords:["csam","child abuse","terrorist","white power","ethnic cleansing","genocide","radicalis","extremist"] },
];
function moderateContent(text) {
  if (!text) return null;
  const lower = text.toLowerCase();
  for (const cat of MOD_CATEGORIES) {
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) return { label:cat.label, icon:cat.icon, color:cat.color, category:cat.id, matched:kw };
    }
  }
  return null;
}

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  black:"#000000", void:"#050508", deep:"#0A0A12", card:"#0E0E18",
  border:"#1E1E32", borderHi:"#2A2A40",
  pink:"#FF006E", cyan:"#00F5FF", lime:"#ADFF02",
  purple:"#BF00FF", orange:"#FF6B00", gold:"#FFD60A",
  white:"#FFFFFF", offwhite:"#E0E0FF", muted:"#4A4A6A", mutedHi:"#7A7A9A",
};

// ── Three glow tiers — use intentionally ─────────────────────────────────────
// HERO  → rewards, primary CTAs, share confirmation, logo. Demands attention.
// MID   → active UI states, selected items, streak counter. Confirms interaction.
// none  → everything else: labels, tags, chips, card borders, nav. Just color.
const glowHero = (col) => `0 0 20px ${col}, 0 0 45px ${col}45`;
const glowMid  = (col) => `0 0 8px ${col}90, 0 0 16px ${col}30`;
const bf = "'Syne',sans-serif";
const hf = "'Bebas Neue',cursive";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const mockRequests = [
  { id:1, sponsor:"Nike NYC",           avatar:"👟", title:"JUST DO IT STADIUM ROAR",  location:"Madison Square Garden, NYC", reward:250, participants:34,  deadline:"2h 30m", category:"Brand",  script:"Just do it! Just do it! NYC, let's go! 🔥",              accent:C.pink,   status:"open", timeLimit:30, wordLimit:12, participantCap:50,  hashtags:["#JustDoIt","#NikeNYC","#Roaro"], hasToneRef:true, toneRefLabel:"Stadium hype beat", performDate:"2026-03-08", performTime:"19:00" },
  { id:2, sponsor:"BTS Army NYC",       avatar:"💜", title:"ARMY CHANT TIMES SQUARE",  location:"Times Square, NYC",          reward:0,   participants:120, deadline:"6h 00m", category:"Fan",    script:"BTS! BTS! We love you! ARMY forever! 💜",                accent:C.purple, status:"hot",  timeLimit:20, wordLimit:8,  participantCap:200, hashtags:["#BTSArmy","#ArmyNYC","#Roaro"], hasToneRef:false, performDate:"2026-03-05", performTime:"14:30" },
  { id:3, sponsor:"Brooklyn Nets",      avatar:"🏀", title:"BROOKLYN BOUNCE CHEER",    location:"Barclays Center, BK",        reward:500, participants:78,  deadline:"1h 15m", category:"Sports", script:"Brooklyn! Brooklyn! We run this town! Let's go Nets!",    accent:C.cyan,   status:"hot",  timeLimit:45, wordLimit:16, participantCap:100, hashtags:["#BrooklynNets","#BrooklynBounce","#NBAChant","#Roaro"], hasToneRef:true, toneRefLabel:"Arena organ chant rhythm", performDate:"2026-03-06", performTime:"20:00" },
  { id:4, sponsor:"Central Park Events",avatar:"🌿", title:"EARTH DAY CHORUS",         location:"Central Park, NYC",          reward:100, participants:45,  deadline:"3h 00m", category:"Event",  script:"Green is the way! Save our Earth today! 🌍",             accent:C.lime,   status:"open", timeLimit:60, wordLimit:20, participantCap:150, hashtags:["#EarthDay","#CentralPark","#SaveEarth","#Roaro"], hasToneRef:false, performDate:"2026-04-22", performTime:"11:00" },
];

const THEMES = [
  { id:"hype",         label:"🔥 Hype/Rally",    desc:"High energy crowd"          },
  { id:"fan",          label:"💜 Fan Chant",      desc:"Dedicated fandom style"     },
  { id:"sports-rally", label:"🏀 Sports Rally",   desc:"Stadium atmosphere"         },
  { id:"flash-mob",    label:"🎭 Flash Mob",      desc:"Surprise street performance"},
  { id:"street",       label:"🎪 Street Theatre", desc:"Scripted narrative act"     },
  { id:"themed",       label:"🌿 Themed Play",    desc:"Concept-driven performance" },
  { id:"dance",        label:"💃 Dance Routine",  desc:"Choreographed movement"     },
  { id:"silent-disco", label:"🎧 Silent Disco",   desc:"Headphone-synced moves"     },
];

function formatPerformDate(dateStr, timeStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + (timeStr ? 'T' + timeStr : ''));
  const now = new Date();
  const diff = d - now;
  const days = Math.floor(diff / (1000*60*60*24));
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const day = weekdays[d.getDay()];
  const month = months[d.getMonth()];
  const date = d.getDate();
  const hour = d.getHours();
  const min = d.getMinutes();
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  const timeFormatted = timeStr ? ` · ${h12}:${min.toString().padStart(2,'0')} ${ampm}` : '';
  const relative = days === 0 ? 'TODAY' : days === 1 ? 'TOMORROW' : days < 7 ? `IN ${days} DAYS` : `${month.toUpperCase()} ${date}`;
  return { full: `${day}, ${month} ${date}${timeFormatted}`, relative, isPast: diff < 0, daysAway: days };
}

function calcPrice(timeLimit, wordLimit, participantCap, performanceType) {
  const base = 10;
  const minimum = Math.round(base * (timeLimit/30) * (wordLimit/10) * Math.log10(participantCap+1) * (performanceType==="group"?1.5:1));
  return { minimum, suggested: Math.round(minimum * 2.5) };
}

// ─── Components ───────────────────────────────────────────────────────────────

// RewardChip: hero glow — it's a money signal, earns full intensity
function RewardChip({ label, value, accent=C.cyan, isReward=false }) {
  return (
    <div style={{ flex:1, background:C.deep, borderRadius:8, padding:"10px 8px", textAlign:"center", border:`1px solid ${accent}35` }}>
      <div style={{ fontSize:16, fontWeight:900, color:accent, fontFamily:hf, letterSpacing:1, textShadow:isReward?glowHero(accent):"none" }}>{value}</div>
      <div style={{ fontSize:9, color:C.mutedHi, fontWeight:600, textTransform:"uppercase", letterSpacing:2, marginTop:2, fontFamily:bf }}>{label}</div>
    </div>
  );
}

// SectionLabel: color only — it's wayfinding, not a reward signal
function SectionLabel({ children, accent=C.pink }) {
  return <div style={{ fontSize:11, color:accent, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:6, fontFamily:hf }}>{children}</div>;
}

// SponsorLabel: cooler register for sponsor-mode wayfinding
function SponsorLabel({ children, accent=C.cyan }) {
  return <div style={{ fontSize:11, color:accent, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:6, fontFamily:hf }}>{children}</div>;
}

function SliderInput({ label, value, onChange, min, max, step=1, accent=C.cyan, format=(v)=>v, isSponsor=false }) {
  const Lbl = isSponsor ? SponsorLabel : SectionLabel;
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
        <Lbl accent={accent}>{label}</Lbl>
        {/* Value display: color only, no glow — it's information, not a CTA */}
        <div style={{ fontSize:16, fontWeight:900, color:accent, fontFamily:hf }}>{format(value)}</div>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}
        style={{ width:"100%", accentColor:accent, cursor:"pointer", height:4 }}/>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:9, color:C.muted, fontFamily:bf, marginTop:3 }}>
        <span>{format(min)}</span><span>{format(max)}</span>
      </div>
    </div>
  );
}

function ViolationBanner({ v }) {
  const tips = {
    violence:"Remove threatening language — even in a chant context.",
    hate:"Slurs are not permitted under any framing.",
    sexual:"Keep content family-friendly and performance-focused.",
    political:"Roaro stays neutral — remove political messaging.",
    religious:"Avoid religious references that could be divisive.",
    harassment:"Targeted personal attacks are not allowed.",
    extremist:"This content is blocked under all circumstances.",
  };
  return (
    <div style={{ background:`${v.color}10`, border:`1px solid ${v.color}45`, borderRadius:10, padding:"12px 14px", display:"flex", gap:10, alignItems:"flex-start" }}>
      <span style={{ fontSize:18 }}>{v.icon}</span>
      <div>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
          <div style={{ fontSize:11, fontWeight:700, color:v.color, letterSpacing:2, textTransform:"uppercase", fontFamily:hf }}>{v.label}</div>
          <div style={{ background:`${v.color}20`, border:`1px solid ${v.color}40`, borderRadius:4, padding:'1px 6px', fontSize:8, color:v.color, fontFamily:hf, letterSpacing:1 }}>{v.category?.toUpperCase()}</div>
        </div>
        <div style={{ fontSize:10, color:C.mutedHi, fontFamily:bf, lineHeight:1.5 }}>{tips[v.category]||"This content violates Roaro's platform policies."}</div>
        <div style={{ fontSize:9, color:v.color, fontFamily:bf, marginTop:4, opacity:0.7 }}>Flagged: "{v.matched}"</div>
      </div>
    </div>
  );
}

// ─── Primary CTA — hero glow, full attention ──────────────────────────────────
function HeroCTA({ children, onClick, gradient, color=C.white, disabled=false }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ width:"100%", background:disabled?C.deep:gradient, border:disabled?`1px solid ${C.border}`:"none", borderRadius:12, padding:"15px", color:disabled?C.muted:color, fontWeight:900, fontSize:16, letterSpacing:3, textTransform:"uppercase", fontFamily:hf, cursor:disabled?"not-allowed":"pointer", boxShadow:disabled?"none":glowHero(C.pink), opacity:disabled?0.45:1 }}>
      {children}
    </button>
  );
}

// ─── Secondary CTA — no glow, just structure ─────────────────────────────────
function BackBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{ flex:1, background:"transparent", border:`1px solid ${C.border}`, borderRadius:12, padding:"13px", color:C.mutedHi, fontWeight:700, fontSize:13, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer" }}>← BACK</button>
  );
}


// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function RoaroApp() {
  const [activeTab, setActiveTab]   = useState(0);
  const [selected, setSelected]     = useState(null);
  const [filter, setFilter]         = useState(0);
  const [joined, setJoined]         = useState([]);
  const [recording, setRecording]   = useState(false);
  const [recorded, setRecorded]     = useState(false);
  const [shared, setShared]         = useState(false);
  const [postStep, setPostStep]     = useState(1);
  const [postViolation, setPostViolation] = useState(null);
  const [postData, setPostData]     = useState({ title:"", location:"", city:"", venue:"", script:"", reward:"", category:0, performanceType:"individual", theme:"hype", timeLimit:30, wordLimit:15, participantCap:50, aiThreshold:70, hashtags:[], toneRef:null, toneRefName:"", performDate:"", performTime:"", venueType:"venue", targetAgeMin:18, targetAgeMax:60, targetGender:"any", targetCountry:"any", targetAvailability:"any" });
  const [drops, setDrops]           = useState([]);

  // ── Auth state ──────────────────────────────────────────────────────────────
  const [authUser, setAuthUser]       = useState(null);   // Supabase auth user
  const [authLoading, setAuthLoading] = useState(true);   // checking session on load
  const [dbUser, setDbUser]           = useState(null);   // public.users row
  const [saving, setSaving]           = useState(false);  // onboarding save in progress
  const [saveError, setSaveError]     = useState(null);   // save error message

  // ── AI Script Assist (sponsor) ──
  const [aiAssistMode, setAiAssistMode]     = useState(null);  // null | 'title' | 'script'
  const [aiAssistLoading, setAiAssistLoading] = useState(false);
  const [aiAssistResults, setAiAssistResults] = useState([]);
  const [aiAssistError, setAiAssistError]     = useState(null);
  const [aiAssistPrompt, setAiAssistPrompt]   = useState('');

  // ── Tone ref audio playback ──
  const [toneIsPlaying, setToneIsPlaying]     = useState(false);
  const toneAudioRef = useRef(null);
  const [streakDay]                 = useState(7);
  const [feedView, setFeedView]       = useState('list');     // 'list' | 'map'
  const [notif, setNotif]             = useState(null);       // floating toast
  const [pendingApproval, setPendingApproval] = useState(false);
  const [gpsState, setGpsState]       = useState('idle');   // idle|locating|approaching|verified|mismatch
  const [gpsDistance, setGpsDistance] = useState(null);     // metres from venue
  const [gpsHeading, setGpsHeading]   = useState('N');      // compass direction string
  const [gpsMoveTimer, setGpsMoveTimer] = useState(null);   // interval ref for movement sim
  const [analysing, setAnalysing]     = useState(false);    // AI scoring in progress
  const [analyseStep, setAnalyseStep] = useState(0);        // which metric being scanned
  const [aiScores, setAiScores]       = useState(null);     // { face, voice, energy, script, overall }
  const [autoResult, setAutoResult]   = useState(null);     // 'approved' | 'manual'
  const [aiError, setAiError]         = useState(null);     // backend error message
  const [shareScreen, setShareScreen]  = useState(false);   // show social share composer
  const [perfHashtags, setPerfHashtags]= useState([]);      // performer's own hashtags
  const [hashInput, setHashInput]      = useState('');      // hashtag input buffer
  const [sharePlatforms, setSharePlatforms] = useState([]); // selected platforms
  const [shareConfirmed, setShareConfirmed] = useState(false);
  const [bankLinked, setBankLinked]   = useState(false);
  const [sponsorTab, setSponsorTab]   = useState('overview'); // 'overview' | 'submissions'
  const [submissions, setSubmissions] = useState([
    { id:1, performer:"ChantMaster Jay",  avatar:"🎤", drop:"BROOKLYN BOUNCE CHEER",    time:"2m ago",  status:"pending",  scores:{ face:88, voice:91, energy:85, script:90, overall:89 }, gps:"✅ 0.1km" },
    { id:2, performer:"NYCVibeQueen",     avatar:"💜", drop:"BROOKLYN BOUNCE CHEER",    time:"5m ago",  status:"pending",  scores:{ face:62, voice:74, energy:70, script:65, overall:68 }, gps:"⚠️ 1.2km" },
    { id:3, performer:"HypeKing90",       avatar:"🔥", drop:"JUST DO IT STADIUM ROAR",  time:"12m ago", status:"approved", scores:{ face:95, voice:88, energy:97, script:92, overall:93 }, gps:"✅ 0.05km" },
    { id:4, performer:"StreetStar_K",     avatar:"🎭", drop:"EARTH DAY CHORUS",          time:"18m ago", status:"rejected", scores:{ face:45, voice:52, energy:40, script:58, overall:49 }, gps:"⚠️ 3.4km" },
    { id:5, performer:"BeatDropBenny",    avatar:"⚡", drop:"ARMY CHANT TIMES SQUARE",   time:"24m ago", status:"pending",  scores:{ face:78, voice:83, energy:76, script:80, overall:79 }, gps:"✅ 0.3km" },
  ]);
  const PLATFORM_FEE = 0.15;

  // ── Onboarding state ────────────────────────────────────────────────────────
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [obStep, setObStep]           = useState(0);
  const [userRole, setUserRole]       = useState(null);
  const [obCity, setObCity]           = useState('');
  const [obThemes, setObThemes]       = useState([]);
  const [obIndustry, setObIndustry]   = useState(null);
  const [obName, setObName]           = useState('');
  const [obAvatar, setObAvatar]       = useState('🎤');
  const [obLogo,   setObLogo]         = useState(null);   // base64 data URL for sponsor logo
  const [obPhoto,  setObPhoto]        = useState(null);   // base64 data URL for performer photo
  const [obMic, setObMic]             = useState(false);
  const [obLoc, setObLoc]             = useState(false);
  const [obSplashDone, setObSplashDone] = useState(false);

  // ── Performer extended profile ──
  const [obState, setObState]         = useState('');
  const [obCountry, setObCountry]     = useState('');
  const [obAge, setObAge]             = useState('');
  const [obGender, setObGender]       = useState('');
  const [obAvailability, setObAvailability] = useState('both'); // 'remote'|'venue'|'both'
  const [obHandle, setObHandle]       = useState('');
  const [obHandleError, setObHandleError] = useState('');
  const [obRoaroId]                   = useState(()=> String(Math.floor(10000 + Math.random()*90000)));

  // ── Social Links (performer onboarding) ──
  const [obSocials, setObSocials]     = useState({ instagram:'', tiktok:'', twitter:'', youtube:'' });

  // ── Device Verification (performer) ──
  const [deviceVerified, setDeviceVerified] = useState(false);
  const [deviceStep, setDeviceStep]   = useState(0); // 0=idle, 1=scanning, 2=done
  const [deviceFingerprint, setDeviceFingerprint] = useState(null);

  // ── Sponsor Verification ──
  const [sponsorVerifyStep, setSponsorVerifyStep] = useState(0); // 0=form, 1=submitting, 2=done
  const [sponsorVerifyEmail, setSponsorVerifyEmail] = useState('');
  const [sponsorVerifyDoc, setSponsorVerifyDoc] = useState(null);
  const [sponsorVerifyStatus, setSponsorVerifyStatus] = useState('unverified'); // 'unverified' | 'pending' | 'verified'

  // ── Performer-side content moderation ──
  const [perfHashViolation, setPerfHashViolation] = useState(null);

  const OB_CITIES = [
    { id:'nyc',     label:'NEW YORK',     flag:'🇺🇸', active:247, accent:C.pink   },
    { id:'la',      label:'LOS ANGELES',  flag:'🇺🇸', active:183, accent:C.cyan   },
    { id:'chicago', label:'CHICAGO',      flag:'🇺🇸', active:142, accent:C.gold   },
    { id:'miami',   label:'MIAMI',        flag:'🇺🇸', active:98,  accent:C.lime   },
    { id:'london',  label:'LONDON',       flag:'🇬🇧', active:312, accent:C.purple },
    { id:'toronto', label:'TORONTO',      flag:'🇨🇦', active:167, accent:C.orange },
    { id:'sydney',  label:'SYDNEY',       flag:'🇦🇺', active:89,  accent:C.cyan   },
    { id:'paris',   label:'PARIS',        flag:'🇫🇷', active:201, accent:C.pink   },
  ];
  const OB_THEMES_ALL = [
    {id:'hype',label:'🔥 HYPE/RALLY'},{id:'fan',label:'💜 FAN CHANT'},
    {id:'sports-rally',label:'🏀 SPORTS RALLY'},{id:'flash-mob',label:'🎭 FLASH MOB'},
    {id:'dance',label:'💃 DANCE'},{id:'street',label:'🎪 STREET THEATRE'},
    {id:'disco',label:'🎧 SILENT DISCO'},{id:'themed',label:'🌿 THEMED PLAY'},
  ];
  const OB_INDUSTRIES = [
    { id:'brand',  label:'🏷️ BRAND',        desc:'Nike, Adidas, etc.'   },
    { id:'sports', label:'🏆 SPORTS',        desc:'Teams & leagues'       },
    { id:'event',  label:'🎪 EVENTS',        desc:'Concerts & festivals'  },
    { id:'fan',    label:'💜 FAN/COMMUNITY', desc:'Fandoms & collectives' },
    { id:'media',  label:'📺 MEDIA',         desc:'Studios & content co.' },
  ];
  const OB_AVATARS         = ['🎤','🎭','🎪','💃','🏆','🔥','⚡','💜','👑','🦁','🐉','🌟'];
  const OB_SPONSOR_AVATARS = ['💼','🏢','📣','🎯','🚀','💎','⚡','🏆'];

  const obNext = () => {
    // Performer: 0→1→2→3→4→5(socials)→6(permissions)→7(device)→8(reveal)
    // Sponsor:   0→1→2→3→4→5(brand verify)→8(reveal)
    if (userRole==='performer' && obStep===7) { setObStep(8); return; }
    if (userRole==='sponsor'  && obStep===5) { setObStep(8); return; }
    setObStep(s=>s+1);
  };
  const obFinish  = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      // 1. Update public.users row with role + name
      const { error: userErr } = await supabase
        .from('users')
        .update({ role: userRole, name: obName, avatar: obAvatar || '🎤' })
        .eq('auth_id', authUser.id);
      if (userErr) throw userErr;

      // 2. Get our users.id
      const { data: userRow } = await supabase
        .from('users')
        .select('id')
        .eq('auth_id', authUser.id)
        .single();
      const userId = userRow.id;

      if (userRole === 'performer') {
        // 3a. Insert performer profile
        const { error: perfErr } = await supabase
          .from('performer_profiles')
          .upsert({
            user_id: userId,
            handle: obHandle.toLowerCase(),
            roaro_id: obRoaroId,
            city: obCity,
            state: obState,
            country: obCountry,
            age: Number(obAge),
            gender: obGender,
            availability: obAvailability,
            instagram: obSocials.instagram || null,
            tiktok: obSocials.tiktok || null,
            twitter: obSocials.twitter || null,
            youtube: obSocials.youtube || null,
          }, { onConflict: 'user_id' });
        if (perfErr) throw perfErr;
      } else {
        // 3b. Insert sponsor profile
        const { error: spErr } = await supabase
          .from('sponsor_profiles')
          .upsert({
            user_id: userId,
            company_name: obName,
            industry: obIndustry,
          }, { onConflict: 'user_id' });
        if (spErr) throw spErr;
      }

      // 4. Load drops and enter app
      await loadDrops();
      setIsOnboarded(true);
      if (userRole === 'sponsor') setActiveTab(1);
      setTimeout(() => setNotif({
        icon: userRole === 'sponsor' ? '📣' : '🔥',
        title: userRole === 'sponsor' ? 'READY TO CREATE' : 'DROP NEAR YOU',
        body: userRole === 'sponsor'
          ? 'Your first drop is waiting. Set it live now.'
          : 'Nike NYC just posted a $250 chant at MSG — 48 spots left!',
      }), 2000);
    } catch (e) {
      console.error('obFinish error', e);
      setSaveError('Could not save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  const checkMod  = (data) => { const r = moderateContent(`${data.title} ${data.script}`); setPostViolation(r); return r; };
  const handleJoin = async (dropId) => {
    if (joined.includes(dropId)) return;
    setJoined(p => [...p, dropId]);
    if (dbUser) {
      await supabase.from('drop_joins').upsert(
        { drop_id: dropId, performer_id: dbUser.id },
        { onConflict: 'drop_id,performer_id' }
      );
    }
  };

  // ── AI Assist: generate title or script suggestions ──
  const runAiAssist = async (mode) => {
    setAiAssistLoading(true);
    setAiAssistResults([]);
    setAiAssistError(null);
    const cats = ["Brand","Sports","Fan","Event"];
    const themeLbl = THEMES.find(t=>t.id===postData.theme)?.label || postData.theme;
    const context = [
      postData.city && `City: ${postData.city}`,
      postData.venue && `Venue: ${postData.venue}`,
      cats[postData.category] && `Category: ${cats[postData.category]}`,
      `Theme: ${themeLbl}`,
      `Performance type: ${postData.performanceType}`,
      obName && `Brand/Sponsor: ${obName}`,
      aiAssistPrompt.trim() && `User direction: ${aiAssistPrompt.trim()}`,
      mode==='script' && postData.title && `Title: ${postData.title}`,
      mode==='script' && `Word limit: ${postData.wordLimit} words`,
    ].filter(Boolean).join('\n');

    const prompt = mode === 'title'
      ? `Generate 4 punchy chant TITLES for a crowd performance event. Each title must be short (3-6 words), uppercase, high-energy, and memorable. Think stadium roars, flash mobs, brand hype.

Context:
${context}

Return ONLY a JSON array of 4 strings: ["TITLE ONE","TITLE TWO","TITLE THREE","TITLE FOUR"]`
      : `Generate 3 crowd chant SCRIPTS for a live performance. Each must be ${postData.wordLimit} words or less, rhythmic, easy to shout in unison, high-energy, and include 1-2 emojis. No slurs, no political, no religious content.

Context:
${context}

Return ONLY a JSON array of 3 strings: ["script one","script two","script three"]`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens:400,
          system:'You are a creative chant writer for Roaro, a crowd performance platform, a crowd performance platform. Return ONLY raw JSON — no markdown, no explanation, no backticks.',
          messages:[{role:'user',content:prompt}]
        })
      });
      const data = await res.json();
      const raw = data.content?.find(b=>b.type==='text')?.text||'';
      const clean = raw.replace(/```json|```/g,'').trim();
      const parsed = JSON.parse(clean);
      setAiAssistResults(Array.isArray(parsed)?parsed:[]);
    } catch(err) {
      // Fallback mock results
      if (mode==='title') {
        setAiAssistResults([
          `${(obName||'NYC').toUpperCase()} THUNDER ROAR`,
          `${(postData.city||'BROOKLYN').toUpperCase()} HYPE WAVE`,
          `CROWD GOES WILD ${(cats[postData.category]||'').toUpperCase()}`,
          `LET THE STREETS SPEAK`
        ]);
      } else {
        setAiAssistResults([
          `${obName||'We'} run this city! Let's go! Let's go! 🔥`,
          `Louder! Louder! ${postData.city||'NYC'} make some noise! 🏟️`,
          `One voice! One crew! ${obName||'We'} coming through! ⚡`
        ]);
      }
      setAiAssistError('Generated offline — API unavailable');
    } finally {
      setAiAssistLoading(false);
    }
  };

  // ── Dynamic onboarding progress ──
  const obProg = (() => {
    const isP = userRole === 'performer';
    const total = isP ? 6 : 5;
    const dotMap = isP
      ? {1:0, 2:1, 3:1, 4:2, 5:3, 6:4, 7:5}
      : {1:0, 2:1, 3:1, 4:2, 5:3};
    const stepLabel = isP
      ? {1:[1,6], 2:[2,6], 3:[2,6], 4:[3,6], 5:[4,6], 6:[5,6], 7:[6,6]}
      : {1:[1,5], 2:[2,5], 3:[2,5], 4:[3,5], 5:[4,5]};
    return { total, cur: dotMap[obStep] ?? 0, label: stepLabel[obStep] || [1,5] };
  })();

  const isSponsor = userRole === 'sponsor';
  const pricing   = calcPrice(postData.timeLimit, postData.wordLimit, postData.participantCap, postData.performanceType);
  const filters_feed = ["ALL","SPORTS","BRAND","FAN","EVENT"];
  const filteredRequests = (() => {
    let base = filter===0 ? drops : drops.filter(r=>r.category.toUpperCase()===filters_feed[filter]);
    if (obThemes.length>0) base=[...base].sort((a,b)=>(obThemes.includes(b.theme)?1:0)-(obThemes.includes(a.theme)?1:0));
    return base;
  })();

  // Sponsor palette — authority, structure, trust
  const SP = { primary:C.cyan, secondary:C.gold, gradient:`linear-gradient(135deg,${C.cyan},#0088CC)` };

  const inp = (key, placeholder) => (
    <input value={postData[key]} onChange={e=>{ const d={...postData,[key]:e.target.value}; setPostData(d); if(key==="title"||key==="script") checkMod(d); }} placeholder={placeholder}
      style={{ width:"100%", background:C.deep, border:`1px solid ${postViolation&&(key==="title"||key==="script")?postViolation.color:C.borderHi}`, borderRadius:10, padding:"12px 14px", color:C.white, fontSize:14, fontFamily:bf, outline:"none", transition:"border 0.2s" }}/>
  );
  const spInp = (key, placeholder) => (
    <input value={postData[key]} onChange={e=>{ const d={...postData,[key]:e.target.value}; setPostData(d); if(key==="title"||key==="script") checkMod(d); }} placeholder={placeholder}
      style={{ width:"100%", background:C.deep, border:`1px solid ${postViolation&&(key==="title"||key==="script")?postViolation.color:`${C.cyan}30`}`, borderRadius:10, padding:"12px 14px", color:C.white, fontSize:14, fontFamily:bf, outline:"none", transition:"border 0.2s" }}/>
  );

  // ── Auth: check session on load + listen for changes ──────────────────────
  useEffect(() => {
    // Check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthUser(session?.user ?? null);
      if (session?.user) loadUserProfile(session.user);
      else setAuthLoading(false);
    });
    // Listen for login/logout
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
      if (session?.user) loadUserProfile(session.user);
      else { setAuthLoading(false); setDbUser(null); setIsOnboarded(false); }
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Load user profile from DB after login ──────────────────────────────────
  const loadUserProfile = async (authU) => {
    try {
      const { data: user } = await supabase
        .from('users')
        .select('*, performer_profiles(*), sponsor_profiles(*)')
        .eq('auth_id', authU.id)
        .maybeSingle();

      if (user && user.role) {
        setDbUser(user);
        setUserRole(user.role);
        // Restore performer profile into local state
        if (user.role === 'performer' && user.performer_profiles) {
          const p = user.performer_profiles;
          setObName(user.name || '');
          setObHandle(p.handle || '');
          setObCity(p.city || '');
          setObState(p.state || '');
          setObCountry(p.country || '');
          setObAge(p.age || '');
          setObGender(p.gender || '');
          setObAvailability(p.availability || 'both');
          setObSocials({ instagram: p.instagram||'', tiktok: p.tiktok||'', twitter: p.twitter||'', youtube: p.youtube||'' });
          setBankLinked(!!p.stripe_account_id);
        }
        // Restore sponsor profile into local state
        if (user.role === 'sponsor' && user.sponsor_profiles) {
          const s = user.sponsor_profiles;
          setObName(user.name || '');
          setSponsorVerifyStatus(s.verify_status || 'unverified');
        }
        setIsOnboarded(true);
        loadDrops();
      } else {
        // User exists in auth but hasn't finished onboarding
        setIsOnboarded(false);
      }
    } catch (e) {
      console.error('loadUserProfile error', e);
    } finally {
      setAuthLoading(false);
    }
  };

  // ── Load open drops from DB ─────────────────────────────────────────────────
  const loadDrops = async () => {
    const { data, error } = await supabase
      .from('drops')
      .select(`*, sponsor:users(name, avatar)`)
      .in('status', ['open', 'hot'])
      .order('created_at', { ascending: false });
    if (!error && data) {
      // Map DB rows to the shape the UI expects
      const cats = ["Brand","Sports","Fan","Event"];
      const accentMap = { Brand:C.pink, Sports:C.cyan, Fan:C.purple, Event:C.lime };
      setDrops(data.map(d => ({
        id: d.id,
        sponsor: d.sponsor?.name || 'Unknown',
        avatar: d.sponsor?.avatar || '📣',
        title: d.title,
        location: d.location || `${d.venue || ''}, ${d.city || ''}`,
        reward: Number(d.reward) || 0,
        participants: d.participants || 0,
        deadline: d.perform_date ? formatPerformDate(d.perform_date, d.perform_time)?.relative || 'OPEN' : '24h 00m',
        category: d.category || 'Brand',
        script: d.script || '',
        accent: accentMap[d.category] || C.pink,
        status: d.status || 'open',
        timeLimit: d.time_limit,
        wordLimit: d.word_limit,
        participantCap: d.participant_cap,
        hashtags: d.hashtags || ['#Roaro'],
        hasToneRef: !!d.tone_ref_url,
        toneRefLabel: d.tone_ref_label || null,
        performDate: d.perform_date || null,
        performTime: d.perform_time || null,
        theme: d.theme || 'hype',
        performanceType: d.performance_type || 'individual',
        aiThreshold: d.ai_threshold || 70,
        venueType: d.venue_type || 'venue',
        _dbId: d.id,
      })));
    }
  };

  // ── Google sign-in ──────────────────────────────────────────────────────────
  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href },
    });
  };

  // ── Sign out ────────────────────────────────────────────────────────────────
  const signOut = async () => {
    await supabase.auth.signOut();
    setIsOnboarded(false);
    setUserRole(null);
    setDbUser(null);
    setDrops([]);
  };


  useEffect(() => {
    if (activeTab !== 2 || joined.length === 0 || recorded || gpsState !== 'idle') return;
    const HEADINGS = ['N','NE','E','SE','S','SW','W','NW'];
    setGpsState('locating');
    const locTimer = setTimeout(() => {
      // 70% chance performer is approaching (far), 30% already nearby
      const startDist = Math.random() < 0.3
        ? Math.floor(Math.random() * 350) + 60      // already close
        : Math.floor(Math.random() * 2200) + 600;   // needs to walk
      const startHeading = HEADINGS[Math.floor(Math.random() * HEADINGS.length)];
      setGpsDistance(startDist);
      setGpsHeading(startHeading);
      if (startDist <= 500) {
        setGpsState('verified');
      } else {
        setGpsState('approaching');
        let dist = startDist;
        let hi = HEADINGS.indexOf(startHeading);
        const moveInterval = setInterval(() => {
          dist = Math.max(0, dist - Math.floor(Math.random() * 120 + 60));
          // slowly adjust heading as they approach
          if (Math.random() > 0.6) hi = (hi + (Math.random()>0.5?1:-1) + 8) % 8;
          setGpsDistance(dist);
          setGpsHeading(HEADINGS[hi]);
          if (dist <= 500) {
            setGpsState(dist <= 500 ? 'verified' : 'mismatch');
            clearInterval(moveInterval);
          }
        }, 1600);
        setGpsMoveTimer(moveInterval);
      }
    }, 1500);
    return () => { clearTimeout(locTimer); };
  }, [activeTab, joined.length, recorded]);

  // cleanup movement interval on unmount / tab change
  useEffect(() => {
    if (activeTab !== 2 && gpsMoveTimer) {
      clearInterval(gpsMoveTimer);
      setGpsMoveTimer(null);
    }
  }, [activeTab]);

  // reset GPS when starting fresh (new drop)
  useEffect(() => {
    if (activeTab === 2 && !recorded && gpsState !== 'idle') return; // already running
  }, []);

  // ── Auto-run AI analysis immediately after recording ends ─────────────────
  useEffect(() => {
    if (!recorded || analysing || aiScores || shared) return;
    const req = drops.find(r => r.id === joined[joined.length - 1]);
    if (!req) return;

    setAnalysing(true);
    setAnalyseStep(0);
    setAiError(null);

    // animate scan steps regardless of API timing
    [0,1,2,3,4].forEach((s,i) => setTimeout(() => setAnalyseStep(s + 1), (i + 1) * 550));

    // real Anthropic API call
    (async () => {
      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 200,
            system: 'You are a performance analysis AI for Roaro, a crowd chant platform. Analyze the described performance and return ONLY a raw JSON object — no markdown, no explanation, no backticks.',
            messages: [{
              role: 'user',
              content: `Analyze this crowd chant performance submission and return realistic quality scores (60–98 range, varied, not all the same).

Drop title: "${req.title}"
Script: "${req.script}"
Theme: ${req.category}
Performance type: individual
Time limit: ${req.timeLimit}s

Return ONLY this JSON:
{"face": <int>, "voice": <int>, "energy": <int>, "script": <int>}`
            }]
          })
        });
        const data = await res.json();
        const raw = data.content?.find(b => b.type === 'text')?.text || '';
        const clean = raw.replace(/```json|```/g,'').trim();
        const parsed = JSON.parse(clean);
        const { face, voice, energy, script: sc } = parsed;
        const overall = Math.round(face*0.25 + voice*0.3 + energy*0.25 + sc*0.2);
        // wait for animation to finish before revealing
        setTimeout(() => {
          setAiScores({ face, voice, energy, script: sc, overall });
          setAnalysing(false);
        }, Math.max(0, 2800 - (Date.now() % 2800)));
      } catch(err) {
        setTimeout(() => {
          // graceful fallback with deterministic mock on API failure
          const face   = Math.floor(Math.random()*28)+66;
          const voice  = Math.floor(Math.random()*26)+68;
          const energy = Math.floor(Math.random()*30)+62;
          const sc     = Math.floor(Math.random()*24)+70;
          const overall = Math.round(face*0.25 + voice*0.3 + energy*0.25 + sc*0.2);
          setAiScores({ face, voice, energy, script: sc, overall });
          setAnalysing(false);
          setAiError('Analysed offline — API unavailable');
        }, 2800);
      }
    })();
  }, [recorded]);


  return (
    <div style={{ fontFamily:hf, background:"#020204", minHeight:"100vh", display:"flex", justifyContent:"center", alignItems:"center", padding:20 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Syne:wght@400;600;700;800&display=swap');
        *{box-sizing:border-box;}
        ::-webkit-scrollbar{width:2px;} ::-webkit-scrollbar-thumb{background:${C.pink}40;border-radius:4px;}
        .hov{transition:transform 0.15s;cursor:pointer;} .hov:hover{transform:translateY(-2px);}
        .fade-in{animation:fadeIn 0.28s ease;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}

        /* pulse-pink: only on the primary Accept CTA — one pulsing element per screen */
        @keyframes pulsePink{0%,100%{box-shadow:${glowHero(C.pink)};}50%{box-shadow:0 0 30px ${C.pink}, 0 0 70px ${C.pink}50;}}
        .pulse-pink{animation:pulsePink 2s ease-in-out infinite;}

        @keyframes blink{0%,100%{opacity:1;}50%{opacity:0.15;}}
        .blink{animation:blink 1s infinite;}

        /* neonFlicker: logo only — signature moment, nowhere else */
        @keyframes neonFlicker{0%,19%,21%,23%,25%,54%,56%,100%{opacity:1;}20%,24%,55%{opacity:0.35;}}
        .logo-flicker{animation:neonFlicker 5s linear infinite;}

        @keyframes scanDown{0%{top:-5%;}100%{top:105%;}}
        @keyframes obSlideUp{from{opacity:0;transform:translateY(30px);}to{opacity:1;transform:translateY(0);}}
        @keyframes splashLogo{0%{letter-spacing:20px;opacity:0;}60%{opacity:1;}100%{letter-spacing:4px;opacity:1;}}
        @keyframes splashSub{0%,40%{opacity:0;}100%{opacity:1;}}
        @keyframes splashBtn{0%,60%{opacity:0;transform:scale(0.85);}100%{opacity:1;transform:scale(1);}}
        @keyframes revealPulse{0%,100%{box-shadow:0 0 24px ${C.gold}60;}50%{box-shadow:0 0 50px ${C.gold}AA,0 0 90px ${C.gold}30;}}
        @keyframes barPulse{0%{height:4px;}100%{height:16px;}}
        .ob-up{animation:obSlideUp 0.35s cubic-bezier(.22,.68,0,1.15);}
        .splash-logo{animation:splashLogo 1.1s cubic-bezier(.22,.68,0,1.1) forwards;}
        .splash-sub{animation:splashSub 1.6s ease forwards;}
        .splash-btn{animation:splashBtn 1.8s ease forwards;}
        .reveal-pulse{animation:revealPulse 2.4s ease-in-out infinite;}
        .scanlines::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px);pointer-events:none;border-radius:inherit;}
        input,textarea{outline:none;} input::placeholder,textarea::placeholder{color:${C.muted};} button{cursor:pointer;}
        input[type=range]{-webkit-appearance:none;height:4px;border-radius:2px;background:${C.border};}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;cursor:pointer;}
      `}</style>

      {/* ── Phone Shell ── */}
      <div style={{ width:390, height:844, background:C.void, borderRadius:44, border:`1px solid ${C.pink}25`, boxShadow:`0 0 0 1px ${C.cyan}08, 0 40px 120px rgba(0,0,0,0.98)`, overflow:"hidden", display:"flex", flexDirection:"column", position:"relative" }}>

        {/* ── Auth Loading Screen ── */}
        {authLoading && (
          <div style={{ position:'absolute', inset:0, background:C.void, zIndex:200, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
            <div style={{ fontSize:36, letterSpacing:4, fontFamily:hf, color:C.white }}>
              <span style={{ color:C.white }}>ROA</span><span style={{ color:C.pink, textShadow:glowHero(C.pink) }}>RO</span>
            </div>
            <div className="blink" style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:4 }}>LOADING...</div>
          </div>
        )}

        {/* ── Google Login Screen ── */}
        {!authLoading && !authUser && (
          <div style={{ position:'absolute', inset:0, background:C.void, zIndex:190, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:32 }}>
            {/* Logo */}
            <div style={{ marginBottom:32, textAlign:'center' }}>
              <svg width="64" height="40" viewBox="0 0 120 75" style={{ marginBottom:12 }}>
                <rect x="8" y="28" width="10" height="20" rx="5" fill={C.pink} opacity="0.7"/>
                <rect x="22" y="18" width="10" height="30" rx="5" fill={C.pink} opacity="0.85"/>
                <rect x="36" y="10" width="10" height="38" rx="5" fill={C.pink}/>
                <circle cx="60" cy="29" r="8" fill={C.white}/>
                <rect x="84" y="10" width="10" height="38" rx="5" fill={C.cyan}/>
                <rect x="98" y="18" width="10" height="30" rx="5" fill={C.cyan} opacity="0.85"/>
                <rect x="112" y="28" width="10" height="20" rx="5" fill={C.cyan} opacity="0.7"/>
              </svg>
              <div style={{ fontSize:42, letterSpacing:4, fontFamily:hf, color:C.white, lineHeight:1 }}>
                <span>ROA</span><span style={{ color:C.pink, textShadow:glowHero(C.pink) }}>RO</span>
              </div>
              <div style={{ fontSize:10, color:C.muted, fontFamily:hf, letterSpacing:4, marginTop:6 }}>MAKE THE CROWD ROAR</div>
            </div>
            {/* Sign in button */}
            <button onClick={signInWithGoogle}
              style={{ width:'100%', background:C.white, border:'none', borderRadius:14, padding:'14px 20px', display:'flex', alignItems:'center', justifyContent:'center', gap:12, cursor:'pointer', boxShadow:`0 4px 24px rgba(0,0,0,0.4)`, marginBottom:16 }}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span style={{ fontSize:14, fontWeight:700, color:'#1a1a1a', fontFamily:bf, letterSpacing:1 }}>Continue with Google</span>
            </button>
            <div style={{ fontSize:9, color:C.muted, fontFamily:bf, textAlign:'center', lineHeight:1.6 }}>
              By continuing you agree to Roaro's Terms of Service and Privacy Policy
            </div>
          </div>
        )}

        {/* ── Notification Toast ── */}
      {notif && (
        <div className="fade-in" style={{ position:'absolute', top:62, left:14, right:14, zIndex:50, background:C.card, border:`1px solid ${C.pink}55`, borderRadius:12, padding:'11px 14px', display:'flex', gap:10, alignItems:'center', boxShadow:glowMid(C.pink) }}>
          <span style={{ fontSize:20 }}>{notif.icon}</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11, color:C.pink, fontFamily:hf, letterSpacing:2 }}>{notif.title}</div>
            <div style={{ fontSize:10, color:C.mutedHi, fontFamily:bf, marginTop:2 }}>{notif.body}</div>
          </div>
          <button onClick={()=>setNotif(null)} style={{ background:'none', border:'none', color:C.muted, fontSize:18, cursor:'pointer', padding:0, lineHeight:1 }}>✕</button>
        </div>
      )}

      {/* ══════════════ ONBOARDING ══════════════ */}
        {!isOnboarded && (() => {
          const obBtn = (label, onClick, accent=C.pink, disabled=false) => (
            <button onClick={onClick} disabled={disabled} style={{ width:'100%', background:disabled?C.deep:`linear-gradient(135deg,${accent},${accent===C.gold?C.orange:accent===C.cyan?'#0088CC':C.purple})`, border:disabled?`1px solid ${C.border}`:'none', borderRadius:12, padding:'16px', color:disabled?C.muted:accent===C.gold?C.black:C.white, fontWeight:900, fontSize:16, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, opacity:disabled?0.4:1, cursor:disabled?'not-allowed':'pointer', boxShadow:disabled?'none':glowHero(accent) }}>{label}</button>
          );
          const obProgress = (steps, cur) => (
            <div style={{ display:'flex', gap:4, justifyContent:'center', marginBottom:20 }}>
              {Array.from({length:steps}).map((_,i)=>(
                <div key={i} style={{ height:3, flex:1, maxWidth:32, borderRadius:2, background:i<=cur?C.pink:C.border, opacity:i<=cur?1:0.3, transition:'all 0.3s' }}/>
              ))}
            </div>
          );

          // STEP 0 — Splash
          if (obStep===0) return (
            <div style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
              <div style={{ position:'absolute', top:'-5%', left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${C.pink}70,${C.cyan}70,transparent)`, animation:'scanDown 2.4s linear infinite', zIndex:1, pointerEvents:'none' }}/>
              <div style={{ position:'absolute', top:'10%', left:'10%', width:200, height:200, borderRadius:'50%', background:C.pink, filter:'blur(90px)', opacity:0.1 }}/>
              <div style={{ position:'absolute', bottom:'15%', right:'5%', width:180, height:180, borderRadius:'50%', background:C.cyan, filter:'blur(80px)', opacity:0.08 }}/>
              <div style={{ position:'absolute', inset:0, backgroundImage:`linear-gradient(${C.border}18 1px,transparent 1px),linear-gradient(90deg,${C.border}18 1px,transparent 1px)`, backgroundSize:'40px 40px' }}/>
              <div style={{ position:'relative', zIndex:2, textAlign:'center', padding:30 }}>
                {/* Roaro SVG Logo Mark */}
                <div className="splash-logo" style={{ marginBottom:8, display:'flex', flexDirection:'column', alignItems:'center' }}>
                  {/* Sound wave / roar icon */}
                  <svg width="90" height="70" viewBox="0 0 90 70" fill="none" style={{ marginBottom:8, filter:`drop-shadow(0 0 18px ${C.pink})` }}>
                    {/* Center mic/mouth burst */}
                    <ellipse cx="45" cy="35" rx="10" ry="13" fill={C.pink} opacity="0.95"/>
                    {/* Wave bars — left side */}
                    <rect x="28" y="22" width="5" height="26" rx="2.5" fill={C.pink} opacity="0.75"/>
                    <rect x="18" y="16" width="5" height="38" rx="2.5" fill={C.pink} opacity="0.5"/>
                    <rect x="8" y="10" width="5" height="50" rx="2.5" fill={C.pink} opacity="0.25"/>
                    {/* Wave bars — right side */}
                    <rect x="57" y="22" width="5" height="26" rx="2.5" fill={C.cyan} opacity="0.75"/>
                    <rect x="67" y="16" width="5" height="38" rx="2.5" fill={C.cyan} opacity="0.5"/>
                    <rect x="77" y="10" width="5" height="50" rx="2.5" fill={C.cyan} opacity="0.25"/>
                  </svg>
                  {/* Wordmark */}
                  <div className="logo-flicker" style={{ fontSize:76, fontFamily:hf, letterSpacing:6, lineHeight:1, display:'flex', alignItems:'baseline', gap:0 }}>
                    <span style={{ color:C.white, textShadow:glowHero(C.pink) }}>ROA</span>
                    <span style={{ color:C.pink, textShadow:glowHero(C.pink) }}>RO</span>
                  </div>
                </div>
                <div className="splash-sub" style={{ fontSize:12, color:C.mutedHi, letterSpacing:6, textTransform:'uppercase', fontFamily:bf, marginTop:6, marginBottom:40, lineHeight:2 }}>MAKE THE CROWD ROAR</div>
                {!obSplashDone ? (
                  <div className="splash-btn">
                    <button onClick={()=>{ setObSplashDone(true); setTimeout(()=>setObStep(1),200); }} style={{ background:`linear-gradient(135deg,${C.pink},${C.purple})`, border:'none', borderRadius:14, padding:'18px 48px', color:C.white, fontWeight:900, fontSize:18, letterSpacing:4, textTransform:'uppercase', fontFamily:hf, boxShadow:glowHero(C.pink), cursor:'pointer' }}>
                      GET STARTED →
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize:11, color:C.pink, fontFamily:hf, letterSpacing:3 }}>LOADING...</div>
                )}
              </div>
            </div>
          );

          // STEP 1 — Role
          if (obStep===1) return (
            <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', justifyContent:'space-between' }}>
              <div>
                {obProgress(5,0)}
                <div style={{ textAlign:'center', marginBottom:28 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP 1</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf, lineHeight:1.1 }}>WHO ARE<br/>YOU?</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:8, fontFamily:bf }}>This shapes your entire experience.</div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {[['performer','🎤','PERFORMER','I chant, record & earn',C.pink],['sponsor','💼','SPONSOR / ORGANISER','I pay the crowd to say it',C.cyan]].map(([role,icon,label,sub,ac])=>{
                    const sel = userRole===role;
                    return (
                      <button key={role} onClick={()=>setUserRole(role)} style={{ background:sel?`${ac}12`:C.card, border:`2px solid ${sel?ac:C.border}`, borderRadius:16, padding:'20px', textAlign:'left', cursor:'pointer', boxShadow:sel?glowMid(ac):'none', transition:'all 0.2s', display:'flex', alignItems:'center', gap:14 }}>
                        <div style={{ width:54, height:54, borderRadius:14, background:`${ac}15`, border:`1px solid ${ac}35`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26 }}>{icon}</div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:17, color:sel?ac:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>{label}</div>
                          <div style={{ fontSize:11, color:C.muted, fontFamily:bf, marginTop:3 }}>{sub}</div>
                        </div>
                        {sel && <div style={{ width:20, height:20, borderRadius:'50%', background:ac, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:C.black, fontWeight:900 }}>✓</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
              {obBtn('CONTINUE →', ()=>setObStep(2), C.pink, !userRole)}
            </div>
          );

          // STEP 2 — City / Profile
          if (obStep===2) {
            const isSp = userRole==='sponsor';
            const ac2 = isSp ? C.cyan : C.pink;
            if (isSp) return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ textAlign:'center', marginBottom:32 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf, lineHeight:1.1 }}>YOUR CITY</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:8, fontFamily:bf }}>We'll target your drops to the right audience.</div>
                </div>
                <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', gap:10 }}>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none' }}>📍</span>
                    <input autoFocus value={obCity} onChange={e=>setObCity(e.target.value)} placeholder="e.g. New York, London, Mumbai..." maxLength={40}
                      style={{ width:'100%', background:C.card, border:`1.5px solid ${obCity.trim().length>1?ac2:C.border}`, borderRadius:14, padding:'16px 16px 16px 46px', color:C.white, fontSize:15, fontFamily:bf, fontWeight:600, outline:'none', transition:'border 0.2s' }}/>
                  </div>
                  <div style={{ fontSize:10, color:C.muted, fontFamily:bf, textAlign:'center', letterSpacing:1 }}>Any city in the world works ✦</div>
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  <BackBtn onClick={()=>setObStep(1)}/>
                  <div style={{ flex:2 }}>{obBtn('CONTINUE →', ()=>setObStep(3), ac2, obCity.trim().length < 2)}</div>
                </div>
              </div>
            );
            // Performer: full profile step
            const COUNTRIES_LIST = ['Afghanistan','Albania','Algeria','Andorra','Angola','Argentina','Armenia','Australia','Austria','Azerbaijan','Bahrain','Bangladesh','Belarus','Belgium','Belize','Bolivia','Bosnia','Brazil','Bulgaria','Cambodia','Cameroon','Canada','Chile','China','Colombia','Croatia','Cuba','Czech Republic','Denmark','Ecuador','Egypt','Estonia','Ethiopia','Finland','France','Georgia','Germany','Ghana','Greece','Guatemala','Honduras','Hungary','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy','Jamaica','Japan','Jordan','Kazakhstan','Kenya','Kuwait','Latvia','Lebanon','Lithuania','Malaysia','Mexico','Moldova','Morocco','Myanmar','Nepal','Netherlands','New Zealand','Nigeria','Norway','Pakistan','Panama','Peru','Philippines','Poland','Portugal','Qatar','Romania','Russia','Saudi Arabia','Senegal','Serbia','Singapore','Slovakia','South Africa','South Korea','Spain','Sri Lanka','Sweden','Switzerland','Taiwan','Tanzania','Thailand','Tunisia','Turkey','Uganda','Ukraine','United Arab Emirates','United Kingdom','United States','Uruguay','Uzbekistan','Venezuela','Vietnam','Yemen','Zimbabwe'];
            const GENDERS_OB = ['Male','Female','Non-binary','Prefer not to say'];
            const profileReady = obCity.trim().length >= 2 && obCountry && obAge && obGender && obHandle.trim().length >= 3 && !obHandleError;
            return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ marginBottom:20 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8, textAlign:'center' }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:26, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf, lineHeight:1.1, textAlign:'center' }}>YOUR PROFILE</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:6, fontFamily:bf, textAlign:'center' }}>Sponsors use this to find the right performers.</div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:10, flex:1 }}>
                  {/* Identity — handle + Roaro ID */}
                  <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.border}`, display:'flex', flexDirection:'column', gap:8 }}>
                    <div style={{ fontSize:9, color:C.pink, fontFamily:hf, letterSpacing:3 }}>⚡ YOUR IDENTITY</div>
                    <div style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ position:'relative' }}>
                          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:13, color:C.muted, fontFamily:hf, pointerEvents:'none' }}>@</span>
                          <input value={obHandle} onChange={e=>{ const v=e.target.value.replace(/[^a-z0-9_]/gi,'').toLowerCase(); setObHandle(v); setObHandleError(v.length>0&&v.length<3?'Min 3 chars':''); }}
                            placeholder="yourhandle" maxLength={20}
                            style={{ width:'100%', background:C.deep, border:`1.5px solid ${obHandle.length>=3&&!obHandleError?C.pink:obHandleError?C.orange:C.border}`, borderRadius:10, padding:'11px 12px 11px 26px', color:C.white, fontSize:13, fontFamily:bf, outline:'none' }}/>
                        </div>
                        {obHandleError
                          ? <div style={{ fontSize:8, color:C.orange, fontFamily:bf, marginTop:3 }}>⚠️ {obHandleError}</div>
                          : <div style={{ fontSize:8, color:C.muted, fontFamily:bf, marginTop:3 }}>Lowercase, numbers, underscores only</div>
                        }
                      </div>
                      <div style={{ background:C.deep, border:`1px solid ${C.border}`, borderRadius:10, padding:'10px 12px', textAlign:'center', flexShrink:0 }}>
                        <div style={{ fontSize:7, color:C.muted, fontFamily:hf, letterSpacing:2, marginBottom:2 }}>ROARO ID</div>
                        <div style={{ fontSize:15, color:C.cyan, fontFamily:hf, letterSpacing:2 }}>#{obRoaroId}</div>
                      </div>
                    </div>
                  </div>
                  {/* Location group */}
                  <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.border}`, display:'flex', flexDirection:'column', gap:10 }}>
                    <div style={{ fontSize:9, color:C.pink, fontFamily:hf, letterSpacing:3 }}>📍 LOCATION</div>
                    <div style={{ position:'relative' }}>
                      <input value={obCity} onChange={e=>setObCity(e.target.value)} placeholder="City (e.g. Mumbai, London...)" maxLength={40}
                        style={{ width:'100%', background:C.deep, border:`1.5px solid ${obCity.trim().length>1?C.pink:C.border}`, borderRadius:10, padding:'12px 14px', color:C.white, fontSize:13, fontFamily:bf, outline:'none', transition:'border 0.2s' }}/>
                    </div>
                    <input value={obState} onChange={e=>setObState(e.target.value)} placeholder="State / Province (optional)" maxLength={40}
                      style={{ width:'100%', background:C.deep, border:`1px solid ${C.border}`, borderRadius:10, padding:'12px 14px', color:C.white, fontSize:13, fontFamily:bf, outline:'none' }}/>
                    <select value={obCountry} onChange={e=>setObCountry(e.target.value)}
                      style={{ width:'100%', background:C.deep, border:`1.5px solid ${obCountry?C.pink:C.border}`, borderRadius:10, padding:'12px 14px', color:obCountry?C.white:C.muted, fontSize:13, fontFamily:bf, outline:'none', cursor:'pointer' }}>
                      <option value="">Select Country *</option>
                      {COUNTRIES_LIST.map(c=><option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  {/* Demographics */}
                  <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.border}`, display:'flex', flexDirection:'column', gap:10 }}>
                    <div style={{ fontSize:9, color:C.pink, fontFamily:hf, letterSpacing:3 }}>👤 DEMOGRAPHICS</div>
                    <div style={{ display:'flex', gap:8 }}>
                      <input type="number" value={obAge} onChange={e=>setObAge(e.target.value)} placeholder="Age *" min={13} max={100}
                        style={{ flex:1, background:C.deep, border:`1.5px solid ${obAge?C.pink:C.border}`, borderRadius:10, padding:'12px 14px', color:C.white, fontSize:13, fontFamily:bf, outline:'none' }}/>
                      <select value={obGender} onChange={e=>setObGender(e.target.value)}
                        style={{ flex:2, background:C.deep, border:`1.5px solid ${obGender?C.pink:C.border}`, borderRadius:10, padding:'12px 14px', color:obGender?C.white:C.muted, fontSize:13, fontFamily:bf, outline:'none', cursor:'pointer' }}>
                        <option value="">Gender *</option>
                        {GENDERS_OB.map(g=><option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                  {/* Availability */}
                  <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.border}` }}>
                    <div style={{ fontSize:9, color:C.pink, fontFamily:hf, letterSpacing:3, marginBottom:10 }}>🎭 PERFORMANCE AVAILABILITY</div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
                      {[['venue','🏛️','VENUE','In-person at dedicated locations'],['remote','🌐','REMOTE','Online / streaming'],['both','✨','BOTH','Open to either']].map(([v,icon,label,desc])=>(
                        <button key={v} onClick={()=>setObAvailability(v)}
                          style={{ background:obAvailability===v?`${C.pink}15`:C.deep, border:`2px solid ${obAvailability===v?C.pink:C.border}`, borderRadius:10, padding:'10px 6px', cursor:'pointer', textAlign:'center', transition:'all 0.2s', boxShadow:obAvailability===v?`0 0 8px ${C.pink}50`:'none' }}>
                          <div style={{ fontSize:18, marginBottom:4 }}>{icon}</div>
                          <div style={{ fontSize:10, color:obAvailability===v?C.pink:C.mutedHi, fontFamily:hf, letterSpacing:1 }}>{label}</div>
                          <div style={{ fontSize:8, color:C.muted, fontFamily:bf, marginTop:2, lineHeight:1.3 }}>{desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:10, marginTop:14 }}>
                  <BackBtn onClick={()=>setObStep(1)}/>
                  <div style={{ flex:2 }}>{obBtn('CONTINUE →', ()=>setObStep(3), C.pink, !profileReady)}</div>
                </div>
              </div>
            );
          }

          // STEP 3 — Vibe / Industry
          if (obStep===3) {
            if (userRole==='performer') return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ textAlign:'center', marginBottom:18 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>YOUR VIBE</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:6, fontFamily:bf }}>Pick up to 3. We'll match you with relevant drops.</div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, flex:1 }}>
                  {OB_THEMES_ALL.map(t=>{
                    const sel = obThemes.includes(t.id);
                    return (
                      <button key={t.id} onClick={()=>setObThemes(p=>sel?p.filter(x=>x!==t.id):p.length<3?[...p,t.id]:p)} style={{ background:sel?`${C.lime}12`:C.card, border:`1.5px solid ${sel?C.lime:C.border}`, borderRadius:10, padding:'13px 10px', textAlign:'center', cursor:'pointer', boxShadow:sel?glowMid(C.lime):'none', transition:'all 0.15s' }}>
                        <div style={{ fontSize:11, fontWeight:900, color:sel?C.lime:C.offwhite, fontFamily:hf, letterSpacing:1 }}>{t.label}</div>
                      </button>
                    );
                  })}
                </div>
                <div style={{ marginTop:16, display:'flex', gap:10 }}>
                  <BackBtn onClick={()=>setObStep(2)}/>
                  <div style={{ flex:2 }}>{obBtn('CONTINUE →', ()=>setObStep(4), C.lime, obThemes.length===0)}</div>
                </div>
              </div>
            );
            return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ textAlign:'center', marginBottom:18 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>YOUR INDUSTRY</div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:8, flex:1 }}>
                  {OB_INDUSTRIES.map(ind=>{
                    const sel = obIndustry===ind.id;
                    return (
                      <button key={ind.id} onClick={()=>setObIndustry(ind.id)} style={{ background:sel?`${C.cyan}12`:C.card, border:`1.5px solid ${sel?C.cyan:C.border}`, borderRadius:10, padding:'13px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', cursor:'pointer', boxShadow:sel?glowMid(C.cyan):'none', transition:'all 0.15s' }}>
                        <div>
                          <div style={{ fontSize:14, color:sel?C.cyan:C.white, fontWeight:900, letterSpacing:1.5, textTransform:'uppercase', fontFamily:hf }}>{ind.label}</div>
                          <div style={{ fontSize:10, color:C.muted, fontFamily:bf }}>{ind.desc}</div>
                        </div>
                        {sel && <div style={{ width:18, height:18, borderRadius:'50%', background:C.cyan, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, color:C.black, fontWeight:900 }}>✓</div>}
                      </button>
                    );
                  })}
                </div>
                <div style={{ marginTop:16, display:'flex', gap:10 }}>
                  <BackBtn onClick={()=>setObStep(2)}/>
                  <div style={{ flex:2 }}>{obBtn('CONTINUE →', ()=>setObStep(4), C.cyan, !obIndustry)}</div>
                </div>
              </div>
            );
          }

          // STEP 4 — Profile
          if (obStep===4) {
            const avatarSet = userRole==='sponsor'?OB_SPONSOR_AVATARS:OB_AVATARS;
            const ac4 = userRole==='sponsor'?C.cyan:C.purple;
            return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ textAlign:'center', marginBottom:18 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>SET YOUR PROFILE</div>
                </div>
                {userRole==='sponsor' ? (
                  /* ── Sponsor: logo upload ── */
                  <div style={{ textAlign:'center', marginBottom:14 }}>
                    <input type="file" id="logo-upload" accept="image/*" style={{ display:'none' }}
                      onChange={e=>{
                        const file = e.target.files[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = ev => setObLogo(ev.target.result);
                        reader.readAsDataURL(file);
                      }}
                    />
                    <label htmlFor="logo-upload" style={{ cursor:'pointer', display:'inline-block' }}>
                      <div style={{ width:100, height:100, borderRadius:16, border:`2px dashed ${obLogo?ac4:C.border}`, boxShadow:obLogo?glowMid(ac4):'none', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:10, background:obLogo?'transparent':`${ac4}08`, overflow:'hidden', transition:'all 0.2s', margin:'0 auto 10px' }}>
                        {obLogo
                          ? <img src={obLogo} alt="logo" style={{ width:'100%', height:'100%', objectFit:'contain', borderRadius:14 }}/>
                          : <div style={{ textAlign:'center' }}>
                              <div style={{ fontSize:28, marginBottom:4 }}>🏢</div>
                              <div style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:2 }}>TAP TO UPLOAD</div>
                            </div>
                        }
                      </div>
                    </label>
                    <div style={{ fontSize:9, color:obLogo?ac4:C.muted, letterSpacing:3, textTransform:'uppercase', fontFamily:hf }}>
                      {obLogo ? '✓ LOGO UPLOADED' : 'UPLOAD YOUR BRAND LOGO'}
                    </div>
                    {obLogo && (
                      <button onClick={()=>setObLogo(null)} style={{ marginTop:6, background:'transparent', border:'none', color:C.muted, fontSize:10, fontFamily:bf, cursor:'pointer', letterSpacing:1 }}>✕ remove</button>
                    )}
                  </div>
                ) : (
                  /* ── Performer: emoji avatar + optional photo ── */
                  <div style={{ marginBottom:14 }}>
                    {/* Preview: photo takes over if uploaded, else show emoji */}
                    <div style={{ textAlign:'center', marginBottom:12 }}>
                      <div style={{ position:'relative', display:'inline-block' }}>
                        <div style={{ width:80, height:80, borderRadius:'50%', border:`2px solid ${ac4}`, boxShadow:glowMid(ac4), display:'flex', alignItems:'center', justifyContent:'center', fontSize:40, background:obPhoto?'transparent':`${ac4}10`, overflow:'hidden' }}>
                          {obPhoto
                            ? <img src={obPhoto} alt="photo" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                            : obAvatar
                          }
                        </div>
                        {/* Small camera badge */}
                        {obPhoto && (
                          <button onClick={()=>setObPhoto(null)}
                            style={{ position:'absolute', bottom:0, right:0, width:24, height:24, borderRadius:'50%', background:C.card, border:`1.5px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, cursor:'pointer', padding:0 }}>✕</button>
                        )}
                      </div>
                    </div>

                    {/* Emoji picker */}
                    <div style={{ fontSize:9, color:C.muted, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, marginBottom:8, textAlign:'center' }}>PICK YOUR AVATAR</div>
                    <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:8, marginBottom:14 }}>
                      {avatarSet.map(a=>(
                        <button key={a} onClick={()=>setObAvatar(a)} style={{ width:40, height:40, borderRadius:10, border:`1.5px solid ${obAvatar===a?ac4:C.border}`, background:obAvatar===a?`${ac4}15`:C.card, fontSize:20, cursor:'pointer', transition:'all 0.15s' }}>{a}</button>
                      ))}
                    </div>

                    {/* Optional photo upload — clearly secondary */}
                    <input type="file" id="photo-upload" accept="image/*" style={{ display:'none' }}
                      onChange={e=>{
                        const file = e.target.files[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = ev => setObPhoto(ev.target.result);
                        reader.readAsDataURL(file);
                      }}
                    />
                    <label htmlFor="photo-upload">
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, background:C.deep, border:`1px dashed ${obPhoto?ac4:C.border}`, borderRadius:10, padding:'10px 14px', cursor:'pointer', transition:'all 0.2s' }}>
                        <span style={{ fontSize:14 }}>{obPhoto ? '✅' : '📷'}</span>
                        <span style={{ fontSize:11, color:obPhoto?ac4:C.muted, fontFamily:hf, letterSpacing:2, textTransform:'uppercase' }}>
                          {obPhoto ? 'PHOTO ADDED — TAP TO CHANGE' : 'ADD A PHOTO · OPTIONAL'}
                        </span>
                      </div>
                    </label>
                  </div>
                )}
                <div style={{ marginBottom:10 }}>
                  <div style={{ fontSize:10, color:ac4, fontWeight:700, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, marginBottom:6 }}>{userRole==='sponsor'?'BRAND NAME':'YOUR PERFORMER NAME'}</div>
                  <input value={obName} onChange={e=>setObName(e.target.value)} placeholder={userRole==='sponsor'?'e.g. Nike NYC':'e.g. ChantMaster Jay'} maxLength={28}
                    style={{ width:'100%', background:C.deep, border:`1.5px solid ${obName.trim().length>1?ac4:C.border}`, borderRadius:12, padding:'14px 16px', color:C.white, fontSize:15, fontFamily:bf, fontWeight:600, transition:'border 0.2s' }}/>
                </div>
                <div style={{ flex:1 }}/>
                <div style={{ display:'flex', gap:10 }}>
                  <BackBtn onClick={()=>setObStep(3)}/>
                  <div style={{ flex:2 }}>{obBtn('CONTINUE →', obNext, ac4, obName.trim().length<2)}</div>
                </div>
              </div>
            );
          }

          // STEP 6 — Permissions (performer only)
          if (obStep===6) return (
            <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
              {obProgress(obProg.total, obProg.cur)}
              <div style={{ textAlign:'center', marginBottom:18 }}>
                <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>UNLOCK YOUR<br/>PERFORMANCE</div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:12, flex:1, justifyContent:'center' }}>
                {[{icon:'🎤',title:'MICROPHONE',sub:'For recording your performance',key:'mic',state:obMic,set:setObMic,accent:C.pink},{icon:'📍',title:'LOCATION',sub:'To show you nearby live drops',key:'loc',state:obLoc,set:setObLoc,accent:C.cyan}].map(p=>(
                  <div key={p.key} onClick={()=>p.set(s=>!s)} style={{ background:p.state?`${p.accent}10`:C.card, border:`1.5px solid ${p.state?p.accent:C.border}`, borderRadius:14, padding:'16px', cursor:'pointer', display:'flex', alignItems:'center', gap:14, boxShadow:p.state?glowMid(p.accent):'none', transition:'all 0.2s' }}>
                    <div style={{ width:50, height:50, borderRadius:12, background:`${p.accent}15`, border:`1px solid ${p.accent}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>{p.icon}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14, color:p.state?p.accent:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>{p.title}</div>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf, marginTop:2 }}>{p.sub}</div>
                    </div>
                    <div style={{ width:44, height:24, borderRadius:12, background:p.state?p.accent:C.border, position:'relative', transition:'background 0.25s', flexShrink:0 }}>
                      <div style={{ position:'absolute', top:3, left:p.state?22:3, width:18, height:18, borderRadius:'50%', background:C.white, transition:'left 0.25s' }}/>
                    </div>
                  </div>
                ))}
                <div style={{ background:C.deep, borderRadius:10, padding:'11px 14px', border:`1px solid ${C.border}`, display:'flex', gap:10, alignItems:'flex-start' }}>
                  <span style={{ fontSize:14 }}>🔒</span>
                  <div style={{ fontSize:10, color:C.muted, fontFamily:bf, lineHeight:1.6 }}>Your data is never sold. Mic is only used during active recording sessions.</div>
                </div>
              </div>
              <div style={{ marginTop:18, display:'flex', gap:10 }}>
                <BackBtn onClick={()=>setObStep(5)}/>
                <div style={{ flex:2 }}>{obBtn(obMic&&obLoc?'ALL SET →':'SKIP FOR NOW →', ()=>setObStep(7), obMic&&obLoc?C.lime:C.pink)}</div>
              </div>
            </div>
          );

          // STEP 5 — Socials (performer) / Brand Verification (sponsor)
          if (obStep===5) {
            if (userRole==='performer') {
              const SOCIAL_PLATFORMS = [
                { id:'instagram', icon:'📸', label:'INSTAGRAM', placeholder:'@yourhandle', color:'#E1306C' },
                { id:'tiktok',    icon:'🎵', label:'TIKTOK',    placeholder:'@yourhandle', color:'#69C9D0' },
                { id:'twitter',   icon:'🐦', label:'TWITTER / X', placeholder:'@yourhandle', color:'#1DA1F2' },
                { id:'youtube',   icon:'▶️', label:'YOUTUBE',   placeholder:'channel name or URL', color:'#FF0000' },
              ];
              const linkedCount = Object.values(obSocials).filter(v=>v.trim()).length;
              return (
                <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                  {obProgress(obProg.total, obProg.cur)}
                  <div style={{ textAlign:'center', marginBottom:18 }}>
                    <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                    <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>LINK YOUR<br/>SOCIALS</div>
                    <div style={{ fontSize:11, color:C.muted, marginTop:6, fontFamily:bf }}>Sponsors see your reach. More links = more drops.</div>
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:10, flex:1 }}>
                    {SOCIAL_PLATFORMS.map(p => {
                      const val = obSocials[p.id] || '';
                      const filled = val.trim().length > 0;
                      return (
                        <div key={p.id} style={{ background:filled?`${p.color}08`:C.card, border:`1.5px solid ${filled?p.color:C.border}`, borderRadius:12, padding:'12px 14px', display:'flex', alignItems:'center', gap:12, transition:'all 0.2s' }}>
                          <div style={{ width:40, height:40, borderRadius:10, background:`${p.color}15`, border:`1px solid ${p.color}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{p.icon}</div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:10, color:filled?p.color:C.mutedHi, fontWeight:900, letterSpacing:2, fontFamily:hf, marginBottom:4 }}>{p.label}</div>
                            <input
                              value={val}
                              onChange={e=>setObSocials({...obSocials, [p.id]:e.target.value})}
                              placeholder={p.placeholder}
                              style={{ width:'100%', background:'transparent', border:'none', outline:'none', color:C.white, fontSize:13, fontFamily:bf }}
                            />
                          </div>
                          {filled && <div style={{ width:20, height:20, borderRadius:'50%', background:p.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:C.white, fontWeight:900, flexShrink:0 }}>✓</div>}
                        </div>
                      );
                    })}
                    {linkedCount > 0 && (
                      <div style={{ background:`${C.lime}08`, border:`1px solid ${C.lime}30`, borderRadius:10, padding:'10px 14px', display:'flex', gap:8, alignItems:'center' }}>
                        <span style={{ fontSize:14 }}>📊</span>
                        <div style={{ fontSize:10, color:C.lime, fontFamily:bf }}>
                          {linkedCount} platform{linkedCount>1?'s':''} linked — sponsors can see your combined reach across socials
                        </div>
                      </div>
                    )}
                    <div style={{ background:C.deep, borderRadius:10, padding:'11px 14px', border:`1px solid ${C.border}`, display:'flex', gap:10, alignItems:'flex-start' }}>
                      <span style={{ fontSize:14 }}>🔒</span>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf, lineHeight:1.6 }}>Your handles are only shared with sponsors when you join their drops. You can update these anytime.</div>
                    </div>
                  </div>
                  <div style={{ marginTop:16, display:'flex', gap:10 }}>
                    <BackBtn onClick={()=>setObStep(4)}/>
                    <div style={{ flex:2 }}>{obBtn(linkedCount>0?'CONTINUE →':'SKIP FOR NOW →', ()=>setObStep(6), linkedCount>0?C.purple:C.pink)}</div>
                  </div>
                </div>
              );
            }

            // Sponsor: Brand Verification
            return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ textAlign:'center', marginBottom:18 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>VERIFY YOUR<br/>BRAND</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:6, fontFamily:bf }}>Protect your brand. Prevent impersonation.</div>
                </div>

                {sponsorVerifyStep === 0 && (
                  <div style={{ display:'flex', flexDirection:'column', gap:12, flex:1 }}>
                    {/* Why verify callout */}
                    <div style={{ background:`${C.cyan}08`, border:`1px solid ${C.cyan}30`, borderRadius:12, padding:'14px', display:'flex', gap:10, alignItems:'flex-start' }}>
                      <span style={{ fontSize:18 }}>🛡️</span>
                      <div>
                        <div style={{ fontSize:11, color:C.cyan, fontFamily:hf, letterSpacing:2, marginBottom:4 }}>WHY VERIFY?</div>
                        <div style={{ fontSize:10, color:C.mutedHi, fontFamily:bf, lineHeight:1.6 }}>Verified brands get a trust badge, priority placement, and prevent others from impersonating your brand on Roaro.</div>
                      </div>
                    </div>

                    {/* Business email */}
                    <div>
                      <div style={{ fontSize:10, color:C.cyan, fontWeight:700, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, marginBottom:6 }}>📧 BUSINESS EMAIL</div>
                      <input
                        value={sponsorVerifyEmail}
                        onChange={e=>setSponsorVerifyEmail(e.target.value)}
                        placeholder="you@yourbrand.com"
                        type="email"
                        style={{ width:'100%', background:C.deep, border:`1.5px solid ${sponsorVerifyEmail.includes('@')&&sponsorVerifyEmail.includes('.')?C.cyan:C.border}`, borderRadius:12, padding:'14px 16px', color:C.white, fontSize:14, fontFamily:bf, outline:'none', transition:'border 0.2s' }}
                      />
                      <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:4 }}>Must match your brand domain (e.g. @nike.com, not @gmail.com)</div>
                      {sponsorVerifyEmail && !sponsorVerifyEmail.includes('@') && (
                        <div style={{ fontSize:9, color:C.orange, fontFamily:bf, marginTop:4 }}>⚠️ Enter a valid email address</div>
                      )}
                      {sponsorVerifyEmail.includes('@') && (sponsorVerifyEmail.endsWith('@gmail.com')||sponsorVerifyEmail.endsWith('@yahoo.com')||sponsorVerifyEmail.endsWith('@hotmail.com')||sponsorVerifyEmail.endsWith('@outlook.com')) && (
                        <div style={{ fontSize:9, color:C.orange, fontFamily:bf, marginTop:4 }}>⚠️ Personal email domains cannot be verified. Use your official brand email.</div>
                      )}
                    </div>

                    {/* Business documents */}
                    <div>
                      <div style={{ fontSize:10, color:C.cyan, fontWeight:700, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, marginBottom:6 }}>📄 BUSINESS VERIFICATION</div>
                      <input type="file" id="verify-doc-upload" accept=".pdf,.jpg,.jpeg,.png" style={{ display:'none' }}
                        onChange={e=>{
                          const file = e.target.files[0];
                          if (!file) return;
                          setSponsorVerifyDoc(file.name);
                        }}
                      />
                      <label htmlFor="verify-doc-upload" style={{ cursor:'pointer' }}>
                        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, background:C.deep, border:`1px dashed ${sponsorVerifyDoc?C.cyan:C.border}`, borderRadius:10, padding:'14px', transition:'all 0.2s' }}>
                          <span style={{ fontSize:16 }}>{sponsorVerifyDoc ? '✅' : '📎'}</span>
                          <span style={{ fontSize:11, color:sponsorVerifyDoc?C.cyan:C.muted, fontFamily:hf, letterSpacing:2, textTransform:'uppercase' }}>
                            {sponsorVerifyDoc || 'UPLOAD BUSINESS DOC'}
                          </span>
                        </div>
                      </label>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:4 }}>Accepted: Business registration, trademark certificate, or official brand authorization letter</div>
                    </div>

                    {/* Verification tiers */}
                    <div style={{ background:C.deep, borderRadius:12, padding:'12px', border:`1px solid ${C.border}` }}>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:2, marginBottom:8 }}>🏅 VERIFICATION TIERS</div>
                      {[
                        { tier:'BASIC', desc:'Email verified · domain match', icon:'🔵', color:C.cyan },
                        { tier:'VERIFIED', desc:'Email + business doc confirmed', icon:'✅', color:C.lime },
                        { tier:'TRUSTED', desc:'Full brand partnership', icon:'⭐', color:C.gold },
                      ].map(t=>(
                        <div key={t.tier} style={{ display:'flex', gap:8, alignItems:'center', padding:'6px 0', borderBottom:`1px solid ${C.border}20` }}>
                          <span style={{ fontSize:14 }}>{t.icon}</span>
                          <div>
                            <div style={{ fontSize:10, color:t.color, fontFamily:hf, letterSpacing:2 }}>{t.tier}</div>
                            <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>{t.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sponsorVerifyStep === 1 && (
                  <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14 }}>
                    <div style={{ fontSize:40, filter:`drop-shadow(0 0 12px ${C.cyan})` }}>🔍</div>
                    <div style={{ fontSize:14, color:C.cyan, fontFamily:hf, letterSpacing:3 }}>VERIFYING YOUR BRAND...</div>
                    <div style={{ fontSize:10, color:C.muted, fontFamily:bf, textAlign:'center', lineHeight:1.6 }}>Checking domain ownership and documents.<br/>This usually takes 24–48 hours.</div>
                    {[
                      { l:'Domain check', done:true },
                      { l:'Email format validation', done:true },
                      { l:'Document review', done:false },
                      { l:'Brand name cross-reference', done:false },
                    ].map((s,i)=>(
                      <div key={i} style={{ display:'flex', gap:8, alignItems:'center', width:'100%', maxWidth:260 }}>
                        <div style={{ width:16, height:16, borderRadius:'50%', background:s.done?C.lime:C.border, flexShrink:0, transition:'background 0.5s', boxShadow:s.done?glowMid(C.lime):'none' }}/>
                        <div style={{ fontSize:10, color:s.done?C.offwhite:C.muted, fontFamily:bf }}>{s.l}</div>
                        {!s.done && <span className="blink" style={{ fontSize:10, color:C.cyan, marginLeft:'auto' }}>●</span>}
                      </div>
                    ))}
                  </div>
                )}

                {sponsorVerifyStep === 2 && (
                  <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
                    <div style={{ fontSize:48, filter:`drop-shadow(0 0 16px ${C.gold})` }}>🛡️</div>
                    <div style={{ fontSize:16, color:C.gold, fontFamily:hf, letterSpacing:3, textShadow:glowMid(C.gold) }}>VERIFICATION SUBMITTED</div>
                    <div style={{ display:'inline-block', background:`${C.gold}15`, border:`1px solid ${C.gold}45`, borderRadius:8, padding:'6px 14px' }}>
                      <span style={{ fontSize:11, color:C.gold, fontWeight:900, fontFamily:hf, letterSpacing:2 }}>⏳ PENDING REVIEW</span>
                    </div>
                    <div style={{ fontSize:10, color:C.muted, fontFamily:bf, textAlign:'center', lineHeight:1.6, maxWidth:260 }}>Your brand will display a verification badge once confirmed. You can create drops while verification is pending.</div>
                  </div>
                )}

                <div style={{ marginTop:16, display:'flex', gap:10 }}>
                  <BackBtn onClick={()=>setObStep(4)}/>
                  {sponsorVerifyStep === 0 && (
                    <div style={{ flex:2, display:'flex', flexDirection:'column', gap:6 }}>
                      {obBtn('SUBMIT FOR VERIFICATION', ()=>{
                        setSponsorVerifyStep(1);
                        setSponsorVerifyStatus('pending');
                        setTimeout(()=>setSponsorVerifyStep(2), 2500);
                      }, C.cyan, !(sponsorVerifyEmail.includes('@') && sponsorVerifyEmail.includes('.')))}
                      <button onClick={obNext} style={{ background:'transparent', border:'none', color:C.muted, fontSize:10, fontFamily:hf, letterSpacing:2, cursor:'pointer', padding:'8px' }}>SKIP FOR NOW →</button>
                    </div>
                  )}
                  {sponsorVerifyStep === 1 && (
                    <div style={{ flex:2, textAlign:'center', padding:16 }}>
                      <div className="blink" style={{ fontSize:11, color:C.cyan, fontFamily:hf, letterSpacing:3 }}>PROCESSING...</div>
                    </div>
                  )}
                  {sponsorVerifyStep === 2 && (
                    <div style={{ flex:2 }}>{obBtn('CONTINUE →', obNext, C.gold)}</div>
                  )}
                </div>
              </div>
            );
          }

          // STEP 7 — Device Verification (performer only)
          if (obStep===7) {
            return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'44px 22px 32px', overflow:'auto' }}>
                {obProgress(obProg.total, obProg.cur)}
                <div style={{ textAlign:'center', marginBottom:18 }}>
                  <div style={{ fontSize:10, color:C.mutedHi, fontWeight:700, letterSpacing:4, fontFamily:hf, marginBottom:8 }}>STEP {obProg.label[0]} OF {obProg.label[1]}</div>
                  <div style={{ fontSize:28, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf }}>VERIFY YOUR<br/>DEVICE</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:6, fontFamily:bf }}>One device, one account. Prevents fraud.</div>
                </div>

                {deviceStep === 0 && (
                  <div style={{ display:'flex', flexDirection:'column', gap:12, flex:1, justifyContent:'center' }}>
                    <div style={{ textAlign:'center' }}>
                      <div style={{ fontSize:56, marginBottom:12, filter:`drop-shadow(0 0 16px ${C.pink})` }}>📱</div>
                      <div style={{ fontSize:13, color:C.offwhite, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>SECURE YOUR IDENTITY</div>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf, lineHeight:1.6, maxWidth:280, margin:'0 auto' }}>We generate a unique device fingerprint to ensure one account per device. This prevents multi-accounting and protects reward pools.</div>
                    </div>
                    <div style={{ background:C.deep, borderRadius:12, padding:'14px', border:`1px solid ${C.border}` }}>
                      <div style={{ fontSize:9, color:C.mutedHi, fontFamily:hf, letterSpacing:2, marginBottom:8 }}>📋 WHAT WE COLLECT</div>
                      {[
                        { icon:'🖥️', item:'Screen resolution & color depth' },
                        { icon:'🌐', item:'Browser type & version' },
                        { icon:'⏰', item:'Timezone & language settings' },
                        { icon:'🔑', item:'Unique device hash (anonymous)' },
                      ].map(d=>(
                        <div key={d.item} style={{ display:'flex', gap:8, alignItems:'center', padding:'5px 0' }}>
                          <span style={{ fontSize:12 }}>{d.icon}</span>
                          <span style={{ fontSize:10, color:C.mutedHi, fontFamily:bf }}>{d.item}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ background:C.deep, borderRadius:10, padding:'11px 14px', border:`1px solid ${C.border}`, display:'flex', gap:10, alignItems:'flex-start' }}>
                      <span style={{ fontSize:14 }}>🔒</span>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf, lineHeight:1.6 }}>No personal data is stored. The hash is one-way and cannot be reverse-engineered.</div>
                    </div>
                  </div>
                )}

                {deviceStep === 1 && (
                  <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
                    <div style={{ width:80, height:80, borderRadius:'50%', background:`${C.pink}10`, border:`2px solid ${C.pink}40`, display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
                      <span style={{ fontSize:36 }}>📱</span>
                      <div style={{ position:'absolute', inset:-4, borderRadius:'50%', border:`2px solid ${C.pink}`, borderTopColor:'transparent', animation:'spin 1s linear infinite' }}/>
                    </div>
                    <style>{`@keyframes spin{to{transform:rotate(360deg);}}`}</style>
                    <div style={{ fontSize:14, color:C.pink, fontFamily:hf, letterSpacing:3 }}>SCANNING DEVICE...</div>
                    <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>Generating unique fingerprint</div>
                    {[
                      { l:'Collecting device attributes', d: true },
                      { l:'Computing hash', d: deviceStep >= 1 },
                      { l:'Checking uniqueness', d: false },
                    ].map((s,i)=>(
                      <div key={i} style={{ display:'flex', gap:8, alignItems:'center', width:'100%', maxWidth:250 }}>
                        <div style={{ width:14, height:14, borderRadius:'50%', background:s.d?C.lime:C.border, flexShrink:0, boxShadow:s.d?glowMid(C.lime):'none' }}/>
                        <div style={{ fontSize:10, color:s.d?C.offwhite:C.muted, fontFamily:bf }}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                )}

                {deviceStep === 2 && (
                  <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
                    <div style={{ width:80, height:80, borderRadius:'50%', background:`${C.lime}10`, border:`2px solid ${C.lime}`, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:glowHero(C.lime) }}>
                      <span style={{ fontSize:36 }}>✅</span>
                    </div>
                    <div style={{ fontSize:16, color:C.lime, fontFamily:hf, letterSpacing:3, textShadow:glowMid(C.lime) }}>DEVICE VERIFIED</div>
                    <div style={{ background:C.deep, borderRadius:10, padding:'10px 14px', border:`1px solid ${C.lime}30`, textAlign:'center' }}>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:2, marginBottom:4 }}>DEVICE ID</div>
                      <div style={{ fontSize:12, color:C.lime, fontFamily:bf, letterSpacing:1 }}>{deviceFingerprint}</div>
                    </div>
                    <div style={{ fontSize:10, color:C.muted, fontFamily:bf, textAlign:'center', lineHeight:1.6, maxWidth:260 }}>This device is now linked to your account. Sponsors can see you're a verified, unique performer.</div>
                  </div>
                )}

                <div style={{ marginTop:16, display:'flex', gap:10 }}>
                  <BackBtn onClick={()=>setObStep(6)}/>
                  {deviceStep === 0 && (
                    <div style={{ flex:2 }}>{obBtn('🔐 VERIFY DEVICE', ()=>{
                      setDeviceStep(1);
                      // Simulate device fingerprinting
                      setTimeout(()=>{
                        const fp = 'LS-' + Math.random().toString(36).substring(2,6).toUpperCase() + '-' + Math.random().toString(36).substring(2,6).toUpperCase() + '-' + Math.random().toString(36).substring(2,4).toUpperCase();
                        setDeviceFingerprint(fp);
                        setDeviceVerified(true);
                        setDeviceStep(2);
                      }, 2200);
                    }, C.pink)}</div>
                  )}
                  {deviceStep === 1 && (
                    <div style={{ flex:2, textAlign:'center', padding:16 }}>
                      <div className="blink" style={{ fontSize:11, color:C.pink, fontFamily:hf, letterSpacing:3 }}>VERIFYING...</div>
                    </div>
                  )}
                  {deviceStep === 2 && (
                    <div style={{ flex:2 }}>{obBtn('CONTINUE →', obNext, C.lime)}</div>
                  )}
                </div>
              </div>
            );
          }


          if (obStep===8) {
            const ac6 = userRole==='performer'?C.gold:C.cyan;
            const socialsLinked = Object.values(obSocials).filter(v=>v.trim()).length;
            return (
              <div className="ob-up" style={{ position:'absolute', inset:0, background:C.void, zIndex:99, display:'flex', flexDirection:'column', padding:'36px 22px 28px', overflow:'hidden', justifyContent:'space-between' }}>
                <div style={{ position:'absolute', inset:0, background:`radial-gradient(ellipse at 50% 25%, ${ac6}10 0%, transparent 55%)`, pointerEvents:'none' }}/>
                <div style={{ textAlign:'center', position:'relative' }}>
                  {(isSponsor && obLogo) || (!isSponsor && obPhoto)
                  ? <div style={{ width:90, height:90, borderRadius:isSponsor?18:'50%', overflow:'hidden', marginBottom:6, boxShadow:glowMid(ac6), border:`1.5px solid ${ac6}40` }}>
                      <img src={isSponsor?obLogo:obPhoto} alt="avatar" style={{ width:'100%', height:'100%', objectFit:isSponsor?'contain':'cover' }}/>
                    </div>
                  : <div style={{ fontSize:58, marginBottom:6, filter:`drop-shadow(0 0 20px ${ac6})` }}>{obAvatar}</div>
                }
                  <div style={{ fontSize:25, color:C.white, fontWeight:900, letterSpacing:2, textTransform:'uppercase', fontFamily:hf, marginBottom:10 }}>YOU'RE IN, {obName.toUpperCase()}</div>
                  <div style={{ display:'flex', gap:6, justifyContent:'center', flexWrap:'wrap', marginBottom:8 }}>
                    <div style={{ display:'inline-block', background:`${ac6}15`, border:`1px solid ${ac6}45`, borderRadius:8, padding:'4px 14px' }}>
                      <span style={{ fontSize:11, color:ac6, fontWeight:900, fontFamily:hf, letterSpacing:2 }}>
                        {userRole==='performer'?'🎤 PERFORMER':'💼 SPONSOR'} · 📍 {obCity||'YOUR CITY'}
                      </span>
                    </div>
                    {/* Verification badges */}
                    {userRole==='performer' && deviceVerified && (
                      <div style={{ display:'inline-block', background:`${C.lime}15`, border:`1px solid ${C.lime}45`, borderRadius:8, padding:'4px 10px' }}>
                        <span style={{ fontSize:10, color:C.lime, fontWeight:900, fontFamily:hf, letterSpacing:1 }}>📱 DEVICE VERIFIED</span>
                      </div>
                    )}
                    {userRole==='performer' && socialsLinked > 0 && (
                      <div style={{ display:'inline-block', background:`${C.purple}15`, border:`1px solid ${C.purple}45`, borderRadius:8, padding:'4px 10px' }}>
                        <span style={{ fontSize:10, color:C.purple, fontWeight:900, fontFamily:hf, letterSpacing:1 }}>{socialsLinked} SOCIAL{socialsLinked>1?'S':''} LINKED</span>
                      </div>
                    )}
                    {userRole==='sponsor' && sponsorVerifyStatus !== 'unverified' && (
                      <div style={{ display:'inline-block', background:sponsorVerifyStatus==='verified'?`${C.lime}15`:`${C.gold}15`, border:`1px solid ${sponsorVerifyStatus==='verified'?C.lime:C.gold}45`, borderRadius:8, padding:'4px 10px' }}>
                        <span style={{ fontSize:10, color:sponsorVerifyStatus==='verified'?C.lime:C.gold, fontWeight:900, fontFamily:hf, letterSpacing:1 }}>
                          {sponsorVerifyStatus==='verified'?'✅ VERIFIED BRAND':'⏳ VERIFICATION PENDING'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {/* Hero reward panel — earns the full reveal animation */}
                <div className="reveal-pulse" style={{ background:C.card, borderRadius:14, padding:'18px', border:`1px solid ${ac6}35` }}>
                  <div style={{ fontSize:10, color:ac6, fontFamily:hf, letterSpacing:3, marginBottom:10 }}>🔥 LIVE RIGHT NOW IN {(obCity||'YOUR CITY').toUpperCase()}</div>
                  {drops.slice(0,2).map((r,i)=>(
                    <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:i===0?10:0, borderBottom:i===0?`1px solid ${C.border}`:'none', marginBottom:i===0?10:0 }}>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        <span style={{ fontSize:20 }}>{r.avatar}</span>
                        <div>
                          <div style={{ fontSize:11, color:C.white, fontWeight:900, fontFamily:hf, letterSpacing:1 }}>{r.title}</div>
                          <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>{r.participants} performing now</div>
                        </div>
                      </div>
                      {/* Reward number: hero glow — the whole reveal is about money */}
                      <div style={{ fontSize:15, color:r.reward>0?C.gold:C.lime, fontWeight:900, fontFamily:hf, textShadow:glowHero(r.reward>0?C.gold:C.lime) }}>{r.reward>0?`$${r.reward}`:'FREE'}</div>
                    </div>
                  ))}
                </div>
                {saveError && (
                  <div style={{ background:`${C.orange}15`, border:`1px solid ${C.orange}40`, borderRadius:10, padding:'10px 12px', marginBottom:10, fontSize:10, color:C.orange, fontFamily:bf }}>
                    ⚠️ {saveError}
                  </div>
                )}
                <button onClick={obFinish} disabled={saving} style={{ background:saving?C.deep:`linear-gradient(135deg,${ac6},${ac6===C.gold?C.orange:'#0088CC'})`, border:saving?`1px solid ${C.border}`:'none', borderRadius:14, padding:'18px', color:saving?C.muted:ac6===C.gold?C.black:C.white, fontWeight:900, fontSize:18, letterSpacing:4, textTransform:'uppercase', fontFamily:hf, boxShadow:saving?'none':glowHero(ac6), cursor:saving?'not-allowed':'pointer', width:'100%' }}>
                  {saving ? '⏳ SAVING...' : userRole==='performer' ? 'FIND MY FIRST DROP →' : 'CREATE MY FIRST DROP →'}
                </button>
              </div>
            );
          }
          return null;
        })()}
        {/* ══════════════ END ONBOARDING ══════════════ */}

        {/* Ambient blobs — subtle, just atmosphere */}
        <div style={{ position:"absolute", top:-80, left:-80, width:200, height:200, borderRadius:"50%", background:C.pink, filter:"blur(80px)", opacity:0.05, pointerEvents:"none", zIndex:0 }}/>
        <div style={{ position:"absolute", top:-40, right:-60, width:160, height:160, borderRadius:"50%", background:C.cyan, filter:"blur(80px)", opacity:0.05, pointerEvents:"none", zIndex:0 }}/>

        {/* Status Bar */}
        <div style={{ padding:"14px 26px 0", display:"flex", justifyContent:"space-between", alignItems:"center", position:"relative", zIndex:1 }}>
          <span style={{ color:C.offwhite, fontSize:13, fontWeight:700, fontFamily:bf }}>9:41</span>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            <div style={{ width:15, height:9, border:`1.5px solid ${C.cyan}`, borderRadius:2, overflow:"hidden" }}><div style={{ width:"70%", height:"100%", background:C.cyan }}/></div>
            <span style={{ fontSize:12 }}>📶</span>
          </div>
        </div>

        {/* Header */}
        <div style={{ padding:"8px 18px 10px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:`1px solid ${C.border}`, position:"relative", zIndex:1 }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              {/* Roaro logo mark — mini version */}
              <svg width="30" height="24" viewBox="0 0 90 70" fill="none" style={{ filter:`drop-shadow(0 0 6px ${C.pink})`, flexShrink:0 }}>
                <ellipse cx="45" cy="35" rx="10" ry="13" fill={C.pink} opacity="0.95"/>
                <rect x="28" y="22" width="5" height="26" rx="2.5" fill={C.pink} opacity="0.75"/>
                <rect x="18" y="16" width="5" height="38" rx="2.5" fill={C.pink} opacity="0.5"/>
                <rect x="57" y="22" width="5" height="26" rx="2.5" fill={C.cyan} opacity="0.75"/>
                <rect x="67" y="16" width="5" height="38" rx="2.5" fill={C.cyan} opacity="0.5"/>
              </svg>
              <div>
                {/* Wordmark */}
                <div style={{ lineHeight:1 }}>
                  <span className="logo-flicker" style={{ fontSize:26, fontWeight:900, color:C.white, fontFamily:hf, letterSpacing:3, textShadow:glowHero(C.pink) }}>ROA</span>
                  <span style={{ fontSize:26, fontWeight:900, fontFamily:hf, letterSpacing:3, color:C.pink, textShadow:glowHero(C.pink) }}>RO</span>
                </div>
              </div>
            </div>
            <div style={{ fontSize:8, color:C.muted, letterSpacing:3, textTransform:"uppercase", fontFamily:bf, marginTop:2 }}>MAKE THE CROWD ROAR</div>
          </div>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            {/* Role badge — no glow, just a quiet label */}
            {userRole && (
              <div style={{ background:isSponsor?`${C.cyan}12`:`${C.pink}12`, border:`1px solid ${isSponsor?C.cyan:C.pink}35`, borderRadius:8, padding:"3px 8px" }}>
                <span style={{ fontSize:10, fontWeight:900, color:isSponsor?C.cyan:C.pink, fontFamily:hf, letterSpacing:1 }}>{isSponsor?'💼 SPONSOR':'🎤 PERFORMER'}</span>
              </div>
            )}
            {/* Verification badges */}
            {isSponsor && sponsorVerifyStatus !== 'unverified' && (
              <div style={{ background:sponsorVerifyStatus==='verified'?`${C.lime}12`:`${C.gold}12`, border:`1px solid ${sponsorVerifyStatus==='verified'?C.lime:C.gold}35`, borderRadius:8, padding:"3px 6px" }}>
                <span style={{ fontSize:9, fontWeight:900, color:sponsorVerifyStatus==='verified'?C.lime:C.gold, fontFamily:hf, letterSpacing:1 }}>
                  {sponsorVerifyStatus==='verified'?'✅':'⏳'}
                </span>
              </div>
            )}
            {!isSponsor && deviceVerified && (
              <div style={{ background:`${C.lime}12`, border:`1px solid ${C.lime}35`, borderRadius:8, padding:"3px 6px" }}>
                <span style={{ fontSize:9, fontWeight:900, color:C.lime, fontFamily:hf, letterSpacing:1 }}>📱✓</span>
              </div>
            )}
            {/* Streak: mid glow — it IS a reward signal, worth acknowledging */}
            {!isSponsor && (
              <div style={{ background:`${C.orange}15`, border:`1px solid ${C.orange}40`, borderRadius:8, padding:"4px 9px", display:"flex", alignItems:"center", gap:3, boxShadow:glowMid(C.orange) }}>
                <span style={{ fontSize:12 }}>🔥</span>
                <span style={{ fontSize:14, fontWeight:900, color:C.orange, fontFamily:hf, textShadow:glowMid(C.orange) }}>{streakDay}</span>
              </div>
            )}
            <button style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:8, padding:"6px 8px", fontSize:14 }}>🔔</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1, overflowY:"auto", paddingBottom:76, position:"relative", zIndex:1 }}>

          {/* ═══ FEED ═══ */}
          {activeTab===0 && !selected && (
            <div className="fade-in">
              {/* List / Map toggle */}
              <div style={{ display:'flex', gap:6, margin:'10px 14px 0', justifyContent:'flex-end' }}>
                {['list','map'].map(v=>(
                  <button key={v} onClick={()=>setFeedView(v)} style={{ background:feedView===v?`${C.pink}18`:C.deep, border:`1px solid ${feedView===v?C.pink+'55':C.border}`, borderRadius:6, padding:'5px 14px', color:feedView===v?C.pink:C.muted, fontSize:10, fontWeight:700, letterSpacing:2, textTransform:'uppercase', fontFamily:hf, cursor:'pointer' }}>
                    {v==='list'?'☰ LIST':'📍 MAP'}
                  </button>
                ))}
              </div>

          {/* Streak banner */}
              <div style={{ margin:"12px 14px 0", background:C.card, borderRadius:12, padding:"12px 14px", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ background:`${C.orange}15`, borderRadius:8, padding:"8px 12px", textAlign:"center", border:`1px solid ${C.orange}35` }}>
                  {/* Streak number gets mid glow — it's a progress signal */}
                  <div style={{ fontSize:22, fontWeight:900, color:C.orange, fontFamily:hf, textShadow:glowMid(C.orange) }}>{streakDay}</div>
                  <div style={{ fontSize:7, color:C.mutedHi, textTransform:"uppercase", letterSpacing:2, fontFamily:bf }}>DAY STREAK</div>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, color:C.white, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:4, fontFamily:hf }}>🎯 DAILY CHALLENGE</div>
                  <div style={{ background:C.border, borderRadius:4, height:4, overflow:"hidden" }}>
                    <div style={{ width:"60%", height:"100%", background:`linear-gradient(90deg,${C.pink},${C.purple})`, borderRadius:4 }}/>
                  </div>
                  <div style={{ fontSize:9, color:C.pink, marginTop:3, fontFamily:bf }}>3 / 5 chants · $25 BONUS</div>
                </div>
              </div>

              {/* Hero — reward number earns hero glow here */}
              <div style={{ margin:"12px 14px 0", borderRadius:14, background:`linear-gradient(135deg,${C.pink}18,${C.purple}18)`, padding:"18px 20px", position:"relative", overflow:"hidden", border:`1px solid ${C.pink}35` }}>
                <div style={{ position:"absolute", inset:0, backgroundImage:`repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,0,110,0.02) 2px,rgba(255,0,110,0.02) 4px)`, pointerEvents:"none" }}/>
                <div style={{ position:"absolute", right:-20, top:-20, fontSize:80, opacity:0.06, transform:"rotate(-10deg)" }}>🏀</div>
                <div style={{ fontSize:9, color:C.mutedHi, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:5, fontFamily:bf }}>🔥 HOTTEST RIGHT NOW</div>
                <div style={{ fontSize:20, color:C.white, fontWeight:900, letterSpacing:2, textTransform:"uppercase", lineHeight:1.2, marginBottom:4, fontFamily:hf }}>BROOKLYN BOUNCE CHEER</div>
                {/* Reward: hero glow — this is the conversion moment */}
                <div style={{ fontSize:22, color:C.gold, fontWeight:900, fontFamily:hf, textShadow:glowHero(C.gold), marginBottom:12 }}>EARN UP TO $500</div>
                <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                  {[{l:"⏱ TIME",v:"45s",c:C.cyan},{l:"📝 WORDS",v:"16 max",c:C.lime},{l:"👥 SPOTS",v:"22 left",c:C.mutedHi},{l:"📅 DATE",v:formatPerformDate("2026-03-06","20:00")?.relative||"",c:C.gold}].map(({l,v,c})=>(
                    <div key={l} style={{ background:`${C.black}50`, borderRadius:6, padding:"5px 8px", border:`1px solid ${C.border}` }}>
                      <div style={{ fontSize:7, color:c, fontFamily:hf, letterSpacing:2 }}>{l}</div>
                      <div style={{ fontSize:11, color:C.white, fontFamily:hf, fontWeight:700 }}>{v}</div>
                    </div>
                  ))}
                </div>
                {/* CTA: hero glow */}
                <button onClick={()=>drops[2]&&setSelected(drops[2])} style={{ background:`linear-gradient(135deg,${C.pink},${C.purple})`, border:"none", borderRadius:8, padding:"10px 22px", color:C.white, fontWeight:700, fontSize:13, letterSpacing:2, fontFamily:hf, boxShadow:glowHero(C.pink), cursor:"pointer" }}>JOIN NOW →</button>
              </div>

              {/* MAP VIEW */}
              {feedView==='map' && (
                <div style={{ margin:'10px 14px 0', position:'relative', background:C.deep, borderRadius:14, height:300, overflow:'hidden', border:`1px solid ${C.border}` }}>
                  <div style={{ position:'absolute', inset:0, backgroundImage:`linear-gradient(${C.border}35 1px,transparent 1px),linear-gradient(90deg,${C.border}35 1px,transparent 1px)`, backgroundSize:'34px 34px' }}/>
                  <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 45% 52%, transparent 20%, rgba(5,5,8,0.5) 80%)' }}/>
                  {[
                    { top:'18%', left:'54%', idx:0, hot:false },
                    { top:'42%', left:'22%', idx:1, hot:true  },
                    { top:'62%', left:'58%', idx:2, hot:true  },
                    { top:'28%', left:'72%', idx:3, hot:false },
                  ].filter(p=>drops[p.idx]).map(({top,left,idx,hot})=>{
                    const req = drops[idx];
                    return (
                    <div key={req.id} onClick={()=>{ setSelected(req); setFeedView('list'); }} style={{ position:'absolute', top, left, transform:'translate(-50%,-50%)', cursor:'pointer', zIndex:2 }}>
                      <div style={{ width:38, height:38, borderRadius:'50%', background:`${req.accent}22`, border:`2px solid ${req.accent}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, boxShadow:hot?glowHero(req.accent):glowMid(req.accent) }}>{req.avatar}</div>
                      <div style={{ position:'absolute', top:'108%', left:'50%', transform:'translateX(-50%)', background:C.card, border:`1px solid ${req.accent}40`, borderRadius:5, padding:'2px 7px', whiteSpace:'nowrap', zIndex:3 }}>
                        <div style={{ fontSize:8, color:req.accent, fontFamily:hf, letterSpacing:1 }}>{req.reward>0?`$${req.reward}`:'FREE'}</div>
                      </div>
                    </div>
                  );
                  })}
                  {/* You are here */}
                  <div style={{ position:'absolute', top:'51%', left:'44%', transform:'translate(-50%,-50%)', zIndex:2 }}>
                    <div style={{ width:14, height:14, borderRadius:'50%', background:C.cyan, boxShadow:glowHero(C.cyan), border:'2px solid white' }}/>
                    <div style={{ position:'absolute', top:'120%', left:'50%', transform:'translateX(-50%)', fontSize:8, color:C.cyan, fontFamily:hf, letterSpacing:1, whiteSpace:'nowrap' }}>YOU</div>
                  </div>
                  <div style={{ position:'absolute', bottom:10, left:12, fontSize:8, color:C.muted, fontFamily:bf, letterSpacing:1 }}>📍 TAP A PIN TO JOIN</div>
                </div>
              )}

              {/* Filter pills — active = just bright color + border, no glow */}
              <div style={{ display:"flex", gap:6, padding:"12px 14px 8px", overflowX:"auto" }}>
                {filters_feed.map((f,i)=>(
                  <button key={i} onClick={()=>setFilter(i)} style={{ background:filter===i?`${C.pink}18`:C.deep, color:filter===i?C.pink:C.muted, border:`1px solid ${filter===i?C.pink+'60':C.border}`, borderRadius:6, padding:"5px 13px", fontSize:11, fontWeight:700, whiteSpace:"nowrap", letterSpacing:2, textTransform:"uppercase", fontFamily:hf }}>{f}</button>
                ))}
              </div>

              {obThemes.length>0 && filter===0 && (
                <div style={{ padding:"2px 14px 6px" }}>
                  <div style={{ fontSize:9, color:C.lime, fontWeight:700, letterSpacing:3, textTransform:"uppercase", fontFamily:hf }}>✨ PERSONALISED FOR YOU</div>
                </div>
              )}

              {/* Cards — borders define them, no card-level glow */}
              <div style={{ padding:"0 14px", display:"flex", flexDirection:"column", gap:8 }}>
                {filteredRequests.map(req=>(
                  <div key={req.id} className="hov scanlines" onClick={()=>setSelected(req)} style={{ background:C.card, borderRadius:12, overflow:"hidden", border:`1px solid ${C.borderHi}`, position:"relative" }}>
                    {/* Accent bar is enough identity — no full-card glow */}
                    <div style={{ height:2, background:`linear-gradient(90deg,${req.accent},${req.accent}30)` }}/>
                    <div style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                          <div style={{ fontSize:24 }}>{req.avatar}</div>
                          <div>
                            <div style={{ fontSize:9, color:C.muted, fontWeight:600, letterSpacing:2, textTransform:"uppercase", fontFamily:bf }}>{req.sponsor}</div>
                            <div style={{ fontSize:14, color:C.white, fontWeight:800, letterSpacing:1, textTransform:"uppercase", lineHeight:1.1, fontFamily:hf }}>{req.title}</div>
                          </div>
                        </div>
                        {/* HOT badge — color only, no glow */}
                        {req.isNew && <div className="blink" style={{ background:`${C.cyan}15`, color:C.cyan, fontSize:8, fontWeight:700, padding:"2px 7px", borderRadius:4, letterSpacing:1.5, textTransform:"uppercase", fontFamily:hf, border:`1px solid ${C.cyan}40` }}>✨ NEW</div>}
                        {req.status==="hot" && !req.isNew && <div style={{ background:`${C.pink}15`, color:C.pink, fontSize:8, fontWeight:700, padding:"2px 7px", borderRadius:4, letterSpacing:1.5, textTransform:"uppercase", fontFamily:hf, border:`1px solid ${C.pink}40` }}>🔥 HOT</div>}
                      </div>
                      <div style={{ fontSize:10, color:C.muted, marginBottom:6, fontFamily:bf }}>📍 {req.location}</div>
                      {/* Constraint tags — no glow, just colored text */}
                      <div style={{ display:"flex", gap:4, marginBottom:8 }}>
                        {[{icon:"⏱",v:`${req.timeLimit}s`,c:C.cyan},{icon:"📝",v:`${req.wordLimit}w`,c:C.lime},{icon:"👥",v:`${req.participantCap} max`,c:C.mutedHi}].map(({icon,v,c})=>(
                          <div key={icon} style={{ background:`${C.deep}`, border:`1px solid ${C.border}`, borderRadius:4, padding:"2px 7px", fontSize:9, color:c, fontFamily:hf, letterSpacing:1 }}>{icon} {v}</div>
                        ))}
                        {req.hasToneRef && (
                          <div style={{ background:`${C.orange}10`, border:`1px solid ${C.orange}30`, borderRadius:4, padding:"2px 7px", fontSize:9, color:C.orange, fontFamily:hf, letterSpacing:1 }}>🎵 tone</div>
                        )}
                        {req.performDate && (() => {
                          const pf = formatPerformDate(req.performDate, req.performTime);
                          return pf ? <div style={{ background:`${C.gold}10`, border:`1px solid ${C.gold}30`, borderRadius:4, padding:"2px 7px", fontSize:9, color:C.gold, fontFamily:hf, letterSpacing:1 }}>📅 {pf.relative}</div> : null;
                        })()}
                      </div>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>🕐 {req.deadline} · {req.participants} performing</div>
                        {/* Reward: hero glow on the card — earns attention */}
                        <div style={{ fontSize:18, fontWeight:900, color:req.reward>0?C.gold:C.lime, fontFamily:hf, textShadow:req.reward>0?glowHero(C.gold):"none" }}>{req.reward>0?`$${req.reward}`:"FREE"}</div>
                      </div>
                      {req.reward > 0 && req.participantCap > 0 && (
                        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:6, paddingTop:6, borderTop:`1px solid ${C.border}30` }}>
                          <div style={{ fontSize:8, color:C.muted, fontFamily:bf }}>💸 Equal split · {req.participantCap} spots</div>
                          <div style={{ fontSize:11, color:C.gold, fontFamily:hf, letterSpacing:1 }}>~${Math.floor(req.reward/req.participantCap)}/performer</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── Feed Detail ─── */}
          {activeTab===0 && selected && (
            <div className="fade-in" style={{ padding:"14px" }}>
              <button onClick={()=>setSelected(null)} style={{ background:"transparent", border:`1px solid ${C.border}`, borderRadius:8, padding:"6px 14px", color:C.mutedHi, fontSize:11, fontWeight:700, fontFamily:hf, letterSpacing:1, marginBottom:14, cursor:"pointer" }}>← BACK</button>
              <div className="scanlines" style={{ background:C.card, borderRadius:14, overflow:"hidden", border:`1px solid ${C.borderHi}`, marginBottom:10 }}>
                <div style={{ height:3, background:`linear-gradient(90deg,${selected.accent},${selected.accent}30)` }}/>
                <div style={{ padding:"14px" }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:10 }}>
                    <div style={{ fontSize:30 }}>{selected.avatar}</div>
                    <div>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf, letterSpacing:2, textTransform:"uppercase" }}>{selected.sponsor}</div>
                      <div style={{ fontSize:18, color:C.white, fontWeight:900, letterSpacing:2, textTransform:"uppercase", fontFamily:hf }}>{selected.title}</div>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf }}>📍 {selected.location}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                    {[{icon:"⏱",label:"TIME",val:`${selected.timeLimit}s`,c:C.cyan},{icon:"📝",label:"WORDS",val:selected.wordLimit,c:C.lime},{icon:"👥",label:"CAP",val:selected.participantCap,c:C.mutedHi}].map(({icon,label,val,c})=>(
                      <div key={label} style={{ flex:1, background:C.deep, border:`1px solid ${C.border}`, borderRadius:6, padding:"6px 4px", textAlign:"center" }}>
                        <div style={{ fontSize:12 }}>{icon}</div>
                        <div style={{ fontSize:13, fontWeight:900, color:c, fontFamily:hf }}>{val}</div>
                        <div style={{ fontSize:7, color:C.muted, fontFamily:bf, letterSpacing:1 }}>{label}</div>
                      </div>
                    ))}
                    {selected.venueType && (
                      <div style={{ flex:1, background:C.deep, border:`1px solid ${selected.venueType==='remote'?`${C.purple}40`:C.border}`, borderRadius:6, padding:"6px 4px", textAlign:"center" }}>
                        <div style={{ fontSize:12 }}>{selected.venueType==='remote'?'🌐':'🏛️'}</div>
                        <div style={{ fontSize:10, color:selected.venueType==='remote'?C.purple:C.cyan, fontFamily:hf }}>{selected.venueType==='remote'?'REMOTE':'VENUE'}</div>
                        <div style={{ fontSize:7, color:C.muted, fontFamily:bf, letterSpacing:1 }}>TYPE</div>
                      </div>
                    )}
                  </div>
                  {/* Per-performer earnings banner */}
                  {selected.reward > 0 && selected.participantCap > 0 && (
                    <div style={{ marginTop:8, background:`${C.gold}10`, border:`1px solid ${C.gold}35`, borderRadius:10, padding:'10px 12px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <div>
                        <div style={{ fontSize:9, color:C.gold, fontFamily:hf, letterSpacing:2 }}>💸 YOUR SHARE IF APPROVED</div>
                        <div style={{ fontSize:8, color:C.muted, fontFamily:bf, marginTop:1 }}>Reward split equally among {selected.participantCap} performers</div>
                      </div>
                      <div style={{ fontSize:26, color:C.gold, fontFamily:hf, textShadow:glowHero(C.gold) }}>
                        ~${Math.floor(selected.reward / selected.participantCap)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ background:C.card, borderRadius:12, padding:"12px 14px", marginBottom:10, border:`1px solid ${C.border}`, borderLeft:`3px solid ${selected.accent}` }}>
                <div style={{ fontSize:10, color:selected.accent, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8, fontFamily:hf }}>📜 CHANT SCRIPT</div>
                <div style={{ fontSize:15, color:C.offwhite, lineHeight:1.6, fontFamily:bf, fontStyle:"italic" }}>"{selected.script}"</div>
                {/* Tone reference for performers */}
                {selected.hasToneRef && (
                  <div style={{ marginTop:10, paddingTop:10, borderTop:`1px solid ${C.border}` }}>
                    <div style={{ fontSize:8, color:C.orange, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>🎵 REFERENCE TONE FROM SPONSOR</div>
                    <div style={{ background:C.deep, borderRadius:8, padding:'8px 12px', border:`1px solid ${C.orange}30`, display:'flex', alignItems:'center', gap:10 }}>
                      <button onClick={()=>{
                        if (toneIsPlaying && toneAudioRef.current) { toneAudioRef.current.pause(); toneAudioRef.current.currentTime=0; setToneIsPlaying(false); return; }
                        // In real app this would stream from server — here we simulate
                        setToneIsPlaying(!toneIsPlaying);
                        setTimeout(()=>setToneIsPlaying(false), 4000);
                      }}
                        style={{ width:34, height:34, borderRadius:'50%', background:toneIsPlaying?`${C.orange}25`:`linear-gradient(135deg,${C.orange},${C.gold})`, border:toneIsPlaying?`2px solid ${C.orange}`:'none', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, cursor:'pointer', flexShrink:0, boxShadow:toneIsPlaying?glowMid(C.orange):'none', transition:'all 0.2s' }}>
                        {toneIsPlaying ? '⏸' : '▶️'}
                      </button>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:10, color:C.orange, fontFamily:hf, letterSpacing:1.5 }}>{selected.toneRefLabel || 'REFERENCE AUDIO'}</div>
                        <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>Listen before recording — match this energy</div>
                      </div>
                      {toneIsPlaying && (
                        <div style={{ display:'flex', gap:2, alignItems:'center', height:24 }}>
                          {Array.from({length:8}).map((_,i)=>(
                            <div key={i} style={{ width:2.5, background:C.orange, borderRadius:1, animation:`barPulse ${0.3+Math.random()*0.4}s ease-in-out infinite alternate`, animationDelay:`${i*0.06}s` }}/>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {selected.hashtags && (
                  <div style={{ marginTop:10, paddingTop:10, borderTop:`1px solid ${C.border}` }}>
                    <div style={{ fontSize:8, color:C.purple, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>📲 REQUIRED HASHTAGS — INCLUDE WHEN SHARING</div>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                      {selected.hashtags.map((tag,i)=>(
                        <span key={i} style={{ background:`${C.purple}15`, border:`1px solid ${C.purple}40`, borderRadius:14, padding:'3px 9px', fontSize:10, color:C.purple, fontFamily:hf }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                {/* Reward chip: hero glow. Others: color only */}
                <RewardChip label="REWARD" value={selected.reward>0?`$${selected.reward}`:"FREE"} accent={selected.reward>0?C.gold:C.lime} isReward={true}/>
                <RewardChip label="JOINED" value={selected.participants} accent={C.cyan} isReward={false}/>
                <RewardChip label="TIME LEFT" value={selected.deadline} accent={C.mutedHi} isReward={false}/>
              </div>
              {/* Performance date/time */}
              {selected.performDate && (() => {
                const pf = formatPerformDate(selected.performDate, selected.performTime);
                if (!pf) return null;
                return (
                  <div style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}30`, borderRadius:10, padding:'10px 14px', marginBottom:12, display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, borderRadius:10, background:`${C.gold}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>
                      {pf.daysAway===0?'🔴':pf.daysAway===1?'🟡':'📅'}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:8, color:C.gold, fontFamily:hf, letterSpacing:2, marginBottom:2 }}>📅 PERFORMANCE SCHEDULED</div>
                      <div style={{ fontSize:13, color:C.white, fontFamily:hf, letterSpacing:1 }}>{pf.full}</div>
                      <div style={{ fontSize:9, color:pf.daysAway<=1?C.orange:C.mutedHi, fontFamily:bf, marginTop:2 }}>{pf.relative} — Be at the location on time</div>
                    </div>
                  </div>
                );
              })()}
              {/* Primary CTA: hero glow + pulse */}
              <button onClick={()=>{ handleJoin(selected.id); setActiveTab(2); setRecorded(false); setShared(false); }} className={joined.includes(selected.id)?"":"pulse-pink"}
                style={{ width:"100%", background:joined.includes(selected.id)?C.deep:`linear-gradient(135deg,${C.pink},${C.purple})`, border:joined.includes(selected.id)?`1px solid ${C.pink}50`:"none", borderRadius:10, padding:"15px", color:joined.includes(selected.id)?C.pink:C.white, fontSize:18, fontWeight:900, letterSpacing:3, textTransform:"uppercase", marginBottom:8, fontFamily:hf, boxShadow:joined.includes(selected.id)?glowMid(C.pink):"none", cursor:"pointer" }}>
                {joined.includes(selected.id)?"✅ JOINED — GO RECORD":"🎤 ACCEPT & PERFORM"}
              </button>
              <div style={{ background:`${C.cyan}08`, border:`1px solid ${C.cyan}25`, borderRadius:8, padding:'8px 12px', display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
                <span style={{ fontSize:14 }}>🛡️</span>
                <div style={{ fontSize:9, color:C.cyan, fontFamily:bf, lineHeight:1.6 }}>One submission per drop · Device-verified · Reward unlocks only after social share with required hashtags</div>
              </div>
              {/* Sponsor trust badge */}
              <div style={{ background:`${C.lime}08`, border:`1px solid ${C.lime}25`, borderRadius:8, padding:'8px 12px', display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
                <span style={{ fontSize:14 }}>✅</span>
                <div style={{ fontSize:9, color:C.lime, fontFamily:bf, lineHeight:1.6 }}>Verified Sponsor — this brand has been authenticated by Roaro. AI content moderation active on all submissions.</div>
              </div>
              <button onClick={()=>setSelected(null)} style={{ width:"100%", background:"transparent", border:`1px solid ${C.border}`, borderRadius:10, padding:"11px", color:C.muted, fontSize:13, fontWeight:700, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer" }}>MAYBE LATER</button>
            </div>
          )}

          {/* ═══ POST ═══ */}
          {activeTab===1 && (
            <div className="fade-in" style={{ padding:"14px" }}>
              {/* Sponsor: cyan/gold register. Performer: pink/purple */}
              <div style={{ fontSize:22, color:isSponsor?C.cyan:C.white, fontWeight:900, letterSpacing:3, textTransform:"uppercase", fontFamily:hf, textShadow:isSponsor?glowMid(C.cyan):"none" }}>
                {isSponsor ? "CREATE DROP 📣" : "CREATE REQUEST 📣"}
              </div>
              <div style={{ fontSize:9, color:C.muted, marginBottom:12, letterSpacing:2, textTransform:"uppercase", fontFamily:bf }}>STEP {postStep} OF 4</div>
              {/* Progress bar: sponsor uses cyan, performer uses pink */}
              <div style={{ display:"flex", gap:3, marginBottom:18 }}>
                {[1,2,3,4].map(s=>(
                  <div key={s} style={{ flex:1, height:3, borderRadius:2, background:s<=postStep?`linear-gradient(90deg,${isSponsor?C.cyan:C.pink},${isSponsor?'#0088CC':C.purple})`:C.border }}/>
                ))}
              </div>

              {/* Step 1 — Basics */}
              {postStep===1 && (
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                  <div>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                      {isSponsor?<SponsorLabel accent={C.cyan}>CHANT TITLE</SponsorLabel>:<SectionLabel accent={C.pink}>CHANT TITLE</SectionLabel>}
                      {isSponsor && (
                        <button onClick={()=>{ setAiAssistMode('title'); setAiAssistResults([]); setAiAssistError(null); setAiAssistPrompt(''); }}
                          style={{ background:`linear-gradient(135deg,${C.purple}30,${C.cyan}30)`, border:`1px solid ${C.purple}50`, borderRadius:8, padding:'4px 10px', color:C.purple, fontSize:9, fontWeight:900, fontFamily:hf, letterSpacing:1.5, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
                          <span style={{ fontSize:11 }}>✨</span> AI ASSIST
                        </button>
                      )}
                    </div>
                    {isSponsor?spInp("title","e.g. BROOKLYN NIGHT ROAR 🏀"):inp("title","e.g. BROOKLYN NIGHT ROAR 🏀")}
                    {/* AI Assist Modal — Title */}
                    {isSponsor && aiAssistMode==='title' && (
                      <div className="fade-in" style={{ marginTop:8, background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.purple}40`, position:'relative' }}>
                        <button onClick={()=>setAiAssistMode(null)} style={{ position:'absolute', top:8, right:10, background:'none', border:'none', color:C.muted, fontSize:16, cursor:'pointer', padding:0 }}>✕</button>
                        <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:10 }}>
                          <div style={{ width:28, height:28, borderRadius:8, background:`linear-gradient(135deg,${C.purple},${C.cyan})`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>✨</div>
                          <div>
                            <div style={{ fontSize:11, color:C.purple, fontFamily:hf, letterSpacing:2 }}>AI TITLE GENERATOR</div>
                            <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>Describe your vibe and we'll suggest titles</div>
                          </div>
                        </div>
                        <div style={{ display:'flex', gap:6, marginBottom:10 }}>
                          <input value={aiAssistPrompt} onChange={e=>setAiAssistPrompt(e.target.value)}
                            placeholder="e.g. energetic basketball crowd, hype sneaker launch..."
                            onKeyDown={e=>{ if(e.key==='Enter') runAiAssist('title'); }}
                            style={{ flex:1, background:C.deep, border:`1px solid ${C.purple}30`, borderRadius:8, padding:'9px 12px', color:C.white, fontSize:11, fontFamily:bf, outline:'none' }}/>
                          <button onClick={()=>runAiAssist('title')} disabled={aiAssistLoading}
                            style={{ background:aiAssistLoading?C.deep:`linear-gradient(135deg,${C.purple},${C.cyan})`, border:aiAssistLoading?`1px solid ${C.border}`:'none', borderRadius:8, padding:'9px 14px', color:aiAssistLoading?C.muted:C.white, fontSize:10, fontWeight:900, fontFamily:hf, letterSpacing:1, cursor:aiAssistLoading?'not-allowed':'pointer' }}>
                            {aiAssistLoading?'...':'⚡ GO'}
                          </button>
                        </div>
                        {aiAssistLoading && (
                          <div style={{ textAlign:'center', padding:'14px 0' }}>
                            <div className="blink" style={{ fontSize:10, color:C.purple, fontFamily:hf, letterSpacing:3 }}>✨ GENERATING TITLES...</div>
                          </div>
                        )}
                        {aiAssistResults.length>0 && (
                          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                            {aiAssistResults.map((t,i)=>(
                              <button key={i} onClick={()=>{ const d={...postData,title:t}; setPostData(d); checkMod(d); setAiAssistMode(null); }}
                                style={{ background:C.deep, border:`1px solid ${C.purple}25`, borderRadius:8, padding:'10px 12px', textAlign:'left', cursor:'pointer', transition:'all 0.15s', display:'flex', justifyContent:'space-between', alignItems:'center' }}
                                onMouseOver={e=>e.currentTarget.style.borderColor=C.purple}
                                onMouseOut={e=>e.currentTarget.style.borderColor=`${C.purple}25`}>
                                <span style={{ fontSize:12, color:C.offwhite, fontFamily:hf, letterSpacing:1.5, textTransform:'uppercase' }}>{t}</span>
                                <span style={{ fontSize:9, color:C.cyan, fontFamily:hf }}>USE →</span>
                              </button>
                            ))}
                            <button onClick={()=>runAiAssist('title')} style={{ background:'none', border:'none', color:C.muted, fontSize:9, fontFamily:hf, letterSpacing:2, cursor:'pointer', padding:'6px 0' }}>🔄 REGENERATE</button>
                          </div>
                        )}
                        {aiAssistError && (
                          <div style={{ fontSize:9, color:C.orange, fontFamily:bf, marginTop:4 }}>⚠️ {aiAssistError}</div>
                        )}
                      </div>
                    )}
                  </div>

                  {isSponsor ? (
                    <>
                      {/* Venue Type Toggle — sponsor chooses how performers will participate */}
                      <div>
                        <SponsorLabel accent={C.cyan}>🎭 PERFORMANCE TYPE</SponsorLabel>
                        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                          {[['venue','🏛️','DEDICATED VENUE','Performers attend a physical location'],['remote','🌐','REMOTE / ONLINE','Performers stream or participate digitally']].map(([v,icon,label,desc])=>(
                            <button key={v} onClick={()=>setPostData({...postData, venueType:v})}
                              style={{ background:postData.venueType===v?`${C.cyan}15`:C.deep, border:`2px solid ${postData.venueType===v?C.cyan:C.border}`, borderRadius:12, padding:'14px 10px', cursor:'pointer', textAlign:'center', transition:'all 0.2s', boxShadow:postData.venueType===v?`0 0 10px ${C.cyan}40`:'none' }}>
                              <div style={{ fontSize:24, marginBottom:6 }}>{icon}</div>
                              <div style={{ fontSize:11, color:postData.venueType===v?C.cyan:C.mutedHi, fontFamily:hf, letterSpacing:1.5, marginBottom:4 }}>{label}</div>
                              <div style={{ fontSize:9, color:C.muted, fontFamily:bf, lineHeight:1.4 }}>{desc}</div>
                              {postData.venueType===v && <div style={{ width:18, height:18, borderRadius:'50%', background:C.cyan, display:'grid', placeItems:'center', margin:'6px auto 0', fontSize:10, color:C.void, fontWeight:900 }}>✓</div>}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <SponsorLabel accent={C.cyan}>📍 CITY</SponsorLabel>
                        <input value={postData.city} onChange={e=>setPostData({...postData, city:e.target.value})} placeholder="e.g. New York, London, Mumbai..."
                          style={{ width:"100%", background:C.deep, border:`1px solid ${postData.city?`${C.cyan}55`:C.borderHi}`, borderRadius:10, padding:"12px 14px", color:C.white, fontSize:14, fontFamily:bf, outline:"none", transition:"border 0.2s" }}/>
                      </div>
                      <div>
                        <SponsorLabel accent={C.cyan}>{postData.venueType==='remote'?'🌐 PLATFORM / STREAM LINK':'🏟️ VENUE'}</SponsorLabel>
                        <input value={postData.venue} onChange={e=>setPostData({...postData, venue:e.target.value})} placeholder={postData.venueType==='remote'?"e.g. Zoom, YouTube Live, custom link...":"e.g. Madison Square Garden, Central Park..."}
                          style={{ width:"100%", background:C.deep, border:`1px solid ${postData.venue?`${C.cyan}55`:C.borderHi}`, borderRadius:10, padding:"12px 14px", color:C.white, fontSize:14, fontFamily:bf, outline:"none", transition:"border 0.2s" }}/>
                      </div>
                    </>
                  ) : (
                    <div>
                      <SectionLabel accent={C.pink}>LOCATION</SectionLabel>
                      {inp("location","Stadium, Park, Arena...")}
                    </div>
                  )}
                  <div>
                    {isSponsor?<SponsorLabel accent={C.cyan}>CATEGORY</SponsorLabel>:<SectionLabel accent={C.cyan}>CATEGORY</SectionLabel>}
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                      {["Brand","Sports","Fan","Event"].map((cat,i)=>(
                        <button key={i} onClick={()=>setPostData({...postData,category:i})} style={{ background:postData.category===i?`${isSponsor?C.cyan:C.pink}18`:C.deep, color:postData.category===i?isSponsor?C.cyan:C.pink:C.muted, border:`1px solid ${postData.category===i?(isSponsor?C.cyan:C.pink)+'55':C.border}`, borderRadius:6, padding:"7px 14px", fontWeight:700, fontSize:12, letterSpacing:1.5, textTransform:"uppercase", fontFamily:hf }}>{cat}</button>
                      ))}
                    </div>
                  </div>
                  {postViolation && <ViolationBanner v={postViolation}/>}
                  <button onClick={()=>{ if(!postViolation) setPostStep(2); }} disabled={!!postViolation}
                    style={{ background:postViolation?C.deep:`linear-gradient(135deg,${isSponsor?C.cyan:C.pink},${isSponsor?'#0088CC':C.purple})`, border:postViolation?`1px solid ${C.border}`:"none", borderRadius:10, padding:"14px", color:postViolation?C.muted:isSponsor?C.void:C.white, fontWeight:900, fontSize:16, letterSpacing:3, textTransform:"uppercase", opacity:postViolation?0.5:1, fontFamily:hf, cursor:"pointer", boxShadow:postViolation?"none":glowHero(isSponsor?C.cyan:C.pink) }}>
                    {postViolation?`${postViolation.icon} FIX CONTENT FIRST`:"NEXT →"}
                  </button>
                </div>
              )}

              {/* Step 2 — Type, Theme, Cap */}
              {postStep===2 && (
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  <div>
                    {isSponsor?<SponsorLabel accent={C.cyan}>PERFORMANCE TYPE</SponsorLabel>:<SectionLabel accent={C.cyan}>PERFORMANCE TYPE</SectionLabel>}
                    <div style={{ display:"flex", gap:8 }}>
                      {[["individual","🎤 INDIVIDUAL",isSponsor?C.cyan:C.pink],["group","👥 GROUP",isSponsor?C.gold:C.cyan]].map(([val,label,accent])=>(
                        <button key={val} onClick={()=>setPostData({...postData,performanceType:val})} style={{ flex:1, background:postData.performanceType===val?`${accent}18`:C.deep, border:`1px solid ${postData.performanceType===val?accent+'55':C.border}`, borderRadius:10, padding:"12px 8px", color:postData.performanceType===val?accent:C.muted, fontWeight:900, fontSize:12, letterSpacing:1, textTransform:"uppercase", fontFamily:hf, boxShadow:postData.performanceType===val?glowMid(accent):"none", cursor:"pointer" }}>{label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    {isSponsor?<SponsorLabel accent={C.gold}>PERFORMANCE THEME</SponsorLabel>:<SectionLabel accent={C.purple}>PERFORMANCE THEME</SectionLabel>}
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
                      {THEMES.map(theme=>{
                        const themeAc = isSponsor?C.gold:C.purple;
                        return (
                          <button key={theme.id} onClick={()=>setPostData({...postData,theme:theme.id})} style={{ background:postData.theme===theme.id?`${themeAc}18`:C.deep, border:`1px solid ${postData.theme===theme.id?themeAc+'45':C.border}`, borderRadius:8, padding:"10px", textAlign:"left", cursor:"pointer" }}>
                            <div style={{ fontSize:11, fontWeight:900, color:postData.theme===theme.id?themeAc:C.offwhite, fontFamily:hf, letterSpacing:1 }}>{theme.label}</div>
                            <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:2 }}>{theme.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <SliderInput label="👥 PARTICIPANT CAP" value={postData.participantCap} onChange={v=>setPostData({...postData,participantCap:v})} min={5} max={500} step={5} accent={isSponsor?C.cyan:C.lime} format={v=>`${v} performers`} isSponsor={isSponsor}/>

                  {/* ── Performance Date & Time ── */}
                  <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.gold}30` }}>
                    {isSponsor?<SponsorLabel accent={C.gold}>📅 PERFORMANCE DATE & TIME</SponsorLabel>:<SectionLabel accent={C.gold}>📅 PERFORMANCE DATE & TIME</SectionLabel>}
                    <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginBottom:10, lineHeight:1.6 }}>Set when and what time performers should show up. They'll see this on the drop.</div>
                    <div style={{ display:'flex', gap:8 }}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:8, color:C.mutedHi, fontFamily:hf, letterSpacing:2, marginBottom:4 }}>DATE</div>
                        <input type="date" value={postData.performDate} onChange={e=>setPostData({...postData,performDate:e.target.value})}
                          min={new Date().toISOString().split('T')[0]}
                          style={{ width:'100%', background:C.deep, border:`1px solid ${C.gold}30`, borderRadius:8, padding:'10px 12px', color:C.white, fontSize:12, fontFamily:bf, outline:'none', colorScheme:'dark' }}/>
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:8, color:C.mutedHi, fontFamily:hf, letterSpacing:2, marginBottom:4 }}>TIME</div>
                        <input type="time" value={postData.performTime} onChange={e=>setPostData({...postData,performTime:e.target.value})}
                          style={{ width:'100%', background:C.deep, border:`1px solid ${C.gold}30`, borderRadius:8, padding:'10px 12px', color:C.white, fontSize:12, fontFamily:bf, outline:'none', colorScheme:'dark' }}/>
                      </div>
                    </div>
                    {postData.performDate && (() => {
                      const pf = formatPerformDate(postData.performDate, postData.performTime);
                      if (!pf) return null;
                      return (
                        <div style={{ marginTop:10, background:C.deep, borderRadius:8, padding:'10px 12px', border:`1px solid ${pf.isPast?C.orange:C.gold}30`, display:'flex', alignItems:'center', gap:10 }}>
                          <div style={{ width:36, height:36, borderRadius:8, background:`${pf.isPast?C.orange:C.gold}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>
                            {pf.isPast ? '⚠️' : pf.daysAway===0 ? '🔴' : pf.daysAway<=3 ? '🟡' : '📅'}
                          </div>
                          <div>
                            <div style={{ fontSize:11, color:pf.isPast?C.orange:C.gold, fontFamily:hf, letterSpacing:2 }}>{pf.relative}</div>
                            <div style={{ fontSize:10, color:C.offwhite, fontFamily:bf }}>{pf.full}</div>
                            {pf.isPast && <div style={{ fontSize:9, color:C.orange, fontFamily:bf, marginTop:2 }}>This date is in the past</div>}
                          </div>
                        </div>
                      );
                    })()}
                    {!postData.performDate && (
                      <div style={{ marginTop:8, display:'flex', gap:5, flexWrap:'wrap' }}>
                        {[
                          {l:'Today',   fn:()=>{ const d=new Date(); setPostData({...postData,performDate:d.toISOString().split('T')[0]}); }},
                          {l:'Tomorrow',fn:()=>{ const d=new Date(); d.setDate(d.getDate()+1); setPostData({...postData,performDate:d.toISOString().split('T')[0]}); }},
                          {l:'This Weekend',fn:()=>{ const d=new Date(); const day=d.getDay(); const diff=day===0?0:day===6?0:6-day; d.setDate(d.getDate()+diff); setPostData({...postData,performDate:d.toISOString().split('T')[0]}); }},
                          {l:'Next Week',fn:()=>{ const d=new Date(); d.setDate(d.getDate()+7); setPostData({...postData,performDate:d.toISOString().split('T')[0]}); }},
                        ].map(({l,fn})=>(
                          <button key={l} onClick={fn} style={{ background:C.deep, border:`1px solid ${C.gold}25`, borderRadius:6, padding:'4px 10px', color:C.gold, fontSize:9, fontFamily:hf, letterSpacing:1, cursor:'pointer' }}>{l}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  {isSponsor && (
                    <div style={{ background:C.deep, borderRadius:10, padding:'12px', border:`1px solid ${C.cyan}25` }}>
                      <SliderInput label="🤖 AI AUTO-APPROVE THRESHOLD" value={postData.aiThreshold} onChange={v=>setPostData({...postData,aiThreshold:v})} min={40} max={95} step={5} accent={postData.aiThreshold>=80?C.lime:postData.aiThreshold>=60?C.gold:C.orange} format={v=>`${v}/100`} isSponsor={isSponsor}/>
                      <div style={{ display:'flex', justifyContent:'space-between', marginTop:8, fontSize:9, color:C.muted, fontFamily:bf }}>
                        <span>⚡ Auto-approve if AI score ≥ threshold</span>
                        <span style={{ color:postData.aiThreshold>=80?C.lime:postData.aiThreshold>=60?C.gold:C.orange, fontWeight:700 }}>
                          {postData.aiThreshold>=80?'HIGH QUALITY':postData.aiThreshold>=60?'BALANCED':'LENIENT'}
                        </span>
                      </div>
                      <div style={{ marginTop:8, display:'grid', gridTemplateColumns:'1fr 1fr', gap:4 }}>
                        {[['😀 FACE','Visibility'],['🎙️ VOICE','Clarity'],['⚡ ENERGY','Level'],['📝 SCRIPT','Accuracy'],['🛡️ CONTENT','Safety']].map(([icon,label])=>(
                          <div key={label} style={{ background:C.card, borderRadius:6, padding:'5px 8px', display:'flex', gap:6, alignItems:'center' }}>
                            <span style={{ fontSize:12 }}>{icon}</span>
                            <span style={{ fontSize:9, color:C.mutedHi, fontFamily:bf }}>{label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ display:"flex", gap:8 }}>
                    <BackBtn onClick={()=>setPostStep(1)}/>
                    <button onClick={()=>setPostStep(3)} style={{ flex:2, background:`linear-gradient(135deg,${isSponsor?C.cyan:C.pink},${isSponsor?'#0088CC':C.purple})`, border:"none", borderRadius:10, padding:"12px", color:isSponsor?C.void:C.white, fontWeight:900, fontSize:14, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer", boxShadow:glowHero(isSponsor?C.cyan:C.pink) }}>NEXT →</button>
                  </div>
                </div>
              )}

              {/* Step 3 — Script + Reward */}
              {postStep===3 && (
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  <div>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                      {isSponsor?<SponsorLabel accent={C.cyan}>CHANT SCRIPT</SponsorLabel>:<SectionLabel accent={C.pink}>CHANT SCRIPT</SectionLabel>}
                      {isSponsor && (
                        <button onClick={()=>{ setAiAssistMode('script'); setAiAssistResults([]); setAiAssistError(null); setAiAssistPrompt(''); }}
                          style={{ background:`linear-gradient(135deg,${C.purple}30,${C.cyan}30)`, border:`1px solid ${C.purple}50`, borderRadius:8, padding:'4px 10px', color:C.purple, fontSize:9, fontWeight:900, fontFamily:hf, letterSpacing:1.5, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
                          <span style={{ fontSize:11 }}>✨</span> AI WRITE
                        </button>
                      )}
                    </div>
                    <textarea value={postData.script} onChange={e=>{ const d={...postData,script:e.target.value}; setPostData(d); checkMod(d); }} placeholder="What will the crowd chant?" rows={4}
                      style={{ width:"100%", background:C.deep, border:`1px solid ${postViolation?postViolation.color:isSponsor?`${C.cyan}30`:C.borderHi}`, borderRadius:10, padding:"12px 14px", color:C.white, fontSize:14, resize:"none", fontFamily:bf, outline:"none" }}/>
                    <div style={{ display:"flex", justifyContent:"space-between", marginTop:4, fontSize:9, color:C.muted, fontFamily:bf }}>
                      <span>{postData.script.split(/\s+/).filter(Boolean).length}/{postData.wordLimit} words</span>
                      <span>{postData.script.length}/280</span>
                    </div>

                    {/* AI Script Assist Modal */}
                    {isSponsor && aiAssistMode==='script' && (
                      <div className="fade-in" style={{ marginTop:8, background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.purple}40`, position:'relative' }}>
                        <button onClick={()=>setAiAssistMode(null)} style={{ position:'absolute', top:8, right:10, background:'none', border:'none', color:C.muted, fontSize:16, cursor:'pointer', padding:0 }}>✕</button>
                        <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:10 }}>
                          <div style={{ width:28, height:28, borderRadius:8, background:`linear-gradient(135deg,${C.purple},${C.cyan})`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>✨</div>
                          <div>
                            <div style={{ fontSize:11, color:C.purple, fontFamily:hf, letterSpacing:2 }}>AI SCRIPT WRITER</div>
                            <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>Describe the energy you want</div>
                          </div>
                        </div>
                        <div style={{ display:'flex', gap:6, marginBottom:10 }}>
                          <input value={aiAssistPrompt} onChange={e=>setAiAssistPrompt(e.target.value)}
                            placeholder="e.g. aggressive crowd energy, rhythmic clapping chant..."
                            onKeyDown={e=>{ if(e.key==='Enter') runAiAssist('script'); }}
                            style={{ flex:1, background:C.deep, border:`1px solid ${C.purple}30`, borderRadius:8, padding:'9px 12px', color:C.white, fontSize:11, fontFamily:bf, outline:'none' }}/>
                          <button onClick={()=>runAiAssist('script')} disabled={aiAssistLoading}
                            style={{ background:aiAssistLoading?C.deep:`linear-gradient(135deg,${C.purple},${C.cyan})`, border:aiAssistLoading?`1px solid ${C.border}`:'none', borderRadius:8, padding:'9px 14px', color:aiAssistLoading?C.muted:C.white, fontSize:10, fontWeight:900, fontFamily:hf, letterSpacing:1, cursor:aiAssistLoading?'not-allowed':'pointer' }}>
                            {aiAssistLoading?'...':'⚡ GO'}
                          </button>
                        </div>
                        {aiAssistLoading && (
                          <div style={{ textAlign:'center', padding:'14px 0' }}>
                            <div className="blink" style={{ fontSize:10, color:C.purple, fontFamily:hf, letterSpacing:3 }}>✨ WRITING CHANT SCRIPTS...</div>
                          </div>
                        )}
                        {aiAssistResults.length>0 && (
                          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                            {aiAssistResults.map((s,i)=>{
                              const mod = moderateContent(s);
                              return (
                                <button key={i} onClick={()=>{ if(mod) return; const d={...postData,script:s}; setPostData(d); checkMod(d); setAiAssistMode(null); }}
                                  style={{ background:mod?`${C.orange}08`:C.deep, border:`1px solid ${mod?C.orange:C.purple}25`, borderRadius:10, padding:'12px', textAlign:'left', cursor:mod?'not-allowed':'pointer', transition:'all 0.15s', opacity:mod?0.5:1 }}>
                                  <div style={{ fontSize:12, color:C.offwhite, fontFamily:bf, fontStyle:'italic', lineHeight:1.5 }}>"{s}"</div>
                                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:6 }}>
                                    <span style={{ fontSize:8, color:C.muted, fontFamily:bf }}>{s.split(/\s+/).filter(Boolean).length} words</span>
                                    {mod
                                      ? <span style={{ fontSize:8, color:C.orange, fontFamily:hf }}>⚠️ {mod.label}</span>
                                      : <span style={{ fontSize:9, color:C.cyan, fontFamily:hf }}>USE THIS →</span>
                                    }
                                  </div>
                                </button>
                              );
                            })}
                            <button onClick={()=>runAiAssist('script')} style={{ background:'none', border:'none', color:C.muted, fontSize:9, fontFamily:hf, letterSpacing:2, cursor:'pointer', padding:'6px 0' }}>🔄 REGENERATE</button>
                          </div>
                        )}
                        {aiAssistError && (
                          <div style={{ fontSize:9, color:C.orange, fontFamily:bf, marginTop:4 }}>⚠️ {aiAssistError}</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ── Reference Tone Upload (sponsor only) ── */}
                  {isSponsor && (
                    <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.orange}30` }}>
                      <SponsorLabel accent={C.orange}>🎵 REFERENCE TONE · OPTIONAL</SponsorLabel>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginBottom:10, lineHeight:1.6 }}>Upload an audio clip showing the tone, rhythm, or energy you want. Performers will hear this before recording.</div>
                      
                      {!postData.toneRef ? (
                        <>
                          <input type="file" id="tone-upload" accept="audio/*" style={{ display:'none' }}
                            onChange={e=>{
                              const file = e.target.files[0];
                              if (!file) return;
                              if (file.size > 10 * 1024 * 1024) { alert('Max 10MB'); return; }
                              const reader = new FileReader();
                              reader.onload = ev => setPostData({...postData, toneRef:ev.target.result, toneRefName:file.name});
                              reader.readAsDataURL(file);
                            }}
                          />
                          <label htmlFor="tone-upload" style={{ cursor:'pointer' }}>
                            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, background:C.deep, border:`1.5px dashed ${C.orange}40`, borderRadius:10, padding:'16px', transition:'all 0.2s' }}>
                              <span style={{ fontSize:22 }}>🎵</span>
                              <div style={{ textAlign:'left' }}>
                                <div style={{ fontSize:11, color:C.orange, fontFamily:hf, letterSpacing:2 }}>TAP TO UPLOAD AUDIO</div>
                                <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:2 }}>MP3, WAV, M4A · Max 10MB</div>
                              </div>
                            </div>
                          </label>
                          <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginTop:8 }}>
                            {['🎤 Vocal demo','🥁 Beat/rhythm','📣 Crowd energy ref','🎶 Melody guide'].map(hint=>(
                              <div key={hint} style={{ background:C.deep, border:`1px solid ${C.border}`, borderRadius:6, padding:'3px 8px' }}>
                                <span style={{ fontSize:8, color:C.mutedHi, fontFamily:bf }}>{hint}</span>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div style={{ background:C.deep, borderRadius:10, border:`1px solid ${C.orange}40`, overflow:'hidden' }}>
                          <div style={{ padding:'12px 14px', display:'flex', alignItems:'center', gap:10 }}>
                            <button onClick={()=>{
                              if (toneIsPlaying && toneAudioRef.current) { toneAudioRef.current.pause(); toneAudioRef.current.currentTime=0; setToneIsPlaying(false); return; }
                              const audio = new Audio(postData.toneRef);
                              toneAudioRef.current = audio;
                              audio.onended = ()=>setToneIsPlaying(false);
                              audio.play().catch(()=>{});
                              setToneIsPlaying(true);
                            }}
                              style={{ width:40, height:40, borderRadius:'50%', background:toneIsPlaying?`${C.orange}25`:`linear-gradient(135deg,${C.orange},${C.gold})`, border:toneIsPlaying?`2px solid ${C.orange}`:'none', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, cursor:'pointer', flexShrink:0, boxShadow:toneIsPlaying?glowMid(C.orange):'none' }}>
                              {toneIsPlaying ? '⏸' : '▶️'}
                            </button>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontSize:11, color:C.orange, fontFamily:hf, letterSpacing:2, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>🎵 {postData.toneRefName}</div>
                              <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:2 }}>Reference tone uploaded — performers will hear this</div>
                              {toneIsPlaying && (
                                <div style={{ display:'flex', gap:2, marginTop:4 }}>
                                  {Array.from({length:12}).map((_,i)=>(
                                    <div key={i} style={{ width:3, background:C.orange, borderRadius:1, animation:`barPulse ${0.3+Math.random()*0.4}s ease-in-out infinite alternate`, animationDelay:`${i*0.05}s` }}/>
                                  ))}
                                </div>
                              )}
                            </div>
                            <button onClick={()=>{ setPostData({...postData, toneRef:null, toneRefName:''}); if(toneAudioRef.current){toneAudioRef.current.pause();} setToneIsPlaying(false); }}
                              style={{ background:'none', border:'none', color:C.muted, fontSize:14, cursor:'pointer', padding:0, flexShrink:0 }}>✕</button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <SliderInput label="⏱ TIME LIMIT" value={postData.timeLimit} onChange={v=>setPostData({...postData,timeLimit:v})} min={10} max={120} step={5} accent={isSponsor?C.cyan:C.cyan} format={v=>`${v}s`} isSponsor={isSponsor}/>
                  <SliderInput label="📝 WORD LIMIT" value={postData.wordLimit} onChange={v=>setPostData({...postData,wordLimit:v})} min={5} max={50} step={1} accent={isSponsor?C.gold:C.lime} format={v=>`${v} words`} isSponsor={isSponsor}/>
                  {/* Reward pool: gold earns hero glow here */}
                  <div style={{ background:C.card, borderRadius:12, padding:"14px", border:`1px solid ${C.gold}35` }}>
                    {isSponsor?<SponsorLabel accent={C.gold}>💰 REWARD POOL</SponsorLabel>:<SectionLabel accent={C.gold}>💰 REWARD POOL</SectionLabel>}
                    <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                      {[{l:"MINIMUM",v:`$${pricing.minimum}`,c:C.gold},{l:"SUGGESTED",v:`$${pricing.suggested}`,c:C.lime}].map(({l,v,c})=>(
                        <div key={l} style={{ flex:1, background:C.deep, borderRadius:8, padding:"10px", textAlign:"center", border:`1px solid ${c}25` }}>
                          <div style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:2 }}>{l}</div>
                          {/* These are the reward numbers — hero glow */}
                          <div style={{ fontSize:26, fontWeight:900, color:c, fontFamily:hf, textShadow:glowHero(c) }}>{v}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display:"flex", alignItems:"center", background:C.deep, border:`1px solid ${C.gold}35`, borderRadius:8, padding:"10px 12px" }}>
                      <span style={{ color:C.gold, fontWeight:900, fontSize:20, marginRight:8, fontFamily:hf }}>$</span>
                      <input type="number" value={postData.reward} onChange={e=>setPostData({...postData,reward:e.target.value})} placeholder={`Min $${pricing.minimum}`} style={{ flex:1, background:"transparent", border:"none", outline:"none", color:C.white, fontSize:14, fontFamily:bf }}/>
                    </div>
                    {postData.reward && postData.reward < pricing.minimum && (
                      <div style={{ fontSize:10, color:C.orange, marginTop:6, fontFamily:bf }}>⚠️ Below minimum floor of ${pricing.minimum}</div>
                    )}
                    {/* Equal split preview — performers see exactly what they'll earn */}
                    {Number(postData.reward) > 0 && postData.participantCap > 0 && (
                      <div style={{ marginTop:10, background:`${C.gold}08`, border:`1px solid ${C.gold}30`, borderRadius:10, padding:'10px 12px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                        <div>
                          <div style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:2 }}>💸 PER-PERFORMER SHARE</div>
                          <div style={{ fontSize:8, color:C.muted, fontFamily:bf, marginTop:2 }}>Distributed equally after approval</div>
                        </div>
                        <div style={{ textAlign:'right' }}>
                          <div style={{ fontSize:22, color:C.gold, fontFamily:hf, textShadow:glowHero(C.gold) }}>
                            ${Math.floor((Number(postData.reward) * (1 - PLATFORM_FEE)) / postData.participantCap)}
                          </div>
                          <div style={{ fontSize:8, color:C.muted, fontFamily:bf }}>÷ {postData.participantCap} performers</div>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Performer targeting — sponsor only */}
                  {isSponsor && (
                    <div style={{ background:C.card, borderRadius:12, padding:'14px', border:`1px solid ${C.cyan}25` }}>
                      <SponsorLabel accent={C.cyan}>🎯 TARGET PERFORMERS · OPTIONAL</SponsorLabel>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginBottom:12, lineHeight:1.6 }}>Filter who can see and join this drop. Leave blank to reach all performers.</div>
                      {/* Age range */}
                      <div style={{ marginBottom:12 }}>
                        <div style={{ fontSize:9, color:C.cyan, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>🎂 AGE RANGE</div>
                        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                          <input type="number" value={postData.targetAgeMin} min={13} max={postData.targetAgeMax} onChange={e=>setPostData({...postData,targetAgeMin:Number(e.target.value)})}
                            style={{ flex:1, background:C.deep, border:`1px solid ${C.borderHi}`, borderRadius:8, padding:'9px 12px', color:C.white, fontSize:13, fontFamily:bf, outline:'none' }}/>
                          <span style={{ fontSize:11, color:C.muted, fontFamily:bf }}>to</span>
                          <input type="number" value={postData.targetAgeMax} min={postData.targetAgeMin} max={100} onChange={e=>setPostData({...postData,targetAgeMax:Number(e.target.value)})}
                            style={{ flex:1, background:C.deep, border:`1px solid ${C.borderHi}`, borderRadius:8, padding:'9px 12px', color:C.white, fontSize:13, fontFamily:bf, outline:'none' }}/>
                        </div>
                      </div>
                      {/* Gender */}
                      <div style={{ marginBottom:12 }}>
                        <div style={{ fontSize:9, color:C.cyan, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>👤 GENDER</div>
                        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                          {['any','Male','Female','Non-binary'].map(g=>(
                            <button key={g} onClick={()=>setPostData({...postData,targetGender:g})}
                              style={{ padding:'5px 12px', borderRadius:20, border:`1px solid ${postData.targetGender===g?C.cyan:C.border}`, background:postData.targetGender===g?`${C.cyan}18`:C.deep, color:postData.targetGender===g?C.cyan:C.muted, fontSize:10, fontFamily:hf, letterSpacing:1, cursor:'pointer', textTransform:'uppercase' }}>
                              {g==='any'?'ANY':g}
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Country */}
                      <div style={{ marginBottom:12 }}>
                        <div style={{ fontSize:9, color:C.cyan, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>🌍 COUNTRY</div>
                        <select value={postData.targetCountry} onChange={e=>setPostData({...postData,targetCountry:e.target.value})}
                          style={{ width:'100%', background:C.deep, border:`1px solid ${postData.targetCountry!=='any'?`${C.cyan}55`:C.borderHi}`, borderRadius:8, padding:'10px 12px', color:postData.targetCountry!=='any'?C.white:C.muted, fontSize:13, fontFamily:bf, outline:'none', cursor:'pointer' }}>
                          <option value="any">Any Country</option>
                          {['United States','United Kingdom','India','Canada','Australia','Brazil','Germany','France','Japan','South Korea','Nigeria','South Africa','Mexico','Philippines','Indonesia'].map(c=><option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      {/* Availability type */}
                      <div>
                        <div style={{ fontSize:9, color:C.cyan, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>🎭 PERFORMER AVAILABILITY</div>
                        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:6 }}>
                          {[['any','🔓','ANY'],['venue','🏛️','VENUE'],['remote','🌐','REMOTE']].map(([v,icon,label])=>(
                            <button key={v} onClick={()=>setPostData({...postData,targetAvailability:v})}
                              style={{ padding:'8px 4px', borderRadius:8, border:`1px solid ${postData.targetAvailability===v?C.cyan:C.border}`, background:postData.targetAvailability===v?`${C.cyan}15`:C.deep, color:postData.targetAvailability===v?C.cyan:C.muted, fontSize:10, fontFamily:hf, letterSpacing:1, cursor:'pointer', textAlign:'center' }}>
                              <div style={{ fontSize:14, marginBottom:2 }}>{icon}</div>{label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  {/* Sponsor hashtags — the viral distribution mechanic */}
                  {isSponsor && (
                    <div style={{ background:C.card, borderRadius:12, padding:"14px", border:`1px solid ${C.purple}30` }}>
                      <SponsorLabel accent={C.purple}># REQUIRED HASHTAGS</SponsorLabel>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginBottom:10, lineHeight:1.6 }}>Performers must include these when sharing to social media. Their reward only unlocks after posting.</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 }}>
                        {(postData.hashtags.length>0 ? postData.hashtags : ['#Roaro']).map((tag,i)=>(
                          <div key={i} style={{ background:`${C.purple}18`, border:`1px solid ${C.purple}45`, borderRadius:20, padding:'4px 10px', display:'flex', alignItems:'center', gap:5 }}>
                            <span style={{ fontSize:10, color:C.purple, fontFamily:hf, letterSpacing:1 }}>{tag}</span>
                            {tag !== '#Roaro' && <button onClick={()=>setPostData({...postData,hashtags:postData.hashtags.filter((_,j)=>j!==i)})} style={{ background:'none', border:'none', color:C.muted, fontSize:12, cursor:'pointer', padding:0, lineHeight:1 }}>✕</button>}
                          </div>
                        ))}
                      </div>
                      <div style={{ display:'flex', gap:6 }}>
                        <input
                          placeholder="Add hashtag e.g. #NikeNYC"
                          id="hashtagInput"
                          onKeyDown={e=>{ if(e.key==='Enter'||e.key===' '){
                            const val = e.target.value.trim().replace(/^#*/,'');
                            if(val && postData.hashtags.length < 8){ setPostData({...postData,hashtags:[...postData.hashtags,`#${val}`]}); e.target.value=''; }
                          }}}
                          style={{ flex:1, background:C.deep, border:`1px solid ${C.purple}30`, borderRadius:8, padding:'9px 12px', color:C.white, fontSize:12, fontFamily:bf, outline:'none' }}
                        />
                        <button onClick={()=>{
                          const el = document.getElementById('hashtagInput');
                          const val = el.value.trim().replace(/^#*/,'');
                          if(val && postData.hashtags.length<8){ setPostData({...postData,hashtags:[...postData.hashtags,`#${val}`]}); el.value=''; }
                        }} style={{ background:`${C.purple}20`, border:`1px solid ${C.purple}45`, borderRadius:8, padding:'9px 14px', color:C.purple, fontSize:11, fontFamily:hf, letterSpacing:1, cursor:'pointer' }}>ADD</button>
                      </div>
                      <div style={{ fontSize:8, color:C.muted, fontFamily:bf, marginTop:6 }}>Press Enter or Space to add · Max 8 tags · #Roaro always included</div>
                    </div>
                  )}
                  {postViolation && <ViolationBanner v={postViolation}/>}
                  <div style={{ display:"flex", gap:8 }}>
                    <BackBtn onClick={()=>setPostStep(2)}/>
                    <button onClick={()=>{ if(!postViolation) setPostStep(4); }} disabled={!!postViolation}
                      style={{ flex:2, background:postViolation?C.deep:`linear-gradient(135deg,${isSponsor?C.cyan:C.pink},${isSponsor?'#0088CC':C.purple})`, border:postViolation?`1px solid ${C.border}`:"none", borderRadius:10, padding:"12px", color:postViolation?C.muted:isSponsor?C.void:C.white, fontWeight:900, fontSize:14, letterSpacing:2, textTransform:"uppercase", opacity:postViolation?0.5:1, fontFamily:hf, cursor:"pointer", boxShadow:postViolation?"none":glowHero(isSponsor?C.cyan:C.pink) }}>REVIEW →</button>
                  </div>
                </div>
              )}

              {/* Step 4 — Review */}
              {postStep===4 && (
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  <div className="scanlines" style={{ background:C.card, borderRadius:14, overflow:"hidden", border:`1px solid ${isSponsor?C.cyan+'30':C.borderHi}` }}>
                    <div style={{ height:2, background:`linear-gradient(90deg,${isSponsor?C.cyan:C.lime},${isSponsor?C.gold:C.cyan})` }}/>
                    <div style={{ padding:16 }}>
                      <div style={{ fontSize:9, color:isSponsor?C.cyan:C.lime, letterSpacing:3, textTransform:"uppercase", marginBottom:8, fontFamily:hf }}>📋 REVIEW YOUR REQUEST</div>
                      <div style={{ fontSize:18, color:C.white, fontWeight:900, letterSpacing:2, textTransform:"uppercase", marginBottom:4, fontFamily:hf }}>{postData.title||"UNTITLED CHANT"}</div>
                      <div style={{ fontSize:11, color:C.mutedHi, marginBottom:8, fontFamily:bf }}>📍 {postData.location||"No location"}</div>
                      <div style={{ background:C.deep, borderRadius:8, padding:"10px 12px", fontSize:13, color:C.offwhite, fontStyle:"italic", marginBottom:10, fontFamily:bf, borderLeft:`2px solid ${isSponsor?C.cyan:C.lime}` }}>"{postData.script||"No script yet"}"</div>
                      {/* Tone reference in review */}
                      {isSponsor && postData.toneRef && (
                        <div style={{ background:C.deep, borderRadius:8, padding:'8px 12px', marginBottom:10, border:`1px solid ${C.orange}30`, display:'flex', alignItems:'center', gap:8 }}>
                          <button onClick={()=>{
                            if(toneIsPlaying && toneAudioRef.current){toneAudioRef.current.pause();toneAudioRef.current.currentTime=0;setToneIsPlaying(false);return;}
                            const a=new Audio(postData.toneRef);toneAudioRef.current=a;a.onended=()=>setToneIsPlaying(false);a.play().catch(()=>{});setToneIsPlaying(true);
                          }} style={{ width:28, height:28, borderRadius:'50%', background:toneIsPlaying?`${C.orange}25`:`linear-gradient(135deg,${C.orange},${C.gold})`, border:toneIsPlaying?`1.5px solid ${C.orange}`:'none', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, cursor:'pointer', flexShrink:0 }}>
                            {toneIsPlaying?'⏸':'▶️'}
                          </button>
                          <div>
                            <div style={{ fontSize:9, color:C.orange, fontFamily:hf, letterSpacing:2 }}>🎵 REFERENCE TONE</div>
                            <div style={{ fontSize:8, color:C.muted, fontFamily:bf }}>{postData.toneRefName}</div>
                          </div>
                        </div>
                      )}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6, marginBottom:12 }}>
                        {[
                          { l:"TYPE",  v:postData.performanceType==="group"?"👥 Group":"🎤 Solo" },
                          { l:"THEME", v:THEMES.find(t=>t.id===postData.theme)?.label||postData.theme },
                          { l:"TIME",  v:`${postData.timeLimit}s limit` },
                          { l:"WORDS", v:`${postData.wordLimit} max` },
                          { l:"CAP",   v:`${postData.participantCap} performers` },
                          ...(postData.performDate?[{ l:"📅 DATE", v:formatPerformDate(postData.performDate,postData.performTime)?.full||postData.performDate }]:[]),
                          ...(isSponsor?[{ l:"🤖 AI THRESHOLD", v:`${postData.aiThreshold}/100` }]:[]),
                          ...(isSponsor && postData.toneRef?[{ l:"🎵 TONE REF", v:'Uploaded' }]:[]),
                        ].map(({l,v})=>(
                          <div key={l} style={{ background:C.deep, borderRadius:6, padding:"6px 8px" }}>
                            <div style={{ fontSize:8, color:C.muted, fontFamily:hf, letterSpacing:2 }}>{l}</div>
                            <div style={{ fontSize:11, color:C.offwhite, fontFamily:bf, fontWeight:600 }}>{v}</div>
                          </div>
                        ))}
                      </div>
                      {/* Reward: hero glow on review — confirm what they're spending/offering */}
                      <div style={{ fontSize:22, fontWeight:900, color:postData.reward>0?C.gold:C.lime, letterSpacing:2, fontFamily:hf, textShadow:postData.reward>0?glowHero(C.gold):"none", marginBottom:postData.reward>0&&isSponsor?10:0 }}>
                        {postData.reward>0?`$${postData.reward} REWARD POOL`:"🎉 FREE / JUST FOR THE VIBE"}
                      </div>
                      {isSponsor && (postData.hashtags.length>0||true) && (
                        <div style={{ marginTop:8, display:'flex', flexWrap:'wrap', gap:5 }}>
                          {(postData.hashtags.length>0?postData.hashtags:['#Roaro']).map((tag,i)=>(
                            <span key={i} style={{ background:`${C.purple}15`, border:`1px solid ${C.purple}40`, borderRadius:14, padding:'2px 8px', fontSize:9, color:C.purple, fontFamily:hf }}>{tag}</span>
                          ))}
                        </div>
                      )}
                      {isSponsor && Number(postData.reward)>0 && (
                        <div style={{ background:C.deep, borderRadius:8, padding:'10px 12px', border:`1px solid ${C.border}`, marginTop:4 }}>
                          <div style={{ fontSize:8, color:C.muted, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>💳 PAYMENT BREAKDOWN</div>
                          {[
                            { l:'Reward Pool',    v:`$${Number(postData.reward).toFixed(2)}`,                     c:C.gold },
                            { l:'Roaro Fee 15%', v:`$${(Number(postData.reward)*PLATFORM_FEE).toFixed(2)}`,      c:C.muted },
                            { l:'Total Charged',  v:`$${(Number(postData.reward)*(1+PLATFORM_FEE)).toFixed(2)}`,  c:C.cyan  },
                          ].map(({l,v,c},i,arr)=>(
                            <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:i<arr.length-1?`1px solid ${C.border}`:'none' }}>
                              <span style={{ fontSize:9, color:C.mutedHi, fontFamily:bf }}>{l}</span>
                              <span style={{ fontSize:10, color:c, fontFamily:hf, letterSpacing:1 }}>{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <BackBtn onClick={()=>setPostStep(3)}/>
                    {/* Final CTA: hero glow, the most important button in the sponsor flow */}
                    <button onClick={async ()=>{
                      const cats = ["Brand","Sports","Fan","Event"];
                      // Save to Supabase
                      if (dbUser) {
                        const { data: newDbDrop, error } = await supabase.from('drops').insert({
                          sponsor_id: dbUser.id,
                          title: postData.title || 'UNTITLED CHANT',
                          script: postData.script || '',
                          category: cats[postData.category] || 'Brand',
                          theme: postData.theme,
                          venue_type: postData.venueType || 'venue',
                          location: postData.location || `${postData.venue||'TBD'}, ${postData.city||''}`,
                          city: postData.city,
                          venue: postData.venue,
                          reward: Number(postData.reward) || 0,
                          participant_cap: postData.participantCap,
                          time_limit: postData.timeLimit,
                          word_limit: postData.wordLimit,
                          ai_threshold: postData.aiThreshold,
                          hashtags: postData.hashtags.length > 0 ? postData.hashtags : ['#Roaro'],
                          tone_ref_label: postData.toneRefName || null,
                          perform_date: postData.performDate || null,
                          perform_time: postData.performTime || null,
                          status: 'open',
                          target_age_min: postData.targetAgeMin,
                          target_age_max: postData.targetAgeMax,
                          target_gender: postData.targetGender,
                          target_country: postData.targetCountry,
                          target_availability: postData.targetAvailability,
                        }).select().single();
                        if (!error && newDbDrop) await loadDrops();
                      } else {
                        // Offline fallback — add locally
                        const accentMap = { 0:C.pink, 1:C.cyan, 2:C.purple, 3:C.lime };
                        setDrops(prev => [{
                          id: Date.now(), sponsor: obName||'My Brand', avatar:'📣',
                          title: postData.title||'UNTITLED CHANT',
                          location: postData.location||`${postData.venue||'TBD'}, ${postData.city||''}`,
                          reward: Number(postData.reward)||0, participants:0,
                          deadline: postData.performDate ? formatPerformDate(postData.performDate,postData.performTime)?.relative||'OPEN':'24h 00m',
                          category: cats[postData.category]||'Brand', script:postData.script||'',
                          accent: accentMap[postData.category]||C.pink, status:'open',
                          timeLimit:postData.timeLimit, wordLimit:postData.wordLimit,
                          participantCap:postData.participantCap, hashtags:postData.hashtags.length>0?postData.hashtags:['#Roaro'],
                          hasToneRef:!!postData.toneRef, toneRefLabel:postData.toneRefName||null,
                          performDate:postData.performDate||null, performTime:postData.performTime||null,
                          theme:postData.theme, performanceType:postData.performanceType,
                          aiThreshold:postData.aiThreshold, venueType:postData.venueType||'venue', isNew:true,
                        }, ...prev]);
                      }
                      setPostStep(1);
                      setPostData({title:"",location:"",city:"",venue:"",script:"",reward:"",category:0,performanceType:"individual",theme:"hype",timeLimit:30,wordLimit:15,participantCap:50,aiThreshold:70,hashtags:[],toneRef:null,toneRefName:"",performDate:"",performTime:"",venueType:"venue",targetAgeMin:18,targetAgeMax:60,targetGender:"any",targetCountry:"any",targetAvailability:"any"});
                      setPostViolation(null); setAiAssistMode(null); setAiAssistResults([]);
                      if(toneAudioRef.current){toneAudioRef.current.pause();} setToneIsPlaying(false);
                      setActiveTab(0);
                      setTimeout(()=> setNotif({ icon:'🚀', title:'DROP IS LIVE!', body:`"${postData.title||'Your drop'}" is now visible to performers.` }), 500);
                    }}
                      style={{ flex:2, background:`linear-gradient(135deg,${isSponsor?C.cyan:C.pink},${isSponsor?C.gold:C.purple})`, border:"none", borderRadius:10, padding:"13px", color:isSponsor?C.void:C.white, fontWeight:900, fontSize:16, letterSpacing:3, textTransform:"uppercase", fontFamily:hf, boxShadow:glowHero(isSponsor?C.cyan:C.pink), cursor:"pointer" }}>
                      🚀 DROP IT!
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══ RECORD ═══ */}
          {activeTab===2 && (
            <div className="fade-in" style={{ padding:"12px 14px" }}>
              <div style={{ fontSize:22, color:C.white, fontWeight:900, letterSpacing:3, textTransform:"uppercase", fontFamily:hf }}>RECORD & SHARE 🎬</div>
              <div style={{ fontSize:9, color:C.muted, marginBottom:10, letterSpacing:2, textTransform:"uppercase", fontFamily:bf }}>PERFORM YOUR ACCEPTED CHANT</div>

              {/* Active brief — clean, no glow, just structure */}
              {joined.length>0 && (() => {
                const req = drops.find(r=>r.id===joined[joined.length-1]);
                return req ? (
                  <div style={{ background:C.card, borderRadius:12, padding:"10px 12px", marginBottom:10, border:`1px solid ${C.borderHi}`, borderLeft:`3px solid ${req.accent}` }}>
                    <div style={{ fontSize:8, color:req.accent, fontFamily:hf, letterSpacing:2, textTransform:"uppercase", marginBottom:4 }}>ACTIVE CHANT</div>
                    <div style={{ fontSize:13, fontWeight:900, color:C.white, textTransform:"uppercase", letterSpacing:1, fontFamily:hf }}>{req.title}</div>
                    <div style={{ fontSize:10, color:C.mutedHi, fontStyle:"italic", fontFamily:bf, marginTop:2 }}>"{req.script}"</div>
                    <div style={{ display:"flex", gap:4, marginTop:6 }}>
                      {[{icon:"⏱",v:`${req.timeLimit}s`,c:C.cyan},{icon:"📝",v:`${req.wordLimit}w`,c:C.lime},{icon:"💰",v:req.reward>0?`$${req.reward}`:"FREE",c:req.reward>0?C.gold:C.lime}].map(({icon,v,c})=>(
                        <div key={icon} style={{ background:C.deep, border:`1px solid ${C.border}`, borderRadius:3, padding:"1px 5px", fontSize:8, color:c, fontFamily:hf }}>{icon} {v}</div>
                      ))}
                    </div>
                    {/* Tone ref mini player */}
                    {req.hasToneRef && (
                      <button onClick={()=>{
                        if(toneIsPlaying){setToneIsPlaying(false);return;}
                        setToneIsPlaying(true);
                        setTimeout(()=>setToneIsPlaying(false),4000);
                      }}
                        style={{ width:'100%', marginTop:8, background:toneIsPlaying?`${C.orange}12`:C.deep, border:`1px solid ${C.orange}30`, borderRadius:6, padding:'6px 10px', display:'flex', alignItems:'center', gap:8, cursor:'pointer' }}>
                        <span style={{ fontSize:12 }}>{toneIsPlaying?'⏸':'▶️'}</span>
                        <span style={{ fontSize:9, color:C.orange, fontFamily:hf, letterSpacing:1.5 }}>🎵 {req.toneRefLabel||'LISTEN TO REFERENCE'}</span>
                        {toneIsPlaying && (
                          <div style={{ display:'flex', gap:1.5, alignItems:'center', height:14, marginLeft:'auto' }}>
                            {Array.from({length:6}).map((_,i)=>(
                              <div key={i} style={{ width:2, background:C.orange, borderRadius:1, animation:`barPulse ${0.3+Math.random()*0.3}s ease-in-out infinite alternate`, animationDelay:`${i*0.06}s` }}/>
                            ))}
                          </div>
                        )}
                      </button>
                    )}
                    {/* Performance date/time mini */}
                    {req.performDate && (() => {
                      const pf = formatPerformDate(req.performDate, req.performTime);
                      return pf ? (
                        <div style={{ marginTop:6, background:C.deep, border:`1px solid ${C.gold}25`, borderRadius:6, padding:'5px 10px', display:'flex', alignItems:'center', gap:6 }}>
                          <span style={{ fontSize:11 }}>{pf.daysAway===0?'🔴':pf.daysAway<=1?'🟡':'📅'}</span>
                          <span style={{ fontSize:9, color:C.gold, fontFamily:hf, letterSpacing:1 }}>{pf.relative}</span>
                          <span style={{ fontSize:8, color:C.mutedHi, fontFamily:bf, marginLeft:'auto' }}>{pf.full}</span>
                        </div>
                      ) : null;
                    })()}
                  </div>
                ) : null;
              })()}

              {/* No active chant */}
              {joined.length===0 && !recording && !recorded && (
                <div style={{ background:C.card, borderRadius:12, padding:"16px", marginBottom:10, border:`1px solid ${C.border}`, textAlign:"center" }}>
                  <div style={{ fontSize:28, marginBottom:6 }}>🎤</div>
                  <div style={{ fontSize:13, color:C.mutedHi, fontFamily:hf, letterSpacing:2 }}>NO ACTIVE CHANT</div>
                  <div style={{ fontSize:10, color:C.muted, fontFamily:bf, marginTop:4 }}>Go to Feed and accept a chant first.</div>
                  <button onClick={()=>setActiveTab(0)} style={{ marginTop:10, background:"transparent", border:`1px solid ${C.pink}50`, borderRadius:8, padding:"8px 20px", color:C.pink, fontSize:11, fontWeight:700, fontFamily:hf, letterSpacing:2, cursor:"pointer" }}>BROWSE FEED →</button>
                </div>
              )}

              {/* Camera */}
              {(joined.length>0||recording||recorded) && (
                <div style={{ background:"#000", borderRadius:14, aspectRatio:"9/16", maxHeight:220, display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", marginBottom:10, position:"relative", overflow:"hidden", border:`1px solid ${recording?C.pink+'80':recorded?C.lime+'80':C.border}`, transition:"border 0.3s" }}>
                  <div style={{ position:"absolute", inset:0, backgroundImage:`repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.10) 2px,rgba(0,0,0,0.10) 4px)`, pointerEvents:"none" }}/>
                  {recording && <>
                    <div className="blink" style={{ position:"absolute", top:12, right:12, background:C.pink, borderRadius:"50%", width:10, height:10 }}/>
                    <div style={{ position:"absolute", top:12, left:12, background:"rgba(255,0,110,0.85)", color:C.white, fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:4, letterSpacing:2, fontFamily:hf }}>● REC</div>
                  </>}
                  {recorded && !recording && (
                    <div style={{ position:"absolute", top:12, left:12, background:"rgba(173,255,2,0.85)", color:C.black, fontSize:9, fontWeight:700, padding:"2px 8px", borderRadius:4, letterSpacing:2, fontFamily:hf }}>✅ READY</div>
                  )}
                  <div style={{ fontSize:44, filter:recording?`drop-shadow(0 0 16px ${C.pink})`:recorded?`drop-shadow(0 0 16px ${C.lime})`:"none" }}>{recorded?"🎬":recording?"🎤":"📸"}</div>
                  <div style={{ color:C.muted, fontSize:10, fontWeight:700, marginTop:8, letterSpacing:3, textTransform:"uppercase", fontFamily:hf }}>{recorded?"RECORDED ✅":recording?"RECORDING...":"CAMERA READY"}</div>
                  {joined.length>0 && (() => {
                    const req = drops.find(r=>r.id===joined[joined.length-1]);
                    return req ? (
                      <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"rgba(0,0,0,0.6)", padding:"6px 10px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ fontSize:8, color:C.mutedHi, fontFamily:hf, letterSpacing:1 }}>via <span style={{ color:req.accent }}>{req.sponsor}</span></div>
                        <div style={{ fontSize:9, fontWeight:900, color:req.reward>0?C.gold:C.lime, fontFamily:hf }}>{req.reward>0?`💰 $${req.reward}`:"🎉 FREE"}</div>
                      </div>
                    ) : null;
                  })()}
                </div>
              )}

              {/* ── Auto GPS status card ── */}
              {joined.length>0 && !recorded && (() => {
                const ARROWS = {'N':'↑','NE':'↗','E':'→','SE':'↘','S':'↓','SW':'↙','W':'←','NW':'↖'};
                const arrow = ARROWS[gpsHeading] || '↑';
                const isBlocked = gpsState==='idle' || gpsState==='locating' || gpsState==='approaching';

                return (
                  <div style={{ marginBottom:8 }}>
                    {/* LOCATING */}
                    {(gpsState==='idle'||gpsState==='locating') && (
                      <div style={{ background:C.deep, borderRadius:12, padding:'12px 14px', border:`1px solid ${C.cyan}30`, display:'flex', gap:10, alignItems:'center' }}>
                        <span className="blink" style={{ fontSize:20 }}>📡</span>
                        <div>
                          <div style={{ fontSize:11, color:C.cyan, fontFamily:hf, letterSpacing:2 }}>ACQUIRING GPS...</div>
                          <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:2 }}>Checking your location against the venue</div>
                        </div>
                      </div>
                    )}

                    {/* APPROACHING — live navigation */}
                    {gpsState==='approaching' && (
                      <div style={{ background:C.deep, borderRadius:12, border:`1px solid ${C.orange}40`, overflow:'hidden' }}>
                        <div style={{ height:2, background:`linear-gradient(90deg,${C.orange},${C.gold})` }}/>
                        <div style={{ padding:'12px 14px' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                            <div>
                              <div style={{ fontSize:10, color:C.orange, fontFamily:hf, letterSpacing:3, marginBottom:3 }}>HEAD {gpsHeading} · KEEP WALKING</div>
                              <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>Stay on this path to reach the venue</div>
                            </div>
                            {/* Big compass arrow */}
                            <div style={{ width:52, height:52, borderRadius:'50%', background:`${C.orange}15`, border:`2px solid ${C.orange}40`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, color:C.orange, flexShrink:0 }}>{arrow}</div>
                          </div>
                          {/* Distance progress bar */}
                          <div style={{ marginBottom:8 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                              <span style={{ fontSize:9, color:C.muted, fontFamily:bf }}>DISTANCE TO VENUE</span>
                              <span style={{ fontSize:14, color:C.gold, fontFamily:hf, fontWeight:900, letterSpacing:1 }}>{gpsDistance}m</span>
                            </div>
                            <div style={{ background:`${C.border}`, borderRadius:4, height:5, overflow:'hidden' }}>
                              <div style={{ width:`${Math.max(5, Math.min(100, 100-(gpsDistance/30)))}%`, height:'100%', background:`linear-gradient(90deg,${C.orange},${C.gold})`, borderRadius:4, transition:'width 0.8s ease' }}/>
                            </div>
                            <div style={{ display:'flex', justifyContent:'space-between', marginTop:3, fontSize:8, color:C.muted, fontFamily:bf }}>
                              <span>START</span><span style={{ color:C.lime }}>● 500m radius</span><span>VENUE</span>
                            </div>
                          </div>
                          {/* Cardinal breadcrumbs */}
                          <div style={{ display:'flex', gap:5 }}>
                            {['N','NE','E','SE','S','SW','W','NW'].map(d=>(
                              <div key={d} style={{ flex:1, textAlign:'center', padding:'3px 0', borderRadius:4, background:d===gpsHeading?`${C.orange}25`:C.card, border:`1px solid ${d===gpsHeading?C.orange:C.border}` }}>
                                <span style={{ fontSize:8, color:d===gpsHeading?C.orange:C.muted, fontFamily:hf }}>{d}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* VERIFIED */}
                    {gpsState==='verified' && (
                      <div style={{ background:`${C.lime}08`, border:`1px solid ${C.lime}40`, borderRadius:12, padding:'12px 14px', display:'flex', gap:12, alignItems:'center' }}>
                        <div style={{ width:42, height:42, borderRadius:'50%', background:`${C.lime}18`, border:`2px solid ${C.lime}60`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0, boxShadow:glowMid(C.lime) }}>✅</div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:12, color:C.lime, fontFamily:hf, letterSpacing:2, marginBottom:2 }}>YOU'RE IN POSITION</div>
                          <div style={{ fontSize:9, color:C.mutedHi, fontFamily:bf }}>
                            {gpsDistance}m from venue · GPS locked · You're good to record
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MISMATCH — still let them record with a warning */}
                    {gpsState==='mismatch' && (
                      <div style={{ background:`${C.orange}08`, border:`1px solid ${C.orange}40`, borderRadius:12, padding:'12px 14px', display:'flex', gap:10, alignItems:'center' }}>
                        <span style={{ fontSize:20 }}>⚠️</span>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:11, color:C.orange, fontFamily:hf, letterSpacing:2, marginBottom:2 }}>TOO FAR FROM VENUE</div>
                          <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>
                            {gpsDistance}m away · Sponsor requires &lt;500m · Payout may be withheld
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Record button — locked while approaching/locating */}
                    <button onClick={()=>{
                      if (isBlocked) return;
                      setRecording(true);
                      setTimeout(()=>{ setRecording(false); setRecorded(true); }, 3000);
                    }}
                      style={{ width:'100%', marginTop:8, background:isBlocked?`${C.pink}12`:recording?`${C.pink}25`:`linear-gradient(135deg,${C.pink},${C.purple})`, border:isBlocked?`1px solid ${C.pink}20`:recording?`1px solid ${C.pink}50`:'none', borderRadius:12, padding:'16px', color:isBlocked?`${C.pink}40`:recording?C.pink:C.white, fontWeight:900, fontSize:18, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, boxShadow:isBlocked||recording?'none':glowHero(C.pink), cursor:isBlocked?'not-allowed':'pointer', opacity:isBlocked?0.35:1, transition:'all 0.3s' }}>
                      {recording?'🔴 RECORDING...':isBlocked?'⏳ WAITING FOR GPS...':'🎤 START RECORDING'}
                    </button>
                  </div>
                );
              })()}

              {/* AI Analysis results — auto-triggered, shown after analysing completes */}
              {recorded && !shared && !analysing && aiScores && (
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {aiScores && (
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      <div style={{ background:C.card, borderRadius:12, padding:"14px", border:`1px solid ${C.purple}35` }}>
                        <div style={{ fontSize:10, color:C.purple, fontFamily:hf, letterSpacing:3, marginBottom:10 }}>🤖 AI ANALYSIS COMPLETE</div>
                        {[['😀 FACE VISIBILITY',aiScores.face],['🎙️ VOICE CLARITY',aiScores.voice],['⚡ ENERGY LEVEL',aiScores.energy],['📝 SCRIPT ACCURACY',aiScores.script],['🛡️ CONTENT SAFETY', 98]].map(([label,score])=>{
                          const col = score>=80?C.lime:score>=65?C.gold:C.orange;
                          return (
                            <div key={label} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:7 }}>
                              <div style={{ fontSize:9, color:C.mutedHi, fontFamily:bf, width:110, flexShrink:0 }}>{label}</div>
                              <div style={{ flex:1, background:C.deep, borderRadius:4, height:6, overflow:'hidden' }}>
                                <div style={{ width:`${score}%`, height:'100%', background:`linear-gradient(90deg,${col},${col}AA)`, borderRadius:4, transition:'width 0.6s ease' }}/>
                              </div>
                              <div style={{ fontSize:11, color:col, fontFamily:hf, width:28, textAlign:'right', flexShrink:0 }}>{score}</div>
                            </div>
                          );
                        })}
                        <div style={{ marginTop:10, paddingTop:10, borderTop:`1px solid ${C.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <span style={{ fontSize:11, color:C.mutedHi, fontFamily:hf, letterSpacing:2 }}>OVERALL SCORE</span>
                          <span style={{ fontSize:26, fontWeight:900, fontFamily:hf, color:aiScores.overall>=80?C.lime:aiScores.overall>=65?C.gold:C.orange, textShadow:glowHero(aiScores.overall>=80?C.lime:aiScores.overall>=65?C.gold:C.orange) }}>{aiScores.overall}/100</span>
                        </div>
                      </div>
                      {aiError && (
                        <div style={{ display:'flex', gap:6, alignItems:'center', padding:'6px 10px', background:`${C.orange}10`, borderRadius:6, border:`1px solid ${C.orange}25` }}>
                          <span style={{ fontSize:12 }}>⚠️</span>
                          <span style={{ fontSize:9, color:C.orange, fontFamily:bf }}>{aiError}</span>
                        </div>
                      )}
                      <button onClick={()=>setShareScreen(true)} style={{ width:"100%", background:`linear-gradient(135deg,${C.lime},${C.cyan})`, border:"none", borderRadius:12, padding:"15px", color:C.black, fontWeight:900, fontSize:16, letterSpacing:3, textTransform:"uppercase", fontFamily:hf, boxShadow:glowHero(C.lime), cursor:"pointer" }}>📲 SHARE TO SOCIALS →</button>
                      <button onClick={()=>{ setRecorded(false); setAiScores(null); setAiError(null); setShareScreen(false); setPerfHashtags([]); setShareConfirmed(false); setSharePlatforms([]); }} style={{ width:"100%", background:"transparent", border:`1px solid ${C.border}`, borderRadius:12, padding:"11px", color:C.muted, fontSize:12, fontWeight:700, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer" }}>🔄 RE-RECORD</button>
                    </div>
                  )}
                </div>
              )}

              {/* AI Analysing animation */}
              {analysing && (
                <div className="fade-in" style={{ background:C.card, borderRadius:12, padding:"18px", border:`1px solid ${C.purple}45`, textAlign:'center' }}>
                  <div style={{ fontSize:32, marginBottom:8, filter:`drop-shadow(0 0 12px ${C.purple})` }}>🤖</div>
                  <div style={{ fontSize:14, color:C.purple, fontFamily:hf, letterSpacing:3, marginBottom:4 }}>ANALYSING YOUR PERFORMANCE</div>
                  <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginBottom:14 }}>Sending to Roaro AI · backend processing</div>
                  {[['😀 Scanning face visibility',1],['🎙️ Analysing voice clarity',2],['⚡ Measuring energy level',3],['📝 Checking script accuracy',4],['🛡️ Scanning for prohibited content',5]].map(([label,step])=>(
                    <div key={label} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                      <div style={{ width:16, height:16, borderRadius:'50%', background:analyseStep>=step?C.lime:C.border, flexShrink:0, transition:'background 0.3s', boxShadow:analyseStep>=step?glowMid(C.lime):'none' }}/>
                      <div style={{ fontSize:10, color:analyseStep>=step?C.offwhite:C.muted, fontFamily:bf, textAlign:'left', transition:'color 0.3s' }}>{label}</div>
                      {analyseStep===step && <span className="blink" style={{ fontSize:10, color:C.purple, marginLeft:'auto' }}>●</span>}
                    </div>
                  ))}
                </div>
              )}

              {/* ── SOCIAL SHARE COMPOSER ── */}
              {recorded && !shared && shareScreen && aiScores && (() => {
                const req = drops.find(r=>r.id===joined[joined.length-1]);
                const PLATFORMS = [
                  { id:'instagram', icon:'📸', label:'Instagram', color:'#E1306C' },
                  { id:'tiktok',    icon:'🎵', label:'TikTok',    color:'#69C9D0' },
                  { id:'twitter',   icon:'🐦', label:'Twitter/X', color:'#1DA1F2' },
                  { id:'youtube',   icon:'▶️', label:'YouTube',   color:'#FF0000' },
                ];
                const reqTags  = req?.hashtags || ['#Roaro'];
                const allTags  = [...reqTags, ...perfHashtags];
                const caption  = `${req?.script || ''}

${allTags.join(' ')}`;
                const canShare = sharePlatforms.length > 0;
                const threshold = 70;
                const passes   = aiScores.overall >= threshold;
                return (
                  <div className="fade-in" style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    {/* Score badge at top */}
                    <div style={{ display:'flex', gap:8, alignItems:'center', background:C.deep, borderRadius:10, padding:'10px 12px', border:`1px solid ${passes?C.lime+'40':C.orange+'40'}` }}>
                      <div style={{ width:38, height:38, borderRadius:'50%', background:passes?`${C.lime}18`:`${C.orange}18`, border:`2px solid ${passes?C.lime:C.orange}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>🤖</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:10, color:passes?C.lime:C.orange, fontFamily:hf, letterSpacing:2 }}>{passes?'AI APPROVED · FULL REWARD':'BELOW THRESHOLD · SHARE FOR PARTIAL REWARD'}</div>
                        <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:1 }}>Score {aiScores.overall}/100 · {passes?'Full':'50%'} reward on share</div>
                      </div>
                      <div style={{ fontSize:20, color:passes?C.lime:C.orange, fontFamily:hf, fontWeight:900, textShadow:passes?glowHero(C.lime):'none' }}>{aiScores.overall}</div>
                    </div>

                    {/* Platform picker */}
                    <div style={{ background:C.card, borderRadius:12, padding:'12px 14px', border:`1px solid ${C.border}` }}>
                      <div style={{ fontSize:9, color:C.mutedHi, fontFamily:hf, letterSpacing:3, marginBottom:10 }}>📱 SHARE ON</div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                        {PLATFORMS.map(p=>{
                          const sel = sharePlatforms.includes(p.id);
                          return (
                            <button key={p.id} onClick={()=>setSharePlatforms(prev=>sel?prev.filter(x=>x!==p.id):[...prev,p.id])}
                              style={{ background:sel?`${p.color}20`:C.deep, border:`1.5px solid ${sel?p.color:'#1E1E32'}`, borderRadius:10, padding:'10px 8px', display:'flex', alignItems:'center', gap:8, cursor:'pointer', transition:'all 0.15s', boxShadow:sel?`0 0 8px ${p.color}50`:'none' }}>
                              <span style={{ fontSize:18 }}>{p.icon}</span>
                              <span style={{ fontSize:11, color:sel?C.white:C.muted, fontFamily:hf, letterSpacing:1 }}>{p.label}</span>
                              {sel && <span style={{ marginLeft:'auto', fontSize:10, color:p.color }}>✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Hashtag composer */}
                    <div style={{ background:C.card, borderRadius:12, padding:'12px 14px', border:`1px solid ${C.border}` }}>
                      <div style={{ fontSize:9, color:C.mutedHi, fontFamily:hf, letterSpacing:3, marginBottom:8 }}># HASHTAGS</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:8 }}>
                        {reqTags.map((tag,i)=>(
                          <span key={i} style={{ background:`${C.purple}18`, border:`1px solid ${C.purple}45`, borderRadius:14, padding:'3px 9px', fontSize:9, color:C.purple, fontFamily:hf }}>🔒 {tag}</span>
                        ))}
                        {perfHashtags.map((tag,i)=>(
                          <div key={i} style={{ background:`${C.pink}12`, border:`1px solid ${C.pink}35`, borderRadius:14, padding:'3px 9px', display:'flex', gap:4, alignItems:'center' }}>
                            <span style={{ fontSize:9, color:C.pink, fontFamily:hf }}>{tag}</span>
                            <button onClick={()=>setPerfHashtags(p=>p.filter((_,j)=>j!==i))} style={{ background:'none', border:'none', color:C.muted, fontSize:11, cursor:'pointer', padding:0 }}>✕</button>
                          </div>
                        ))}
                      </div>
                      <div style={{ display:'flex', gap:6 }}>
                        <input value={hashInput} onChange={e=>setHashInput(e.target.value)}
                          onKeyDown={e=>{ if(e.key==='Enter'||e.key===' '){ const v=hashInput.trim().replace(/^#*/,''); if(v&&perfHashtags.length<6){ const mod=moderateContent(v); if(mod){setPerfHashViolation(mod);} else {setPerfHashtags(p=>[...p,`#${v}`]);setHashInput('');setPerfHashViolation(null);} } }}}
                          placeholder="Add your own hashtag"
                          style={{ flex:1, background:C.deep, border:`1px solid ${perfHashViolation?perfHashViolation.color+'60':C.pink+'25'}`, borderRadius:8, padding:'8px 10px', color:C.white, fontSize:11, fontFamily:bf, outline:'none' }}/>
                        <button onClick={()=>{ const v=hashInput.trim().replace(/^#*/,''); if(v&&perfHashtags.length<6){ const mod=moderateContent(v); if(mod){setPerfHashViolation(mod);} else {setPerfHashtags(p=>[...p,`#${v}`]);setHashInput('');setPerfHashViolation(null);} } }}
                          style={{ background:`${C.pink}18`, border:`1px solid ${C.pink}40`, borderRadius:8, padding:'8px 12px', color:C.pink, fontSize:11, fontFamily:hf, cursor:'pointer' }}>ADD</button>
                      </div>
                      <div style={{ fontSize:8, color:C.muted, fontFamily:bf, marginTop:5 }}>🔒 Sponsor tags are required · Add up to 6 of your own</div>
                      {perfHashViolation && (
                        <div style={{ marginTop:8 }}>
                          <ViolationBanner v={perfHashViolation}/>
                          <div style={{ fontSize:9, color:perfHashViolation.color, fontFamily:bf, marginTop:4 }}>⚠️ This hashtag was blocked. Change it to continue.</div>
                        </div>
                      )}
                    </div>

                    {/* Caption preview */}
                    <div style={{ background:C.deep, borderRadius:10, padding:'11px 13px', border:`1px solid ${C.border}` }}>
                      <div style={{ fontSize:8, color:C.muted, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>👁 CAPTION PREVIEW</div>
                      <div style={{ fontSize:11, color:C.offwhite, fontFamily:bf, lineHeight:1.7, whiteSpace:'pre-line' }}>{caption}</div>
                    </div>

                    {/* 🤖 AI Content Scanner — checks performer content */}
                    <div style={{ background:C.deep, borderRadius:10, padding:'10px 13px', border:`1px solid ${C.purple}25` }}>
                      <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
                        <span style={{ fontSize:12 }}>🤖</span>
                        <div style={{ fontSize:9, color:C.purple, fontFamily:hf, letterSpacing:2 }}>AI CONTENT SCANNER</div>
                        <div style={{ marginLeft:'auto', fontSize:9, color:(() => { const allContent = `${caption} ${perfHashtags.join(' ')}`; const mod = moderateContent(allContent); return mod ? mod.color : C.lime; })(), fontFamily:hf, letterSpacing:1 }}>
                          {(() => { const allContent = `${caption} ${perfHashtags.join(' ')}`; const mod = moderateContent(allContent); return mod ? `⚠️ ${mod.label.toUpperCase()}` : '✅ CLEAN'; })()}
                        </div>
                      </div>
                      <div style={{ fontSize:8, color:C.muted, fontFamily:bf }}>Scanning for slurs, hate speech, political & religious content, harassment</div>
                      {(() => { const allContent = `${caption} ${perfHashtags.join(' ')}`; const mod = moderateContent(allContent); return mod ? (
                        <div style={{ marginTop:6, background:`${mod.color}10`, border:`1px solid ${mod.color}30`, borderRadius:6, padding:'6px 8px' }}>
                          <div style={{ fontSize:9, color:mod.color, fontFamily:bf }}>🚫 Flagged: "{mod.matched}" — Remove this content to share.</div>
                        </div>
                      ) : null; })()}
                    </div>

                    {/* SHARE & EARN CTA */}
                    {(() => {
                      const allContent = `${caption} ${perfHashtags.join(' ')}`;
                      const contentViolation = moderateContent(allContent);
                      const canShareFinal = canShare && !contentViolation;
                      return (
                        <button onClick={async ()=>{ if(!canShareFinal) return; setShared(true); setShareConfirmed(true);
                          // Save performance to Supabase
                          if (dbUser && req) {
                            await supabase.from('performances').upsert({
                              drop_id: req._dbId || req.id,
                              performer_id: dbUser.id,
                              ai_score_face: aiScores?.face || null,
                              ai_score_voice: aiScores?.voice || null,
                              ai_score_energy: aiScores?.energy || null,
                              ai_score_script: aiScores?.script || null,
                              ai_score_overall: aiScores?.overall || null,
                              ai_approved: autoResult === 'approved',
                              status: autoResult === 'approved' ? 'approved' : 'pending',
                              shared_instagram: sharePlatforms.includes('instagram'),
                              shared_tiktok: sharePlatforms.includes('tiktok'),
                              shared_twitter: sharePlatforms.includes('twitter'),
                              shared_youtube: sharePlatforms.includes('youtube'),
                              shared_at: new Date().toISOString(),
                              payout_amount: autoResult==='approved' && req.reward>0
                                ? Math.floor((req.reward*(1-PLATFORM_FEE))/req.participantCap) : 0,
                            }, { onConflict: 'drop_id,performer_id' });
                          }
                        }}
                          disabled={!canShareFinal}
                          style={{ width:'100%', background:canShareFinal?`linear-gradient(135deg,${C.pink},${C.purple})`:`${C.pink}12`, border:canShareFinal?'none':`1px solid ${C.pink}20`, borderRadius:12, padding:'16px', color:canShareFinal?C.white:`${C.pink}40`, fontWeight:900, fontSize:18, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, boxShadow:canShareFinal?glowHero(C.pink):'none', cursor:canShareFinal?'pointer':'not-allowed', opacity:canShareFinal?1:0.5 }}>
                          {contentViolation ? `${contentViolation.icon} CONTENT BLOCKED` : canShareFinal ? '🚀 SHARE & EARN' : 'SELECT A PLATFORM FIRST'}
                        </button>
                      );
                    })()}
                  </div>
                );
              })()}

              {/* ── SHARE CONFIRMED ── */}
              {shared && shareConfirmed && (() => {
                const req = drops.find(r=>r.id===joined[joined.length-1]);
                const passes = aiScores && aiScores.overall >= 70;
                const perShare = req?.reward>0 && req?.participantCap>0 ? Math.floor((req.reward*(1-PLATFORM_FEE))/req.participantCap) : req?.reward||0;
                const earned = req?.reward>0 ? (passes?perShare:Math.round(perShare*0.5)) : 0;
                const allTags = [...(req?.hashtags||[]),...perfHashtags];
                return (
                  <div className="fade-in" style={{ background:C.card, borderRadius:14, padding:'20px', border:`1px solid ${C.gold}40`, textAlign:'center', boxShadow:glowHero(C.gold) }}>
                    <div style={{ fontSize:36, marginBottom:6, filter:`drop-shadow(0 0 14px ${C.gold})` }}>🏆</div>
                    <div style={{ fontSize:18, color:C.gold, fontWeight:900, letterSpacing:3, fontFamily:hf, textShadow:glowHero(C.gold), marginBottom:4 }}>SHARED & EARNED!</div>
                    {earned>0
                      ? <div style={{ fontSize:13, color:C.white, fontFamily:bf, marginBottom:12 }}>
                          <span style={{ fontSize:28, color:C.gold, fontFamily:hf, textShadow:glowHero(C.gold) }}>${earned}</span>
                          <span style={{ color:C.muted }}>{!passes?' (50% · re-record for full reward)':' added to your wallet'}</span>
                          {/* Equal split breakdown */}
                          {req?.participantCap>1 && (
                            <div style={{ marginTop:8, background:`${C.gold}08`, border:`1px solid ${C.gold}25`, borderRadius:8, padding:'8px 12px', textAlign:'left' }}>
                              <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>
                                💸 <span style={{ color:C.gold }}>Equal split:</span> ${req.reward} pool ÷ {req.participantCap} performers − 15% platform fee = <span style={{ color:C.gold, fontWeight:700 }}>${perShare}/performer</span>
                              </div>
                            </div>
                          )}
                          {!bankLinked && <div style={{ fontSize:10, color:C.orange, marginTop:6 }}>⚠️ Link your bank to withdraw</div>}
                        </div>
                      : <div style={{ fontSize:12, color:C.mutedHi, fontFamily:bf, marginBottom:12 }}>Shared to {sharePlatforms.length} platform{sharePlatforms.length>1?'s':''}! 🎉</div>
                    }
                    {/* Shared platforms */}
                    <div style={{ display:'flex', justifyContent:'center', gap:8, marginBottom:12 }}>
                      {sharePlatforms.map(pid=>{
                        const icons = {instagram:'📸',tiktok:'🎵',twitter:'🐦',youtube:'▶️'};
                        return <span key={pid} style={{ fontSize:20 }}>{icons[pid]}</span>;
                      })}
                    </div>
                    {/* Tags used */}
                    <div style={{ display:'flex', flexWrap:'wrap', gap:4, justifyContent:'center', marginBottom:14 }}>
                      {allTags.slice(0,6).map((tag,i)=>(
                        <span key={i} style={{ background:`${C.purple}15`, border:`1px solid ${C.purple}35`, borderRadius:12, padding:'2px 7px', fontSize:8, color:C.purple, fontFamily:hf }}>{tag}</span>
                      ))}
                    </div>
                    <button onClick={()=>{ setRecorded(false); setShared(false); setAiScores(null); setAutoResult(null); setAiError(null); setGpsState('idle'); setGpsDistance(null); setShareScreen(false); setPerfHashtags([]); setShareConfirmed(false); setSharePlatforms([]); setActiveTab(0); }} style={{ background:'transparent', border:`1px solid ${C.gold}45`, borderRadius:10, padding:'10px 24px', color:C.gold, fontSize:12, fontWeight:700, fontFamily:hf, letterSpacing:2, cursor:'pointer' }}>FIND NEXT DROP →</button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ═══ ME ═══ */}
          {activeTab===3 && (
            <div className="fade-in" style={{ padding:"14px" }}>
              {/* Profile — mid glow on avatar ring only */}
              <div style={{ background:C.card, borderRadius:14, padding:"18px", marginBottom:12, border:`1px solid ${C.border}` }}>
                <div style={{ display:"flex", gap:14, alignItems:"center", marginBottom:14 }}>
                  {(isSponsor && obLogo) || (!isSponsor && obPhoto)
                    ? <div style={{ width:58, height:58, borderRadius:isSponsor?12:"50%", overflow:"hidden", border:`2px solid ${isSponsor?C.cyan:C.purple}`, boxShadow:glowMid(isSponsor?C.cyan:C.purple) }}>
                        <img src={isSponsor?obLogo:obPhoto} alt="avatar" style={{ width:"100%", height:"100%", objectFit:isSponsor?"contain":"cover" }}/>
                      </div>
                    : <div style={{ width:58, height:58, borderRadius:"50%", border:`2px solid ${isSponsor?C.cyan:C.purple}`, boxShadow:glowMid(isSponsor?C.cyan:C.purple), display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, background:`${isSponsor?C.cyan:C.purple}10` }}>{obAvatar||"🎤"}</div>
                  }
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:18, color:C.white, fontWeight:900, letterSpacing:2, textTransform:"uppercase", fontFamily:hf }}>{obName||"PERFORMER"}</div>
                    <div style={{ fontSize:9, color:C.muted, fontFamily:bf, letterSpacing:1.5, marginTop:2 }}>{isSponsor?'💼 SPONSOR':'🎤 PERFORMER'} · 📍 {obCity||'YOUR CITY'}{obState?`, ${obState}`:''}  {obCountry?`· ${obCountry}`:''}</div>
                  {!isSponsor && obAge && obGender && (
                    <div style={{ fontSize:9, color:C.mutedHi, fontFamily:bf, marginTop:2, display:'flex', gap:6, alignItems:'center' }}>
                      <span>🎂 {obAge} yrs</span><span>·</span><span>{obGender}</span><span>·</span>
                      <span style={{ color: obAvailability==='both'?C.gold:obAvailability==='remote'?C.cyan:C.lime, fontFamily:hf, letterSpacing:1 }}>
                        {obAvailability==='both'?'✨ VENUE + REMOTE':obAvailability==='remote'?'🌐 REMOTE':'🏛️ VENUE'}
                      </span>
                    </div>
                  )}
                  {!isSponsor && obHandle && (
                    <div style={{ display:'flex', gap:6, alignItems:'center', marginTop:5 }}>
                      <div style={{ background:`${C.pink}15`, border:`1px solid ${C.pink}35`, borderRadius:6, padding:'3px 9px', fontSize:10, color:C.pink, fontFamily:hf, letterSpacing:1 }}>@{obHandle}</div>
                      <div style={{ background:`${C.cyan}12`, border:`1px solid ${C.cyan}30`, borderRadius:6, padding:'3px 9px', fontSize:10, color:C.cyan, fontFamily:hf, letterSpacing:1 }}>#{obRoaroId}</div>
                    </div>
                  )}
                  </div>
                  {/* Streak on profile: mid glow */}
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:20, color:C.orange, fontFamily:hf, textShadow:glowMid(C.orange) }}>🔥{streakDay}</div>
                    <div style={{ fontSize:8, color:C.muted, fontFamily:bf }}>day streak</div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  {[{l:"PERFORMS",v:"12",c:C.cyan},{l:"EARNINGS",v:"$850",c:C.gold},{l:"SHARES",v:"8",c:C.lime}].map(({l,v,c})=>(
                    <div key={l} style={{ flex:1, background:C.deep, borderRadius:8, padding:"8px", textAlign:"center", border:`1px solid ${C.border}` }}>
                      {/* Earnings: hero glow. Others: color only */}
                      <div style={{ fontSize:18, fontWeight:900, color:c, fontFamily:hf, textShadow:l==="EARNINGS"?glowHero(C.gold):"none" }}>{v}</div>
                      <div style={{ fontSize:8, color:C.muted, fontFamily:bf, letterSpacing:1.5, textTransform:"uppercase" }}>{l}</div>
                    </div>
                  ))}
                </div>

                {/* Verification Badges */}
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:10 }}>
                  {!isSponsor && deviceVerified && (
                    <div style={{ background:`${C.lime}10`, border:`1px solid ${C.lime}35`, borderRadius:8, padding:'4px 10px', display:'flex', alignItems:'center', gap:4 }}>
                      <span style={{ fontSize:10 }}>📱</span>
                      <span style={{ fontSize:9, color:C.lime, fontFamily:hf, letterSpacing:1 }}>DEVICE VERIFIED</span>
                    </div>
                  )}
                  {!isSponsor && !deviceVerified && (
                    <div style={{ background:`${C.orange}10`, border:`1px solid ${C.orange}35`, borderRadius:8, padding:'4px 10px', display:'flex', alignItems:'center', gap:4 }}>
                      <span style={{ fontSize:10 }}>⚠️</span>
                      <span style={{ fontSize:9, color:C.orange, fontFamily:hf, letterSpacing:1 }}>DEVICE NOT VERIFIED</span>
                    </div>
                  )}
                  {isSponsor && sponsorVerifyStatus !== 'unverified' && (
                    <div style={{ background:sponsorVerifyStatus==='verified'?`${C.lime}10`:`${C.gold}10`, border:`1px solid ${sponsorVerifyStatus==='verified'?C.lime:C.gold}35`, borderRadius:8, padding:'4px 10px', display:'flex', alignItems:'center', gap:4 }}>
                      <span style={{ fontSize:10 }}>{sponsorVerifyStatus==='verified'?'✅':'⏳'}</span>
                      <span style={{ fontSize:9, color:sponsorVerifyStatus==='verified'?C.lime:C.gold, fontFamily:hf, letterSpacing:1 }}>
                        {sponsorVerifyStatus==='verified'?'VERIFIED BRAND':'PENDING VERIFICATION'}
                      </span>
                    </div>
                  )}
                  {isSponsor && sponsorVerifyStatus === 'unverified' && (
                    <div style={{ background:`${C.orange}10`, border:`1px solid ${C.orange}35`, borderRadius:8, padding:'4px 10px', display:'flex', alignItems:'center', gap:4 }}>
                      <span style={{ fontSize:10 }}>⚠️</span>
                      <span style={{ fontSize:9, color:C.orange, fontFamily:hf, letterSpacing:1 }}>BRAND NOT VERIFIED</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Social Links (performer) */}
              {!isSponsor && (
                <div style={{ background:C.card, borderRadius:12, padding:"12px 14px", marginBottom:12, border:`1px solid ${C.border}` }}>
                  <div style={{ fontSize:12, fontWeight:900, color:C.offwhite, letterSpacing:3, textTransform:"uppercase", marginBottom:10, fontFamily:hf }}>📱 LINKED SOCIALS</div>
                  {Object.entries(obSocials).filter(([,v])=>v.trim()).length > 0 ? (
                    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                      {[
                        { id:'instagram', icon:'📸', label:'Instagram', color:'#E1306C' },
                        { id:'tiktok', icon:'🎵', label:'TikTok', color:'#69C9D0' },
                        { id:'twitter', icon:'🐦', label:'Twitter/X', color:'#1DA1F2' },
                        { id:'youtube', icon:'▶️', label:'YouTube', color:'#FF0000' },
                      ].filter(p=>obSocials[p.id]?.trim()).map(p=>(
                        <div key={p.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'6px 0', borderBottom:`1px solid ${C.border}20` }}>
                          <span style={{ fontSize:16 }}>{p.icon}</span>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:9, color:p.color, fontFamily:hf, letterSpacing:2 }}>{p.label.toUpperCase()}</div>
                            <div style={{ fontSize:11, color:C.offwhite, fontFamily:bf }}>{obSocials[p.id]}</div>
                          </div>
                          <div style={{ width:16, height:16, borderRadius:'50%', background:p.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, color:C.white }}>✓</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign:'center', padding:'12px 0' }}>
                      <div style={{ fontSize:10, color:C.muted, fontFamily:bf, marginBottom:8 }}>No socials linked yet. Link them to increase your visibility to sponsors.</div>
                      <button onClick={()=>{}} style={{ background:`${C.purple}15`, border:`1px solid ${C.purple}40`, borderRadius:8, padding:'6px 14px', color:C.purple, fontSize:10, fontFamily:hf, letterSpacing:2, cursor:'pointer' }}>LINK SOCIALS</button>
                    </div>
                  )}
                </div>
              )}

              {/* Recent performances */}
              {!isSponsor && (
                <div style={{ background:C.card, borderRadius:12, padding:"12px 14px", marginBottom:12, border:`1px solid ${C.border}` }}>
                  <div style={{ fontSize:12, fontWeight:900, color:C.offwhite, letterSpacing:3, textTransform:"uppercase", marginBottom:10, fontFamily:hf }}>🎬 RECENT PERFORMANCES</div>
                  {[{title:"BROOKLYN BOUNCE CHEER",earn:"$500",date:"Feb 24",accent:C.gold},{title:"EARTH DAY CHORUS",earn:"$100",date:"Feb 20",accent:C.gold},{title:"ARMY CHANT TIMES SQUARE",earn:"🎉 FREE",date:"Feb 15",accent:C.lime}].map((a,i)=>(
                    <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:i<2?`1px solid ${C.border}`:"none" }}>
                      <div>
                        <div style={{ fontSize:11, color:C.white, fontWeight:900, letterSpacing:1, textTransform:"uppercase", fontFamily:hf }}>{a.title}</div>
                        <div style={{ fontSize:9, color:C.muted, fontFamily:bf }}>{a.date}</div>
                      </div>
                      {/* Earnings: hero glow */}
                      <div style={{ fontSize:14, fontWeight:900, color:a.accent, fontFamily:hf, textShadow:a.earn.startsWith("$")?glowHero(C.gold):"none" }}>{a.earn}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Wallet: gold hero glow — money, earns it */}
              <div style={{ background:C.card, borderRadius:12, padding:"14px", border:`1px solid ${C.gold}35`, boxShadow:glowMid(C.gold) }}>
                <div style={{ fontSize:9, color:C.muted, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:4, fontFamily:hf }}>💰 {isSponsor?'AD SPEND BALANCE':'WALLET BALANCE'}</div>
                <div style={{ fontSize:32, fontWeight:900, color:C.gold, letterSpacing:2, marginBottom:12, fontFamily:hf, textShadow:glowHero(C.gold) }}>{isSponsor?'$2,400.00':'$1,850.00'}</div>
                {/* Performer: bank link CTA */}
                {!isSponsor && !bankLinked && (
                  <div style={{ background:`${C.orange}10`, border:`1px solid ${C.orange}35`, borderRadius:8, padding:'10px 12px', marginBottom:10, display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:16 }}>🏦</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:10, color:C.orange, fontFamily:hf, letterSpacing:2 }}>LINK YOUR BANK</div>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:bf, marginTop:1 }}>Required to withdraw earnings</div>
                    </div>
                    <button onClick={()=>setBankLinked(true)} style={{ background:`linear-gradient(135deg,${C.orange},${C.gold})`, border:'none', borderRadius:6, padding:'6px 12px', color:C.black, fontWeight:900, fontSize:10, fontFamily:hf, letterSpacing:1, cursor:'pointer' }}>CONNECT</button>
                  </div>
                )}
                {!isSponsor && bankLinked && (
                  <div style={{ background:`${C.lime}08`, border:`1px solid ${C.lime}30`, borderRadius:8, padding:'8px 12px', marginBottom:10, display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontSize:14 }}>✅</span>
                    <div style={{ fontSize:9, color:C.lime, fontFamily:bf }}>Bank account connected via Stripe · Withdrawals in 1–2 days</div>
                  </div>
                )}
                <div style={{ display:"flex", gap:8 }}>
                  {isSponsor ? (<>
                    <button style={{ flex:1, background:`linear-gradient(135deg,${C.cyan},#0088CC)`, border:"none", borderRadius:8, padding:"11px", color:C.void, fontWeight:900, fontSize:13, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer", boxShadow:glowHero(C.cyan) }}>ADD FUNDS</button>
                    <button style={{ flex:1, background:C.deep, border:`1px solid ${C.border}`, borderRadius:8, padding:"11px", color:C.mutedHi, fontWeight:900, fontSize:13, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer" }}>INVOICES</button>
                  </>) : (<>
                    <button style={{ flex:1, background:bankLinked?`linear-gradient(135deg,${C.gold},${C.orange})`:C.deep, border:bankLinked?'none':`1px solid ${C.border}`, borderRadius:8, padding:"11px", color:bankLinked?C.black:C.muted, fontWeight:900, fontSize:13, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer", boxShadow:bankLinked?glowHero(C.gold):"none" }}>WITHDRAW</button>
                    <button style={{ flex:1, background:C.deep, border:`1px solid ${C.border}`, borderRadius:8, padding:"11px", color:C.mutedHi, fontWeight:900, fontSize:13, letterSpacing:2, textTransform:"uppercase", fontFamily:hf, cursor:"pointer" }}>HISTORY</button>
                  </>)}
                </div>
              </div>

              {/* Sponsor: submissions dashboard */}
              {isSponsor && (
                <div style={{ background:C.card, borderRadius:12, border:`1px solid ${C.cyan}25`, overflow:'hidden', marginTop:0 }}>
                  <div style={{ display:'flex', borderBottom:`1px solid ${C.border}` }}>
                    {[['overview','📊 OVERVIEW'],['submissions','📡 REACH']].map(([v,l])=>(
                      <button key={v} onClick={()=>setSponsorTab(v)} style={{ flex:1, padding:'11px', background:sponsorTab===v?`${C.cyan}12`:C.deep, border:'none', color:sponsorTab===v?C.cyan:C.muted, fontSize:10, fontWeight:900, fontFamily:hf, letterSpacing:2, textTransform:'uppercase', cursor:'pointer', borderBottom:sponsorTab===v?`2px solid ${C.cyan}`:'2px solid transparent' }}>{l}</button>
                    ))}
                  </div>

                  {/* Overview */}
                  {sponsorTab==='overview' && (
                    <div style={{ padding:'14px' }}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:12 }}>
                        {[{l:'ACTIVE DROPS',v:'3',c:C.cyan},{l:'TOTAL SHARES',v:'47',c:C.gold},{l:'TOTAL REACH',v:'142K',c:C.lime},{l:'HASHTAG USES',v:'183',c:C.purple}].map(({l,v,c})=>(
                          <div key={l} style={{ background:C.deep, borderRadius:8, padding:'10px', border:`1px solid ${C.border}` }}>
                            <div style={{ fontSize:20, color:c, fontFamily:hf, fontWeight:900 }}>{v}</div>
                            <div style={{ fontSize:8, color:C.muted, fontFamily:bf, letterSpacing:1.5, textTransform:'uppercase', marginTop:2 }}>{l}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ fontSize:9, color:C.muted, fontFamily:hf, letterSpacing:2, marginBottom:6 }}>💳 PLATFORM FEE</div>
                      <div style={{ background:C.deep, borderRadius:8, padding:'10px 12px', border:`1px solid ${C.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <span style={{ fontSize:11, color:C.mutedHi, fontFamily:bf }}>Roaro takes 15% of every reward pool</span>
                        <span style={{ fontSize:12, color:C.cyan, fontFamily:hf, letterSpacing:1 }}>15%</span>
                      </div>
                    </div>
                  )}

                  {/* Campaign reach analytics */}
                  {sponsorTab==='submissions' && (
                    <div style={{ padding:'10px 14px' }}>
                      {/* Totals bar */}
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:6, marginBottom:12 }}>
                        {[
                          { l:'TOTAL REACH',    v:'142K',  c:C.cyan,  icon:'📡' },
                          { l:'ENGAGEMENTS',    v:'28.4K', c:C.gold,  icon:'❤️' },
                          { l:'HASHTAG USES',   v:'183',   c:C.purple,icon:'#'  },
                        ].map(({l,v,c,icon})=>(
                          <div key={l} style={{ background:C.deep, borderRadius:8, padding:'8px 6px', textAlign:'center', border:`1px solid ${c}25` }}>
                            <div style={{ fontSize:9 }}>{icon}</div>
                            <div style={{ fontSize:16, color:c, fontFamily:hf, textShadow:glowHero(c) }}>{v}</div>
                            <div style={{ fontSize:7, color:C.muted, fontFamily:bf, letterSpacing:1, marginTop:1 }}>{l}</div>
                          </div>
                        ))}
                      </div>

                      <div style={{ fontSize:8, color:C.muted, fontFamily:bf, letterSpacing:1, marginBottom:8 }}>Per performer analytics — sorted by reach</div>

                      {[
                        { id:1, performer:"ChantMaster Jay",  avatar:"🎤", platforms:['📸','🎵'], reach:'42K', eng:'8.2K', hashtags:4, scores:{ overall:89 }, gps:"✅" },
                        { id:2, performer:"NYCVibeQueen",     avatar:"💜", platforms:['📸'],       reach:'31K', eng:'5.8K', hashtags:3, scores:{ overall:68 }, gps:"⚠️" },
                        { id:3, performer:"HypeKing90",       avatar:"🔥", platforms:['🎵','🐦'],  reach:'28K', eng:'6.1K', hashtags:4, scores:{ overall:93 }, gps:"✅" },
                        { id:4, performer:"StreetStar_K",     avatar:"🎭", platforms:['📸'],       reach:'24K', eng:'4.4K', hashtags:3, scores:{ overall:49 }, gps:"⚠️" },
                        { id:5, performer:"BeatDropBenny",    avatar:"⚡", platforms:['📸','🎵','🐦'], reach:'17K', eng:'3.9K', hashtags:4, scores:{ overall:79 }, gps:"✅" },
                      ].map((sub)=>{
                        const sc = sub.scores.overall;
                        const scoreCol = sc>=80?C.lime:sc>=65?C.gold:C.orange;
                        return (
                          <div key={sub.id} style={{ padding:'10px 0', borderBottom:`1px solid ${C.border}` }}>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <div style={{ width:30, height:30, borderRadius:'50%', background:`${C.purple}15`, border:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0 }}>{sub.avatar}</div>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontSize:11, color:C.white, fontFamily:hf, letterSpacing:1, textTransform:'uppercase', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{sub.performer}</div>
                                <div style={{ display:'flex', gap:4, marginTop:3, alignItems:'center' }}>
                                  <span style={{ fontSize:10 }}>{sub.platforms.join('')}</span>
                                  <span style={{ fontSize:8, color:C.muted, fontFamily:bf }}>· {sub.hashtags} tags · GPS {sub.gps}</span>
                                </div>
                              </div>
                              <div style={{ textAlign:'right', flexShrink:0 }}>
                                <div style={{ fontSize:13, color:C.cyan, fontFamily:hf, fontWeight:900 }}>{sub.reach}</div>
                                <div style={{ fontSize:8, color:C.muted, fontFamily:bf }}>reach</div>
                              </div>
                            </div>
                            {/* Metrics strip */}
                            <div style={{ display:'flex', gap:5, marginTop:7, marginLeft:38 }}>
                              <div style={{ background:C.deep, borderRadius:5, padding:'3px 8px', border:`1px solid ${C.cyan}25` }}>
                                <span style={{ fontSize:8, color:C.cyan, fontFamily:hf }}>❤️ {sub.eng}</span>
                              </div>
                              <div style={{ background:C.deep, borderRadius:5, padding:'3px 8px', border:`1px solid ${scoreCol}35` }}>
                                <span style={{ fontSize:8, color:scoreCol, fontFamily:hf }}>🤖 {sc}/100</span>
                              </div>
                              <div style={{ background:`${C.purple}10`, borderRadius:5, padding:'3px 8px', border:`1px solid ${C.purple}30` }}>
                                <span style={{ fontSize:8, color:C.purple, fontFamily:hf }}># {sub.hashtags} tags</span>
                              </div>
                              <div style={{ background:`${C.lime}10`, borderRadius:5, padding:'3px 8px', border:`1px solid ${C.lime}30` }}>
                                <span style={{ fontSize:8, color:C.lime, fontFamily:hf }}>🛡️ clean</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              {/* Sign out */}
              <button onClick={signOut}
                style={{ width:'100%', background:'transparent', border:`1px solid ${C.border}`, borderRadius:12, padding:'12px', color:C.muted, fontSize:11, fontWeight:700, letterSpacing:3, textTransform:'uppercase', fontFamily:hf, cursor:'pointer', marginTop:4, marginBottom:16 }}>
                SIGN OUT
              </button>
            </div>
          )}
        </div>

        {/* Bottom Nav — active indicator is a dot underline, not a glow box */}
        <div style={{ position:"absolute", bottom:0, left:0, right:0, background:`${C.void}F0`, backdropFilter:"blur(20px)", borderTop:`1px solid ${C.border}`, padding:"6px 4px 14px", display:"flex", justifyContent:"space-around", zIndex:2 }}>
          {[{icon:"🏟️",label:"FEED"},{icon:"➕",label:"POST"},{icon:"🎬",label:"REC"},{icon:"👤",label:"ME"}].map((tab,i)=>{
            const ac = [C.pink,C.lime,C.pink,C.purple][i];
            const active = activeTab===i;
            return (
              <button key={i} onClick={()=>{ setActiveTab(i); setSelected(null); }} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, flex:1, padding:"3px 0", border:"none", background:"none", cursor:"pointer", position:"relative" }}>
                <div style={{ fontSize:i===1?17:14, padding:i===1?"5px 9px":"2px 4px", transition:"all 0.2s", filter:active?`drop-shadow(0 0 6px ${ac})`:"none", opacity:active?1:0.5 }}>{tab.icon}</div>
                <div style={{ fontSize:7, color:active?ac:C.muted, fontWeight:700, letterSpacing:0.5, textTransform:"uppercase", fontFamily:hf, transition:"color 0.2s" }}>{tab.label}</div>
                {/* Active indicator: a simple dot, not a glow box */}
                {active && <div style={{ width:4, height:4, borderRadius:"50%", background:ac, position:"absolute", bottom:-2 }}/>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
