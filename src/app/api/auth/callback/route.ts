export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // Check if user has a profile, if not create one
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .single();
        
        if (!profile) {
          // Create organization and profile
          const { data: org } = await supabase
            .from("organizations")
            .insert({ name: `${user.email?.split("@")[0]}'s Company` })
            .select()
            .single();
          
          if (org) {
            await supabase.from("profiles").insert({
              id: user.id,
              organization_id: org.id,
              email: user.email,
              full_name: user.user_metadata?.full_name || "",
              role: "owner",
            });

            // Create default warehouse
            await supabase.from("warehouses").insert({
              organization_id: org.id,
              name: "Main Warehouse",
              code: "MAIN",
            });
          }
        }
      }
      
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_error`);
};
