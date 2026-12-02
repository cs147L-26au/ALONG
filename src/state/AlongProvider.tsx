import { userStorage } from "../storage/userStorage";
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
import { activities, type Activity, type Energy } from "../data/activities";
import { promptsForActivity } from "../data/companionPrompts";
import {
  createDiscovery,
  createSuggestions,
  refreshSuggestions,
  undoSuggestions,
} from "../domain/discovery";
import {
  initialProfile,
  parseProfile,
  recordCompletion,
  acknowledgeFriendUnlock,
  chooseCompanion,
  prepareFriendDemo,
  toggleSaved as toggleSavedProfile,
  type Profile,
} from "../domain/profile";
import {
  createSession,
  continueSession,
  finishSession,
  pauseSession,
  remaining,
  resumeSession,
  stopSession,
  type Session,
  type SessionSettings,
  DEFAULT_SESSION_SETTINGS,
  parseSessionSettings,
  sessionSettings,
  updateSessionSettings,
  addSessionMinute,
  advanceSessionPrompt,
} from "../domain/session";
import { CompletionSound } from "../services/completionSound";
import { VoiceLedger } from "../services/companionVoice";
import { colors } from "../theme/theme";
import type { CompanionId } from "../theme/assets";

import { addCustomActivity, customActivityDefinition, type CustomActivity } from "../domain/customActivities";

