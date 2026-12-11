import { atom, createStore } from "jotai";

export const appStore = createStore();

export const startRollAtom = atom<boolean>(false);
export const selectedAtom = atom<string[]>([]);
