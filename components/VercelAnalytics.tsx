import Script from "next/script";

// Vercel Web Analytics without an extra npm package.
// The script is served by Vercel at /_vercel/insights/script.js once
// Web Analytics is enabled for the project. It counts page views,
// including client-side navigations, and sets no cookies.
// Custom events (for example a "Book a call" click) can be sent later with
// window.va?.("event", { name: "book_call" }).
export function VercelAnalytics() {
  return (
    <>
      <Script id="vercel-analytics-queue" strategy="afterInteractive">
        {`window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`}
      </Script>
      <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
    </>
  );
}
