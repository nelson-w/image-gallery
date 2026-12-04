import { useEffect } from "react";

export default function ErrorScreen({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error("The exhibition could not be opened:", error); }, [error]);
  return <main className="error-page">
    <span className="section-marker"><span /> A BRIEF PAUSE</span>
    <h1>A moment<br /><em>of stillness.</em></h1>
    <p>The collection is temporarily unavailable.<br />Please try again, or contact the owner if this continues.</p>
    <button className="enter-button" onClick={reset}>Try again <span aria-hidden="true">→</span></button>
  </main>;
}
