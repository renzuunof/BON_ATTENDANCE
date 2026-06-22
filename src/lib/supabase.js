import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://eukvocfqtcytqlaanuua.supabase.co";
const supabaseKey = "sb_publishable_Y6IqkkWy3LcvnxmG2dZMHQ_mAsi1wbv";

export const supabase = createClient(supabaseUrl, supabaseKey);
