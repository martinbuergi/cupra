"use client";

// Replaces Next's bare "This page couldn't load": shows what failed (the mock is a prototype,
// so the message helps more than it hides) and a way back into the app.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: 24, color: "#15181e" }}>
        <h1 style={{ fontSize: 20 }}>Something went wrong</h1>
        <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, background: "#f3f3f3", padding: 12 }}>
          {error.name}: {error.message}
          {error.stack ? `\n\n${error.stack.split("\n").slice(0, 6).join("\n")}` : ""}
        </pre>
        <p style={{ fontSize: 12 }}>{window.location.href}</p>
        <button onClick={() => reset()}>Try again</button>{" "}
        {/* a full load on purpose: the client router is what failed */}
        {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
        <button onClick={() => window.location.assign("/tribe")}>Back to Tribe</button>
      </body>
    </html>
  );
}
