import { useState, useEffect } from "react";

const COLORS = {
  demographics: "#1565C0",
  visit:        "#00838F",
  vitals:       "#0D6E8A",
  allergies:    "#C62828",
  history:      "#4527A0",
  medications:  "#2E7D32",
  social:       "#4E342E",
  clinical:     "#5C6BC0",
  systemic:     "#00897B",
  assessment:   "#E65100",
  plan:         "#6A1B9A",
  discharge:    "#37474F",
};

const base = {
  width: "100%",
  padding: "9px 12px",
  border: "1.5px solid #DDE3EA",
  borderRadius: "8px",
  fontSize: "14px",
  fontFamily: "Inter, sans-serif",
  color: "#1A2433",
  background: "#FAFBFC",
  outline: "none",
  transition: "border-color 0.2s",
  boxSizing: "border-box",
};

function Label({ children, required }) {
  return (
    <label style={{
      display: "block", fontSize: "11.5px", fontWeight: "600",
      letterSpacing: "0.06em", textTransform: "uppercase",
      color: "#5A6A7E", marginBottom: "5px", fontFamily: "Inter, sans-serif",
    }}>
      {children}{required && <span style={{ color: "#E53935", marginLeft: 3 }}>*</span>}
    </label>
  );
}

function SectionCard({ title, color, icon, children }) {
  return (
    <div style={{
      background: "#FFFFFF", borderRadius: "14px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.07), 0 4px 16px rgba(0,0,0,0.04)",
      marginBottom: "24px", overflow: "hidden",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "14px 22px", background: color,
        borderLeft: "5px solid rgba(0,0,0,0.15)",
      }}>
        <span style={{ fontSize: "18px" }}>{icon}</span>
        <h2 style={{
          margin: 0, fontSize: "15px", fontWeight: "700",
          letterSpacing: "0.04em", color: "#FFFFFF",
          fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase",
        }}>{title}</h2>
      </div>
      <div style={{ padding: "22px" }}>{children}</div>
    </div>
  );
}

function Field({ label, required, span, children }) {
  return (
    <div style={span ? { gridColumn: `span ${span}` } : {}}>
      <Label required={required}>{label}</Label>
      {children}
    </div>
  );
}

function G({ cols = 3, children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "16px" }}>
      {children}
    </div>
  );
}

function SI({ value, onChange, placeholder, type = "text", readOnly, suffix, options }) {
  const [focused, setFocused] = useState(false);
  const border = focused ? "#0D6E8A" : "#DDE3EA";
  if (options) {
    return (
      <select value={value} onChange={onChange}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ ...base, borderColor: border }}>
        <option value="">— Select —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        readOnly={readOnly}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          ...base, borderColor: border,
          background: readOnly ? "#F0F4F8" : "#FAFBFC",
          paddingRight: suffix ? "44px" : "12px",
          color: readOnly ? "#5A6A7E" : "#1A2433",
        }} />
      {suffix && (
        <span style={{
          position: "absolute", right: "10px", fontSize: "12px",
          color: "#8A9BB0", fontFamily: "Inter, sans-serif", pointerEvents: "none",
        }}>{suffix}</span>
      )}
    </div>
  );
}

function TA({ value, onChange, placeholder, rows = 3 }) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{
        ...base, minHeight: "80px", resize: "vertical", lineHeight: "1.6",
        borderColor: focused ? "#0D6E8A" : "#DDE3EA",
      }} />
  );
}

function BMIBadge({ bmi }) {
  if (!bmi || isNaN(bmi)) return null;
  const v = parseFloat(bmi);
  const [label, color, bg] =
    v < 18.5 ? ["Underweight", "#1565C0", "#E3F2FD"] :
    v < 25   ? ["Normal",      "#2E7D32", "#E8F5E9"] :
    v < 30   ? ["Overweight",  "#E65100", "#FFF3E0"] :
               ["Obese",       "#B71C1C", "#FFEBEE"];
  return (
    <span style={{
      display: "inline-block", marginLeft: "10px", padding: "2px 10px",
      borderRadius: "20px", fontSize: "12px", fontWeight: "700",
      color, background: bg, fontFamily: "Inter, sans-serif",
    }}>{label}</span>
  );
}

