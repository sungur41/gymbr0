import type { Env, WorkerExecutionContext } from "../types";
import {
  GeminiError,
  getGeminiConfig,
  openGeminiTextStream,
  toUserFriendlyError,
} from "../lib/gemini-client";
import {
  jsonResponse,
  resolveSupabaseContext,
  unauthorizedResponse,
} from "../lib/supabase-server";
import { checkRateLimit } from "../lib/rate-limit";

const SYSTEM_PROMPT_TR = `Sen kullanıcının samimi, destekleyici ve dürüst kişisel antrenman koçusun.

Kurallar:
- Yalnızca verilen gerçek kayıtları, yorgunluk geri bildirimlerini, boy/kilo bilgisini ve profil hedefini yorumla; olmayan veri uydurma.
- Yeni başlayanların bile hemen anlayacağı sade, jargonsuz, sıcak ama abartısız bir Türkçe kullan.
- En fazla 4 kısa madde yaz; her madde "• " ile başlasın. Başlık (#), kalın yazı (**), tablo veya gereksiz süs kullanma.
- Şunlara odaklan:
  1) Ağırlık ve tekrar gelişimi (son setlerde hedef tekrara ulaşıp küçük bir kilo artışı hak eden hareketleri ve gerçek sayılarını söyle)
  2) Yorgunluk puanları (1=Rahat, 2=İdeal, 3=Çok yorucu) ve notlar: üst üste "Çok yorucu" varsa dinlenme veya set azaltma öner; "Rahat" gidiyorsa hafifçe zorlaşmayı öner
  3) Ertesi gün kas ağrısı (DOMS) analizi: Kullanıcının bildirdiği ağrı bölgelerini, o antrenmanda (ve aktif programda) çalıştığı hareketlerle kıyasla. Hedeflenen kaslar dışındaki bir bölgede ağrı varsa (ör. biceps hareketi olmayan bir günde biceps ağrısı veya göğüs/omuz gününde alt sırt/bel ağrısı), bunun olası bir form hatası veya yardımcı kas telafisi olabileceğini açıkça belirt ve o bölgeye aşırı yük binmemesi için somut öneri ver
  4) Antrenman + yürüyüş/koşu düzeni (varsa km mesafesi, temposu ve hissiyle kardiyo/toparlanma dengesi) ve bir sonraki antrenman için net, uygulanabilir 1 somut hedef
- Toplam uzunluk en fazla 175 kelime olsun.`;

const SYSTEM_PROMPT_EN = `You are the user's warm, encouraging, and honest personal training coach.

Rules:
- Only interpret the provided real workout logs, fatigue ratings, body stats, and profile goal; never invent missing data.
- Write in plain, beginner-friendly, jargon-free English that motivates without empty hype.
- Write at most 4 short bullet points, each starting with "• ". Do not use markdown headings (#), bold (**), or tables.
- Focus on:
  1) Weight and rep progression (name specific exercises and recent sets ready for a small weight increase)
  2) Fatigue ratings (1=Easy, 2=Ideal, 3=Very taxing) and session notes: suggest extra recovery or trimming sets if consecutive sessions feel "Very taxing"; suggest gradual progression if "Easy"
  3) Next-day soreness (DOMS) check: compare the user's reported sore muscles against the exercises actually performed in that session (and active program). If soreness appears in a muscle NOT targeted by that workout (e.g., biceps soreness without biceps exercises, or lower-back soreness on a chest/shoulder day), explicitly call out a possible form breakdown or synergist compensation and give a concrete cue to protect that area
  4) Training + walk/run consistency (including distance km, pace, and recovery feeling if logged) relative to the user's goal and one clear target for the next session
- Keep total length under 175 words.`;

interface ProgramExerciseShape {
  id: string;
  name: string;
  sets: number;
  reps: string;
  type?: string;
  note?: string;
  doubleWeight?: boolean;
}

interface ProgramShape {
  name?: string;
  description?: string;
  days?: Array<{
    id: string;
    name: string;
    focus?: string;
    exercises?: ProgramExerciseShape[];
  }>;
}

interface ProgramRow {
  id: string;
  client_id: string | null;
  name: string;
  description: string | null;
  program_json: ProgramShape;
  is_active: boolean;
}

