import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import {
  FOLLOW_UP_MINUTES,
  REMINDER_MESSAGES,
  isValidTimeZone,
  localClock,
  parseReminderTime,
} from "@/lib/reminder-schedule";

type SubRow = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  reminder_sent_on: string | null;
  reminder_missed_sent_on: string | null;
};

// Called every minute by the scheduler: tracks delivery per device so one device
// failing never blocks retries or marks another device as done.
export const Route = createFileRoute("/api/public/jobs/reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const customSecret = process.env["REMINDER_CRON_SECRET"];
        const token = /^Bearer ([^\s,]+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
        if (!(customSecret && token === customSecret)) {
          const authFailure = await authenticateCronRequest(request);
          if (authFailure) return authFailure;
        }

        const { getExternalAdmin } = await import("@/lib/external-admin.server");
        const supabaseAdmin = getExternalAdmin();
        const { sendPush } = await import("@/lib/push.server");

        const { data: settings, error } = await supabaseAdmin
          .from("app_settings")
          .select("user_id,reminder_time,reminder_timezone")
          .not("reminder_time", "is", null);
        if (error) return Response.json({ error: "settings unavailable" }, { status: 500 });

        const now = new Date();
        const due: { userId: string; action: "remind" | "missed"; dateKey: string }[] = [];
        for (const row of settings ?? []) {
          const target = parseReminderTime(row.reminder_time);
          if (target === null) continue;
          const tz = isValidTimeZone(row.reminder_timezone) ? row.reminder_timezone : "UTC";
          const { dateKey, minutes } = localClock(now, tz);
          const since = minutes - target;
          if (since >= 0 && since < FOLLOW_UP_MINUTES) {
            due.push({ userId: row.user_id, action: "remind", dateKey });
          } else if (since >= FOLLOW_UP_MINUTES) {
            due.push({ userId: row.user_id, action: "missed", dateKey });
          }
        }
        if (!due.length) return Response.json({ sent: 0 });

        const userIds = due.map((d) => d.userId);
        const dateKeys = [...new Set(due.map((d) => d.dateKey))];

        const { data: entries } = await supabaseAdmin
          .from("journal_entries")
          .select("user_id,entry_date,content")
          .in("user_id", userIds)
          .in("entry_date", dateKeys);
        const wrote = new Set(
          (entries ?? []).filter((e) => e.content.trim()).map((e) => `${e.user_id}|${e.entry_date}`),
        );

        const subsTable = supabaseAdmin.from("push_subscriptions") as unknown as {
          select: (cols: string) => { in: (col: string, vals: string[]) => Promise<{ data: SubRow[] | null }> };
          update: (vals: Record<string, string>) => { eq: (col: string, val: string) => Promise<unknown> };
          delete: () => { eq: (col: string, val: string) => Promise<unknown> };
        };
        const { data: subs } = await subsTable
          .select("id,user_id,endpoint,p256dh,auth,reminder_sent_on,reminder_missed_sent_on")
          .in("user_id", userIds);

        let sent = 0;
        for (const item of due) {
          if (item.action === "missed" && wrote.has(`${item.userId}|${item.dateKey}`)) continue;
          const col = item.action === "remind" ? "reminder_sent_on" : "reminder_missed_sent_on";
          const message = REMINDER_MESSAGES[item.action];
          const targets = (subs ?? []).filter(
            (s) => s.user_id === item.userId && s[col] !== item.dateKey,
          );
          for (const sub of targets) {
            const result = await sendPush(sub, { ...message, url: "/" });
            if (result === "sent") {
              sent++;
              await subsTable.update({ [col]: item.dateKey }).eq("id", sub.id);
            } else if (result === "gone") {
              await subsTable.delete().eq("id", sub.id);
            }
          }
        }
        return Response.json({ sent });
      },
    },
  },
});
