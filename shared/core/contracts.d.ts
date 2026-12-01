export type Product = 'club' | 'pair' | 'arena';
export type Theme = 'light' | 'dark';
export interface GameDefinition {
  id: string; product: Product; title: string; description: string;
  minPlayers: number; maxPlayers: number; minutes: number; difficulty: string;
  adult: boolean; hasAdultPack?: boolean; mode: 'online' | 'offline';
  modes?: Array<'online' | 'offline'>;
  tags: string[]; href: string; cover: string | null; adapter: 'legacy-document';
}
export interface SaveEnvelope<T = unknown> {
  schemaVersion: 1; gameId: string; rulesVersion: number; contentVersion: string;
  mode: string; createdAt: string; updatedAt: string; phase: string;
  participantSnapshot: string[]; payload: T;
}
export interface PrivateSession<T = unknown> {
  readonly persistence: 'memory-only';
  cover(): void; open(): void; reveal(): T | null; clear(): void;
}
export interface GameAdapter<T> {
  validate(value: unknown): T | null;
  restore(value: T): void;
  dispose(): void;
}
// Deklarációs átadás. Ebben a függőségmentes buildben nincs tsc-futtatás.
