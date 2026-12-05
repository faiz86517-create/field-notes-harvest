import { useEffect, useState } from "react";
import { getLastSelection, getRecords, type CropRecord, type LastSelection } from "@/lib/records";

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

export function useCropRecords() {
  const [records, setRecords] = useState<CropRecord[]>([]);
  const [selection, setSelection] = useState<LastSelection>({ symptoms: [] });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setRecords(getRecords());
    setSelection(getLastSelection());
    setReady(true);
  }, []);
  return { records, selection, ready, refresh: () => setRecords(getRecords()) };
}
