"use client"

// The last screen: the layout itself has failed, so nothing of the site may be asked for here, not even its styles.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const button = { font: "600 1rem system-ui", minHeight: 48, padding: "0 1.25rem", borderRadius: 10, border: 0, cursor: "pointer" }
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", gap: 20, padding: 24, background: "#f5f4ed", color: "#141413", font: "1.0625rem/1.6 Georgia, serif" }}>
        <title>This page could not be shown</title>
        <h1 data-block="gbx5y" style={{ margin: 0, fontSize: "2rem", fontWeight: 500, lineHeight: 1.15 }}>This page could not be shown</h1>
        <p data-block="noj42" style={{ margin: 0, maxWidth: "30rem" }}>Something went wrong on our side. The rest of the guide works.</p>
        <p data-block="apd5o" style={{ margin: 0, display: "flex", gap: 12 }}>
          <button onClick={() => reset()} style={{ ...button, background: "#c81e36", color: "#fff" }}>Try again</button>
          <a href="/" style={{ ...button, display: "grid", placeContent: "center", color: "inherit", background: "#eae8dd", textDecoration: "none" }}>To the guide</a>
        </p>
      </body>
    </html>
  )
}
