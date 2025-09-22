import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, Upload, MapPin, Calendar, Mail, Phone, Building2, FileText, Wrench, User, ShieldCheck, Sparkles, Timer, Factory } from "lucide-react";

const ZAPIER_WEBHOOK_URL = import.meta.env.VITE_ZAPIER_WEBHOOK_URL || "";

const STEPS = [
  { key: "role", label: "Who you are" },
  { key: "project", label: "Project basics" },
  { key: "location", label: "Location & timeline" },
  { key: "files", label: "Drawings & notes" },
  { key: "contact", label: "Contact" },
  { key: "review", label: "Review & submit" },
];

const ROLES = [
  { value: "contractor", label: "Contractor", icon: Wrench },
  { value: "distributor", label: "Distributor", icon: Factory },
  { value: "designer", label: "Designer", icon: User },
  { value: "owner", label: "Owner / Client", icon: Building2 },
];

const PROJECT_TYPES = [
  "Residential – Single Home",
  "Residential – Multi-Unit",
  "Commercial – Office / Retail",
  "Hospitality – Hotel / Restaurant",
  "Outdoor / Landscape",
  "Other",
];

const TIMELINES = [
  "ASAP (0–2 weeks)",
  "Soon (2–6 weeks)",
  "Planned (6–12 weeks)",
  "Longer-term (3–6 months)",
];

const BUDGETS = [
  "< $5,000",
  "$5,000 – $15,000",
  "$15,000 – $50,000",
  "$50,000+",
  "Undecided",
];

const initial = {
  role: "",
  company: "",
  projectName: "",
  projectType: "",
  scope: "",
  postalCode: "",
  city: "",
  province: "",
  timeline: "",
  budget: "",
  drawings: [],
  notes: "",
  contactName: "",
  email: "",
  phone: "",
  distributorKnown: "",
  acceptPolicy: false,
};