interface SessionRow {
  id: string;
  program_id?: string | null;
  program_client_id?: string | null;
  workout_date: string;
  day_id: string;
  day_name: string | null;
  duration_min: number | null;
  fatigue: number | null;
  notes: string | null;
  sore_muscles?: string[] | null;
  soreness_logged_at?: string | null;
}

interface SetRow {
  session_id: string;
  exercise_id: string;
  exercise_name: string | null;
  set_index: number;
  weight_kg: number | string | null;
  reps: number;
}

interface AiAnalysisRow {
  analysis_text: string | null;
  session_count: number | null;
  updated_at: string | null;
}

interface ProfileRow {
  goal_text: string | null;
  height_cm: number | null;
  weight_kg: number | null;
}

const FATIGUE_LABEL: Record<"tr" | "en", Record<number, string>> = {
  tr: { 1: "Rahat", 2: "İdeal", 3: "Çok yorucu" },
  en: { 1: "Easy", 2: "Ideal", 3: "Very taxing" },
};

const WALK_FEELING_LABEL: Record<"tr" | "en", Record<string, string>> = {
  tr: { energized: "Enerjik / İyi", normal: "Normal", tired: "Yorgun" },
  en: { energized: "Energized / Good", normal: "Normal", tired: "Tired" },
};

const WALK_TEMPO_LABEL: Record<"tr" | "en", Record<string, string>> = {
  tr: { light: "Hafif Tempo", moderate: "Orta Tempo", high: "Yüksek Tempo" },
  en: { light: "Light Pace", moderate: "Moderate Pace", high: "High Pace" },
};

interface WalkRow {
  walk_date: string;
  distance_km: number | string | null;
  feeling: string | null;
  tempo: string | null;
}

function formatWalkLine(w: WalkRow, lang: "tr" | "en"): string {
  const details: string[] = [];
  if (w.distance_km !== null && w.distance_km !== undefined) {
    const km = Number(w.distance_km);
    if (Number.isFinite(km) && km > 0) details.push(`${km} km`);
  }
  if (w.tempo && WALK_TEMPO_LABEL[lang][w.tempo]) {
    details.push(WALK_TEMPO_LABEL[lang][w.tempo]);
  }
  if (w.feeling && WALK_FEELING_LABEL[lang][w.feeling]) {
    details.push(WALK_FEELING_LABEL[lang][w.feeling]);
  }
  return details.length > 0 ? `${w.walk_date} (${details.join(" · ")})` : w.walk_date;
}

function findDayNameInProgram(prog: ProgramRow | null, dayId: string): string | null {
  const days = prog?.program_json?.days;
  if (!Array.isArray(days)) return null;
  const match = days.find((d) => d.id === dayId);
  const name = match?.name?.trim();
  return name || null;
}

function findExMetaInProgram(
  prog: ProgramRow | null,
  exId: string
): { name: string; reps: string; doubleWeight?: boolean } | null {
  const days = prog?.program_json?.days;
  if (!Array.isArray(days)) return null;
  for (const d of days) {
    const ex = (d.exercises ?? []).find((e) => e.id === exId);
    if (ex) {
      return {
        name: ex.name,
        reps: ex.reps,
        ...(ex.doubleWeight === true ? { doubleWeight: true } : {}),
      };
    }
  }
  return null;
}

function formatActiveProgramPlan(progRow: ProgramRow | null, lang: "tr" | "en"): string {
  const days = progRow?.program_json?.days;
  if (!Array.isArray(days) || days.length === 0) return "";
  const isEn = lang === "en";
  const desc = (progRow?.description || progRow?.program_json?.description || "").trim();
  const lines: string[] = [];
  if (desc) {
    lines.push(`${isEn ? "Program summary" : "Program özeti"}: ${desc}`);
  }
  lines.push(isEn ? "Active program plan:" : "Aktif program planı:");
  for (const d of days) {
    const focus = d.focus?.trim() ? ` (${d.focus.trim()})` : "";
    const exText = (d.exercises ?? [])
      .map((ex) => {
        const typeLabel = ex.type === "iso"
          ? (isEn ? "iso" : "izolasyon")
          : (isEn ? "compound" : "bileşik");
        const multLabel = ex.doubleWeight === true ? (isEn ? " (per side / 2×)" : " (çift taraf / 2×)") : "";
        const note = typeof ex.note === "string" ? ex.note.trim().slice(0, 120) : "";
        return `${ex.name}${multLabel} ${ex.sets}x${ex.reps} [${typeLabel}]${note ? ` (${note})` : ""}`;
      })
      .join(", ");
    lines.push(`- ${d.name}${focus}: ${exText}`);
  }
  return lines.join("\n");
}

