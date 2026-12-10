import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "vrpi_editor_session";
const AUTH_EVENT = "vrpi-editor-auth-change";

const EXPECTED_USER =
  (import.meta.env.VITE_EDITOR_USERNAME as string | undefined) ||
  "editor@vrpigroup.co.in";
const EXPECTED_PASS =
  (import.meta.env.VITE_EDITOR_PASSWORD as string | undefined) ||
  "Editor@123";

export interface EditorSession {
  username: string;
  loggedInAt: string;
}

export function getEditorSession(): EditorSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EditorSession;
    if (parsed && parsed.username) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function isEditorAuthenticated(): boolean {
  return getEditorSession() !== null;
}

export function loginEditor(
  username: string,
  password: string
): { success: boolean; error?: string; session?: EditorSession } {
  const cleanUser = username.trim().toLowerCase();
  const expectedUser = EXPECTED_USER.trim().toLowerCase();

  if (cleanUser !== expectedUser || password !== EXPECTED_PASS) {
    return {
      success: false,
      error: "Invalid editor credentials. Please check your email and password.",
    };
  }

  const session: EditorSession = {
    username: EXPECTED_USER.trim(),
    loggedInAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(AUTH_EVENT));
  } catch {
    // Fallback
  }

  return { success: true, session };
}

export function logoutEditor(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(AUTH_EVENT));
  } catch {
    // Fallback
  }
}

export function useEditorAuth() {
  const [session, setSession] = useState<EditorSession | null>(() =>
    getEditorSession()
  );

  useEffect(() => {
    const sync = () => setSession(getEditorSession());
    window.addEventListener("storage", sync);
    window.addEventListener(AUTH_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(AUTH_EVENT, sync);
    };
  }, []);

  const logout = useCallback(() => {
    logoutEditor();
  }, []);

  return {
    isEditor: session !== null,
    session,
    logout,
  };
}
