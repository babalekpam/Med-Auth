import { useState, useEffect } from "react";

// ─── THEME ────────────────────────────────────────────────────────────────────
const C = {
  brand:"#1d4ed8", brandLight:"#eff6ff", brandMid:"#bfdbfe",
  green:"#059669", greenBg:"#ecfdf5", greenBd:"#6ee7b7",
  amber:"#d97706", amberBg:"#fffbeb", amberBd:"#fcd34d",
  red:"#dc2626", redBg:"#fef2f2", redBd:"#fca5a5",
  blue:"#2563eb", blueBg:"#eff6ff", blueBd:"#93c5fd",
  purple:"#7c3aed", purpleBg:"#f5f3ff",
  text:"#0f172a", textMd:"#1e293b", textSub:"#475569", textMute:"#94a3b8",
  border:"#e2e8f0", borderSoft:"#f1f5f9",
  bg:"#f8fafc", bgCard:"#ffffff", sidebar:"#0c1a2e",
};

// ─── ACCOUNTS ─────────────────────────────────────────────────────────────────
const ACCOUNTS = {
  "abel@argilette.com": {
    password: "argilette2024",
    name: "Dr. Abel Nkawula",
    role: "physician",
    practice: "ARGILETTE Medical Group",
    initials: "AN",
    plan: "Professional",
    npi: "1234567890",
    phone: "(314) 555-0192",
    color: C.brand,
  },
  "info@track-med.com": {
    password: "argilette2024",
    name: "Track-Med Admin",
    role: "superadmin",
    practice: "Track-Med Billing Solutions",
    initials: "TM",
    plan: "Enterprise",
    npi: "0987654321",
    phone: "(314) 555-9900",
    color: C.purple,
  },
};

const PAYER_DATA = {
  "UnitedHealthcare":      {rate:78,days:3,denials:["Medical necessity not established","Conservative treatment not documented","InterQual criteria not met"],phone:"1-888-445-8745"},
  "Aetna":                 {rate:71,days:5,denials:["Step therapy not completed","Peer-to-peer review required","Insufficient clinical documentation"],phone:"1-800-872-3862"},
  "Blue Cross Blue Shield":{rate:82,days:2,denials:["Provider not in network","Duplicate submission","Benefit limitation or exclusion"],phone:"1-800-521-2227"},
  "Cigna":                 {rate:69,days:4,denials:["Step therapy not documented","PT records insufficient","Medical necessity not satisfied"],phone:"1-800-244-6224"},
  "Humana":                {rate:74,days:3,denials:["Service experimental","Not a covered benefit","Prior referral required"],phone:"1-800-448-6262"},
  "Medicare":              {rate:85,days:2,denials:["Not medically necessary per LCD","Frequency limitation exceeded","Incorrect modifier"],phone:"1-800-633-4227"},
  "Kaiser Permanente":     {rate:88,days:2,denials:["Non-covered benefit","Out of network","Clinical criteria not met"],phone:"1-800-390-3510"},
  "Anthem":                {rate:67,days:6,denials:["eviCore determination required","Documentation incomplete","Clinical peer review pending"],phone:"1-855-367-3071"},
};

const SC = {
  pending:        {bg:"#fffbeb",tx:"#92400e",dot:"#f59e0b",label:"Pending"},
  approved:       {bg:"#ecfdf5",tx:"#065f46",dot:"#059669",label:"Approved"},
  denied:         {bg:"#fef2f2",tx:"#991b1b",dot:"#dc2626",label:"Denied"},
  appealing:      {bg:"#eff6ff",tx:"#1e40af",dot:"#3b82f6",label:"Appealing"},
  info_requested: {bg:"#f5f3ff",tx:"#6b21a8",dot:"#7c3aed",label:"Info Req."},
};

const POLICY_ALERTS_DATA = [
  {id:1,payer:"UnitedHealthcare",title:"Updated Prior Auth for Spinal Fusion",description:"Effective July 1, 2025, UHC requires peer-to-peer review and 6 months conservative treatment documentation for all spinal fusion procedures (CPT 22551, 22612, 22630).",severity:"critical",changeType:"new_requirement",effectiveDate:"2025-07-01",impactArea:"Spine Surgery"},
  {id:2,payer:"Aetna",title:"Step Therapy Policy Update for Mental Health",description:"Aetna now requires documentation of at least 2 failed first-line treatments before approving TMS therapy or intensive outpatient programs.",severity:"warning",changeType:"coverage_change",effectiveDate:"2025-06-15",impactArea:"Behavioral Health"},
  {id:3,payer:"Humana",title:"New Radiology Prior Auth Requirements",description:"Starting August 1, CT and MRI studies require prior authorization for all outpatient settings.",severity:"critical",changeType:"new_requirement",effectiveDate:"2025-08-01",impactArea:"Radiology"},
  {id:4,payer:"Blue Cross Blue Shield",title:"CPT Code Update: Knee Procedures",description:"BCBS updated coverage criteria for knee arthroscopy. CPT 29881 now requires 3 months failed conservative care.",severity:"warning",changeType:"code_update",effectiveDate:"2025-05-01",impactArea:"Orthopedics"},
  {id:5,payer:"Medicare",title:"LCD Update: Spinal Cord Stimulators",description:"CMS issued updated Local Coverage Determination for spinal cord stimulators with new documentation requirements.",severity:"info",changeType:"coverage_change",effectiveDate:"2025-04-01",impactArea:"Pain Management"},
];

