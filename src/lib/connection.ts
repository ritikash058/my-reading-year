import { createClient } from '@supabase/supabase-js'
import { config } from './config'

export const isBookServiceConfigured = Boolean(config.supabaseUrl && config.supabaseKey);
const supabase = isBookServiceConfigured ? createClient(config.supabaseUrl, config.supabaseKey) : null
export default supabase