export default function PicovoltDesignInquiry() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("picovolt_design_inquiry");
    if (saved) {
      try { setData({ ...initial, ...JSON.parse(saved) }); } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("picovolt_design_inquiry", JSON.stringify({ ...data, drawings: [] }));
  }, [data]);

  const progress = useMemo(() => ((step) / (STEPS.length - 1)) * 100, [step]);

  function next() { setStep(s => Math.min(s + 1, STEPS.length - 1)); }
  function back() { setStep(s => Math.max(s - 1, 0)); }

  function update(field, value) { setData(d => ({ ...d, [field]: value })); }

  function filesToList(files) {
    return Array.from(files || []).map(f => ({ name: f.name, size: f.size }));
  }

  const reviewLines = useMemo(() => [
    ["Role", pretty(data.role)],
    ["Company", data.company],
    ["Project Name", data.projectName],
    ["Project Type", data.projectType],
    ["Scope", data.scope],
    ["City", data.city],
    ["Province/State", data.province],
    ["Postal Code", data.postalCode],
    ["Timeline", data.timeline],
    ["Budget", data.budget],
    ["Distributor (if known)", data.distributorKnown],
    ["Notes", data.notes],
    ["Contact", `${data.contactName}`],
    ["Email", data.email],
    ["Phone", data.phone],
  ].filter(([_, v]) => v && String(v).trim().length > 0), [data]);

  function pretty(v) { return v ? v[0].toUpperCase() + v.slice(1) : ""; }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!data.acceptPolicy) {
      alert("Please accept the design terms to continue.");
      return;
    }
    setSubmitting(true);

    if (ZAPIER_WEBHOOK_URL) {
      try {
        await fetch(ZAPIER_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, drawings: filesToList(data.drawings) }),
        });
      } catch (err) {
        console.warn("Webhook failed", err);
      }
    }

    const subject = encodeURIComponent(`Design Inquiry – ${data.projectName || "Untitled Project"}`);
    const summary = reviewLines.map(([k, v]) => `• ${k}: ${v}`).join("%0D%0A");
    const body = encodeURIComponent(
      `Hello Picovolt Team,%0D%0A%0D%0APlease find our project details below. Drawings will be replied to this email as attachments.%0D%0A%0D%0A${decodeURIComponent(summary)}%0D%0A%0D%0AFrom,%0D%0A${data.contactName}\n${data.company}`
    );
    const mailto = `mailto:sales@picovolt.ca?subject=${subject}&body=${body}`;

    window.open(mailto, "_blank");
    setSubmitted(true);
    setSubmitting(false);
  }

  if (submitted) return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="mx-auto w-14 h-14 flex items-center justify-center rounded-full bg-green-100 mb-4">
          <Check className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Thank you — your design inquiry is on its way.</h1>
        <p className="mt-3 text-neutral-600">We opened a pre-filled email to <b>sales@picovolt.ca</b>. Please attach your drawings (PDF/DWG) and hit send. Our team will route your request to the nearest authorized distributor and reply within one business day.</p>
        <div className="mt-6">
          <button onClick={() => { setSubmitted(false); setStep(0); setData(initial); }} className="px-5 py-3 rounded-xl shadow ring-1 ring-neutral-200 hover:bg-neutral-50">Start a new inquiry</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-neutral-50 to-white">
      {/* Top-left logo header */}
      <header className="px-6 pt-5">
        <img src="/picovolt-logo.png" alt="Picovolt Logo" className="h-10" />
      </header>

      {/* Hero */}
      <section className="px-6 pt-6 pb-10 md:pt-10 md:pb-16">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <motion.h1 initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.5}} className="text-3xl md:text-5xl font-semibold tracking-tight">
              Seamless Lighting, Designed for Your Project
            </motion.h1>
            <p className="mt-4 text-neutral-600 text-lg leading-relaxed">
              Picovolt pairs a high-end product ecosystem with a white-glove design service. We align layouts, compatibility, and supply — from core essentials (pot lights, strips, drivers, profiles) to <span className="font-medium">custom fixtures</span> in collaboration with your design team.
            </p>
            <ul className="mt-6 space-y-3 text-neutral-700">
              <li className="flex items-start gap-3"><ShieldCheck className="w-5 h-5 mt-1"/> Guaranteed compatibility across components</li>
              <li className="flex items-start gap-3"><Sparkles className="w-5 h-5 mt-1"/> Luxury-level detailing and documentation</li>
              <li className="flex items-start gap-3"><Timer className="w-5 h-5 mt-1"/> Timelines respected — we design to your schedule</li>
            </ul>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 bg-gradient-to-br from-blue-100/50 to-sky-50/30 rounded-3xl blur-2xl" aria-hidden />
            <div className="relative bg-white/80 backdrop-blur rounded-3xl shadow-2xl ring-1 ring-neutral-200 p-6 md:p-8">
              <Progress value={progress} />
              <div className="mt-4">
                <StepWizard step={step} data={data} update={update} />
              </div>
              <div className="mt-6 flex items-center justify-between">
                <button onClick={back} disabled={step===0} className="px-4 py-2 rounded-xl ring-1 ring-neutral-300 disabled:opacity-40">Back</button>
                {step < STEPS.length - 1 ? (
                  <button onClick={next} className="px-5 py-2 rounded-xl bg-black text-white flex items-center gap-2 hover:opacity-90">
                    Next <ChevronRight className="w-4 h-4"/>
                  </button>
                ) : (
                  <button onClick={handleSubmit} disabled={submitting || !data.acceptPolicy} className="px-5 py-2 rounded-xl bg-black text-white flex items-center gap-2 hover:opacity-90 disabled:opacity-50">
                    {submitting ? "Submitting…" : "Submit inquiry"}
                  </button>
                )}
              </div>
              <p className="mt-3 text-xs text-neutral-500">By submitting, you agree that Picovolt may share your details with a nearby authorized distributor to coordinate supply and support.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-semibold tracking-tight">How our design service removes friction</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-6">
            <Card icon={FileText} title="Clear layouts, clear quotes" desc="We translate drawings into bill-of-materials with matched components — no spec guesswork." />
            <Card icon={ShieldCheck} title="Compatibility guaranteed" desc="Drivers, strips, profiles, and fixtures are engineered to work together — fewer site surprises." />
            <Card icon={Calendar} title="Aligned to your schedule" desc="From quick-turn to long-horizon builds, we phase plans and supply to your timeline." />
          </div>
        </div>
      </section>

      <footer className="px-6 pb-12 text-center text-sm text-neutral-500">
        © {new Date().getFullYear()} Picovolt. Design service available through authorized distributors across Canada.
      </footer>
    </div>
  );
}

