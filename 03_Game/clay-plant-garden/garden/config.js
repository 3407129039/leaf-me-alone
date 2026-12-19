/* The shared garden.
 *
 * Fill these two in once, from your Supabase project:
 *   url  Project Settings -> Integrations -> Data API, the API URL
 *        e.g. https://abcdefghijkl.supabase.co
 *   key  Project Settings -> API Keys, the publishable key
 *        it begins sb_publishable_ (an older project's legacy anon key, beginning
 *        eyJ, works too: both act as the anon role)
 *
 * That key is meant to sit in a web page. It is not a password: what it may do is
 * decided by the table's policies and grants, which supabase/schema.sql sets up so
 * that a visitor can add a plant and read the garden, and nothing else.
 * Never put a secret key here (sb_secret_, or the legacy service_role). Those are
 * passwords.
 *
 * Left empty, the game runs exactly as it always has, and plants a visitor
 * grows are kept in their own browser only.
 */
window.GARDEN_CLOUD = {
  url: 'https://fyxljfypvvgnhkhiarur.supabase.co/rest/v1/',
  key: 'sb_publishable_WSlh4N5KcdHjSl8QZLBT6A_b5RnCFIZ',

  show: 24,      // how many of the most recent plants to grow when the garden opens
  ask_name: true // ask a visitor for a name the first time they plant
};
