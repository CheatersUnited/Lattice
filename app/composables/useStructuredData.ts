export function useStructuredData(create: () => Record<string, unknown>) {
  useHead({
    script: [
      {
        key: "structured-data",
        type: "application/ld+json",
        innerHTML: () => JSON.stringify({ "@context": "https://schema.org", ...create() }).replace(/</g, "\\u003c"),
      },
    ],
  });
}
