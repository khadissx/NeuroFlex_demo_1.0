import React, { useState, useEffect, useRef } from "react";
import { Link, Routes, Route } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

/* ---------------- COLORS ---------------- */
const C = {
  bg: "#0D2237",
  block: "#057f8e",
  accent: "#39868c",
  shape: "#09424b",
  text: "#f8ffff",
  glow: "rgba(5, 127, 142, 0.6)",
};

/* ---------------- ANIMATION VARIANTS ---------------- */
const btnAnim = {
  hover: { scale: 1.05, boxShadow: `0px 0px 20px ${C.glow}`, filter: "brightness(1.2)" },
  tap: { scale: 0.95 },
};

/* ---------------- GLOBAL WRAPPER ---------------- */
const appStyles = {
  background: C.bg,
  color: C.text,
  minHeight: "100vh",
  width: "100%",
  margin: 0,
  padding: 0,
  fontFamily: "Inter, system-ui, Arial",
  overflowX: "hidden",
};

/* ---------------- ANIMATION WRAPPER ---------------- */
const FadeIn = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    viewport={{ once: true }}
  >
    {children}
  </motion.div>
);

/* ---------------- SHARED COMPONENTS ---------------- */
function Nav() {
  return (
    <div style={styles.nav}>
      <div style={{ fontWeight: "bold" }}>NeuroFlex</div>
      <div style={{ display: "flex", gap: 20 }}>
        <Link style={styles.link} to="/">Overview</Link>
        <Link style={styles.link} to="/tech">Tech</Link>
        <Link style={styles.link} to="/business">Business</Link>
        <Link style={styles.link} to="/market">Market</Link>
        <Link style={styles.link} to="/demo">Demo</Link>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <div style={styles.hero}>
      <h1 style={{ margin: 0 }}>NeuroFlex</h1>
      <h2 style={styles.punchline}>Recover Smarter</h2>
      <p style={{ opacity: 0.85 }}>
        IoT-powered rehabilitation tracking for real-time physiotherapy feedback
      </p>
      <div style={styles.img}>
        IMAGE PLACEHOLDER: Wearable Device / Sensor Band Render
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <h3 style={styles.h3}>{title}</h3>
      <p style={styles.text}>{children}</p>
    </div>
  );
}

function Box({ title, children }) {
  return (
    <div style={styles.box}>
      <h3 style={styles.h3}>{title}</h3>
      <p style={styles.text}>{children}</p>
    </div>
  );
}

