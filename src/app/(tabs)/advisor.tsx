import { router } from "expo-router";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function AdvisorScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>KuSaver AI</Text>
      <Text style={styles.subtitle}>Ask your personal financial advisor.</Text>

      <TextInput
        style={styles.questionBox}
        placeholder="Example: Is my budget okay?"
        placeholderTextColor="#94A3B8"
        multiline
      />

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Ask AI</Text>
      </TouchableOpacity>

      <View style={styles.answerBox}>
        <Text style={styles.answerTitle}>AI Preview</Text>
        <Text style={styles.answerText}>
          Based on your income and expenses, KuSaver AI will suggest what to reduce, how much to save, and warn you when spending is too high.
        </Text>
      </View>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.link}>Go back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", padding: 24, justifyContent: "center" },
  title: { fontSize: 32, fontWeight: "900", color: "#0F172A" },
  subtitle: { color: "#64748B", marginTop: 8, marginBottom: 24 },
  questionBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    height: 120,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    textAlignVertical: "top",
  },
  button: { backgroundColor: "#22C55E", padding: 16, borderRadius: 14, alignItems: "center", marginTop: 16 },
  buttonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  answerBox: { backgroundColor: "#DCFCE7", padding: 18, borderRadius: 18, marginTop: 24 },
  answerTitle: { color: "#166534", fontWeight: "900", fontSize: 18, marginBottom: 6 },
  answerText: { color: "#166534", lineHeight: 22 },
  link: { textAlign: "center", marginTop: 20, color: "#16A34A", fontWeight: "700" },
});