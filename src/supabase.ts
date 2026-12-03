import { createClient } from '@supabase/supabase-js';

// URL wajib tanpa '/rest/v1/' di akhir
const supabaseUrl = 'https://infcmdklpfmmfxjysobs.supabase.co';
const supabaseKey = 'sb_publishable_iE6DNyxCryt25UG7VWGdZw_EvPZQtXv';

export const supabase = createClient(supabaseUrl, supabaseKey);