export default function ContactSocialIcon({ platform }) {
  if (platform === "instagram") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>;
  }
  if (platform === "facebook") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.5V10H7v3h2.6v8h3.9Z" />
    </svg>;
  }
  if (platform === "youtube") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
      <path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12s0 3.7.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12s0-3.7-.5-5.8Z" />
      <path fill="#f5f2ec" d="M9.8 8.5v7l5.7-3.5-5.7-3.5Z" />
    </svg>;
  }
  if (platform === "tiktok") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.6 6.2a5.5 5.5 0 0 1-3.3-2.7V3h-3.5v12.7a2.1 2.1 0 1 1-2.1-2.1c.4 0 .7.1 1 .3v-3.6a5.6 5.6 0 1 0 4.6 5.5V9.1a8.6 8.6 0 0 0 5.1 1.7V7.4a5.5 5.5 0 0 1-1.8-.5Z" />
    </svg>;
  }
  if (platform === "threads") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 9c-.6-3.2-2.9-5.2-6.8-5.2-4.7 0-7.2 3.1-7.2 8.2 0 5.1 2.4 8.2 7.1 8.2 3.8 0 6-1.8 6-4.9 0-2.6-1.5-4-4.2-4-2.1 0-3.3.9-3.3 2.3 0 1 .8 1.7 1.9 1.7 1.5 0 2.4-1.1 2.4-2.7 0-2-1.1-3.1-2.9-3.1" />
    </svg>;
  }
  return null;
}
