import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type PageChromeContextValue = {
  title: string | null;
  setTitle: (title: string | null) => void;
  actionsSlot: HTMLElement | null;
  setActionsSlot: (el: HTMLElement | null) => void;
};

const PageChromeContext = createContext<PageChromeContextValue | null>(null);

export function PageChromeProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<string | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);

  const value = useMemo(
    () => ({
      title,
      setTitle,
      actionsSlot,
      setActionsSlot,
    }),
    [title, actionsSlot],
  );

  return (
    <PageChromeContext.Provider value={value}>
      {children}
    </PageChromeContext.Provider>
  );
}

export function usePageChrome() {
  const ctx = useContext(PageChromeContext);
  if (!ctx) {
    throw new Error("usePageChrome must be used within PageChromeProvider");
  }
  return ctx;
}

/** Registers page title into the shell; clears on unmount. */
export function useSetPageTitle(title: string) {
  const { setTitle } = usePageChrome();

  useEffect(() => {
    setTitle(title);
    return () => setTitle(null);
  }, [title, setTitle]);
}

/** Portals page actions into the shell header actions slot. */
export function PageChromeActions({ children }: { children?: ReactNode }) {
  const { actionsSlot } = usePageChrome();
  if (!children || !actionsSlot) return null;
  return createPortal(
    <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>,
    actionsSlot,
  );
}

export function PageChromeActionsSlot({
  className,
}: {
  className?: string;
}) {
  const { setActionsSlot } = usePageChrome();
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      setActionsSlot(node);
    },
    [setActionsSlot],
  );
  return <div ref={ref} className={className} />;
}