function AllergyTag({ label, onRemove }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "6px",
      padding: "3px 10px", borderRadius: "20px",
      background: "#FFEBEE", color: "#B71C1C",
      fontSize: "13px", fontWeight: "600", fontFamily: "Inter, sans-serif",
    }}>
      ⚠ {label}
      <button onClick={onRemove} style={{
        background: "none", border: "none", cursor: "pointer",
        color: "#B71C1C", fontWeight: "700", fontSize: "15px",
        lineHeight: 1, padding: 0,
      }}>×</button>
    </span>
  );
}

function MedRow({ med, onChange, onRemove }) {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
      gap: "8px", alignItems: "center",
      padding: "8px", background: "#F8FFF8",
      borderRadius: "8px", border: "1px solid #C8E6C9",
    }}>
      <SI value={med.name} onChange={e => onChange("name", e.target.value)} placeholder="Drug name" />
      <SI value={med.dose} onChange={e => onChange("dose", e.target.value)} placeholder="500mg" />
      <SI value={med.freq} onChange={e => onChange("freq", e.target.value)} placeholder="1-0-1" />
      <SI value={med.duration} onChange={e => onChange("duration", e.target.value)} placeholder="5 days" />
      <button onClick={onRemove} style={{
        background: "#FFEBEE", border: "none", borderRadius: "6px",
        color: "#C62828", cursor: "pointer", padding: "6px 10px",
        fontWeight: "700", fontSize: "16px",
      }}>×</button>
    </div>
  );
}

const emptyMed = () => ({ id: Date.now(), name: "", dose: "", freq: "", duration: "" });