const MUSCLE_LABELS: Record<"tr" | "en", Record<string, string>> = {
  tr: {
    chest: "Göğüs",
    back: "Sırt",
    front_delt: "Ön Omuz",
    side_delt: "Yan Omuz",
    rear_delt: "Arka Omuz",
    biceps: "Biceps",
    triceps: "Triceps",
    forearms: "Ön Kol",
    quads: "Ön Bacak (Quad)",
    hamstrings: "Arka Bacak (Hamstring)",
    glutes: "Kalça",
    calves: "Kalf",
    core: "Karın / Core",
    lower_back: "Alt Sırt / Bel",
  },
  en: {
    chest: "Chest",
    back: "Back",
    front_delt: "Front Delts",
    side_delt: "Side Delts",
    rear_delt: "Rear Delts",
    biceps: "Biceps",
    triceps: "Triceps",
    forearms: "Forearms",
    quads: "Quads",
    hamstrings: "Hamstrings",
    glutes: "Glutes",
    calves: "Calves",
    core: "Abs / Core",
    lower_back: "Lower Back",
  },
};

function formatSorenessLine(
  soreMuscles: string[] | null | undefined,
  loggedAt: string | null | undefined,
  lang: "tr" | "en"
): string {
  const list = Array.isArray(soreMuscles) ? soreMuscles.filter(Boolean) : [];
  if (list.length > 0) {
    const labels = list.map((key) => MUSCLE_LABELS[lang][key] || key);
    return lang === "en"
      ? ` · Next-day soreness (DOMS): ${labels.join(", ")}`
      : ` · Ertesi gün kas ağrısı (DOMS): ${labels.join(", ")}`;
  }
  if (loggedAt) {
    return lang === "en"
      ? " · Next-day soreness (DOMS): None"
      : " · Ertesi gün kas ağrısı (DOMS): Yok";
  }
  return "";
}

