import { useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import { Brand } from "./brand";
import { authenticate, type AccessAccount } from "@/lib/access";

export function Entry({ onUnlock }: { onUnlock: (account: AccessAccount) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function enter(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const account = await authenticate(password);
      if (!account) {
        setError("Not quite. Please check your password and try again.");
        return;
      }
      onUnlock(account);
    } catch (error) {
      console.error("Could not check the collection password:", error);
      setError("We couldn't check the password. Use a modern browser over HTTPS or localhost, or contact the owner.");
    } finally { setPending(false); }
  }

  return <main className="entry">
    <section className="entry-art" aria-label="Mountain landscape in the evening light">
      <img src="https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=2000&q=85" alt="Sunlight falling across a dramatic mountain ridge" />
      <div className="entry-shade" />
      <div className="entry-brand"><Brand light /><span className="eyebrow">A PRIVATE PHOTOGRAPHIC JOURNAL</span></div>
      <motion.div className="entry-quote" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
        <span className="eyebrow">AN INVITATION TO SLOW DOWN</span>
        <p>Some moments<br />deserve to be <em>kept.</em></p>
        <div className="entry-art-foot"><span>THE WORLD, A LITTLE MORE QUIETLY.</span><span>01 — 09</span></div>
      </motion.div>
    </section>
    <section className="entry-panel">
      <div className="entry-top"><span className="eyebrow">FOR A SELECT FEW</span><LockKeyhole size={15} strokeWidth={1.3} /></div>
      <motion.div className="entry-content" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}>
        <span className="section-marker"><span /> YOU&apos;RE INVITED</span>
        <h1>Private<br /><em>Collection.</em></h1>
        <p className="entry-subtitle">A curated collection of moments.</p>
        <p className="entry-description">A personal world of places, quiet details, and<br className="desktop-break" /> the beauty found in between. Just for you.</p>
        <form onSubmit={enter} className="entry-form">
          <label htmlFor="password">YOUR ACCESS PASSWORD</label>
          <div className={`password-field ${error ? "has-error" : ""}`}>
            <LockKeyhole size={16} strokeWidth={1.4} />
            <input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" required maxLength={256} value={password} onChange={event => setPassword(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "entry-error" : undefined} />
          </div>
          <div aria-live="polite">{error && <p className="form-error" id="entry-error">{error}</p>}</div>
          <button className="enter-button" disabled={pending} type="submit"><span>{pending ? "Opening the collection" : "Enter Gallery"}</span>{pending ? <LoaderCircle size={17} className="spin" /> : <ArrowRight size={18} strokeWidth={1.4} />}</button>
        </form>
        <p className="entry-note"><LockKeyhole size={11} /> A private space. A personal perspective.</p>
      </motion.div>
      <footer className="entry-footer"><span>LOOK CLOSER. FEEL MORE.</span><span>© {new Date().getFullYear()} STILL.</span></footer>
    </section>
  </main>;
}
