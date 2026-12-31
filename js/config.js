// The online parts of the game. All of these are public by design.
// relay: the address of relay/worker.js on Cloudflare, for playing together. url and key: the Supabase project for accounts and online saves,
// where only the project URL and the PUBLISHABLE key ever go. Never a secret or service_role key.
// Each part stays hidden while it is empty, or on a site that is not listed.
export const CLOUD = { relay: 'https://cloudwick-relay.cloudwick-game.workers.dev', url: 'https://pzvrugwigprpjqocszzf.supabase.co', key: 'sb_publishable_5d0dfLEDJ_PIG1RQEmoxrw_uw_M-IIf', sites: ['dilantics.github.io', 'localhost', '127.0.0.1'] };