export default function PatientEntry() {
  const today = new Date().toISOString().split("T")[0];
  const nowTime = new Date().toTimeString().slice(0, 5);

  const [demo, setDemo] = useState({
    patientId: "", name: "", dob: "", age: "", sex: "", phone: "", address: "", marital: "",
  });
  const [visit, setVisit] = useState({
    date: today, time: nowTime, type: "", department: "", regNo: "", referringDoctor: "",
  });
  const [vitals, setVitals] = useState({
    bpSystolic: "", bpDiastolic: "", pr: "", spo2: "", temp: "", weight: "", height: "", bmi: "",
  });
  const [allergyInput, setAllergyInput] = useState("");
  const [allergies, setAllergies] = useState([]);
  const [history, setHistory] = useState({
    pmh: "", surgical: "", family: "", immunization: "", menstrual: "",
  });
  const [currentMeds, setCurrentMeds] = useState([emptyMed()]);
  const [social, setSocial] = useState({
    smoking: "", smokingPacks: "", alcohol: "", tobacco: "", occupation: "",
  });
  const [clinical, setClinical] = useState({
    symptoms: "", hopi: "", generalExamination: "",
  });
  const [systemic, setSystemic] = useState({
    respiratory: "", cvs: "", cns: "", pa: "", others: "",
  });
  const [assessment, setAssessment] = useState({
    provisionalDiagnosis: "", casualityNotes: "",
  });
  const [plan, setPlan] = useState({
    newMedicines: "", labInvestigations: "", advice: "", nextVisit: "",
    referral: "", consent: "", condition: "", doctorName: "", doctorSign: "",
  });
  const [submitted, setSubmitted] = useState(false);

  // Auto-calc BMI
  useEffect(() => {
    const w = parseFloat(vitals.weight), hCm = parseFloat(vitals.height);
    if (w > 0 && hCm > 0) {
      const hM = hCm / 100;
      setVitals(v => ({ ...v, bmi: (w / (hM * hM)).toFixed(1) }));
    } else {
      setVitals(v => ({ ...v, bmi: "" }));
    }
  }, [vitals.weight, vitals.height]);

  // Auto-calc age from DOB
  useEffect(() => {
    if (!demo.dob) return;
    const diff = Date.now() - new Date(demo.dob).getTime();
    const age = Math.floor(diff / (365.25 * 24 * 3600 * 1000));
    if (age >= 0 && age < 150) setDemo(d => ({ ...d, age: String(age) }));
  }, [demo.dob]);

  const upd = setter => field => e => setter(prev => ({ ...prev, [field]: e.target.value }));
  const d = upd(setDemo), vi = upd(setVisit), v = upd(setVitals),
        h = upd(setHistory), s = upd(setSocial), c = upd(setClinical),
        sy = upd(setSystemic), a = upd(setAssessment), p = upd(setPlan);

  const addAllergy = () => {
    const t = allergyInput.trim();
    if (t && !allergies.includes(t)) setAllergies(prev => [...prev, t]);
    setAllergyInput("");
  };
  const removeAllergy = i => setAllergies(prev => prev.filter((_, idx) => idx !== i));

  const addMed = () => setCurrentMeds(prev => [...prev, emptyMed()]);
  const removeMed = id => setCurrentMeds(prev => prev.filter(m => m.id !== id));
  const updateMed = (id, field, val) =>
    setCurrentMeds(prev => prev.map(m => m.id === id ? { ...m, [field]: val } : m));

  const handleReset = () => {
    setDemo({ patientId: "", name: "", dob: "", age: "", sex: "", phone: "", address: "", marital: "" });
    setVisit({ date: today, time: nowTime, type: "", department: "", regNo: "", referringDoctor: "" });
    setVitals({ bpSystolic: "", bpDiastolic: "", pr: "", spo2: "", temp: "", weight: "", height: "", bmi: "" });
    setAllergies([]); setAllergyInput("");
    setHistory({ pmh: "", surgical: "", family: "", immunization: "", menstrual: "" });
    setCurrentMeds([emptyMed()]);
    setSocial({ smoking: "", smokingPacks: "", alcohol: "", tobacco: "", occupation: "" });
    setClinical({ symptoms: "", hopi: "", generalExamination: "" });
    setSystemic({ respiratory: "", cvs: "", cns: "", pa: "", others: "" });
    setAssessment({ provisionalDiagnosis: "", casualityNotes: "" });
    setPlan({ newMedicines: "", labInvestigations: "", advice: "", nextVisit: "", referral: "", consent: "", condition: "", doctorName: "", doctorSign: "" });
    setSubmitted(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #EEF2F7; }
        input:focus, textarea:focus, select:focus { outline: none; border-color: #0D6E8A !important; box-shadow: 0 0 0 3px rgba(13,110,138,0.12); }
        @media (max-width: 768px) {
          .g3 { grid-template-columns: repeat(2,1fr) !important; }
          .g2 { grid-template-columns: 1fr !important; }
          .med-row { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#EEF2F7", fontFamily: "Inter, sans-serif" }}>

        {/* Top bar */}
        <div style={{
          background: "#0D6E8A", padding: "14px 32px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)", position: "sticky", top: 0, zIndex: 100,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "24px" }}>🏥</span>
            <div>
              <div style={{ color: "#FFF", fontWeight: "700", fontSize: "17px", fontFamily: "'DM Sans',sans-serif" }}>Patient Entry</div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>
                {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={handleReset} style={{
              padding: "8px 18px", borderRadius: "8px",
              border: "1.5px solid rgba(255,255,255,0.4)", background: "transparent",
              color: "#FFF", fontWeight: "600", fontSize: "13px", cursor: "pointer",
            }}>Clear</button>
            <button onClick={() => setSubmitted(true)} style={{
              padding: "8px 20px", borderRadius: "8px", border: "none",
              background: submitted ? "#4CAF50" : "#FFF",
              color: submitted ? "#FFF" : "#0D6E8A",
              fontWeight: "700", fontSize: "13px", cursor: "pointer",
            }}>{submitted ? "✓ Saved" : "Save Entry"}</button>
          </div>
        </div>

        <div style={{ maxWidth: "960px", margin: "0 auto", padding: "28px 20px 60px" }}>

          {submitted && (
            <div style={{
              background: "#E8F5E9", border: "1.5px solid #81C784", borderRadius: "10px",
              padding: "14px 20px", marginBottom: "20px", color: "#2E7D32",
              fontWeight: "600", display: "flex", alignItems: "center", gap: "10px",
            }}>
              <span style={{ fontSize: "20px" }}>✅</span> Patient entry saved successfully!
            </div>
          )}

          {/* ── 1. PATIENT DEMOGRAPHICS ── */}
          <SectionCard title="Patient Demographics" color={COLORS.demographics} icon="👤">
            <div className="g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
              <Field label="Patient ID / MRN" required>
                <SI value={demo.patientId} onChange={d("patientId")} placeholder="MRN-00001" />
              </Field>
              <Field label="Full Name" required span={2}>
                <SI value={demo.name} onChange={d("name")} placeholder="Patient full name" />
              </Field>
              <Field label="Date of Birth">
                <SI value={demo.dob} onChange={d("dob")} type="date" />
              </Field>
              <Field label="Age">
                <SI value={demo.age} onChange={d("age")} placeholder="Auto from DOB" suffix="yrs" type="number" />
              </Field>
              <Field label="Sex" required>
                <SI value={demo.sex} onChange={d("sex")} options={["Male","Female","Other","Prefer not to say"]} />
              </Field>
              <Field label="Phone Number" required>
                <SI value={demo.phone} onChange={d("phone")} placeholder="+91 99999 00000" type="tel" />
              </Field>
              <Field label="Marital Status">
                <SI value={demo.marital} onChange={d("marital")} options={["Single","Married","Divorced","Widowed","Separated"]} />
              </Field>
              <Field label="Address" span={1}>
                <SI value={demo.address} onChange={d("address")} placeholder="City, State" />
              </Field>
            </div>
          </SectionCard>

          {/* ── 2. VISIT INFORMATION ── */}
          <SectionCard title="Visit Information" color={COLORS.visit} icon="📅">
            <div className="g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
              <Field label="Visit Date" required>
                <SI value={visit.date} onChange={vi("date")} type="date" />
              </Field>
              <Field label="Visit Time" required>
                <SI value={visit.time} onChange={vi("time")} type="time" />
              </Field>
              <Field label="Registration No.">
                <SI value={visit.regNo} onChange={vi("regNo")} placeholder="REG-2024-001" />
              </Field>
              <Field label="Visit Type" required>
                <SI value={visit.type} onChange={vi("type")} options={["OPD","IPD","Emergency / Casualty","ICU","Day Care","Teleconsultation"]} />
              </Field>
              <Field label="Department / Specialty">
                <SI value={visit.department} onChange={vi("department")} options={["General Medicine","General Surgery","Paediatrics","Obstetrics & Gynaecology","Orthopaedics","Cardiology","Neurology","Dermatology","ENT","Ophthalmology","Psychiatry","Oncology","Urology","Nephrology","Pulmonology","Endocrinology","Gastroenterology","Emergency"]} />
              </Field>
              <Field label="Referring Doctor">
                <SI value={visit.referringDoctor} onChange={vi("referringDoctor")} placeholder="Dr. Name / Self / Walk-in" />
              </Field>
            </div>
          </SectionCard>

          {/* ── 3. VITALS ── */}
          <SectionCard title="Vitals" color={COLORS.vitals} icon="🩺">
            <div className="g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px", marginBottom: "16px" }}>
              <div>
                <Label required>Blood Pressure</Label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <SI value={vitals.bpSystolic} onChange={v("bpSystolic")} placeholder="SYS" type="number" suffix="mmHg" />
                  <span style={{ color: "#8A9BB0", fontWeight: "700", flexShrink: 0 }}>/</span>
                  <SI value={vitals.bpDiastolic} onChange={v("bpDiastolic")} placeholder="DIA" type="number" />
                </div>
              </div>
              <Field label="Pulse Rate" required><SI value={vitals.pr} onChange={v("pr")} placeholder="72" type="number" suffix="/min" /></Field>
              <Field label="SpO₂" required><SI value={vitals.spo2} onChange={v("spo2")} placeholder="98" type="number" suffix="%" /></Field>
              <Field label="Temperature"><SI value={vitals.temp} onChange={v("temp")} placeholder="98.6" type="number" suffix="°F" /></Field>
              <Field label="Weight"><SI value={vitals.weight} onChange={v("weight")} placeholder="65" type="number" suffix="kg" /></Field>
              <Field label="Height"><SI value={vitals.height} onChange={v("height")} placeholder="170" type="number" suffix="cm" /></Field>
            </div>
            <div style={{
              display: "flex", alignItems: "center", padding: "12px 16px",
              background: "#F0F8FA", borderRadius: "10px", border: "1.5px solid #C8E6EF",
            }}>
              <span style={{ fontSize: "13px", fontWeight: "600", color: "#5A6A7E", letterSpacing: "0.05em", textTransform: "uppercase" }}>BMI</span>
              <span style={{ marginLeft: "14px", fontSize: "26px", fontWeight: "700", color: "#0D6E8A", fontFamily: "'DM Sans',sans-serif" }}>
                {vitals.bmi || "—"}
              </span>
              {vitals.bmi && <span style={{ marginLeft: "6px", fontSize: "13px", color: "#8A9BB0" }}>kg/m²</span>}
              <BMIBadge bmi={vitals.bmi} />
              {!vitals.bmi && <span style={{ marginLeft: "10px", fontSize: "12px", color: "#8A9BB0" }}>Enter weight & height to calculate</span>}
            </div>
          </SectionCard>

          {/* ── 4. ALLERGIES ── */}
          <SectionCard title="Allergies" color={COLORS.allergies} icon="⚠️">
            <div style={{ marginBottom: "14px" }}>
              <Label required>Known Allergies (Drug / Food / Environmental)</Label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  value={allergyInput}
                  onChange={e => setAllergyInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addAllergy()}
                  placeholder="Type allergy and press Enter or Add (e.g. Penicillin, Sulfa, Peanuts)"
                  style={{ ...base, flex: 1 }}
                />
                <button onClick={addAllergy} style={{
                  padding: "9px 18px", borderRadius: "8px", border: "none",
                  background: "#C62828", color: "#FFF", fontWeight: "700",
                  fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
                }}>+ Add</button>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", minHeight: "36px" }}>
              {allergies.length === 0 && (
                <span style={{ fontSize: "13px", color: "#8A9BB0", fontStyle: "italic" }}>No allergies added — type above and press Enter</span>
              )}
              {allergies.map((a, i) => <AllergyTag key={i} label={a} onRemove={() => removeAllergy(i)} />)}
            </div>
            <div style={{ marginTop: "14px" }}>
              <Field label="Allergy / Reaction Details">
                <TA value={history.allergyNotes} onChange={e => setHistory(h => ({ ...h, allergyNotes: e.target.value }))} placeholder="Describe reactions: rash, anaphylaxis, GI upset, etc." rows={2} />
              </Field>
            </div>
          </SectionCard>

          {/* ── 5. MEDICAL HISTORY ── */}
          <SectionCard title="Medical History" color={COLORS.history} icon="📂">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <Field label="Past Medical History (PMH)">
                <TA value={history.pmh} onChange={h("pmh")} placeholder="Diabetes, Hypertension, Asthma, CAD, CKD, Thyroid disorders, prior hospitalisations..." rows={3} />
              </Field>
              <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Field label="Surgical History">
                  <TA value={history.surgical} onChange={h("surgical")} placeholder="Previous surgeries, procedures, dates..." rows={3} />
                </Field>
                <Field label="Family History">
                  <TA value={history.family} onChange={h("family")} placeholder="Diabetes, Heart disease, Cancer, Hypertension in family..." rows={3} />
                </Field>
                <Field label="Immunization History">
                  <TA value={history.immunization} onChange={h("immunization")} placeholder="COVID, Hepatitis B, Tetanus, flu vaccine status..." rows={2} />
                </Field>
                <Field label="Menstrual / Obstetric History">
                  <TA value={history.menstrual} onChange={h("menstrual")} placeholder="LMP, cycle regularity, G/P/A, contraception..." rows={2} />
                </Field>
              </div>
            </div>
          </SectionCard>

          {/* ── 6. CURRENT MEDICATIONS ── */}
          <SectionCard title="Current Medications" color={COLORS.medications} icon="💊">
            <div style={{ marginBottom: "10px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: "8px", marginBottom: "6px" }}>
                {["Drug Name","Dose","Frequency","Duration",""].map((h, i) => (
                  <span key={i} style={{ fontSize: "11px", fontWeight: "600", color: "#5A6A7E", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</span>
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {currentMeds.map(med => (
                  <MedRow key={med.id} med={med}
                    onChange={(field, val) => updateMed(med.id, field, val)}
                    onRemove={() => removeMed(med.id)} />
                ))}
              </div>
            </div>
            <button onClick={addMed} style={{
              padding: "8px 16px", borderRadius: "8px",
              border: "1.5px dashed #81C784", background: "#F1F8E9",
              color: "#2E7D32", fontWeight: "600", fontSize: "13px",
              cursor: "pointer", width: "100%", marginTop: "4px",
            }}>+ Add Medication</button>
            <div style={{ marginTop: "14px" }}>
              <Field label="OTC / Supplements / Herbal">
                <TA value={history.otc} onChange={e => setHistory(h => ({ ...h, otc: e.target.value }))} placeholder="Vitamins, protein supplements, herbal/ayurvedic medicines..." rows={2} />
              </Field>
            </div>
          </SectionCard>

          {/* ── 7. SOCIAL HISTORY ── */}
          <SectionCard title="Social History" color={COLORS.social} icon="🧑‍🤝‍🧑">
            <div className="g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
              <Field label="Smoking">
                <SI value={social.smoking} onChange={s("smoking")} options={["Never","Former","Current"]} />
              </Field>
              <Field label="Pack-Years (if smoker)">
                <SI value={social.smokingPacks} onChange={s("smokingPacks")} placeholder="e.g. 10" type="number" suffix="pk-yrs" />
              </Field>
              <Field label="Alcohol Use">
                <SI value={social.alcohol} onChange={s("alcohol")} options={["None","Occasional","Moderate","Heavy","Former"]} />
              </Field>
              <Field label="Tobacco / Substance Use">
                <SI value={social.tobacco} onChange={s("tobacco")} options={["None","Chewing tobacco","Gutka","Cannabis","Others"]} />
              </Field>
              <Field label="Occupation" span={2}>
                <SI value={social.occupation} onChange={s("occupation")} placeholder="e.g. Farmer, Software Engineer, Homemaker..." />
              </Field>
            </div>
          </SectionCard>

          {/* ── 8. CLINICAL HISTORY ── */}
          <SectionCard title="Clinical History" color={COLORS.clinical} icon="📋">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <Field label="Symptoms / Chief Complaints" required>
                <TA value={clinical.symptoms} onChange={c("symptoms")} placeholder="Chief complaints presented by patient, onset, character..." rows={3} />
              </Field>
              <Field label="History of Present Illness (HOPI)">
                <TA value={clinical.hopi} onChange={c("hopi")} placeholder="Detailed history — onset, duration, progression, aggravating/relieving factors, associated symptoms..." rows={4} />
              </Field>
              <Field label="General Examination">
                <TA value={clinical.generalExamination} onChange={c("generalExamination")} placeholder="General appearance, built, nourishment, pallor, icterus, cyanosis, clubbing, lymphadenopathy, edema, JVP..." rows={3} />
              </Field>
            </div>
          </SectionCard>

          {/* ── 9. SYSTEMIC EXAMINATION ── */}
          <SectionCard title="Systemic Examination" color={COLORS.systemic} icon="🔬">
            <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <Field label="Chest / Respiratory System">
                <TA value={systemic.respiratory} onChange={sy("respiratory")} placeholder="Air entry, breath sounds, wheeze, crepitations, percussion..." rows={3} />
              </Field>
              <Field label="CVS / Cardiac System">
                <TA value={systemic.cvs} onChange={sy("cvs")} placeholder="Heart sounds, murmur, rhythm, peripheral pulse, JVP..." rows={3} />
              </Field>
              <Field label="CNS / Neuro Systems">
                <TA value={systemic.cns} onChange={sy("cns")} placeholder="Conscious, oriented, GCS, reflexes, cranial nerves, motor/sensory..." rows={3} />
              </Field>
              <Field label="P/A (Per Abdomen)">
                <TA value={systemic.pa} onChange={sy("pa")} placeholder="Soft/rigid/tender, organomegaly, bowel sounds, guarding, rigidity..." rows={3} />
              </Field>
              <div style={{ gridColumn: "span 2" }}>
                <Field label="Others">
                  <TA value={systemic.others} onChange={sy("others")} placeholder="Musculoskeletal, skin, per rectal, per vaginal, ophthalmological findings..." rows={2} />
                </Field>
              </div>
            </div>
          </SectionCard>

          {/* ── 10. ASSESSMENT ── */}
          <SectionCard title="Assessment" color={COLORS.assessment} icon="📝">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <Field label="Provisional Diagnosis" required>
                <TA value={assessment.provisionalDiagnosis} onChange={a("provisionalDiagnosis")} placeholder="Primary diagnosis and differential diagnoses..." rows={3} />
              </Field>
              <Field label="Casualty / Emergency Notes">
                <TA value={assessment.casualityNotes} onChange={a("casualityNotes")} placeholder="Triage category, emergency interventions, resuscitation details, referral urgency..." rows={3} />
              </Field>
            </div>
          </SectionCard>

          {/* ── 11. MANAGEMENT PLAN ── */}
          <SectionCard title="Management Plan" color={COLORS.plan} icon="💉">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <Field label="Medicines Prescribed" required>
                <TA value={plan.newMedicines} onChange={p("newMedicines")} placeholder={"Drug — Dose — Freq — Duration\ne.g. Tab. Amoxicillin 500mg — 1-0-1 — 5 days\nTab. Paracetamol 500mg — SOS — 3 days"} rows={5} />
              </Field>
              <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Field label="Lab / X-Ray / USG / CT / Investigations">
                  <TA value={plan.labInvestigations} onChange={p("labInvestigations")} placeholder="CBC, LFT, RFT, Chest X-Ray, USG Abdomen, CT Brain, ECG, Echo..." rows={4} />
                </Field>
                <Field label="Advice / Instructions">
                  <TA value={plan.advice} onChange={p("advice")} placeholder="Diet, activity, lifestyle modifications, precautions, wound care, return precautions..." rows={4} />
                </Field>
              </div>
              <Field label="Referral Details">
                <SI value={plan.referral} onChange={p("referral")} placeholder="Referred to: Dr. / Department / Hospital (if applicable)" />
              </Field>
            </div>
          </SectionCard>

          {/* ── 12. DISCHARGE / DOCUMENTATION ── */}
          <SectionCard title="Discharge & Documentation" color={COLORS.discharge} icon="📄">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
                <Field label="Patient Condition on Discharge">
                  <SI value={plan.condition} onChange={p("condition")} options={["Stable","Improved","Critical","Discharged against advice","Referred","Expired"]} />
                </Field>
                <Field label="Consent Obtained">
                  <SI value={plan.consent} onChange={p("consent")} options={["Yes — Verbal","Yes — Written","Not applicable","Declined"]} />
                </Field>
                <div style={{
                  display: "flex", alignItems: "center", gap: "16px",
                  padding: "12px 14px", background: "#F5F0FF",
                  borderRadius: "10px", border: "1.5px solid #D1C4E9",
                }}>
                  <div style={{ flex: 1 }}>
                    <Label>Next Visit Date</Label>
                    <input
                      type="date" value={plan.nextVisit} min={today}
                      onChange={p("nextVisit")}
                      style={{ ...base, borderColor: "#C5B3E6", background: "#FFF" }}
                    />
                  </div>
                </div>
              </div>
              <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Field label="Attending Doctor Name" required>
                  <SI value={plan.doctorName} onChange={p("doctorName")} placeholder="Dr. Full Name, Qualification" />
                </Field>
                <Field label="Doctor Reg. No. / Signature">
                  <SI value={plan.doctorSign} onChange={p("doctorSign")} placeholder="MCI / State council registration no." />
                </Field>
              </div>
              {plan.nextVisit && (
                <div style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  padding: "10px 16px", background: "#EDE7F6",
                  borderRadius: "8px", fontSize: "13px", color: "#4A148C", fontWeight: "600",
                }}>
                  📅 Next visit scheduled:&nbsp;
                  {new Date(plan.nextVisit).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </div>
              )}
            </div>
          </SectionCard>

          {/* Save / Clear */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "8px" }}>
            <button onClick={handleReset} style={{
              padding: "12px 28px", borderRadius: "10px",
              border: "1.5px solid #DDE3EA", background: "#FFF",
              color: "#5A6A7E", fontWeight: "600", fontSize: "14px",
              cursor: "pointer", fontFamily: "Inter, sans-serif",
            }}>Clear All</button>
            <button onClick={() => setSubmitted(true)} style={{
              padding: "12px 32px", borderRadius: "10px", border: "none",
              background: submitted ? "#4CAF50" : "#0D6E8A",
              color: "#FFF", fontWeight: "700", fontSize: "14px",
              cursor: "pointer", fontFamily: "Inter, sans-serif",
              boxShadow: "0 4px 12px rgba(13,110,138,0.3)",
            }}>
              {submitted ? "✓ Entry Saved" : "💾 Save Patient Entry"}
            </button>
          </div>

        </div>
      </div>
    </>
  );
}
