"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function sairAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/?saiu=1")
}