import { useState } from "react";
import { createAccessMarker, restoreAccess, type AccessAccount } from "@/lib/access";
import { Entry } from "./entry";
import { CollectionLoader } from "./collection-loader";

const STORAGE_KEY = "still:gallery-access";

export function App() {
  const [account, setAccount] = useState<AccessAccount | null>(() => {
    try {
      return restoreAccess(sessionStorage.getItem(STORAGE_KEY));
    } catch (error) {
      console.warn("Could not restore the saved gallery view. Please sign in again.", error);
      return null;
    }
  });

  function unlock(matched: AccessAccount) {
    try {
      sessionStorage.setItem(STORAGE_KEY, createAccessMarker(matched));
    } catch (error) {
      console.warn("Could not remember access in this tab. The gallery will lock on refresh.", error);
    }
    setAccount(matched);
    window.scrollTo(0, 0);
  }

  function logout() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Could not clear tab storage. Closing this tab will clear its saved access.", error);
    }
    setAccount(null);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo(0, 0);
  }

  return account
    ? <CollectionLoader key={account.id} account={account} onLogout={logout} />
    : <Entry onUnlock={unlock} />;
}
