import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ActivityIndicator, AppState, View } from "react-native";
import { activities, type ActivityId, type Energy } from "../data/activities";
import {
  createSuggestions,
  refreshSuggestions,
  undoSuggestions,
} from "../domain/discovery";
import {
  initialProfile,
  parseProfile,
  recordCompletion,
  toggleSaved as toggleSavedProfile,
  type Profile,
} from "../domain/profile";
import {
  createSession,
  finishSession,
  pauseSession,
  remaining,
  resumeSession,
  stopSession,
  type Session,
} from "../domain/session";
import { colors } from "../theme/theme";
import type { CompanionId } from "../theme/assets";

const STORAGE_KEY = "along-native-profile-v1";
function useAlongState() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [energy, setEnergy] = useState<Energy>("low");
  const [suggestions, setSuggestions] = useState(() =>
    createSuggestions(activities),
  );
  const [session, setSession] = useState<Session | null>(null);
  const writeQueue = useRef(Promise.resolve());
  const sessionRef = useRef<Session | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (active)
          setProfile(
            parseProfile(
              raw,
              activities.map((a) => a.id),
            ),
          );
      })
      .catch(() => {
        if (active)
          setStorageError(
            "Your saved activities could not be loaded. Changes will stay here until you close the app.",
          );
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || storageError) return;
    // Serialize writes so a slower, older write cannot replace the latest bookmark.
    writeQueue.current = writeQueue.current
      .then(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile)))
      .catch(() => {
        setStorageError(
          "Changes are kept for this visit, but could not be saved on this device.",
        );
      });
  }, [profile, ready, storageError]);

  const transitionSession = useCallback(
    (transition: (current: Session, now: number) => Session) => {
      const current = sessionRef.current;
      if (!current) return;
      const now = Date.now();
      const next = transition(current, now);
      if (next !== current) {
        sessionRef.current = next;
        setSession(next);
        if (next.status === "completed") {
          setProfile((previous) => recordCompletion(previous, next, now));
        }
      }
      return current;
    },
    [],
  );

  const pause = useCallback(() => {
    const previous = transitionSession(pauseSession);
    return {
      wasRunning: previous?.status === "running",
      paused: sessionRef.current?.status === "paused",
    };
  }, [transitionSession]);
  const resume = useCallback(() => {
    transitionSession(resumeSession);
  }, [transitionSession]);
  const finish = useCallback(() => {
    transitionSession(finishSession);
  }, [transitionSession]);
  const stop = useCallback(() => {
    transitionSession(stopSession);
  }, [transitionSession]);
  const settleTimer = useCallback(() => {
    transitionSession((current, now) =>
      current.status === "running" && remaining(current, now) === 0
        ? finishSession(current, now)
        : current,
    );
  }, [transitionSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") pause();
    });
    return () => subscription.remove();
  }, [pause]);

  const start = useCallback(
    (activityId: ActivityId, seconds: number | null) => {
      const activity = activities.find((a) => a.id === activityId)!;
      const next = createSession(
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        activityId,
        activity.energy,
        seconds,
        Date.now(),
      );
      sessionRef.current = next;
      setSession(next);
    },
    [],
  );

  return {
    profile,
    ready,
    storageError,
    energy,
    setEnergy,
    suggestions,
    session,
    selectCompanion: (companion: CompanionId) =>
      setProfile((p) => ({ ...p, companion })),
    toggleSaved: (id: string) => setProfile((p) => toggleSavedProfile(p, id)),
    refresh: () =>
      setSuggestions((s) => refreshSuggestions(s, energy, activities)),
    undo: () => setSuggestions((s) => undoSuggestions(s, energy)),
    beginDiscovery: () => setSuggestions(createSuggestions(activities)),
    start,
    finish,
    stop,
    pause,
    resume,
    settleTimer,
  };
}
type AlongState = ReturnType<typeof useAlongState>;
const AlongContext = createContext<AlongState | null>(null);
export function AlongProvider({ children }: { children: ReactNode }) {
  const state = useAlongState();
  if (!state.ready)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.paper,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator
          accessibilityLabel="Loading your activities"
          color={colors.primary}
        />
      </View>
    );
  return (
    <AlongContext.Provider value={state}>{children}</AlongContext.Provider>
  );
}
export function useAlong() {
  const context = useContext(AlongContext);
  if (!context) throw new Error("useAlong must be used within AlongProvider");
  return context;
}
