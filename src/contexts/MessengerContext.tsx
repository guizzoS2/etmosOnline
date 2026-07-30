import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

type MessengerContextValue = {
  isOpen: boolean;
  activeChatId: string | null;
  openMessenger: (chatId?: string | null) => void;
  closeMessenger: () => void;
  setActiveChatId: (chatId: string | null) => void;
};

const MessengerContext = createContext<MessengerContextValue | null>(null);

export function MessengerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const openMessenger = useCallback((chatId?: string | null) => {
    if (chatId) setActiveChatId(chatId);
    setIsOpen(true);
  }, []);

  const closeMessenger = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({
      isOpen,
      activeChatId,
      openMessenger,
      closeMessenger,
      setActiveChatId,
    }),
    [isOpen, activeChatId, openMessenger, closeMessenger]
  );

  return (
    <MessengerContext.Provider value={value}>{children}</MessengerContext.Provider>
  );
}

export function useMessenger() {
  const ctx = useContext(MessengerContext);
  if (!ctx) {
    throw new Error('useMessenger must be used within MessengerProvider');
  }
  return ctx;
}
