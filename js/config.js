// Where accounts, online saves and co-op live. Both values are public by design: every table has its own protection.
// Only the project URL and the PUBLISHABLE key ever go here. Never a secret or service_role key.
// While url is empty, or on a site that is not listed, the game hides everything online and plays exactly as before.
export const CLOUD = { url: '', key: '', sites: ['dilantics.github.io', 'localhost', '127.0.0.1'] };
