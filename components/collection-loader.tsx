import { useEffect, useState } from "react";
import { loadPhotoSets, type Photo } from "@/lib/photos";
import { selectPhotos, type AccessAccount } from "@/lib/access";
import { Brand } from "./brand";
import { Exhibition } from "./exhibition";

type CollectionState =
  | { status: "loading" }
  | { status: "ready"; photos: Photo[] }
  | { status: "error" };

export function CollectionLoader({ account, onLogout }: { account: AccessAccount; onLogout: () => void }) {
  const [state, setState] = useState<CollectionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadPhotoSets(account.photoSets, controller.signal).then(
      photos => {
        if (!controller.signal.aborted) setState({ status: "ready", photos: selectPhotos(photos, account) });
      },
      error => {
        if (controller.signal.aborted) return;
        console.error(`Could not load the collection for "${account.id}":`, error);
        setState({ status: "error" });
      },
    );
    return () => controller.abort();
  }, [account, attempt]);

  if (state.status === "ready") {
    return <Exhibition photos={state.photos} viewLabel={account.label} onLogout={onLogout} />;
  }

  const failed = state.status === "error";
  return <main className="error-page" aria-busy={!failed}>
    <Brand />
    <h1>{failed ? "A brief pause." : "Gathering the moments."}</h1>
    <p role={failed ? "alert" : "status"}>
      {failed ? "We couldn't load this collection. Please check your connection and try again." : `Opening ${account.label}…`}
    </p>
    {failed && <button className="enter-button" onClick={() => {
      setState({ status: "loading" });
      setAttempt(value => value + 1);
    }}>Try again <span aria-hidden="true">→</span></button>}
    <button className="logout" onClick={onLogout} aria-label={`Leave private collection: ${account.label}`}>Return to the entry</button>
  </main>;
}