function Progress({ value }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium tracking-wide text-neutral-600">Inquiry progress</div>
        <div className="text-xs text-neutral-500">{Math.round(value)}%</div>
      </div>
      <div className="mt-2 h-2 bg-neutral-200 rounded-full overflow-hidden">
        <motion.div initial={{width:0}} animate={{width: `${value}%`}} transition={{type:"spring", stiffness:80, damping:20}} className="h-full bg-black" />
      </div>
      <ol className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-neutral-500">
        <li>Role</li><li>Basics</li><li>Location</li><li>Files</li><li>Contact</li><li>Review</li>
      </ol>
    </div>
  );
}

function StepWizard({ step, data, update }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={step} initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-8}} transition={{duration:0.25}}>
        {step === 0 && <StepRole data={data} update={update} />}
        {step === 1 && <StepProject data={data} update={update} />}
        {step === 2 && <StepLocation data={data} update={update} />}
        {step === 3 && <StepFiles data={data} update={update} />}
        {step === 4 && <StepContact data={data} update={update} />}
        {step === 5 && <StepReview data={data} />}
      </motion.div>
    </AnimatePresence>
  );
}

function StepRole({ data, update }) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">Tell us who you are</h3>
      <p className="text-sm text-neutral-600 mb-4">We tailor the process to your role in the project.</p>
      <div className="grid grid-cols-2 gap-3">
        {ROLES.map(r => (
          <button key={r.value} onClick={() => update("role", r.value)} className={`p-3 rounded-xl ring-1 text-left flex items-center gap-3 ${data.role===r.value ? "bg-black text-white ring-black" : "ring-neutral-300 hover:bg-neutral-50"}`}>
            <r.icon className="w-5 h-5" /> {r.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid md:grid-cols-2 gap-3">
        <Text label="Company (optional)" value={data.company} onChange={v=>update("company", v)} icon={Building2} />
        <Text label="Project name" value={data.projectName} onChange={v=>update("projectName", v)} icon={FileText} required />
      </div>
    </div>
  );
}

function StepProject({ data, update }) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">Project basics</h3>
      <div className="grid md:grid-cols-2 gap-3">
        <Select label="Project type" value={data.projectType} onChange={v=>update("projectType", v)} options={PROJECT_TYPES} />
        <Select label="Estimated budget" value={data.budget} onChange={v=>update("budget", v)} options={BUDGETS} />
      </div>
      <Textarea label="Scope summary" placeholder="e.g., cove lighting for living area, step lights for exterior, driver location in mech room…" value={data.scope} onChange={v=>update("scope", v)} />
    </div>
  );
}

function StepLocation({ data, update }) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">Location & timeline</h3>
      <div className="grid md:grid-cols-3 gap-3">
        <Text label="City" value={data.city} onChange={v=>update("city", v)} icon={MapPin} />
        <Text label="Province/State" value={data.province} onChange={v=>update("province", v)} />
        <Text label="Postal code" value={data.postalCode} onChange={v=>update("postalCode", v)} placeholder="A1A 1A1" />
      </div>
      <div className="grid md:grid-cols-2 gap-3 mt-3">
        <Select label="Timeline" value={data.timeline} onChange={v=>update("timeline", v)} options={TIMELINES} />
        <Text label="Distributor (if known)" value={data.distributorKnown} onChange={v=>update("distributorKnown", v)} />
      </div>
      <p className="text-xs text-neutral-500 mt-2">We’ll route your inquiry to the nearest authorized distributor. If you’re outside Canada, we’ll coordinate directly.</p>
    </div>
  );
}

function StepFiles({ data, update }) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">Drawings & notes</h3>
      <p className="text-sm text-neutral-600 mb-3">Upload PDFs/images now, or attach them when the pre-filled email opens.</p>
      <label className="block border-2 border-dashed rounded-2xl p-6 text-center hover:bg-neutral-50 cursor-pointer">
        <input type="file" className="hidden" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.heic" onChange={(e)=>update("drawings", e.target.files)} />
        <div className="mx-auto w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mb-2"><Upload className="w-6 h-6"/></div>
        <div className="text-sm">Drop files here or click to upload</div>
      </label>
      {data.drawings && data.drawings.length > 0 && (
        <ul className="mt-3 text-sm text-neutral-700 space-y-1 max-h-28 overflow-auto">
          {Array.from(data.drawings).map((f,i)=> <li key={i}>• {f.name} ({Math.round(f.size/1024)} KB)</li>)}
        </ul>
      )}
      <Textarea label="Additional notes" value={data.notes} onChange={v=>update("notes", v)} placeholder="Site constraints, ceiling heights, IP ratings, color temperatures, dimming protocols…" />
    </div>
  );
}