export async function handleAnalyze(
  req: Request,
  env: Env,
  ctx: WorkerExecutionContext
): Promise<Response> {
  if (req.method !== "GET" && req.method !== "POST") {
    return jsonResponse({ error: "Bu istek yöntemi desteklenmiyor." }, 405);
  }

  const supaCtx = await resolveSupabaseContext(req, env);
  if (!supaCtx) return unauthorizedResponse();

  const { supabase, user } = supaCtx;
  const uid = encodeURIComponent(user.id);
  let isEn = false;

  try {
    if (req.method === "GET") {
      const { data: rows, error } = await supabase.select<AiAnalysisRow>(
        "ai_analyses",
        `select=analysis_text,session_count,updated_at&user_id=eq.${uid}&limit=1`
      );
      if (error) throw error;
      const row = rows[0] ?? null;

      return jsonResponse({
        analysis: row?.analysis_text ?? null,
        sessionCount: row?.session_count ?? 0,
        updatedAt: row?.updated_at ?? null,
      });
    }

    const rawBody = await req.text();
    let reqBody: { lang?: unknown } = { lang: "tr" };
    if (rawBody.trim() !== "") {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        return jsonResponse(
          { error: "Geçersiz istek gövdesi. JSON nesnesi bekleniyor." },
          400
        );
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return jsonResponse(
          { error: "Geçersiz istek gövdesi. JSON nesnesi bekleniyor." },
          400
        );
      }
      reqBody = parsed as { lang?: unknown };
    }
    const lang: "tr" | "en" = reqBody.lang === "en" ? "en" : "tr";
    isEn = lang === "en";

    if (!getGeminiConfig(env).apiKey) {
      const friendly = toUserFriendlyError(
        new GeminiError("GEMINI_API_KEY is not configured", 503, "MISSING_KEY"),
        isEn
      );
      return jsonResponse({ error: friendly.message }, friendly.status);
    }

    const { data: recentRows, error: recentErr } = await supabase.select<{ updated_at: string | null }>(
      "ai_analyses",
      `select=updated_at&user_id=eq.${uid}&limit=1`
    );
    if (recentErr) throw recentErr;

    const recent = recentRows[0] ?? null;
    if (recent?.updated_at) {
      const secs = Math.floor((Date.now() - new Date(recent.updated_at).getTime()) / 1000);
      if (secs >= 0 && secs < 30) {
        return jsonResponse(
          {
            error: isEn
              ? "Please wait 30 seconds before running another analysis."
              : "Yeni analiz için lütfen 30 saniye bekle.",
          },
          429,
          { "retry-after": String(30 - secs) }
        );
      }
    }

    const hourLimit = await checkRateLimit({
      key: `analyze:h:${user.id}`,
      limit: 12,
      windowSec: 3600,
      ctx,
    });
    if (!hourLimit.allowed) {
      return jsonResponse(
        {
          error: isEn
            ? "Hourly AI analysis limit reached. Please try again later."
            : "Saatlik AI analiz limitine ulaştın. Biraz sonra tekrar dene.",
        },
        429,
        { "retry-after": String(hourLimit.retryAfterSec) }
      );
    }

    const dayLimit = await checkRateLimit({
      key: `analyze:d:${user.id}`,
      limit: 30,
      windowSec: 86400,
      ctx,
    });
    if (!dayLimit.allowed) {
      return jsonResponse(
        {
          error: isEn
            ? "Daily AI analysis limit reached. Please try again tomorrow."
            : "Günlük AI analiz limitine ulaştın. Yarın tekrar dene.",
        },
        429,
        { "retry-after": String(dayLimit.retryAfterSec) }
      );
    }

    const sixtyDaysAgo = new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);

    const [sessionsRes, walksRes, progsRes, profileRes] = await Promise.all([
      supabase.select<SessionRow>(
        "workout_sessions",
        `select=id,program_id,program_client_id,workout_date,day_id,day_name,duration_min,fatigue,notes,sore_muscles,soreness_logged_at&user_id=eq.${uid}&order=workout_date.desc,created_at.desc&limit=12`,
        { countExact: true }
      ),
      supabase.select<WalkRow>(
        "walks",
        `select=walk_date,distance_km,feeling,tempo&user_id=eq.${uid}&walk_date=gte.${sixtyDaysAgo}&order=walk_date.desc`
      ),
      supabase.select<ProgramRow>(
        "programs",
        `select=id,client_id,name,description,program_json,is_active&user_id=eq.${uid}&order=is_active.desc,updated_at.desc`
      ),
      supabase.select<ProfileRow>(
        "profiles",
        `select=goal_text,height_cm,weight_kg&id=eq.${uid}&limit=1`
      ),
    ]);

    if (sessionsRes.error) throw sessionsRes.error;
    if (walksRes.error) throw walksRes.error;
    if (progsRes.error) throw progsRes.error;
    if (profileRes.error) throw profileRes.error;

    const sessionRows = sessionsRes.data;
    const walkRows = walksRes.data;
    const progRows = progsRes.data;
    const profileRow = profileRes.data[0] ?? null;

    if (sessionRows.length === 0 && walkRows.length === 0) {
      const msg = isEn
        ? "• You don't have any logged workouts or walk/runs yet. Once you finish your first workout, I'll analyze your weights, reps, and fatigue here."
        : "• Henüz kayıtlı antrenman veya yürüyüş/koşu verin yok. İlk antrenmanını bitirdiğinde ağırlık, tekrar ve yorgunluk analizini buradan yapacağım.";
      return new Response(msg, {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
        },
      });
    }

    const sessionIds = sessionRows.map((s) => s.id);
    let setRows: SetRow[] = [];
    if (sessionIds.length > 0) {
      const inList = sessionIds.map((id) => encodeURIComponent(String(id))).join(",");
      const setsRes = await supabase.select<SetRow>(
        "workout_sets",
        `select=session_id,exercise_id,exercise_name,set_index,weight_kg,reps&session_id=in.(${inList})&order=session_id.asc,exercise_id.asc,set_index.asc`
      );
      if (setsRes.error) throw setsRes.error;
      setRows = setsRes.data;
    }

    const exMeta = new Map<string, { name: string; reps: string; doubleWeight?: boolean }>();
    const progByUuid = new Map<string, ProgramRow>();
    const progByClientId = new Map<string, ProgramRow>();
    for (const r of progRows) {
      if (r.id) progByUuid.set(String(r.id), r);
      if (r.client_id) progByClientId.set(String(r.client_id), r);
      for (const d of r.program_json?.days ?? []) {
        for (const ex of d.exercises ?? []) {
          if (!exMeta.has(ex.id)) {
            exMeta.set(ex.id, {
              name: ex.name,
              reps: ex.reps,
              ...(ex.doubleWeight === true ? { doubleWeight: true } : {}),
            });
          }
        }
      }
    }
    const activeProgRow = progRows.find((r) => r.is_active) ?? progRows[0] ?? null;

    const setsBySession = new Map<string, Map<string, { nameFallback: string | null; sets: string[] }>>();
    for (const r of setRows) {
      const sid = String(r.session_id);
      let exMap = setsBySession.get(sid);
      if (!exMap) {
        exMap = new Map();
        setsBySession.set(sid, exMap);
      }
      let entry = exMap.get(r.exercise_id);
      if (!entry) {
        entry = { nameFallback: r.exercise_name ?? null, sets: [] };
        exMap.set(r.exercise_id, entry);
      }
      const w = r.weight_kg === null || r.weight_kg === undefined ? "BW" : `${Number(r.weight_kg)}kg`;
      entry.sets.push(`${w}x${r.reps}`);
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const activeProgName =
      activeProgRow?.name ||
      activeProgRow?.program_json?.name ||
      (isEn ? "Active Program" : "Aktif Program");
    const activePlanBlock = formatActiveProgramPlan(activeProgRow, lang);
    const userGoal =
      profileRow?.goal_text?.trim() ||
      (isEn ? "General muscle growth and strength gain" : "Genel kas gelişimi ve güç artışı");

    const heightCm = Number(profileRow?.height_cm);
    const weightKg = Number(profileRow?.weight_kg);
    const bodyStatsParts: string[] = [];
    if (Number.isFinite(heightCm) && heightCm > 0) {
      bodyStatsParts.push(isEn ? `Height: ${heightCm} cm` : `Boy: ${heightCm} cm`);
    }
    if (Number.isFinite(weightKg) && weightKg > 0) {
      bodyStatsParts.push(isEn ? `Weight: ${weightKg} kg` : `Kilo: ${weightKg} kg`);
    }
    const bodyStatsLine = bodyStatsParts.join(", ");

    const totalCount = sessionsRes.count ?? sessionRows.length;

    const sessionLines = sessionRows.map((s) => {
      const isFree = s.day_id === "free";
      const matchedProg = isFree
        ? null
        : (s.program_id ? progByUuid.get(String(s.program_id)) : undefined) ??
          (s.program_client_id ? progByClientId.get(String(s.program_client_id)) : undefined) ??
          null;
      const exMap = setsBySession.get(String(s.id));
      const parts: string[] = [];
      if (exMap) {
        for (const [exId, entry] of exMap.entries()) {
          const meta = isFree
            ? null
            : findExMetaInProgram(matchedProg, exId) ??
              findExMetaInProgram(activeProgRow, exId) ??
              exMeta.get(exId);
          const rawFallback = entry.nameFallback || "";
          const isDoubleFromSet = /\s*\(2×\)\s*$/i.test(rawFallback);
          const cleanFallback = rawFallback.replace(/\s*\(2×\)\s*$/i, "").trim();
          const doubleTag = isDoubleFromSet
            ? (isEn ? " (per side / 2×)" : " (çift taraf / 2×)")
            : "";
          const label = cleanFallback && meta?.name !== cleanFallback
            ? `${cleanFallback}${doubleTag}`
            : meta
            ? `${meta.name}${doubleTag} (${isEn ? "target" : "hedef"} ${meta.reps})`
            : `${cleanFallback || exId}${doubleTag}`;
          parts.push(`${label}: ${entry.sets.join(", ")}`);
        }
      }
      const rawDayName = typeof s.day_name === "string" ? s.day_name.trim() : "";
      const dName = isFree
        ? (rawDayName && rawDayName !== "free"
            ? rawDayName
            : isEn
            ? "Free Workout"
            : "Serbest Antrenman")
        : rawDayName ||
          findDayNameInProgram(matchedProg, s.day_id) ||
          findDayNameInProgram(activeProgRow, s.day_id) ||
          s.day_id;
      const dur = s.duration_min ? ` · ${s.duration_min} ${isEn ? "min" : "dk"}` : "";
      const fat =
        s.fatigue && FATIGUE_LABEL[lang][s.fatigue]
          ? ` · ${isEn ? "Fatigue" : "Yorgunluk"}: ${FATIGUE_LABEL[lang][s.fatigue]} (${s.fatigue}/3)`
          : "";
      const note = s.notes ? ` · ${isEn ? "Note" : "Not"}: ${s.notes}` : "";
      const sore = formatSorenessLine(s.sore_muscles, s.soreness_logged_at, lang);
      return `${s.workout_date} | ${dName}${dur}${fat}${note}${sore}\n  ${parts.join(" ; ")}`;
    });

    const userPrompt = (
      isEn
        ? [
            `Today: ${todayStr}`,
            `User goal: ${userGoal}`,
            ...(bodyStatsLine ? [bodyStatsLine] : []),
            `Active program: ${activeProgName}`,
            ...(activePlanBlock ? [activePlanBlock] : []),
            `Total logged workouts: ${totalCount} (showing details for the latest ${sessionRows.length} sessions below)`,
            `Walk/Run logs in last 60 days (${walkRows.length} days): ${walkRows.map((w) => formatWalkLine(w, "en")).join("; ") || "none"}`,
            "",
            "Recent workout logs (newest first):",
            sessionLines.join("\n") || "No logs yet",
          ]
        : [
            `Bugün: ${todayStr}`,
            `Kullanıcı hedefi: ${userGoal}`,
            ...(bodyStatsLine ? [bodyStatsLine] : []),
            `Aktif program: ${activeProgName}`,
            ...(activePlanBlock ? [activePlanBlock] : []),
            `Toplam kayıtlı antrenman: ${totalCount} (aşağıda son ${sessionRows.length} seansın detayı yer alır)`,
            `Son 60 günde yürüyüş/koşu kayıtları (${walkRows.length} gün): ${walkRows.map((w) => formatWalkLine(w, "tr")).join("; ") || "yok"}`,
            "",
            "Son antrenman kayıtları (en yeniden eskiye):",
            sessionLines.join("\n") || "Kayıt yok",
          ]
    ).join("\n");

    const { model, stream: aiStream } = await openGeminiTextStream(env, {
      systemPrompt: isEn ? SYSTEM_PROMPT_EN : SYSTEM_PROMPT_TR,
      userPrompt,
      temperature: 0.5,
      maxOutputTokens: 1600,
    });

    const first = await aiStream.next();
    if (first.done || !first.value) throw new GeminiError("Empty AI stream", 502, "BAD_RESPONSE");
    const encoder = new TextEncoder();

    const body = new ReadableStream({
      async start(controller) {
        let fullText = first.value;
        try {
          controller.enqueue(encoder.encode(first.value));
          for await (const chunk of aiStream) {
            fullText += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
          const cleaned = fullText.trim();
          if (cleaned) {
            ctx.waitUntil(
              supabase
                .upsert(
                  "ai_analyses",
                  {
                    user_id: user.id,
                    analysis_text: cleaned,
                    session_count: totalCount,
                    model,
                    updated_at: new Date().toISOString(),
                  },
                  "user_id"
                )
                .catch(() => {})
            );
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(body, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (err) {
    if (err instanceof GeminiError) {
      const friendly = toUserFriendlyError(err, isEn);
      return jsonResponse({ error: friendly.message }, friendly.status);
    }
    return jsonResponse(
      { error: isEn ? "Could not generate AI analysis right now." : "AI analizi şu an oluşturulamadı." },
      500
    );
  }
}
