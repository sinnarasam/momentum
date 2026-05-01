"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { PersonaSchema } from "@/lib/schemas/persona";
import { AnswerSchema, QuestionStageSchema } from "@/lib/schemas/question";
import {
  ensureAnonToken,
  getAnonToken,
  clearAnonToken,
} from "@/lib/session/anon";
import { JOBS } from "@/data/jobs";
import { topJobs } from "@/lib/recommend/score";
import { explainRecommendations } from "@/lib/recommend/explain";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Recommendation } from "@/lib/schemas/result";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

export async function createSession(
  personaInput: string,
): Promise<{ session_id: string }> {
  const persona = PersonaSchema.parse(personaInput);
  const token = await ensureAnonToken();
  const admin = adminClient();
  const { data, error } = await admin
    .from("quiz_session")
    .insert({ anon_token: token, persona })
    .select("id")
    .single();
  if (error) throw new Error(`createSession: ${error.message}`);
  return { session_id: data.id };
}

const SubmitAnswersInput = z.object({
  session_id: z.string().uuid(),
  stage: QuestionStageSchema,
  answers: z.array(AnswerSchema).min(1),
});

export async function submitAnswers(
  input: z.infer<typeof SubmitAnswersInput>,
) {
  const { session_id, stage, answers } = SubmitAnswersInput.parse(input);
  const token = await getAnonToken();
  const admin = adminClient();

  // Ownership check: anon_token match for guest sessions, otherwise rely on
  // attachToUser having migrated the session to a user_id.
  const { data: sess, error: sErr } = await admin
    .from("quiz_session")
    .select("id, anon_token, user_id, persona")
    .eq("id", session_id)
    .single();
  if (sErr || !sess) throw new Error("session not found");
  if (sess.anon_token && sess.anon_token !== token) {
    throw new Error("session does not belong to this client");
  }

  const rows = answers.map((a) => ({
    session_id,
    question_id: a.question_id,
    option_id: a.option_id,
    stage,
  }));
  const { error } = await admin.from("quiz_answer").insert(rows);
  if (error) throw new Error(`submitAnswers: ${error.message}`);
  return { ok: true };
}

export async function generateResult(
  session_id: string,
  stage: 1 | 2 | 3,
): Promise<{ recommendations: Recommendation[] }> {
  const token = await getAnonToken();
  const admin = adminClient();

  const { data: sess, error: sErr } = await admin
    .from("quiz_session")
    .select("id, anon_token, persona")
    .eq("id", session_id)
    .single();
  if (sErr || !sess) throw new Error("session not found");
  if (sess.anon_token && sess.anon_token !== token) {
    throw new Error("session does not belong to this client");
  }

  // All answers up to and including this stage feed into scoring.
  const { data: answers, error: aErr } = await admin
    .from("quiz_answer")
    .select("question_id, option_id, stage")
    .eq("session_id", session_id)
    .lte("stage", stage);
  if (aErr) throw new Error(`generateResult.answers: ${aErr.message}`);

  const flatAnswers = (answers ?? []).map((a) => ({
    question_id: a.question_id,
    option_id: a.option_id,
  }));

  const scored = topJobs(flatAnswers, JOBS, 5);

  const recommendations = await explainRecommendations(
    scored,
    flatAnswers,
    sess.persona as "A" | "B" | "C",
  );

  const { error: rErr } = await admin
    .from("result")
    .insert({ session_id, stage, recommendations });
  if (rErr) throw new Error(`generateResult.save: ${rErr.message}`);

  return { recommendations };
}

/**
 * Migrates an anonymous quiz_session to the current authenticated user.
 * Requires Supabase Auth to be configured (Plan 3) — until then this throws
 * "not authenticated" because supa.auth.getUser() returns null.
 */
export async function attachToUser(session_id: string) {
  const token = await getAnonToken();
  if (!token) throw new Error("no anon token");

  const supa = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supa.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const admin = adminClient();
  const { data: sess, error: sErr } = await admin
    .from("quiz_session")
    .select("id, anon_token, persona")
    .eq("id", session_id)
    .single();
  if (sErr || !sess) throw new Error("session not found");
  if (sess.anon_token !== token) throw new Error("token mismatch");

  await admin.from("profile").upsert({
    user_id: user.id,
    persona: sess.persona,
    updated_at: new Date().toISOString(),
  });

  const { error } = await admin
    .from("quiz_session")
    .update({ user_id: user.id, anon_token: null })
    .eq("id", session_id);
  if (error) throw new Error(`attachToUser: ${error.message}`);

  await clearAnonToken();
  return { ok: true };
}