function StepContact({ data, update }) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">Contact details</h3>
      <div className="grid md:grid-cols-2 gap-3">
        <Text label="Full name" value={data.contactName} onChange={v=>update("contactName", v)} icon={User} required />
        <Text label="Email" value={data.email} onChange={v=>update("email", v)} icon={Mail} required type="email" />
      </div>
      <div className="grid md:grid-cols-2 gap-3 mt-3">
        <Text label="Phone" value={data.phone} onChange={v=>update("phone", v)} icon={Phone} />
      </div>
      <label className="mt-4 flex items-start gap-3 text-sm text-neutral-700">
        <input type="checkbox" checked={data.acceptPolicy} onChange={e=>update("acceptPolicy", e.target.checked)} className="mt-1"/>
        <span>I agree that Picovolt may share my details with an authorized distributor to coordinate design and supply, and to contact me about this inquiry.</span>
      </label>
    </div>
  );
}

function StepReview({ data }) {
  const rows = [
    ["Role", data.role],
    ["Company", data.company],
    ["Project", data.projectName],
    ["Type", data.projectType],
    ["Scope", data.scope],
    ["City", data.city],
    ["Province/State", data.province],
    ["Postal", data.postalCode],
    ["Timeline", data.timeline],
    ["Budget", data.budget],
    ["Distributor", data.distributorKnown],
    ["Notes", data.notes],
    ["Contact", data.contactName],
    ["Email", data.email],
    ["Phone", data.phone],
  ];
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">Review & submit</h3>
      <p className="text-sm text-neutral-600 mb-3">Please confirm details below. You can go back to edit any section.</p>
      <div className="rounded-2xl ring-1 ring-neutral-200 overflow-hidden">
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([k,v], i) => (
              v ? (
                <tr key={i} className="odd:bg-white even:bg-neutral-50">
                  <td className="w-40 p-3 text-neutral-500 align-top">{k}</td>
                  <td className="p-3 text-neutral-800">{String(v)}</td>
                </tr>
              ) : null
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 text-xs text-neutral-500">Files can’t be attached via mailto; after submission we’ll open a pre-filled email so you can add drawings before sending.</div>
    </div>
  );
}

function Card({ icon: Icon, title, desc }) {
  return (
    <div className="bg-white rounded-2xl p-5 ring-1 ring-neutral-200 shadow-sm">
      <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <div className="font-medium">{title}</div>
      <div className="text-sm text-neutral-600 mt-1">{desc}</div>
    </div>
  );
}

function Text({ label, value, onChange, placeholder, icon: Icon, type = "text", required = false }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-neutral-800">{label}{required && <span className="text-red-500"> *</span>}</span>
      <div className="mt-1 flex items-center gap-2 rounded-xl ring-1 ring-neutral-300 px-3 py-2 focus-within:ring-2 focus-within:ring-black bg-white">
        {Icon && <Icon className="w-4 h-4 text-neutral-500"/>}
        <input
          type={type}
          className="w-full outline-none text-neutral-900 placeholder-neutral-400"
          value={value}
          onChange={e=>onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
        />
      </div>
    </label>
  );
}

function Textarea({ label, value, onChange, placeholder }) {
  return (
    <label className="block mt-3">
      <span className="text-sm font-medium text-neutral-800">{label || "Details"}</span>
      <textarea className="mt-1 w-full min-h-[110px] rounded-xl ring-1 ring-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-black placeholder-neutral-400" value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

function Select({ label, value, onChange, options = [] }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-neutral-800">{label}</span>
      <div className="mt-1 rounded-xl ring-1 ring-neutral-300 px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-black">
        <select
          className="w-full outline-none text-neutral-900 bg-transparent"
          value={value || ""}
          onChange={e => onChange(e.target.value)}
        >
          <option value="">Select…</option>
          {options.map((opt, i) => (
            <option key={i} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    </label>
  );
}