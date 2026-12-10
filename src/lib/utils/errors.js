export function toFriendlyMessage(err, fallback = "We couldn't complete that request. Please try again.") {
  if (process.env.NODE_ENV === "development") console.error("[Internal Error]", err);
  return fallback;
}
