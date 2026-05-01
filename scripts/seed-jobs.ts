import { createClient } from "@supabase/supabase-js";
import { JOBS } from "../src/data/jobs";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("SUPABASE env vars missing. Check .env.local");
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  console.log(`Seeding ${JOBS.length} jobs...`);

  const rows = JOBS.map((j) => ({
    slug: j.slug,
    name_ko: j.name_ko,
    category: j.category,
    summary_ko: j.summary_ko,
    next_steps_ko: j.next_steps_ko,
    score_weights: j.score_weights,
  }));

  const { error, count } = await admin
    .from("job")
    .upsert(rows, { onConflict: "slug", count: "exact" });

  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log(`OK upserted ${count} rows`);
}

main();
