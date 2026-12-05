import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { getWarmRecapLine, type PlayMemory } from './intuitionQuiz.ts';

export interface ContractDraftState {
  missedYears: number;
  seedAmount: number;
  neverItems: string[];
  mustItems: string[];
  signerName: string;
}

interface SessionContextValue {
  memory: PlayMemory;
  recap: { note: string; priorityNeverItem: string };
  unlockedStones: [boolean, boolean, boolean];
  contract: ContractDraftState;
  recordRatioPick: (picked15k: boolean) => void;
  recordStockPick: (pickedCheap2: boolean) => void;
  recordPanicSell: () => void;
  unlockStone: (index: 0 | 1 | 2) => void;
  updateContract: (patch: Partial<ContractDraftState>) => void;
  resetSession: () => void;
}

const INITIAL_MEMORY: PlayMemory = {
  picked15kInRatio: null,
  pickedCheap2Stock: null,
  panicSoldInStorm: false,
};

const INITIAL_CONTRACT: ContractDraftState = {
  missedYears: 3,
  seedAmount: 5000,
  neverItems: [],
  mustItems: [],
  signerName: '',
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [memory, setMemory] = useState<PlayMemory>(INITIAL_MEMORY);
  const [unlockedStones, setUnlockedStones] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [contract, setContract] = useState<ContractDraftState>(INITIAL_CONTRACT);

  const recap = useMemo(() => getWarmRecapLine(memory), [memory]);

  const recordRatioPick = (picked15k: boolean) => {
    setMemory((prev) =>
      prev.picked15kInRatio !== null ? prev : { ...prev, picked15kInRatio: picked15k }
    );
  };

  const recordStockPick = (pickedCheap2: boolean) => {
    setMemory((prev) =>
      prev.pickedCheap2Stock !== null ? prev : { ...prev, pickedCheap2Stock: pickedCheap2 }
    );
  };

  const recordPanicSell = () => {
    setMemory((prev) => (prev.panicSoldInStorm ? prev : { ...prev, panicSoldInStorm: true }));
  };

  const unlockStone = (index: 0 | 1 | 2) => {
    setUnlockedStones((prev) => {
      if (prev[index]) return prev;
      const next: [boolean, boolean, boolean] = [...prev];
      next[index] = true;
      return next;
    });
  };

  const updateContract = (patch: Partial<ContractDraftState>) => {
    setContract((prev) => ({ ...prev, ...patch }));
  };

  const resetSession = () => {
    setMemory(INITIAL_MEMORY);
    setUnlockedStones([false, false, false]);
    setContract(INITIAL_CONTRACT);
  };

  return (
    <SessionContext.Provider
      value={{
        memory,
        recap,
        unlockedStones,
        contract,
        recordRatioPick,
        recordStockPick,
        recordPanicSell,
        unlockStone,
        updateContract,
        resetSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return ctx;
}
