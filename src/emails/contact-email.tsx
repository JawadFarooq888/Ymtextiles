import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";

/** A message from the contact form, sent to the shop. Replying goes to the visitor. */
export function ContactEmail({
  name,
  email,
  message,
}: {
  name: string;
  email: string;
  message: string;
}) {
  return (
    <Html lang="en-GB">
      <Head />
      <Preview>New website message from {name}</Preview>
      <Body style={{ backgroundColor: "#FBFCFE", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: 24 }}>
          <Heading style={{ color: "#1E293B", fontSize: 20 }}>New website message</Heading>
          <Text style={{ color: "#334155" }}>
            From: {name} ({email})
          </Text>
          <Text style={{ color: "#334155", whiteSpace: "pre-wrap" }}>{message}</Text>
        </Container>
      </Body>
    </Html>
  );
}
