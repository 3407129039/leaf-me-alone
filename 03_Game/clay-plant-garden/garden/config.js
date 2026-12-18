/* The shared garden.
 *
 * Fill these two in once, from your Supabase project:
 *   Supabase dashboard -> Project Settings -> Data API
 *     url  = Project URL          e.g. https://abcdefghijkl.supabase.co
 *     key  = anon / public key    a long string beginning eyJ...
 *
 * The anon key is meant to sit in a web page. It is not a password: what it may
 * do is decided by the table's policies, which supabase/schema.sql sets up so
 * that a visitor can add a plant and read the garden, and nothing else.
 * Never put the service_role key here. That one is a password.
 *
 * Left empty, the game runs exactly as it always has, and plants a visitor
 * grows are kept in their own browser only.
 */
window.GARDEN_CLOUD = {
  url: '',
  key: '',

  show: 24,      // how many of the most recent plants to grow when the garden opens
  ask_name: true // ask a visitor for a name the first time they plant
};
