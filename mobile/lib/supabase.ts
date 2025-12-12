import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env'

const supabaseUrl = SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = SUPABASE_ANON_KEY || 'placeholder-key'

if (!SUPABASE_URL) {
  console.warn('⚠️ SUPABASE_URL not set. Using placeholder. Create .env file to configure.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})


