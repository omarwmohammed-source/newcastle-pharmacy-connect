import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  emailSettingsSchema,
  mergeEmailSettings,
  defaultEmailSettings,
} from "./email-settings-schema";
import { clearEmailSettingsCache } from "./email-settings-loader";

export interface EmailSettingsHistoryEntry {
  id: string;
  changed_at: string;
  changed_by: string | null;
  changed_by_email: string | null;
}

async function verifyStaff(context: {
  supabase: any;
  userId: string;
}) {
  const { data } = await context.supabase.rpc("is_staff", {
    _user_id: context.userId,
  });
  if (data !== true) throw new Error("Access denied");
}

export const getEmailSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await verifyStaff(context);

    const { data, error } = await context.supabase
      .from("email_settings")
      .select("settings")
      .eq("settings_key", "default")
      .single();

    if (error || !data) {
      return defaultEmailSettings;
    }

    return mergeEmailSettings(data.settings);
  });

export const getEmailSettingsHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<EmailSettingsHistoryEntry[]> => {
    await verifyStaff(context);

    const { data, error } = await context.supabase
      .from("email_settings_history")
      .select("id, changed_at, changed_by, changed_by_email")
      .eq("settings_key", "default")
      .order("changed_at", { ascending: false })
      .limit(20);

    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const updateEmailSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => emailSettingsSchema.parse(input))
  .handler(async ({ data, context }) => {
    await verifyStaff(context);

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const { error } = await supabaseAdmin
      .from("email_settings")
      .upsert(
        { settings_key: "default", settings: data },
        { onConflict: "settings_key" },
      );

    if (error) throw new Error(error.message);

    const rawEmail = (context.claims as Record<string, unknown> | undefined)?.["email"];
    const changedByEmail = typeof rawEmail === "string" ? rawEmail : null;
    const { error: historyError } = await context.supabase
      .from("email_settings_history")
      .insert({
        settings_key: "default",
        settings: data,
        changed_by: context.userId,
        changed_by_email: changedByEmail,
      });

    if (historyError) {
      console.error("[email-settings] failed to record change history", historyError);
    }

    clearEmailSettingsCache();
    return { ok: true as const };
  });
