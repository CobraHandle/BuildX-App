import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type ChatRole = "user" | "assistant";
type ChatMessage = { id: string; role: ChatRole; content: string };

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

const suggestions = [
  "Explain a JavaScript function",
  "Build a responsive navigation bar",
  "Find the bug in my code",
];

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const canSend = useMemo(
    () => draft.trim().length > 0 && !sending,
    [draft, sending]
  );

  async function sendMessage(text = draft) {
    const content = text.trim();
    if (!content || sending) return;

    if (!API_URL) {
      setError("The BuildX backend URL has not been configured yet. Add EXPO_PUBLIC_API_URL to your app environment.");
      return;
    }

    const userMessage: ChatMessage = {
      id: String(Date.now()),
      role: "user",
      content,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setSending(true);

    try {
      const response = await fetch(API_URL + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content: messageContent }) => ({
            role,
            content: messageContent,
          })),
        }),
      });

      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error || "BuildX could not complete that request.");
      }
      if (!data.message) {
        throw new Error("The AI service returned an empty response.");
      }

      setMessages((current) => [
        ...current,
        { id: String(Date.now() + 1), role: "assistant", content: data.message! },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "A network error occurred.";
      setError(message);
    } finally {
      setSending(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  function startNewChat() {
    setMessages([]);
    setError("");
    setDraft("");
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>B</Text>
            </View>
            <View>
              <Text style={styles.brand}>BuildX</Text>
              <Text style={styles.subtitle}>AI DEVELOPMENT ASSISTANT</Text>
            </View>
          </View>
          <Pressable onPress={startNewChat} style={styles.newChatButton}>
            <Text style={styles.newChatText}>＋ New</Text>
          </Pressable>
        </View>

        <View style={styles.statusLine}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>BuildX AI workspace</Text>
          <Text style={styles.modelText}>QWEN CODER</Text>
        </View>

        {!API_URL ? (
          <View style={styles.setupState}>
            <View style={styles.heroMark}>
              <Text style={styles.heroMarkText}>B</Text>
            </View>
            <Text style={styles.eyebrow}>BUILDX AI</Text>
            <Text style={styles.heading}>Your AI is{"\n"}getting ready.</Text>
            <Text style={styles.description}>
              The BuildX workspace is online. We're preparing the AI backend
              connection so you can start chatting with your coding assistant.
            </Text>
            <View style={styles.setupNotice}>
              <View style={styles.setupDot} />
              <Text style={styles.setupNoticeText}>AI CONNECTION NOT CONFIGURED</Text>
            </View>
            <Text style={styles.setupFootnote}>
              Your chats will be available here once the BuildX AI service is connected.
            </Text>
          </View>
        ) : messages.length === 0 ? (
          <View style={styles.welcome}>
            <View style={styles.heroMark}>
              <Text style={styles.heroMarkText}>B</Text>
            </View>
            <Text style={styles.eyebrow}>YOUR AI CODING PARTNER</Text>
            <Text style={styles.heading}>What are we{"\n"}building today?</Text>
            <Text style={styles.description}>
              Ask questions, generate code, understand errors, and work through
              your next development idea.
            </Text>
            <View style={styles.suggestionList}>
              {suggestions.map((suggestion) => (
                <Pressable
                  key={suggestion}
                  style={styles.suggestion}
                  onPress={() => sendMessage(suggestion)}
                >
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                  <Text style={styles.suggestionArrow}>↗</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            style={styles.messageList}
            contentContainerStyle={styles.messageContent}
            data={messages}
            keyExtractor={(item) => item.id}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.messageRow,
                  item.role === "user" ? styles.userRow : styles.assistantRow,
                ]}
              >
                {item.role === "assistant" ? (
                  <View style={styles.smallLogo}>
                    <Text style={styles.smallLogoText}>B</Text>
                  </View>
                ) : null}
                <View
                  style={[
                    styles.bubble,
                    item.role === "user" ? styles.userBubble : styles.assistantBubble,
                  ]}
                >
                  <Text style={styles.messageText}>{item.content}</Text>
                </View>
              </View>
            )}
            ListFooterComponent={
              sending ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#A78BFA" size="small" />
                  <Text style={styles.loadingText}>BuildX is thinking...</Text>
                </View>
              ) : undefined
            }
          />
        )}

        {API_URL && error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {API_URL ? (
        <View style={styles.composerArea}>
          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Message BuildX..."
              placeholderTextColor="#777181"
              multiline
              maxLength={12000}
              editable={!sending}
              style={styles.input}
              returnKeyType="default"
              accessibilityLabel="Message BuildX AI"
            />
            <Pressable
              onPress={() => sendMessage()}
              disabled={!canSend}
              style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
              accessibilityRole="button"
              accessibilityLabel="Send message"
            >
              <Text style={styles.sendButtonText}>↑</Text>
            </Pressable>
          </View>
          <Text style={styles.disclaimer}>
            BuildX can make mistakes. Review generated code before using it.
          </Text>
        </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0D0B12" },
  keyboard: { flex: 1 },
  header: {
    paddingTop: Platform.OS === "android" ? 42 : 58,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#211B2B",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#2A1C45",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#62419B",
  },
  logoText: { color: "#C4A7FF", fontSize: 25, fontWeight: "900" },
  brand: { color: "#FFFFFF", fontSize: 21, fontWeight: "800", letterSpacing: 0.2 },
  subtitle: { color: "#9B8BB5", fontSize: 8, letterSpacing: 1.5, marginTop: 2 },
  newChatButton: {
    borderWidth: 1,
    borderColor: "#45335F",
    backgroundColor: "#1A1425",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
  },
  newChatText: { color: "#D6C5F5", fontSize: 12, fontWeight: "700" },
  statusLine: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 13,
    gap: 8,
  },
  statusDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: "#9B7AE8" },
  statusText: { color: "#B6AFC2", fontSize: 11, flex: 1 },
  modelText: { color: "#8E7AAE", fontSize: 9, letterSpacing: 1.1 },
  welcome: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingBottom: 24,
  },
  heroMark: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: "#211632",
    borderWidth: 1,
    borderColor: "#65469B",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  heroMarkText: { color: "#C5A8FF", fontSize: 34, fontWeight: "900" },
  eyebrow: { color: "#A78BFA", fontSize: 10, fontWeight: "800", letterSpacing: 2 },
  heading: {
    color: "#FFFFFF",
    fontSize: 36,
    lineHeight: 42,
    fontWeight: "800",
    marginTop: 12,
    letterSpacing: -1.1,
  },
  description: {
    color: "#A9A2B4",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 13,
    maxWidth: 330,
  },
  suggestionList: { gap: 9, marginTop: 28 },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderWidth: 1,
    borderColor: "#30263F",
    borderRadius: 13,
    backgroundColor: "#171320",
  },
  suggestionText: { color: "#D7D0E1", fontSize: 12, flex: 1 },
  suggestionArrow: { color: "#A78BFA", fontSize: 17, marginLeft: 10 },
  setupState: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingBottom: 42,
  },
  setupNotice: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 26,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#49365F",
    backgroundColor: "#1B1525",
  },
  setupDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: "#A78BFA" },
  setupNoticeText: { color: "#C8B6E8", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  setupFootnote: {
    color: "#777080",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 17,
    maxWidth: 300,
  },
  messageList: { flex: 1 },
  messageContent: { paddingHorizontal: 16, paddingVertical: 18, gap: 17 },
  messageRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  userRow: { justifyContent: "flex-end" },
  assistantRow: { justifyContent: "flex-start" },
  smallLogo: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: "#2A1C45",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  smallLogoText: { color: "#C4A7FF", fontWeight: "900", fontSize: 16 },
  bubble: { maxWidth: "84%", padding: 13, borderRadius: 15 },
  userBubble: { backgroundColor: "#49306D", borderBottomRightRadius: 4 },
  assistantBubble: {
    backgroundColor: "#191522",
    borderWidth: 1,
    borderColor: "#30263F",
    borderBottomLeftRadius: 4,
  },
  messageText: { color: "#F1EDF7", fontSize: 14, lineHeight: 21 },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 9, paddingLeft: 35 },
  loadingText: { color: "#A99BBE", fontSize: 12 },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#351D2A",
    borderWidth: 1,
    borderColor: "#6B344C",
  },
  errorText: { color: "#FFC2D3", fontSize: 12, lineHeight: 17 },
  composerArea: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 20 : 13,
    borderTopWidth: 1,
    borderTopColor: "#211B2B",
    backgroundColor: "#100D16",
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#1A1622",
    borderWidth: 1,
    borderColor: "#3A2D4D",
    borderRadius: 17,
    paddingLeft: 14,
    paddingRight: 7,
    paddingVertical: 7,
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 20,
    maxHeight: 125,
    minHeight: 38,
    paddingTop: 9,
    paddingBottom: 8,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#8B5CF6",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  sendButtonDisabled: { opacity: 0.35 },
  sendButtonText: { color: "#FFFFFF", fontSize: 23, fontWeight: "700", marginTop: -2 },
  disclaimer: {
    color: "#716A7D",
    textAlign: "center",
    fontSize: 9,
    marginTop: 9,
  },
});