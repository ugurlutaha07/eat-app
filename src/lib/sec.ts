import { router } from 'expo-router';
let geri: ((id: string) => void) | null = null;
/** Tarif seçme ekranını açar, seçilen tarifin kimliğini verir. */
export function secimAl(kat: string, f: (id: string) => void) { geri = f; router.push(`/sec?kat=${kat}`); }
export function secildi(id: string) { geri?.(id); geri = null; }