const STORAGE_KEY = "along-native-profile-v1";
const SETTINGS_KEY = "along-native-session-settings-v1";
function useAlongState() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [ready, setReady] = useState(false);
  const [savedUnlockId, setSavedUnlockId] = useState<string | null>(null);
  const [restoredUnlock, setRestoredUnlock] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [energy, setEnergy] = useState<Energy>("low");
  const [suggestions, setSuggestions] = useState(() =>
    createSuggestions(activities),
  );
  const [session, setSession] = useState<Session | null>(null);
  const [preferences, setPreferences] = useState<SessionSettings>({
    ...DEFAULT_SESSION_SETTINGS,
  });
  const catalog: Activity[] = [...activities, ...(profile.customActivities ?? []).map(customActivityDefinition)];
  const catalogById = Object.fromEntries(catalog.map(item => [item.id, item]));
  const catalogRef = useRef(catalogById);
  catalogRef.current = catalogById;
  const writeQueue = useRef(Promise.resolve());
  const sessionRef = useRef<Session | null>(null);
  const cameraPrompt = useRef(false);
  const setSystemCameraPrompt = useCallback((pending: boolean) => { cameraPrompt.current = pending; }, []);
  const clearRestoredUnlock = useCallback(() => setRestoredUnlock(false), []);
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const [completionSound] = useState(() => new CompletionSound());
  const voiceLedger = useRef(new VoiceLedger()).current;

  useEffect(() => {
    let active = true;
    const load = () => userStorage.multiGet([STORAGE_KEY, SETTINGS_KEY])
      .then((entries) => {
        if (active) {
          const raw = entries.find(([key]) => key === STORAGE_KEY)?.[1] ?? null;
          const restored = parseProfile(raw, activities.map(activity => activity.id));
          setProfile(restored);
          const unlock = restored.pendingFriendUnlock;
          setSavedUnlockId(unlock?.session.id ?? null);
          if (unlock && !sessionRef.current) {
            sessionRef.current = unlock.session;
            setSession(unlock.session);
            setRestoredUnlock(true);
          }
          setPreferences(
            parseSessionSettings(
              entries.find(([key]) => key === SETTINGS_KEY)?.[1] ?? null,
            ),
          );
        }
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
    void load();
    const unsubscribeProfile = userStorage.subscribeDocument("profile", () => { void load(); });
    const unsubscribeSettings = userStorage.subscribeDocument("settings", () => { void load(); });
    return () => {
      active = false;
      unsubscribeProfile();
      unsubscribeSettings();
    };
  }, []);

  useEffect(() => {
    if (!ready || storageError) return;
    // Serialize writes so a slower, older write cannot replace the latest bookmark.
    writeQueue.current = writeQueue.current
      .then(async () => {
        await userStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        const id = profile.pendingFriendUnlock?.session.id;
        if (id && profileRef.current.pendingFriendUnlock?.session.id === id) setSavedUnlockId(id);
      })
      .catch(() => {
        setStorageError(
          "Changes are kept for this visit, but could not be saved on this device.",
        );
      });
  }, [profile, ready, storageError]);

  useEffect(() => {
    if (!ready || storageError) return;
    writeQueue.current = writeQueue.current
      .then(() =>
        userStorage.setItem(SETTINGS_KEY, JSON.stringify(preferences)),
      )
      .catch(() =>
        setStorageError(
          "Changes are kept for this visit, but could not be saved on this device.",
        ),
      );
  }, [preferences, ready, storageError]);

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
          const roll = Math.random();
          setProfile(previous => recordCompletion(previous, next, now, roll));
          const foreground = AppState.currentState !== "background" && AppState.currentState !== "inactive";
          void completionSound.complete(next, foreground);
        }
      }
      return current;
    },
    [completionSound],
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
  const continueActivity = useCallback(() => {
    const previous = transitionSession(continueSession);
    const continued = previous?.status === "completed" && sessionRef.current !== previous;
    if (continued) completionSound.stop();
    return continued;
  }, [transitionSession, completionSound]);
  const settleTimer = useCallback(() => {
    transitionSession((current, now) =>
      current.status === "running" && remaining(current, now) === 0
        ? finishSession(current, now)
        : current,
    );
  }, [transitionSession]);

  const configureSession = useCallback(
    (patch: Partial<SessionSettings>) => {
      transitionSession((current, now) =>
        updateSessionSettings(current, patch, now),
      );
      const current = sessionRef.current;
      if (
        current &&
        (current.status === "running" || current.status === "paused")
      ) {
        setPreferences(sessionSettings(current));
      }
    },
    [transitionSession],
  );
  const addMinute = useCallback(() => {
    transitionSession(addSessionMinute);
  }, [transitionSession]);
  const advancePrompt = useCallback(
    (requested = false) => {
      transitionSession((current, now) =>
        advanceSessionPrompt(
          current,
          promptsForActivity(current.activityId).length,
          now,
          requested,
        ),
      );
    },
    [transitionSession],
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background" || (state === "inactive" && !cameraPrompt.current)) {
        pause();
        completionSound.stop();
      }
    });
    return () => {
      subscription.remove();
      completionSound.stop();
    };
  }, [pause, completionSound]);

  const start = useCallback(
    (activityId: string, seconds: number | null) => {
      const activity = catalogRef.current[activityId];
      if (!activity) return;
      completionSound.stop();
      const next = { ...createSession(
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        activityId,
        activity.energy,
        seconds,
        Date.now(),
        preferences,
      ), companionId: profileRef.current.companion };
      sessionRef.current = next;
      setSession(next);
      return next.id;
    },
    [preferences, completionSound],
  );

  return {
    profile,
    catalog,
    catalogById,
    createInvitation: (activity: CustomActivity) => setProfile(previous => addCustomActivity(previous, activity)),
    savedUnlockId,
    restoredUnlock,
    clearRestoredUnlock,
    setSystemCameraPrompt,
    dismissFriendUnlock: (id: string) => setProfile(previous => acknowledgeFriendUnlock(previous, id)),
    unlockFriendDemo: () => setProfile(prepareFriendDemo),
    ready,
    storageError,
    energy,
    setEnergy,
    suggestions,
    session,
    voiceLedger,
    completionSound,
    selectCompanion: (companion: CompanionId) =>
      setProfile(previous => chooseCompanion(previous, companion)),
    toggleSaved: (id: string) => setProfile((p) => toggleSavedProfile(p, id)),
    refresh: () =>
      setSuggestions((s) => refreshSuggestions(s, energy, activities)),
    undo: () => setSuggestions((s) => undoSuggestions(s, energy)),
    beginDiscovery: () => {
      const discovery = createDiscovery(activities);
      setEnergy(discovery.energy);
      setSuggestions(discovery.suggestions);
    },
    start,
    finish,
    stop,
    pause,
    resume,
    settleTimer,
    continueActivity,
    configureSession,
    addMinute,
    advancePrompt,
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
    <AlongContext.Provider value={state}>
      {children}
    </AlongContext.Provider>
  );
}
export function useAlong() {
  const context = useContext(AlongContext);
  if (!context) throw new Error("useAlong must be used within AlongProvider");
  return context;
}