/* ---------------- DASHBOARD (DEMO) ---------------- */
function Demo() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [mode, setMode] = useState("patient");
  const [data, setData] = useState({ angle: 20, flex: 30, reps: 0 });
  const [history, setHistory] = useState([]);
  const reportRef = useRef();

  const handleLogin = (e) => { e.preventDefault(); setLoggedIn(true); };

  useEffect(() => {
    if (!loggedIn) return;
    const interval = setInterval(() => {
      setData((prev) => {
        const angle = Math.max(5, Math.min(90, prev.angle + (Math.random() * 10 - 5)));
        const flex = Math.max(0, Math.min(100, prev.flex + (Math.random() * 8 - 4)));
        const reps = flex > 70 && angle > 60 ? prev.reps + 1 : prev.reps;
        const newData = { angle, flex, reps };
        setHistory((h) => [...h.slice(-60), newData]);
        return newData;
      });
    }, 600);
    return () => clearInterval(interval);
  }, [loggedIn]);

  const downloadReport = async () => {
    const canvas = await html2canvas(reportRef.current);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF();
    const w = pdf.internal.pageSize.getWidth();
    const h = (canvas.height * w) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, w, h);
    pdf.save("NeuroFlex_Report.pdf");
  };

  if (!loggedIn) {
    return (
      <div style={{ ...styles.page, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={styles.loginBox}>
          <h2 style={{ marginBottom: 25, letterSpacing: '1px' }}>SYSTEM AUTHENTICATION</h2>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <input placeholder="Username" style={styles.input} />
            <input type="password" placeholder="Password" style={styles.input} />
            <motion.button 
              variants={btnAnim} whileHover="hover" whileTap="tap"
              style={{ ...styles.button, background: `linear-gradient(135deg, ${C.block}, ${C.accent})`, width: '100%' }}
            >
              Access Dashboard
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  const chartData = history.map((d, i) => ({ name: i, angle: d.angle, flex: d.flex }));

  return (
    <div style={styles.page} ref={reportRef}>
      <div style={styles.topBar}>
        <motion.button variants={btnAnim} whileHover="hover" whileTap="tap" onClick={() => setMode("patient")} style={{ ...styles.button, background: mode === "patient" ? C.block : "rgba(255,255,255,0.05)" }}>Patient View</motion.button>
        <motion.button variants={btnAnim} whileHover="hover" whileTap="tap" onClick={() => setMode("clinic")} style={{ ...styles.button, background: mode === "clinic" ? C.block : "rgba(255,255,255,0.05)" }}>Clinic Records</motion.button>
        <motion.button variants={btnAnim} whileHover="hover" whileTap="tap" onClick={downloadReport} style={{ ...styles.button, background: "#27ae60" }}>Export PDF</motion.button>
      </div>

      <AnimatePresence mode="wait">
        {mode === "patient" ? (
          <motion.div key="patient-ui" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={styles.grid}>
              <div style={styles.card}><h3>Angle</h3><p style={styles.val}>{data.angle.toFixed(1)}°</p></div>
              <div style={styles.card}><h3>Flex</h3><p style={styles.val}>{data.flex.toFixed(1)}%</p></div>
              <div style={styles.card}><h3>Reps</h3><p style={styles.val}>{data.reps}</p></div>
            </div>
            <div style={styles.graphBox}>
              <h3>AI Recovery Analysis</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}><XAxis hide /><YAxis stroke={C.text} /><Tooltip contentStyle={{ background: C.shape, border: 'none' }} /><Line type="monotone" dataKey="angle" stroke={C.block} strokeWidth={3} dot={false} /><Line type="monotone" dataKey="flex" stroke={C.accent} strokeWidth={3} dot={false} /></LineChart>
              </ResponsiveContainer>
            </div>
            <div style={styles.graphBox}>
              <h3>Raw Movement Trace</h3>
              <svg width="100%" height="200">
                {history.map((v, i) => i === 0 ? null : <line key={i} x1={(i - 1) * 10} y1={200 - history[i - 1].angle * 2} x2={i * 10} y2={200 - v.angle * 2} stroke={C.accent} strokeWidth="2" />)}
              </svg>
            </div>
          </motion.div>
        ) : (
          <motion.div key="clinic-ui" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={styles.clinicBox}>
            <h2 style={{ color: C.accent, borderBottom: `1px solid ${C.accent}`, paddingBottom: 10 }}>Clinical Documentation</h2>
            <p><b>Hospital:</b> Shifa International Hospital</p>
            <p><b>Doctor:</b> Dr. Ahmed Khan</p>
            <p><b>Total Repetitions Today:</b> {data.reps}</p>
            <p><b>Medications:</b> Muscle Relaxant, Anti-inflammatory</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- INFORMATIONAL PAGES ---------------- */
function Overview() {
  return (
    <div style={styles.page}>
      <Hero />
      <FadeIn><Section title="THE PROBLEM">Pakistan’s rehabilitation gap: high cost, no oversight, no objective tracking, and severe rural access inequality.</Section></FadeIn>
      <FadeIn><Section title="OUR SOLUTION">NeuroFlex combines ESP32 + MPU6050 + flex sensors for real-time movement tracking and cloud-based physiotherapy monitoring.</Section></FadeIn>
      <FadeIn><Box title="IMAGE PLACEHOLDER: Patient Using Device">Patient wearing NeuroFlex arm/leg strap performing guided physiotherapy exercises.</Box></FadeIn>
    </div>
  );
}

function Tech() {
  return (
    <div style={styles.page}>
      <Hero />
      <FadeIn><Section title="TECH SPECS">ESP32 • MPU6050 IMU • Flex Sensors • 50Hz sampling • ±3° accuracy</Section></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Sensor System Diagram (Wearable Layout)</div></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Cloud Data Flow (Device → WiFi → Dashboard)</div></FadeIn>
    </div>
  );
}

function Business() {
  return (
    <div style={styles.page}>
      <Hero />
      <FadeIn><Section title="BUSINESS MODEL">Hardware (PKR 15,000/unit) + SaaS (PKR 3,000/clinic/month)</Section></FadeIn>
      <FadeIn><Box title="FINANCIAL SNAPSHOT">Break-even Year 3 • Startup Cost PKR 345K • Profit Y5: PKR 9.09M</Box></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Revenue Breakdown (Hardware vs SaaS Pie Chart)</div></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Unit Economics (Cost vs Profit per Device)</div></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Clinic Subscription Growth Curve</div></FadeIn>
    </div>
  );
}

function Market() {
  return (
    <div style={styles.page}>
      <Hero />
      <FadeIn><Section title="MARKET OPPORTUNITY">Multi-billion dollar global rehabilitation + wearable health tech markets with rapid growth in emerging economies.</Section></FadeIn>
      <FadeIn><Box title="KEY INSIGHT">Underserved rehabilitation hardware market in Pakistan creates strong first-mover advantage.</Box></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: TAM / SAM / SOM Market Breakdown Chart</div></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Global Market Growth (2024–2035 Trend Line)</div></FadeIn>
      <FadeIn><div style={styles.img}>IMAGE PLACEHOLDER: Competitive Positioning (Cost vs Capability Map)</div></FadeIn>
    </div>
  );
}

/* ---------------- MAIN APP ---------------- */
export default function App() {
  return (
    <div style={appStyles}>
      <Nav />
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/tech" element={<Tech />} />
        <Route path="/business" element={<Business />} />
        <Route path="/market" element={<Market />} />
        <Route path="/demo" element={<Demo />} />
      </Routes>
    </div>
  );
}

/* ---------------- STYLES ---------------- */
const styles = {
  nav: { display: "flex", justifyContent: "space-between", padding: "15px 25px", background: "rgba(5, 127, 142, 0.25)", backdropFilter: "blur(10px)", borderBottom: "1px solid rgba(255,255,255,0.1)" },
  link: { color: C.text, textDecoration: "none", opacity: 0.9 },
  page: { padding: "40px 20px", maxWidth: "1000px", margin: "0 auto" },
  hero: { padding: "50px 30px", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 16, background: "rgba(255,255,255,0.03)" },
  punchline: { color: C.accent, fontSize: "32px", marginTop: 10 },
  section: { marginTop: 25, padding: 20, border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12 },
  box: { marginTop: 25, padding: 20, border: `1px solid ${C.block}`, borderRadius: 12 },
  img: { marginTop: 25, padding: 40, border: "2px dashed rgba(255,255,255,0.25)", borderRadius: 12, textAlign: "center", color: "rgba(255,255,255,0.7)", fontSize: "14px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 20 },
  card: { background: C.block, padding: 20, borderRadius: 12, textAlign: "center" },
  val: { fontSize: "2rem", fontWeight: "bold", margin: 0 },
  graphBox: { marginTop: 25, background: C.shape, padding: 20, borderRadius: 12 },
  loginBox: { maxWidth: "400px", padding: "40px", background: C.shape, borderRadius: 25, textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" },
  input: { padding: "12px", borderRadius: "8px", border: "none", background: C.bg, color: "white", marginBottom: "5px" },
  button: { padding: "12px 20px", borderRadius: "10px", border: "none", color: "white", cursor: "pointer", fontWeight: "bold" },
  topBar: { display: "flex", gap: 15, marginBottom: 30, justifyContent: "center" },
  clinicBox: { padding: "40px", background: C.shape, borderRadius: 20 },
  h3: { marginBottom: 10 },
  text: { lineHeight: 1.6, opacity: 0.9 },
};