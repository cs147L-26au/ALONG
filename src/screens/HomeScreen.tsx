import { useRouter } from "expo-router";
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Button, Icon, Page, Text } from "../components/ui";
import { useAlong } from "../state/AlongProvider";
import {
  companionAssets,
  navigationAssets,
  sceneAssets,
  type CompanionId,
} from "../theme/assets";
import { colors, shared } from "../theme/theme";

const companions: CompanionId[] = ["sleepy", "rabbit", "tabby"];
export default function HomeScreen() {
  const router = useRouter();
  const { profile, selectCompanion, beginDiscovery, storageError } = useAlong();
  const current = companions.indexOf(profile.companion);
  const choose = (offset: number) =>
    selectCompanion(
      companions[(current + offset + companions.length) % companions.length],
    );
  return (
    <Page>
      <View style={[shared.row, { justifyContent: "space-between" }]}>
        <View style={shared.row}>
          <Image source={navigationAssets.logo} style={styles.logo} />
          <Text style={styles.brand}>ALONG</Text>
        </View>
        <View
          accessible
          accessibilityLabel={`${profile.familiarity} total familiarity`}
          style={styles.score}
        >
          <Icon name="paw" size={21} />
          <Text style={{ fontWeight: "600" }}>{profile.familiarity}</Text>
        </View>
      </View>
      <Text variant="title" accessibilityRole="header">
        What would you like to do today?
      </Text>
      <View style={styles.sceneCard}>
        <ImageBackground
          source={sceneAssets.window}
          style={styles.scene}
          imageStyle={styles.sceneImage}
        >
          <View style={styles.sample}>
            <Text variant="small">Sample room</Text>
          </View>
          <View style={styles.group}>
            {companions.map((id, index) => (
              <Pressable
                key={id}
                onPress={() => selectCompanion(id)}
                accessibilityRole="button"
                accessibilityLabel={`Choose ${companionAssets[id].name} as your companion`}
                accessibilityState={{ selected: profile.companion === id }}
                style={[
                  styles.pet,
                  {
                    left: `${index * 31}%`,
                    bottom: profile.companion === id ? 10 : 56,
                    zIndex: profile.companion === id ? 2 : 1,
                  },
                ]}
              >
                <Image
                  source={companionAssets[id].body}
                  style={[
                    styles.petArt,
                    profile.companion !== id && styles.backgroundPet,
                  ]}
                />
              </Pressable>
            ))}
          </View>
        </ImageBackground>
        <View style={styles.companionControl}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous companion"
            onPress={() => choose(-1)}
            style={styles.arrow}
          >
            <View style={{ transform: [{ rotate: "180deg" }] }}>
              <Icon name="chevron" />
            </View>
          </Pressable>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text variant="small">Choose your companion</Text>
            <Text style={{ fontWeight: "600" }}>
              {companionAssets[profile.companion].name}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next companion"
            onPress={() => choose(1)}
            style={styles.arrow}
          >
            <Icon name="chevron" />
          </Pressable>
        </View>
      </View>
      <Button
        label="Choose activities"
        icon={
          <Image
            source={companionAssets[profile.companion].activities}
            style={styles.actionArt}
          />
        }
        onPress={() => {
          beginDiscovery();
          router.push("/discover");
        }}
        style={{ minHeight: 74 }}
      />
      <View style={shared.row}>
        <Button
          label="Library"
          secondary
          icon={<Icon name="library" />}
          onPress={() => router.push("/discover/library")}
          style={{ flex: 1 }}
        />
        <Button
          label="History"
          secondary
          icon={<Icon name="history" />}
          onPress={() => router.push("/discover/history")}
          style={{ flex: 1 }}
        />
      </View>
      {storageError && (
        <Text accessibilityRole="alert" variant="small">
          {storageError}
        </Text>
      )}
    </Page>
  );
}
const styles = StyleSheet.create({
  logo: { width: 46, height: 46, resizeMode: "contain" },
  brand: { fontFamily: "Lora", fontSize: 29, lineHeight: 38 },
  score: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.sage,
  },
  sceneCard: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    backgroundColor: colors.card,
  },
  scene: { height: 300 },
  sceneImage: { resizeMode: "cover" },
  sample: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.card,
    borderRadius: 12,
  },
  group: { position: "absolute", inset: 0 },
  pet: {
    position: "absolute",
    width: "38%",
    height: 220,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  petArt: { width: "100%", height: 205, resizeMode: "contain" },
  backgroundPet: { height: 145 },
  companionControl: { flexDirection: "row", alignItems: "center", padding: 5 },
  arrow: {
    height: 52,
    width: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  actionArt: { width: 44, height: 44, resizeMode: "contain" },
});
