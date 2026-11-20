import { useState } from "react";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import type { Activity } from "../data/activities";
import type {
  SessionSettings,
  TimerDisplay,
  PromptFrequency,
} from "../domain/session";
import { colors } from "../theme/theme";
import { Icon, Text } from "./ui";
import { SessionSymbol, type SessionSymbolName } from "./SessionSymbol";

type Choice<T> = { value: T; label: string; symbol: SessionSymbolName };
const timerChoices: Choice<TimerDisplay>[] = [
  { value: "remaining", label: "Time left", symbol: "remaining" },
  { value: "elapsed", label: "Elapsed", symbol: "elapsed" },
  { value: "hidden", label: "Hide", symbol: "hidden" },
];
const promptChoices: Choice<PromptFrequency>[] = [
  { value: "occasional", label: "Occasional", symbol: "occasional" },
  { value: "request", label: "On request", symbol: "request" },
  { value: "quiet", label: "Quiet", symbol: "quiet" },
];

function Choices<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.choices}
    >
      {choices.map((choice) => (
        <Pressable
          key={choice.value}
          accessibilityRole="radio"
          accessibilityLabel={choice.label}
          accessibilityState={{ checked: value === choice.value }}
          aria-checked={value === choice.value}
          onPress={() => onChange(choice.value)}
          style={({ pressed }) => [
            styles.choice,
            value === choice.value && styles.selected,
            pressed && { opacity: 0.75 },
          ]}
        >
          <SessionSymbol name={choice.symbol} />
          <Text
            style={[
              styles.choiceLabel,
              value === choice.value && { fontWeight: "700" },
            ]}
          >
            {choice.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ActivitySettings({
  activity,
  settings,
  timed,
  notice,
  onChange,
  onAddMinute,
}: {
  activity: Activity;
  settings: SessionSettings;
  timed: boolean;
  notice: string;
  onChange: (patch: Partial<SessionSettings>) => void;
  onAddMinute: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [linkError, setLinkError] = useState(false);
  return (
    <View style={styles.panel}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Activity settings"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        onPress={() => setOpen((value) => !value)}
        style={styles.summary}
      >
        <SessionSymbol name="settings" />
        <Text style={styles.summaryLabel}>Activity settings</Text>
        <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
          <SessionSymbol name="down" size={17} />
        </View>
      </Pressable>
      {open && (
        <View style={styles.preferences}>
          {timed && (
            <View style={styles.group}>
              <View style={styles.groupHeading}>
                <Text accessibilityRole="header" style={styles.heading}>
                  Timer display
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add one minute"
                  onPress={onAddMinute}
                  style={styles.extend}
                >
                  <SessionSymbol name="plus" size={16} />
                  <Text style={styles.extendLabel}>Add 1 min</Text>
                </Pressable>
              </View>
              <Choices
                label="Timer display"
                choices={timerChoices}
                value={settings.timerDisplay}
                onChange={(timerDisplay) => onChange({ timerDisplay })}
              />
              {!!notice && (
                <Text
                  accessibilityRole="alert"
                  variant="small"
                  style={styles.notice}
                >
                  {notice}
                </Text>
              )}
            </View>
          )}
          <View style={styles.group}>
            <Text
              accessibilityRole="header"
              style={[styles.heading, { marginBottom: 8 }]}
            >
              Companion prompts
            </Text>
            <Choices
              label="Companion prompts"
              choices={promptChoices}
              value={settings.promptFrequency}
              onChange={(promptFrequency) => onChange({ promptFrequency })}
            />
          </View>
          <View style={styles.captionOptions}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel="Show captions"
              accessibilityState={{ checked: settings.showCaptions }}
              aria-checked={settings.showCaptions}
              onPress={() => onChange({ showCaptions: !settings.showCaptions })}
              style={styles.checkboxRow}
            >
              <View
                style={[
                  styles.checkbox,
                  settings.showCaptions && styles.checked,
                ]}
              >
                {settings.showCaptions && (
                  <Icon name="check" size={17} color={colors.card} />
                )}
              </View>
              <Text>Show captions</Text>
            </Pressable>
            <Text variant="small" style={styles.explanation}>
              A minute of quiet between lines. Quiet turns off voice and
              captions.
            </Text>
          </View>
          <View style={styles.guide}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="How to do this activity"
              accessibilityState={{ expanded: guideOpen }}
              aria-expanded={guideOpen}
              onPress={() => setGuideOpen((value) => !value)}
              style={styles.guideSummary}
            >
              <Text style={[styles.heading, { flex: 1 }]}>
                How to do this activity
              </Text>
              <View
                style={{
                  transform: [{ rotate: guideOpen ? "180deg" : "0deg" }],
                }}
              >
                <SessionSymbol name="down" size={17} />
              </View>
            </Pressable>
            {guideOpen && (
              <View style={styles.guideContent}>
                <Text variant="small">{activity.materials}</Text>
                {activity.steps.map((step, index) => (
                  <Text key={index}>
                    {index + 1}. {step}
                  </Text>
                ))}
                {activity.guide && (
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={activity.guide.label}
                    onPress={() => {
                      setLinkError(false);
                      void Linking.openURL(activity.guide!.url).catch(() =>
                        setLinkError(true),
                      );
                    }}
                    style={styles.guideLink}
                  >
                    <Text style={{ textDecorationLine: "underline" }}>
                      {activity.guide.label} ↗
                    </Text>
                  </Pressable>
                )}
                {linkError && (
                  <Text variant="small" accessibilityRole="alert">
                    The guide couldn’t open. You can still follow the steps
                    above.
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    minWidth: 0,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 21,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  summaryLabel: { flex: 1, fontSize: 16, lineHeight: 23, fontWeight: "600" },
  preferences: { paddingHorizontal: 14, paddingBottom: 4 },
  group: {
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingTop: 12,
    paddingBottom: 15,
  },
  groupHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },
  heading: { fontSize: 16, lineHeight: 23, fontWeight: "600" },
  extend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 44,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 13,
    borderColor: "#A6B191",
    backgroundColor: colors.card,
  },
  extendLabel: { fontSize: 14, lineHeight: 19, fontWeight: "600" },
  choices: { flexDirection: "row", gap: 5 },
  choice: {
    flex: 1,
    minWidth: 0,
    minHeight: 57,
    paddingVertical: 5,
    paddingHorizontal: 2,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: colors.card,
  },
  selected: {
    backgroundColor: colors.sage,
    borderColor: colors.text,
    boxShadow: "inset 0px 0px 0px 1px #35452F",
  },
  choiceLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "500",
    textAlign: "center",
  },
  notice: { marginTop: 8 },
  captionOptions: { paddingBottom: 14 },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.text,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
  },
  checked: { backgroundColor: colors.primary },
  explanation: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  guide: { borderTopWidth: 1, borderColor: colors.border },
  guideSummary: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },
  guideContent: { gap: 12, paddingBottom: 16 },
  guideLink: { minHeight: 44, justifyContent: "center" },
});