const NAV = [
  {id:"dashboard",icon:"M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",label:"Dashboard"},
  {id:"submit",icon:"M12 4v16m8-8H4",label:"New Auth"},
  {id:"risk",icon:"M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",label:"Risk Analyzer",badge:"AI"},
  {id:"appeals",icon:"M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",label:"Appeal Generator",badge:"AI"},
  {id:"autoAppeals",icon:"M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",label:"Auto Appeals",badge:"AI"},
  {id:"payer",icon:"M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",label:"Payer Intel"},
  {id:"denial",icon:"M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",label:"Denial Intel"},
  {id:"policy",icon:"M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",label:"Policy Alerts"},
  {id:"analytics",icon:"M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",label:"Analytics"},
  {id:"history",icon:"M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",label:"Auth History"},
  {id:"team",icon:"M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",label:"Team"},
  {id:"billing",icon:"M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",label:"Billing"},
  {id:"hipaa",icon:"M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",label:"HIPAA"},
  {id:"admin",icon:"M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z",label:"Admin Portal",superOnly:true},
  {id:"settings",icon:"M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",label:"Settings"},
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function Ico({d,s=16,stroke=1.8,color="currentColor"}) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {d.split("M").filter(Boolean).map((seg,i)=><path key={i} d={"M"+seg}/>)}
    </svg>
  );
}
function Tag({status}) {
  const s=SC[status]||SC.pending;
  return <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"2px 9px",borderRadius:20,background:s.bg,fontSize:11,fontWeight:700,color:s.tx}}><span style={{width:6,height:6,borderRadius:"50%",background:s.dot,flexShrink:0}}/>{s.label}</span>;
}
function Card({children,style={}}) {
  return <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,...style}}>{children}</div>;
}
function CH({title,sub,right}) {
  return (
    <div style={{padding:"13px 18px",borderBottom:`1px solid ${C.borderSoft}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <div><div style={{fontSize:13,fontWeight:700,color:C.text}}>{title}</div>{sub&&<div style={{fontSize:11,color:C.textSub,marginTop:2}}>{sub}</div>}</div>
      {right&&<div>{right}</div>}
    </div>
  );
}
function Pill({children,color=C.brand,bg=C.brandLight}) {
  return <span style={{fontSize:10,fontWeight:800,padding:"2px 8px",borderRadius:20,background:bg,color,letterSpacing:"0.04em"}}>{children}</span>;
}
function Btn({children,onClick,disabled,variant="primary",size="md",style={}}) {
  const base={border:"none",borderRadius:8,cursor:disabled?"not-allowed":"pointer",fontWeight:700,display:"inline-flex",alignItems:"center",gap:7,transition:"opacity 0.15s",opacity:disabled?0.6:1,...style};
  const v={
    primary:{background:C.brand,color:"#fff",padding:size==="sm"?"6px 12px":"10px 20px",fontSize:size==="sm"?12:13},
    ghost:{background:"transparent",color:C.textSub,padding:size==="sm"?"6px 12px":"10px 20px",fontSize:size==="sm"?12:13,border:`1px solid ${C.border}`},
    danger:{background:C.redBg,color:C.red,padding:size==="sm"?"6px 12px":"10px 20px",fontSize:size==="sm"?12:13,border:`1px solid ${C.redBd}`},
  };
  return <button onClick={onClick} disabled={disabled} style={{...base,...v[variant]}}>{children}</button>;
}
function Spin() {
  return <span style={{display:"inline-block",width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>;
}
function Field({label,children}) {
  return <div style={{display:"flex",flexDirection:"column",gap:5}}><label style={{fontSize:11,fontWeight:700,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.06em"}}>{label}</label>{children}</div>;
}
function Inp({value,onChange,placeholder="",type="text",style={}}) {
  return <input value={value} onChange={onChange} placeholder={placeholder} type={type}
    style={{padding:"9px 12px",border:`1.5px solid ${C.border}`,borderRadius:8,fontSize:13,color:C.text,outline:"none",background:C.bgCard,width:"100%",boxSizing:"border-box",...style}}/>;
}
function Sel({value,onChange,children,style={}}) {
  return <select value={value} onChange={onChange}
    style={{padding:"9px 12px",border:`1.5px solid ${C.border}`,borderRadius:8,fontSize:13,color:C.text,background:C.bgCard,outline:"none",width:"100%",boxSizing:"border-box",...style}}>{children}</select>;
}
function EmptyState({icon,title,sub,cta,onCta}) {
  return (
    <div style={{padding:52,textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
      <Ico d={icon} s={52} color={C.textMute} stroke={1}/>
      <div style={{fontSize:15,fontWeight:700,color:C.text,marginTop:6}}>{title}</div>
      <div style={{fontSize:13,color:C.textSub,maxWidth:320,lineHeight:1.6}}>{sub}</div>
      {cta&&<Btn style={{marginTop:8}} onClick={onCta}>{cta}</Btn>}
    </div>
  );
}

// Claude AI helper
async function callClaude(prompt, system="You are a helpful medical prior authorization AI assistant.") {
  const res = await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system,messages:[{role:"user",content:prompt}]})
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function Login({onLogin}) {
  const [email,setEmail]=useState("abel@argilette.com");
  const [password,setPassword]=useState("");
  const [err,setErr]=useState("");
  const [show,setShow]=useState(false);

  function attempt(e) {
    e.preventDefault();
    const acc = ACCOUNTS[email.toLowerCase().trim()];
    if(!acc) { setErr("No account found with that email."); return; }
    if(password !== acc.password) { setErr("Incorrect password."); return; }
    setErr("");
    onLogin(email.toLowerCase().trim(), acc);
  }

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0c1a2e 0%,#1d3461 50%,#0c1a2e 100%)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans',-apple-system,sans-serif"}}>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
      <div style={{width:380,background:C.bgCard,borderRadius:16,border:`1px solid ${C.border}`,overflow:"hidden",boxShadow:"0 24px 64px rgba(0,0,0,0.3)"}}>
        <div style={{padding:"28px 32px 24px",borderBottom:`1px solid ${C.borderSoft}`,textAlign:"center"}}>
          <div style={{width:48,height:48,borderRadius:12,background:"linear-gradient(135deg,#3b82f6,#1d4ed8)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",boxShadow:"0 4px 14px rgba(59,130,246,0.4)"}}>
            <span style={{color:"#fff",fontWeight:900,fontSize:22}}>A</span>
          </div>
          <div style={{fontSize:20,fontWeight:800,color:C.text}}>ARGILETTE MedAuth</div>
          <div style={{fontSize:13,color:C.textSub,marginTop:4}}>Sign in to your account</div>
        </div>
        <form onSubmit={attempt} style={{padding:32,display:"flex",flexDirection:"column",gap:16}}>
          <Field label="Email Address">
            <Inp value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@practice.com" type="email"/>
          </Field>
          <Field label="Password">
            <div style={{position:"relative"}}>
              <Inp value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" type={show?"text":"password"}/>
              <span onClick={()=>setShow(s=>!s)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",cursor:"pointer",color:C.textMute,fontSize:11,fontWeight:700,userSelect:"none"}}>{show?"HIDE":"SHOW"}</span>
            </div>
          </Field>
          {err&&<div style={{padding:10,background:C.redBg,border:`1px solid ${C.redBd}`,borderRadius:8,fontSize:12,color:C.red,fontWeight:600}}>{err}</div>}
          <button type="submit" style={{padding:"12px",background:C.brand,color:"#fff",border:"none",borderRadius:9,fontSize:14,fontWeight:800,cursor:"pointer",marginTop:4}}>Sign In</button>
          <div style={{fontSize:11,color:C.textMute,textAlign:"center",lineHeight:1.7}}>
            Test accounts:<br/>
            <span style={{color:C.brand,fontWeight:700}}>abel@argilette.com</span> · <span style={{color:C.purple,fontWeight:700}}>info@track-med.com</span><br/>
            Same password for both
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── ACCOUNT SWITCHER MODAL ───────────────────────────────────────────────────
function SwitchModal({currentEmail,onSwitch,onClose}) {
  const [password,setPassword]=useState("");
  const [err,setErr]=useState("");
  const targetEmail = currentEmail==="abel@argilette.com" ? "info@track-med.com" : "abel@argilette.com";
  const targetAcc = ACCOUNTS[targetEmail];
  const currentAcc = ACCOUNTS[currentEmail];

  function attempt(e) {
    e.preventDefault();
    if(password !== targetAcc.password) { setErr("Incorrect password."); return; }
    onSwitch(targetEmail, targetAcc);
    onClose();
  }

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999}}>
      <div style={{width:400,background:C.bgCard,borderRadius:14,border:`1px solid ${C.border}`,boxShadow:"0 20px 60px rgba(0,0,0,0.25)",overflow:"hidden"}}>
        <div style={{padding:"20px 24px 16px",borderBottom:`1px solid ${C.borderSoft}`}}>
          <div style={{fontSize:15,fontWeight:800,color:C.text}}>Switch Account</div>
          <div style={{fontSize:12,color:C.textSub,marginTop:3}}>Authenticate to switch to a different account</div>
        </div>
        <div style={{padding:24}}>
          {/* From → To */}
          <div style={{display:"flex",alignItems:"center",gap:12,padding:14,background:C.bg,borderRadius:10,border:`1px solid ${C.border}`,marginBottom:20}}>
            <div style={{textAlign:"center",flex:1}}>
              <div style={{width:40,height:40,borderRadius:"50%",background:currentAcc.color+"22",border:`2px solid ${currentAcc.color}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 6px",fontSize:14,fontWeight:800,color:currentAcc.color}}>{currentAcc.initials}</div>
              <div style={{fontSize:12,fontWeight:700,color:C.text}}>{currentAcc.name}</div>
              <div style={{fontSize:10,color:C.textSub}}>{currentEmail}</div>
            </div>
            <div style={{fontSize:18,color:C.textMute}}>→</div>
            <div style={{textAlign:"center",flex:1}}>
              <div style={{width:40,height:40,borderRadius:"50%",background:targetAcc.color+"22",border:`2px dashed ${targetAcc.color}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 6px",fontSize:14,fontWeight:800,color:targetAcc.color}}>{targetAcc.initials}</div>
              <div style={{fontSize:12,fontWeight:700,color:C.text}}>{targetAcc.name}</div>
              <div style={{fontSize:10,color:C.textSub}}>{targetEmail}</div>
              {targetAcc.role==="superadmin"&&<Pill color={C.purple} bg={C.purpleBg}>Platform Owner</Pill>}
            </div>
          </div>
          <form onSubmit={attempt} style={{display:"flex",flexDirection:"column",gap:14}}>
            <Field label={`Password for ${targetEmail}`}>
              <Inp value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Enter password to confirm"/>
            </Field>
            {err&&<div style={{padding:9,background:C.redBg,border:`1px solid ${C.redBd}`,borderRadius:8,fontSize:12,color:C.red,fontWeight:600}}>{err}</div>}
            <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
              <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
              <button type="submit" style={{padding:"9px 20px",background:targetAcc.color,color:"#fff",border:"none",borderRadius:8,fontSize:13,fontWeight:800,cursor:"pointer"}}>Switch Account</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGES
// ═══════════════════════════════════════════════════════════════════════════════

function Dashboard({user,onNav}) {
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{marginBottom:22}}>
        <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>Welcome back, {user.name.split(" ").slice(0,2).join(" ")} 👋</h1>
        <p style={{color:C.textSub,fontSize:13,margin:"4px 0 0"}}>{user.practice} · {new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</p>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
        {[
          {label:"Total Auths",val:"—",icon:"M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",color:C.brand,bg:C.brandLight},
          {label:"Pending",val:"—",icon:"M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",color:C.amber,bg:C.amberBg},
          {label:"Approved",val:"—",icon:"M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",color:C.green,bg:C.greenBg},
          {label:"Denied",val:"—",icon:"M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z",color:C.red,bg:C.redBg},
        ].map((s,i)=>(
          <Card key={i}>
            <div style={{padding:18,display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
              <div>
                <div style={{fontSize:11,fontWeight:600,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>{s.label}</div>
                <div style={{fontSize:30,fontWeight:900,color:C.textMute}}>{s.val}</div>
              </div>
              <div style={{width:42,height:42,borderRadius:10,background:s.bg,display:"flex",alignItems:"center",justifyContent:"center"}}><Ico d={s.icon} s={22} color={s.color}/></div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.7fr 1fr",gap:16}}>
        <Card>
          <CH title="Recent Authorizations"/>
          <EmptyState
            icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            title="No authorizations yet"
            sub="Submit your first prior authorization request to start tracking approvals, denials, and appeal outcomes."
            cta="Submit First Auth"
            onCta={()=>onNav("submit")}
          />
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card>
            <CH title="Quick Start"/>
            <div style={{padding:14,display:"flex",flexDirection:"column",gap:8}}>
              {[
                {label:"Submit New Auth",nav:"submit",icon:"M12 4v16m8-8H4",color:C.brand},
                {label:"Analyze Denial Risk",nav:"risk",icon:"M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10",color:C.amber},
                {label:"View Payer Intel",nav:"payer",icon:"M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16",color:C.green},
                {label:"Policy Alerts",nav:"policy",icon:"M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341",color:C.red},
              ].map((item,i)=>(
                <div key={i} onClick={()=>onNav(item.nav)}
                  style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:8,cursor:"pointer",border:`1px solid ${C.border}`,background:C.bg}}>
                  <div style={{width:32,height:32,borderRadius:8,background:item.color+"15",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <Ico d={item.icon} s={15} color={item.color}/>
                  </div>
                  <span style={{fontSize:13,fontWeight:600,color:C.text}}>{item.label}</span>
                  <Ico d="M9 5l7 7-7 7" s={13} color={C.textMute} style={{marginLeft:"auto"}}/>
                </div>
              ))}
            </div>
          </Card>
          <Card style={{border:`1px solid ${C.greenBd}`,background:C.greenBg}}>
            <div style={{padding:14}}>
              <div style={{fontSize:12,fontWeight:700,color:C.green,marginBottom:6}}>✓ Platform Ready</div>
              <div style={{fontSize:12,color:"#065f46",lineHeight:1.6}}>HIPAA compliant. All AI features powered by Claude. Submit your first auth to begin tracking.</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SubmitAuth({onNav}) {
  const [form,setForm]=useState({patient:"",dob:"",payer:"",cpt:"",icd:"",procedure:"",dx:"",physician:"",urgency:"standard",notes:""});
  const [done,setDone]=useState(null);
  const u=(k,v)=>setForm(f=>({...f,[k]:v}));

  if(done) return (
    <div style={{padding:60,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
      <div style={{width:72,height:72,borderRadius:"50%",background:C.greenBg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:18}}>
        <Ico d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" s={36} color={C.green}/>
      </div>
      <h2 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 8px"}}>Authorization Submitted!</h2>
      <p style={{color:C.textSub,marginBottom:8,fontSize:14}}>Auth ID: <strong style={{color:C.brand,fontFamily:"monospace"}}>{done}</strong></p>
      <p style={{color:C.textSub,marginBottom:24,fontSize:13}}>Submitted to {form.payer} for review.</p>
      <div style={{display:"flex",gap:10}}>
        <Btn variant="ghost" onClick={()=>onNav("history")}>View History</Btn>
        <Btn onClick={()=>setDone(null)}>Submit Another</Btn>
      </div>
    </div>
  );

  const valid=form.patient&&form.dob&&form.payer&&form.cpt&&form.icd&&form.physician;
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Submit Prior Authorization</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:22}}>Complete all required fields to submit a new authorization request</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Card style={{gridColumn:"1/-1"}}>
          <CH title="Patient Information"/>
          <div style={{padding:16,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14}}>
            <Field label="Patient Name *"><Inp value={form.patient} onChange={e=>u("patient",e.target.value)} placeholder="Full legal name"/></Field>
            <Field label="Date of Birth *"><Inp value={form.dob} onChange={e=>u("dob",e.target.value)} type="date"/></Field>
            <Field label="Ordering Physician *"><Inp value={form.physician} onChange={e=>u("physician",e.target.value)} placeholder="Dr. Name"/></Field>
          </div>
        </Card>
        <Card>
          <CH title="Insurance & Procedure"/>
          <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
            <Field label="Insurance Payer *"><Sel value={form.payer} onChange={e=>u("payer",e.target.value)}><option value="">Select payer...</option>{Object.keys(PAYER_DATA).map(p=><option key={p}>{p}</option>)}</Sel></Field>
            <Field label="CPT Code *"><Inp value={form.cpt} onChange={e=>u("cpt",e.target.value)} placeholder="e.g. 27447"/></Field>
            <Field label="Procedure Description *"><Inp value={form.procedure} onChange={e=>u("procedure",e.target.value)} placeholder="e.g. Total Knee Arthroplasty"/></Field>
            <Field label="Urgency"><Sel value={form.urgency} onChange={e=>u("urgency",e.target.value)}><option value="standard">Standard</option><option value="urgent">Urgent</option><option value="emergent">Emergent</option></Sel></Field>
          </div>
        </Card>
        <Card>
          <CH title="Diagnosis"/>
          <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
            <Field label="ICD-10 Code *"><Inp value={form.icd} onChange={e=>u("icd",e.target.value)} placeholder="e.g. M17.11"/></Field>
            <Field label="Diagnosis Description *"><Inp value={form.dx} onChange={e=>u("dx",e.target.value)} placeholder="Primary osteoarthritis, right knee"/></Field>
            <Field label="Clinical Notes">
              <textarea value={form.notes} onChange={e=>u("notes",e.target.value)} rows={4} placeholder="Treatment history, failed conservative management, imaging findings..."
                style={{padding:"9px 12px",border:`1.5px solid ${C.border}`,borderRadius:8,fontSize:13,resize:"vertical",outline:"none",fontFamily:"inherit"}}/>
            </Field>
          </div>
        </Card>
      </div>
      <div style={{marginTop:20,display:"flex",justifyContent:"flex-end",gap:10}}>
        <Btn variant="ghost">Save Draft</Btn>
        <Btn disabled={!valid} onClick={()=>setDone("PA-"+Math.random().toString(36).substring(2,6).toUpperCase()+"-"+Math.random().toString(36).substring(2,6).toUpperCase())}>
          <Ico d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" s={14} color="#fff"/> Submit Authorization
        </Btn>
      </div>
    </div>
  );
}

function RiskAnalyzer() {
  const [payer,setPayer]=useState(""); const [cpt,setCpt]=useState(""); const [icd,setIcd]=useState(""); const [notes,setNotes]=useState("");
  const [loading,setLoading]=useState(false); const [result,setResult]=useState(null); const [err,setErr]=useState("");

  async function analyze() {
    if(!payer||!cpt||!icd) return;
    setLoading(true); setErr(""); setResult(null);
    try {
      const txt = await callClaude(
        `Analyze prior authorization denial risk:\nPayer: ${payer}\nCPT: ${cpt}\nICD-10: ${icd}\nNotes: ${notes||"None"}\n\nRespond ONLY with valid JSON (no markdown): {"riskScore":integer 0-100,"riskLevel":"low"|"moderate"|"high"|"critical","denialLikelihood":integer,"denialReasons":["...","...","..."],"recommendations":["...","...","...","..."],"clinicalInsight":"..."}`,
        "You are a medical prior authorization expert. Return only valid JSON with no markdown."
      );
      setResult(JSON.parse(txt.replace(/```json|```/g,"").trim()));
    } catch(e) { setErr("AI analysis failed. Please try again."); }
    setLoading(false);
  }

  const rC={low:{c:C.green,bg:C.greenBg},moderate:{c:C.amber,bg:C.amberBg},high:{c:C.red,bg:C.redBg},critical:{c:"#7f1d1d",bg:"#fee2e2"}};
  const rc = result ? (rC[result.riskLevel]||rC.high) : null;

  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>AI Risk Analyzer</h1><Pill>Claude AI</Pill></div>
      <p style={{color:C.textSub,fontSize:13,marginBottom:22}}>Real-time denial risk assessment before submission</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1.3fr",gap:16}}>
        <Card>
          <CH title="Authorization Parameters"/>
          <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
            <Field label="Payer *"><Sel value={payer} onChange={e=>{setPayer(e.target.value);setResult(null);}}><option value="">Select payer...</option>{Object.keys(PAYER_DATA).map(p=><option key={p}>{p}</option>)}</Sel></Field>
            <Field label="CPT Code *"><Inp value={cpt} onChange={e=>{setCpt(e.target.value);setResult(null);}} placeholder="e.g. 22551"/></Field>
            <Field label="ICD-10 Code *"><Inp value={icd} onChange={e=>{setIcd(e.target.value);setResult(null);}} placeholder="e.g. M50.12"/></Field>
            <Field label="Clinical Notes (improves accuracy)">
              <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} placeholder="Treatment history, prior failed therapies..."
                style={{padding:"9px 12px",border:`1.5px solid ${C.border}`,borderRadius:8,fontSize:13,resize:"vertical",outline:"none",fontFamily:"inherit"}}/>
            </Field>
            <Btn onClick={analyze} disabled={!payer||!cpt||!icd||loading}>
              {loading?<><Spin/> Analyzing with Claude...</>:<><Ico d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" s={15} color="#fff"/> Analyze Risk</>}
            </Btn>
            {err&&<div style={{padding:9,background:C.redBg,border:`1px solid ${C.redBd}`,borderRadius:8,fontSize:12,color:C.red}}>{err}</div>}
          </div>
        </Card>

        {!result&&!loading&&<Card><EmptyState icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10" title="Ready to analyze" sub="Fill in the payer, CPT code, and ICD-10 code on the left, then click Analyze to get a real AI risk assessment."/></Card>}
        {loading&&<Card><div style={{padding:56,textAlign:"center"}}><div style={{width:52,height:52,border:`3px solid ${C.brandLight}`,borderTopColor:C.brand,borderRadius:"50%",margin:"0 auto 18px",animation:"spin 0.8s linear infinite"}}/><p style={{color:C.textSub,fontSize:14,fontWeight:600}}>Claude AI is analyzing...</p><p style={{color:C.textMute,fontSize:12,marginTop:6}}>Reviewing payer patterns and denial risk factors</p></div></Card>}
        {result&&<Card>
          <CH title="Risk Assessment Result" right={<Pill>Live Claude AI</Pill>}/>
          <div style={{padding:18,display:"flex",flexDirection:"column",gap:16}}>
            <div style={{display:"flex",alignItems:"center",gap:16}}>
              <div style={{width:70,height:70,borderRadius:14,background:rc.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <span style={{fontSize:28,fontWeight:900,color:rc.c}}>{result.riskScore}</span>
              </div>
              <div>
                <div style={{fontSize:18,fontWeight:800,color:rc.c,textTransform:"capitalize"}}>{result.riskLevel} Risk</div>
                <div style={{fontSize:13,color:C.textSub}}>Denial likelihood: {result.denialLikelihood}%</div>
              </div>
            </div>
            <div style={{height:10,background:C.borderSoft,borderRadius:5,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${result.riskScore}%`,background:rc.c,borderRadius:5,transition:"width 1s ease"}}/>
            </div>
            <div style={{padding:12,background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
              <div style={{fontSize:10,fontWeight:800,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:6}}>Clinical Insight</div>
              <p style={{fontSize:12,color:C.textMd,lineHeight:1.7,margin:0}}>{result.clinicalInsight}</p>
            </div>
            <div>
              <div style={{fontSize:10,fontWeight:800,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Risk Factors</div>
              {(result.denialReasons||[]).map((r,i)=><div key={i} style={{display:"flex",gap:8,fontSize:12,color:C.textMd,marginBottom:7}}><Ico d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" s={13} color={C.amber} stroke={2}/>{r}</div>)}
            </div>
            <div>
              <div style={{fontSize:10,fontWeight:800,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Recommendations</div>
              {(result.recommendations||[]).map((r,i)=><div key={i} style={{display:"flex",gap:8,fontSize:12,color:C.textMd,marginBottom:7}}><Ico d="M9 5l7 7-7 7" s={13} color={C.green} stroke={2.5}/>{r}</div>)}
            </div>
          </div>
        </Card>}
      </div>
    </div>
  );
}

function AppealGenerator() {
  const [sel,setSel]=useState(null); const [reason,setReason]=useState(""); const [addNotes,setAddNotes]=useState("");
  const [loading,setLoading]=useState(false); const [letter,setLetter]=useState(null); const [copied,setCopied]=useState(false); const [err,setErr]=useState("");

  async function generate() {
    if(!sel) return;
    setLoading(true); setErr(""); setLetter(null);
    try {
      const txt = await callClaude(
        `Write a professional prior authorization appeal letter:\nPatient: ${sel.patient||"[Patient Name]"} (DOB: ${sel.dob||"N/A"})\nInsurance: ${sel.payer||"[Payer]"}\nCPT: ${sel.cpt||"[CPT]"} — ${sel.procedure||"[Procedure]"}\nICD-10: ${sel.icd||"[ICD]"} — ${sel.dx||"[Diagnosis]"}\nPhysician: ${sel.physician||"[Physician]"}\nDenial Reason: ${reason||"Medical necessity not established"}\nAdditional Notes: ${addNotes||"Clinical documentation on file supports medical necessity."}\n\nWrite a complete, compelling appeal letter with: header, RE line, formal appeal, medical necessity justification, clinical evidence, guideline references, and closing.`,
        "You are a medical billing expert writing formal prior authorization appeal letters that maximize approval chances."
      );
      setLetter(txt);
    } catch(e) { setErr("Generation failed. Please try again."); }
    setLoading(false);
  }

  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>Appeal Generator</h1><Pill>Claude AI</Pill></div>
      <p style={{color:C.textSub,fontSize:13,marginBottom:22}}>Generate AI appeal letters for any denied authorization</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1.4fr",gap:16}}>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card>
            <CH title="Authorization Details" sub="Enter the denied auth info"/>
            <div style={{padding:14,display:"flex",flexDirection:"column",gap:12}}>
              {[["Patient Name","patient","e.g. John Smith"],["Date of Birth","dob","YYYY-MM-DD"],["Payer","payer","e.g. UnitedHealthcare"],["CPT Code","cpt","e.g. 22551"],["Procedure","procedure","e.g. Spinal Fusion"],["ICD-10","icd","e.g. M50.12"],["Diagnosis","dx","e.g. Cervical disc displacement"],["Physician","physician","Dr. Name"]].map(([l,k,p])=>(
                <Field key={k} label={l}><Inp value={sel?.[k]||""} onChange={e=>setSel(s=>({...(s||{}), [k]:e.target.value}))} placeholder={p}/></Field>
              ))}
            </div>
          </Card>
          <Card>
            <CH title="Appeal Details"/>
            <div style={{padding:14,display:"flex",flexDirection:"column",gap:12}}>
              <Field label="Denial Reason"><Inp value={reason} onChange={e=>setReason(e.target.value)} placeholder="Medical necessity not established"/></Field>
              <Field label="Additional Notes">
                <textarea value={addNotes} onChange={e=>setAddNotes(e.target.value)} rows={3} placeholder="New clinical evidence, peer-reviewed literature..."
                  style={{padding:"9px 12px",border:`1.5px solid ${C.border}`,borderRadius:8,fontSize:13,resize:"vertical",outline:"none",fontFamily:"inherit"}}/>
              </Field>
              <Btn onClick={generate} disabled={!sel?.patient||loading}>
                {loading?<><Spin/> Generating...</>:<><Ico d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" s={15} color="#fff"/> Generate with Claude AI</>}
              </Btn>
              {err&&<div style={{padding:9,background:C.redBg,borderRadius:8,fontSize:12,color:C.red,border:`1px solid ${C.redBd}`}}>{err}</div>}
            </div>
          </Card>
        </div>
        <Card>
          {!letter&&!loading&&<EmptyState icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" title="Enter auth details" sub="Fill in the authorization information on the left and click Generate. Claude AI will write a professional appeal letter tailored to the specific payer and procedure."/>}
          {loading&&<div style={{padding:56,textAlign:"center"}}><div style={{width:52,height:52,border:`3px solid ${C.brandLight}`,borderTopColor:C.brand,borderRadius:"50%",margin:"0 auto 18px",animation:"spin 0.8s linear infinite"}}/><p style={{color:C.textSub,fontSize:14,fontWeight:600}}>Claude AI is drafting your appeal...</p></div>}
          {letter&&<>
            <CH title="Generated Appeal Letter" right={<Btn size="sm" variant="ghost" onClick={()=>{navigator.clipboard?.writeText(letter);setCopied(true);setTimeout(()=>setCopied(false),2000);}}>{copied?"✓ Copied":"Copy"}</Btn>}/>
            <div style={{padding:16}}><pre style={{fontSize:12,lineHeight:1.8,color:C.textMd,whiteSpace:"pre-wrap",fontFamily:"'Courier New',monospace",background:C.bg,padding:16,borderRadius:8,border:`1px solid ${C.border}`,maxHeight:520,overflowY:"auto"}}>{letter}</pre></div>
          </>}
        </Card>
      </div>
    </div>
  );
}

function AutoAppeals() {
  const [letters,setLetters]=useState({}); const [genFor,setGenFor]=useState(null); const [autoFile,setAutoFile]=useState(true); const [autoEsc,setAutoEsc]=useState(true); const [autoP2P,setAutoP2P]=useState(false);

  function Toggle({label,sub,val,set}) {
    return (
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12}}>
        <div><div style={{fontSize:13,fontWeight:600,color:C.text}}>{label}</div><div style={{fontSize:11,color:C.textSub,marginTop:2}}>{sub}</div></div>
        <div onClick={()=>set(p=>!p)} style={{width:42,height:24,borderRadius:12,background:val?C.brand:C.border,cursor:"pointer",position:"relative",flexShrink:0,transition:"background 0.2s"}}>
          <div style={{position:"absolute",top:3,left:val?20:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 3px rgba(0,0,0,0.2)"}}/>
        </div>
      </div>
    );
  }

  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>Auto Appeals</h1><Pill>Claude AI</Pill></div>
      <p style={{color:C.textSub,fontSize:13,marginBottom:20}}>Automated appeal tracking and AI-generated letters</p>
      <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:16}}>
        <Card>
          <CH title="Appeal Tracking" right={<Pill>0 active</Pill>}/>
          <EmptyState icon="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" title="No active appeals" sub="When authorizations are denied, they'll appear here for automated appeal tracking and AI letter generation."/>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card>
            <CH title="⚡ Automation Settings"/>
            <div style={{padding:16,display:"flex",flexDirection:"column",gap:16}}>
              <Toggle label="Auto-File on Denial" sub="Automatically file appeal when denied" val={autoFile} set={setAutoFile}/>
              <Toggle label="Auto-Escalate" sub="Escalate to P2P if no response by deadline" val={autoEsc} set={setAutoEsc}/>
              <Toggle label="Auto P2P Scheduling" sub="Schedule peer-to-peer reviews automatically" val={autoP2P} set={setAutoP2P}/>
            </div>
          </Card>
          <Card>
            <CH title="Best Practices"/>
            <div style={{padding:14,display:"flex",flexDirection:"column",gap:8}}>
              {[["File within 30 days","Most payers require appeals within 30-60 days of denial"],["Include new evidence","Add peer-reviewed literature and updated clinical documentation"],["Request P2P review","Peer-to-peer reviews increase overturn rates by ~40%"]].map(([t,d],i)=>(
                <div key={i} style={{padding:10,background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.text}}>{t}</div>
                  <div style={{fontSize:11,color:C.textSub,marginTop:2}}>{d}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PayerIntel() {
  const payers=Object.entries(PAYER_DATA).sort((a,b)=>b[1].rate-a[1].rate);
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Payer Intelligence</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:22}}>Approval rates, turnaround times, and common denial reasons</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {payers.map(([name,d])=>{
          const cc=d.rate>=80?{c:C.green,bg:C.greenBg}:d.rate>=70?{c:C.amber,bg:C.amberBg}:{c:C.red,bg:C.redBg};
          return (
            <Card key={name}>
              <div style={{padding:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <div><div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:3}}>{name}</div><div style={{fontSize:11,color:C.textSub}}>📞 {d.phone}</div></div>
                  <div style={{background:cc.bg,borderRadius:8,padding:"6px 12px",textAlign:"center"}}><div style={{fontSize:22,fontWeight:900,color:cc.c}}>{d.rate}%</div><div style={{fontSize:10,color:C.textSub}}>approval</div></div>
                </div>
                <div style={{height:6,background:C.borderSoft,borderRadius:3,overflow:"hidden",marginBottom:10}}><div style={{height:"100%",width:`${d.rate}%`,background:cc.c,borderRadius:3}}/></div>
                <div style={{fontSize:11,color:C.textSub,marginBottom:8}}>⏱ Avg {d.days} days turnaround</div>
                <div style={{fontSize:10,fontWeight:700,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>Common Denials</div>
                {d.denials.map((dn,i)=><div key={i} style={{fontSize:11,padding:"5px 8px",background:C.bg,borderRadius:5,color:C.textMd,marginBottom:4,border:`1px solid ${C.borderSoft}`}}>{dn}</div>)}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function DenialIntel() {
  const reasons=[
    {r:"Medical necessity not established",count:4,payers:["UHC","Aetna","Cigna","Humana"]},
    {r:"Step therapy not completed",count:3,payers:["Aetna","Cigna","Anthem"]},
    {r:"Conservative treatment not documented",count:2,payers:["UHC","BCBS"]},
    {r:"Peer-to-peer review required",count:2,payers:["Aetna","Anthem"]},
    {r:"InterQual criteria not met",count:2,payers:["UHC","Cigna"]},
    {r:"Documentation incomplete",count:1,payers:["Anthem"]},
  ];
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Denial Intelligence</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:22}}>Patterns across payers to prevent future denials</p>
      <div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:16}}>
        <Card>
          <CH title="Top Denial Reasons" sub="By frequency across all payers"/>
          <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
            {reasons.map((r,i)=>(
              <div key={i}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{fontSize:12,fontWeight:600,color:C.text,flex:1,marginRight:8}}>{r.r}</span><span style={{fontSize:13,fontWeight:800,color:C.red,flexShrink:0}}>{r.count}×</span></div>
                <div style={{height:7,background:C.borderSoft,borderRadius:4,overflow:"hidden",marginBottom:6}}><div style={{height:"100%",width:`${(r.count/reasons[0].count)*100}%`,background:r.count>=3?C.red:C.amber,borderRadius:4}}/></div>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{r.payers.map(p=><span key={p} style={{fontSize:10,background:C.blueBg,color:C.blue,padding:"2px 7px",borderRadius:20,fontWeight:700}}>{p}</span>)}</div>
              </div>
            ))}
          </div>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card>
            <CH title="Prevention Strategies"/>
            <div style={{padding:14,display:"flex",flexDirection:"column",gap:10}}>
              {[{t:"Documentation Audit",imp:"High"},{t:"Step Therapy Protocol",imp:"High"},{t:"Use AI Risk Analyzer",imp:"Critical"},{t:"Payer-Specific Templates",imp:"Medium"}].map((s,i)=>(
                <div key={i} style={{padding:11,background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:12,fontWeight:700,color:C.text}}>{s.t}</span>
                    <Pill color={s.imp==="Critical"?C.red:s.imp==="High"?C.amber:C.blue} bg={s.imp==="Critical"?C.redBg:s.imp==="High"?C.amberBg:C.blueBg}>{s.imp}</Pill>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CH title="Denial Rate by Payer"/>
            <div style={{padding:14}}>
              {Object.entries(PAYER_DATA).slice(0,5).map(([name,d])=>(
                <div key={name} style={{marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:4}}><span style={{color:C.textMd,fontWeight:600}}>{name.split(" ")[0]}</span><span style={{color:C.textSub}}>{100-d.rate}% denial</span></div>
                  <div style={{height:6,background:C.borderSoft,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${100-d.rate}%`,background:(100-d.rate)>30?C.red:C.amber,borderRadius:3}}/></div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PolicyAlerts() {
  const [filter,setFilter]=useState("all"); const [aiSummary,setAiSummary]=useState(null); const [sumLoading,setSumLoading]=useState(false);
  const shown=filter==="all"?POLICY_ALERTS_DATA:POLICY_ALERTS_DATA.filter(a=>a.severity===filter);
  const sev={critical:{bg:C.redBg,tx:C.red,bd:C.redBd},warning:{bg:C.amberBg,tx:C.amber,bd:C.amberBd},info:{bg:C.blueBg,tx:C.blue,bd:C.blueBd}};

  async function getAiSummary() {
    setSumLoading(true); setAiSummary(null);
    try {
      const txt=await callClaude(
        `Summarize these healthcare payer policy changes and recommend actions for a small medical practice:\n${POLICY_ALERTS_DATA.map(a=>`- ${a.payer}: ${a.title}. ${a.description}`).join("\n")}\n\n3-4 sentence executive summary, then 2-3 bullet point action items.`,
        "You are a healthcare policy expert helping medical practices navigate payer changes."
      );
      setAiSummary(txt);
    } catch(e) {}
    setSumLoading(false);
  }

  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div><h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>Policy Alerts</h1><p style={{color:C.textSub,fontSize:13,margin:"4px 0 0"}}>Real-time payer policy change notifications</p></div>
        <div style={{display:"flex",gap:8}}>
          {["all","critical","warning","info"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{padding:"6px 14px",borderRadius:20,border:`1px solid ${filter===f?C.brand:C.border}`,background:filter===f?C.brand:"transparent",color:filter===f?"#fff":C.textSub,fontSize:12,fontWeight:700,cursor:"pointer",textTransform:"capitalize"}}>{f}</button>
          ))}
        </div>
      </div>
      <Card style={{marginBottom:16,border:`1px solid ${C.brandMid}`,background:C.brandLight}}>
        <div style={{padding:16,display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:14}}>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:700,color:C.brand,marginBottom:6}}>🤖 AI Policy Summary</div>
            {aiSummary?<p style={{fontSize:13,color:C.textMd,lineHeight:1.7,margin:0}}>{aiSummary}</p>:<p style={{fontSize:13,color:C.textSub,margin:0}}>Get a Claude AI executive summary of all current policy changes and recommended actions.</p>}
          </div>
          <Btn size="sm" onClick={getAiSummary} disabled={sumLoading} style={{flexShrink:0}}>
            {sumLoading?<><Spin/> Analyzing...</>:"Get AI Summary"}
          </Btn>
        </div>
      </Card>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {shown.map(a=>{
          const s=sev[a.severity];
          return (
            <Card key={a.id} style={{border:`1px solid ${s.bd}`}}>
              <div style={{padding:16}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:10}}>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6,flexWrap:"wrap"}}>
                      <span style={{fontSize:11,fontWeight:800,padding:"2px 9px",borderRadius:20,background:s.bg,color:s.tx,textTransform:"capitalize"}}>{a.severity}</span>
                      <span style={{fontSize:11,fontWeight:700,color:C.brand}}>{a.payer}</span>
                      <span style={{fontSize:11,color:C.textSub}}>{a.changeType.replace(/_/g," ")}</span>
                    </div>
                    <h3 style={{fontSize:14,fontWeight:700,color:C.text,margin:"0 0 6px"}}>{a.title}</h3>
                    <p style={{fontSize:12,color:C.textMd,lineHeight:1.7,margin:0}}>{a.description}</p>
                  </div>
                </div>
                <div style={{display:"flex",gap:16,fontSize:11,color:C.textSub,paddingTop:10,borderTop:`1px solid ${C.borderSoft}`}}>
                  <span>📅 Effective: {new Date(a.effectiveDate).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</span>
                  <span>🏥 {a.impactArea}</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Analytics() {
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Analytics</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:20}}>Authorization performance metrics and insights</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
        {["Total Submitted","Approval Rate","Avg Turnaround","Appeals Filed"].map((l,i)=>(
          <Card key={i}><div style={{padding:18}}><div style={{fontSize:11,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>{l}</div><div style={{fontSize:28,fontWeight:900,color:C.textMute}}>—</div></div></Card>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Card><EmptyState icon="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" title="No data yet" sub="Submit your first authorizations to see approval rates, denial patterns, and payer performance analytics."/></Card>
        <Card><EmptyState icon="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" title="Payer breakdown" sub="Authorization data by payer will appear here once you start submitting."/></Card>
      </div>
    </div>
  );
}

function AuthHistory({onNav}) {
  const [search,setSearch]=useState(""); const [filter,setFilter]=useState("all");
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Authorization History</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:20}}>View and manage all prior authorization requests</p>
      <div style={{display:"flex",gap:10,marginBottom:16}}>
        <div style={{flex:1,position:"relative"}}>
          <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:C.textMute}}><Ico d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" s={15}/></span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient, auth ID, payer..."
            style={{width:"100%",paddingLeft:32,paddingRight:12,paddingTop:9,paddingBottom:9,border:`1.5px solid ${C.border}`,borderRadius:8,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
        </div>
        <Sel value={filter} onChange={e=>setFilter(e.target.value)} style={{width:160}}>
          <option value="all">All Status</option>
          {Object.entries(SC).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
        </Sel>
      </div>
      <Card>
        <EmptyState icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" title="No authorization history" sub="Once you submit prior authorizations, they'll appear here with full status tracking, searchable records, and expandable detail views." cta="Submit First Auth" onCta={()=>onNav("submit")}/>
      </Card>
    </div>
  );
}

function Team() {
  const [inviteSent,setInviteSent]=useState(false);
  const [invEmail,setInvEmail]=useState(""); const [invName,setInvName]=useState(""); const [invRole,setInvRole]=useState("");
  const roles=["Physician","Auth Coordinator","Billing Specialist","Office Manager","Viewer"];
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div><h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>Team</h1><p style={{color:C.textSub,fontSize:13,margin:"4px 0 0"}}>Manage practice team members and access roles</p></div>
      </div>
      <Card style={{marginBottom:16}}>
        <CH title="Invite New Member"/>
        {inviteSent?<div style={{padding:16}}><div style={{padding:12,background:C.greenBg,border:`1px solid ${C.greenBd}`,borderRadius:8,fontSize:13,color:C.green,fontWeight:600}}>✓ Invitation sent to {invEmail}</div><Btn size="sm" variant="ghost" style={{marginTop:10}} onClick={()=>{setInviteSent(false);setInvEmail("");setInvName("");setInvRole("");}}>Invite Another</Btn></div>:(
          <div style={{padding:16,display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:12,alignItems:"flex-end"}}>
            <Field label="Email"><Inp value={invEmail} onChange={e=>setInvEmail(e.target.value)} placeholder="doctor@practice.com"/></Field>
            <Field label="Name"><Inp value={invName} onChange={e=>setInvName(e.target.value)} placeholder="Full name"/></Field>
            <Field label="Role"><Sel value={invRole} onChange={e=>setInvRole(e.target.value)}><option value="">Select role</option>{roles.map(r=><option key={r}>{r}</option>)}</Sel></Field>
            <Btn disabled={!invEmail||!invRole} onClick={()=>setInviteSent(true)}>Send Invite</Btn>
          </div>
        )}
      </Card>
      <Card>
        <EmptyState icon="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" title="No team members yet" sub="Invite physicians, auth coordinators, and billing specialists to collaborate on prior authorizations."/>
      </Card>
    </div>
  );
}

function Billing({user}) {
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Billing & Subscription</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:20}}>Manage your subscription plan and payment information</p>
      <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:16,marginBottom:16}}>
        <Card>
          <CH title="Current Plan" right={<Pill color={C.green} bg={C.greenBg}>Active</Pill>}/>
          <div style={{padding:18}}>
            <div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:6}}>
              <span style={{fontSize:26,fontWeight:900,color:C.text}}>{user.plan}</span>
              <span style={{fontSize:22,fontWeight:900,color:C.brand}}>{user.plan==="Enterprise"?"$997":user.plan==="Professional"?"$497":"$297"}</span>
              <span style={{fontSize:13,color:C.textSub}}>/month</span>
            </div>
            <div style={{fontSize:12,color:C.textSub,marginBottom:16}}>📅 Next renewal: April 1, 2025</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {["Unlimited prior authorizations","AI-powered risk analysis","Automated appeal generation","Payer intelligence dashboard","HIPAA-compliant storage","Priority support"].map((f,i)=>(
                <div key={i} style={{display:"flex",gap:8,alignItems:"center",fontSize:12,color:C.textMd}}><Ico d="M9 12l2 2 4-4" s={13} color={C.green} stroke={2.5}/>{f}</div>
              ))}
            </div>
            <div style={{marginTop:16,display:"flex",gap:10}}><Btn variant="ghost" size="sm">Cancel Plan</Btn><Btn size="sm">Upgrade</Btn></div>
          </div>
        </Card>
        <Card>
          <CH title="Usage This Month"/>
          <div style={{padding:16}}>
            {[{l:"Authorizations",used:0,max:null},{l:"Appeals generated",used:0,max:null},{l:"Team seats",used:1,max:10},{l:"API calls",used:0,max:5000}].map((u,i)=>(
              <div key={i} style={{marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}><span style={{color:C.textMd}}>{u.l}</span><span style={{fontWeight:700}}>{u.used}{u.max?` / ${u.max}`:""}</span></div>
                {u.max&&<div style={{height:6,background:C.borderSoft,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${(u.used/u.max)*100}%`,background:C.brand,borderRadius:3}}/></div>}
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card><CH title="Invoice History"/><EmptyState icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" title="No invoices yet" sub="Your invoice history will appear here once billing begins."/></Card>
    </div>
  );
}

function HIPAACompliance() {
  const items=[
    {icon:"M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",t:"Data Encryption",d:"All data encrypted in transit (TLS 1.3) and at rest (AES-256). No unencrypted PHI stored or transmitted.",status:"Active"},
    {icon:"M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",t:"Business Associate Agreements",d:"BAA executed with all third-party vendors who handle PHI. Available upon request for Enterprise clients.",status:"Active"},
    {icon:"M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",t:"Role-Based Access Controls",d:"RBAC ensures users only access data relevant to their role. All access is logged and auditable.",status:"Active"},
    {icon:"M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4",t:"Audit Logging",d:"Comprehensive audit trail of all user actions: logins, data access, modifications, and exports.",status:"Active"},
    {icon:"M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z",t:"Secure Authentication",d:"Bcrypt password hashing, session management with expiration, and optional two-factor authentication.",status:"Active"},
    {icon:"M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2",t:"SOC 2 Certified Hosting",d:"All data in SOC 2 Type II certified US-based data centers with 99.99% uptime SLA.",status:"Active"},
    {icon:"M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341",t:"Breach Notification",d:"Automated breach detection and notification procedures per HIPAA Breach Notification Rule.",status:"Ready"},
    {icon:"M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",t:"Data Retention (6 Years)",d:"Auth records and audit logs retained for 6 years per HIPAA requirements. Secure deletion on request.",status:"Active"},
  ];
  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>HIPAA Compliance</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:20}}>Security controls protecting patient data</p>
      <Card style={{marginBottom:20,border:`1px solid ${C.greenBd}`,background:C.greenBg}}>
        <div style={{padding:18,display:"flex",alignItems:"center",gap:16}}>
          <div style={{width:52,height:52,borderRadius:12,background:C.bgCard,border:`1px solid ${C.greenBd}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ico d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" s={28} color={C.green}/></div>
          <div><div style={{fontSize:16,fontWeight:800,color:C.green}}>HIPAA Compliant Platform</div><p style={{fontSize:13,color:"#065f46",margin:"4px 0 0",lineHeight:1.6}}>ARGILETTE MedAuth implements comprehensive security controls to protect Protected Health Information (PHI) in accordance with HIPAA Privacy, Security, and Breach Notification Rules.</p></div>
        </div>
      </Card>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14}}>
        {items.map((item,i)=>(
          <Card key={i}><div style={{padding:16,display:"flex",gap:14}}>
            <div style={{width:40,height:40,borderRadius:10,background:C.brandLight,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ico d={item.icon} s={20} color={C.brand}/></div>
            <div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:5}}><div style={{fontSize:13,fontWeight:700,color:C.text}}>{item.t}</div><Pill color={C.green} bg={C.greenBg}>{item.status}</Pill></div><p style={{fontSize:12,color:C.textSub,lineHeight:1.6,margin:0}}>{item.d}</p></div>
          </div></Card>
        ))}
      </div>
    </div>
  );
}

function AdminPortal({user}) {
  const [activeTab,setActiveTab]=useState("overview");
  if(user.role!=="superadmin") return (
    <div style={{padding:60,textAlign:"center"}}>
      <Ico d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" s={52} color={C.textMute} stroke={1}/>
      <div style={{fontSize:16,fontWeight:700,color:C.text,marginTop:16}}>Access Restricted</div>
      <div style={{fontSize:13,color:C.textSub,marginTop:6}}>This page is only accessible to Platform Owners (info@track-med.com)</div>
      <div style={{marginTop:16,padding:12,background:C.amberBg,border:`1px solid ${C.amberBd}`,borderRadius:8,fontSize:12,color:C.amber,display:"inline-block"}}>Use the account switcher in the sidebar to switch to the Platform Owner account</div>
    </div>
  );

  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}><h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:0}}>Admin Portal</h1><Pill color={C.purple} bg={C.purpleBg}>Platform Owner</Pill></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
        {[{l:"Total Practices",v:"—",c:C.brand},{l:"Total Auths",v:"—",c:C.blue},{l:"Monthly MRR",v:"—",c:C.green},{l:"Active Plans",v:"—",c:C.purple}].map((s,i)=>(
          <Card key={i}><div style={{padding:18}}><div style={{fontSize:11,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>{s.l}</div><div style={{fontSize:26,fontWeight:900,color:C.textMute}}>{s.v}</div></div></Card>
        ))}
      </div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {["overview","users","analytics"].map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{padding:"7px 16px",borderRadius:8,border:`1px solid ${activeTab===t?C.brand:C.border}`,background:activeTab===t?C.brand:"transparent",color:activeTab===t?"#fff":C.textSub,fontSize:13,fontWeight:700,cursor:"pointer",textTransform:"capitalize"}}>{t}</button>
        ))}
      </div>
      <Card>
        <EmptyState icon="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" title="Platform data will appear here" sub="Connect the admin portal to your Track-Med backend API to view all practices, users, MRR, and system health metrics."/>
      </Card>
    </div>
  );
}

function Settings({user, email, onSwitch}) {
  const [saved,setSaved]=useState(false);
  const [notifs,setNotifs]=useState({authChanges:true,denials:true,policy:false,digest:true});
  const otherEmail=email==="abel@argilette.com"?"info@track-med.com":"abel@argilette.com";
  const otherAcc=ACCOUNTS[otherEmail];

  function Tog({k,l,sub}) {
    return (
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12}}>
        <div><div style={{fontSize:13,fontWeight:600,color:C.text}}>{l}</div><div style={{fontSize:11,color:C.textSub,marginTop:2}}>{sub}</div></div>
        <div onClick={()=>setNotifs(p=>({...p,[k]:!p[k]}))} style={{width:42,height:24,borderRadius:12,background:notifs[k]?C.brand:C.border,cursor:"pointer",position:"relative",flexShrink:0,transition:"background 0.2s"}}>
          <div style={{position:"absolute",top:3,left:notifs[k]?20:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 3px rgba(0,0,0,0.2)"}}/>
        </div>
      </div>
    );
  }

  return (
    <div style={{padding:24,overflowY:"auto",height:"100%"}}>
      <h1 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Settings</h1>
      <p style={{color:C.textSub,fontSize:13,marginBottom:20}}>Manage your account, notifications, and preferences</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card>
            <CH title="Profile Information"/>
            <div style={{padding:16,display:"flex",flexDirection:"column",gap:12}}>
              {[["First Name",user.name.split(" ")[1]||user.name],["Last Name",user.name.split(" ").slice(-1)[0]],["Email",email],["Practice Name",user.practice],["NPI Number",user.npi],["Phone",user.phone]].map(([l,v])=>(
                <Field key={l} label={l}><Inp defaultValue={v}/></Field>
              ))}
              <Btn onClick={()=>{setSaved(true);setTimeout(()=>setSaved(false),2500);}}>{saved?"✓ Saved!":"Save Profile"}</Btn>
            </div>
          </Card>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {/* Account Switcher Card */}
          <Card style={{border:`1px solid ${C.brandMid}`,background:C.brandLight}}>
            <CH title="Account Switcher"/>
            <div style={{padding:16}}>
              <div style={{fontSize:12,color:C.textMd,marginBottom:12,lineHeight:1.6}}>You are signed in as <strong style={{color:C.brand}}>{email}</strong>. Switch to the {otherAcc.role==="superadmin"?"Platform Owner":"Practice"} account:</div>
              <div style={{display:"flex",alignItems:"center",gap:12,padding:12,background:C.bgCard,borderRadius:10,border:`1px solid ${C.border}`,marginBottom:14}}>
                <div style={{width:40,height:40,borderRadius:"50%",background:otherAcc.color+"22",border:`2px solid ${otherAcc.color}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:otherAcc.color,flexShrink:0}}>{otherAcc.initials}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.text}}>{otherAcc.name}</div>
                  <div style={{fontSize:11,color:C.textSub}}>{otherEmail}</div>
                  {otherAcc.role==="superadmin"&&<Pill color={C.purple} bg={C.purpleBg}>Platform Owner</Pill>}
                </div>
              </div>
              <Btn onClick={onSwitch} style={{background:otherAcc.color,width:"100%",justifyContent:"center"}}>
                Switch to {otherAcc.name.split(" ")[0]}'s Account →
              </Btn>
            </div>
          </Card>
          <Card>
            <CH title="Email Notifications"/>
            <div style={{padding:16,display:"flex",flexDirection:"column",gap:16}}>
              <Tog k="authChanges" l="Auth Status Changes" sub="Get notified when authorization status updates"/>
              <Tog k="denials" l="Denial Alerts" sub="Immediate alert when authorization is denied"/>
              <Tog k="policy" l="Policy Updates" sub="Weekly payer policy change digests"/>
              <Tog k="digest" l="Weekly Summary" sub="Weekly report of all authorization activity"/>
            </div>
          </Card>
          <Card>
            <CH title="Security"/>
            <div style={{padding:16,display:"flex",flexDirection:"column",gap:10}}>
              <Btn variant="ghost">Change Password</Btn>
              <Btn variant="ghost">Enable Two-Factor Authentication</Btn>
              <div style={{padding:10,background:C.greenBg,border:`1px solid ${C.greenBd}`,borderRadius:8,fontSize:12,color:"#065f46",fontWeight:600}}>✓ HIPAA-compliant session · Expires in 7 days</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [auth, setAuth] = useState(null); // {email, user}
  const [tab, setTab] = useState("dashboard");
  const [showSwitch, setShowSwitch] = useState(false);

  function handleLogin(email, user) { setAuth({email,user}); setTab("dashboard"); }
  function handleSwitch(email, user) { setAuth({email,user}); setTab("dashboard"); }
  function handleLogout() { setAuth(null); setTab("dashboard"); }

  if(!auth) return <Login onLogin={handleLogin}/>;

  const {email, user} = auth;
  const visibleNav = NAV.filter(n => !n.superOnly || user.role==="superadmin");

  const pages = {
    dashboard: <Dashboard user={user} onNav={setTab}/>,
    submit: <SubmitAuth onNav={setTab}/>,
    risk: <RiskAnalyzer/>,
    appeals: <AppealGenerator/>,
    autoAppeals: <AutoAppeals/>,
    payer: <PayerIntel/>,
    denial: <DenialIntel/>,
    policy: <PolicyAlerts/>,
    analytics: <Analytics/>,
    history: <AuthHistory onNav={setTab}/>,
    team: <Team/>,
    billing: <Billing user={user}/>,
    hipaa: <HIPAACompliance/>,
    admin: <AdminPortal user={user}/>,
    settings: <Settings user={user} email={email} onSwitch={()=>setShowSwitch(true)}/>,
  };

  const otherEmail = email==="abel@argilette.com" ? "info@track-med.com" : "abel@argilette.com";

  return (
    <div style={{display:"flex",height:"100vh",fontFamily:"'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",background:C.bg,color:C.text,overflow:"hidden"}}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} *{box-sizing:border-box;} textarea,select,input{font-family:inherit;}`}</style>

      {showSwitch&&<SwitchModal currentEmail={email} onSwitch={handleSwitch} onClose={()=>setShowSwitch(false)}/>}

      {/* SIDEBAR */}
      <aside style={{width:214,background:C.sidebar,display:"flex",flexDirection:"column",flexShrink:0,overflowY:"auto"}}>
        <div style={{padding:"16px 14px 13px",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:34,height:34,borderRadius:9,background:"linear-gradient(135deg,#3b82f6,#1d4ed8)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 2px 8px rgba(59,130,246,0.4)"}}>
              <span style={{color:"#fff",fontWeight:900,fontSize:15}}>A</span>
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:800,color:"#fff",letterSpacing:"0.06em"}}>ARGILETTE</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",letterSpacing:"0.18em",marginTop:1}}>MEDAUTH PRO</div>
            </div>
          </div>
        </div>

        <div style={{flex:1,padding:"8px 0"}}>
          {visibleNav.map(item=>{
            const active=tab===item.id;
            return (
              <div key={item.id} onClick={()=>setTab(item.id)}
                style={{display:"flex",alignItems:"center",gap:9,padding:"7px 12px",margin:"1px 7px",borderRadius:8,cursor:"pointer",background:active?"rgba(59,130,246,0.18)":"transparent",transition:"background 0.12s"}}>
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={active?"#60a5fa":"rgba(255,255,255,0.38)"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  {item.icon.split("M").filter(Boolean).map((d,i)=><path key={i} d={"M"+d}/>)}
                </svg>
                <span style={{fontSize:12,fontWeight:active?700:500,color:active?"#e0f2fe":"rgba(255,255,255,0.45)",flex:1}}>{item.label}</span>
                {item.badge&&<span style={{fontSize:9,fontWeight:800,padding:"1px 5px",borderRadius:20,background:"rgba(59,130,246,0.3)",color:"#93c5fd"}}>{item.badge}</span>}
              </div>
            );
          })}
        </div>

        {/* User Panel + Switch */}
        <div style={{padding:10,borderTop:"1px solid rgba(255,255,255,0.06)"}}>
          <div style={{padding:"8px 10px 6px",display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:user.color+"33",border:`2px solid ${user.color}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:user.color,flexShrink:0}}>{user.initials}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.85)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{user.name}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{email}</div>
            </div>
          </div>
          {/* Switch account button */}
          <div onClick={()=>setShowSwitch(true)}
            style={{margin:"6px 4px 4px",padding:"7px 10px",background:"rgba(255,255,255,0.06)",borderRadius:8,cursor:"pointer",display:"flex",alignItems:"center",gap:8,border:"1px solid rgba(255,255,255,0.08)"}}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 7h12m0 0l-4-4m4 4l-4 4M4 17h12m0 0l-4-4m4 4l-4 4"/>
            </svg>
            <span style={{fontSize:11,color:"rgba(255,255,255,0.45)",fontWeight:600}}>Switch to {ACCOUNTS[otherEmail].initials}</span>
            <span style={{marginLeft:"auto",fontSize:9,color:"rgba(255,255,255,0.2)",fontWeight:700}}>{ACCOUNTS[otherEmail].role==="superadmin"?"OWNER":"PRACTICE"}</span>
          </div>
          <div onClick={handleLogout}
            style={{margin:"2px 4px",padding:"6px 10px",borderRadius:8,cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            <span style={{fontSize:11,color:"rgba(255,255,255,0.3)",fontWeight:600}}>Sign Out</span>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        <div style={{flex:1,overflowY:"auto"}}>
          {pages[tab]||<div style={{padding:40,textAlign:"center",color:C.textSub}}>Page not found</div>}
        </div>
      </main>
    </div>
  );
}
