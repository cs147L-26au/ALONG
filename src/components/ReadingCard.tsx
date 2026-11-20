import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { loadPoem, type Poem } from "../services/poetry";
import { colors, shared } from "../theme/theme";
import { Button, Icon, Text } from "./ui";

type ReadingState =
  | { status: "closed" | "loading" | "error" }
  | { status: "ready"; poem: Poem };

export function ReadingCard() {
  const [state, setState] = useState<ReadingState>({ status: "closed" });
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function openPoem() {
    if (request.current) {
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setState({ status: "loading" });
    try {
      const poem = await loadPoem(controller.signal);
      if (!controller.signal.aborted) {
        setState({ status: "ready", poem });
      }
    } catch {
      if (!controller.signal.aborted) {
        setState({ status: "error" });
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
      }
    }
  }

  function closePoem() {
    request.current?.abort();
    request.current = null;
    setState({ status: "closed" });
  }

  if (state.status === "closed") {
    return (
      <Button
        secondary
        label="Find something to read"
        onPress={openPoem}
        icon={<Icon name="library" size={20} />}
      />
    );
  }

  return (
    <View style={[shared.card, styles.content]}>
      {state.status === "loading" && (
        <View style={shared.row}>
          <ActivityIndicator color={colors.primary} />
          <Text accessibilityLiveRegion="polite">Finding a poem…</Text>
        </View>
      )}
      {state.status === "error" && (
        <>
          <Text accessibilityLiveRegion="polite">
            The poem couldn’t load. You can try again or bring your own reading.
          </Text>
          <Button secondary label="Try again" onPress={openPoem} />
        </>
      )}
      {state.status === "ready" && (
        <>
          <Text variant="heading" accessibilityRole="header">
            {state.poem.title}
          </Text>
          <Text variant="small">By {state.poem.author}</Text>
          <Text>{state.poem.lines.join("\n")}</Text>
          <Text variant="small">From PoetryDB</Text>
        </>
      )}
      <Button
        secondary
        label={state.status === "loading" ? "Cancel" : "Close reading"}
        onPress={closePoem}
      />
    </View>
  );
}

export default ReadingCard;

const styles = StyleSheet.create({
  content: { gap: 12 },
});
