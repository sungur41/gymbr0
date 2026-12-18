import type { Env, WorkerExecutionContext } from "../types";
import {
  GeminiError,
  generateGeminiJson,
  getGeminiConfig,
  toUserFriendlyError,
} from "../lib/gemini-client";
import {
  jsonResponse,
  resolveSupabaseContext,
  sanitizeProgram,
  unauthorizedResponse,
} from "../lib/supabase-server";
import { checkRateLimit } from "../lib/rate-limit";

const SYSTEM_PROMPT_TR = `Sen pratik, anlaşılır ve destekleyici bir antrenman koçusun. Görevin kullanıcının yazdığı antrenman programını veya hedefini temiz, yapılandırılmış bir JSON programına çevirmektir.

KESİN ÇIKTI KURALI:
- YALNIZCA geçerli tek bir JSON objesi döndür.
- Markdown kod bloğu (\`\`\`), başlık, ön söz veya açıklama EKLEME. İlk karakter "{", son karakter "}" olmalı.

JSON ŞEMASI:
{
  "name": "Kısa ve net program adı (ör: Kol & Omuz 3 Gün)",
  "description": "Programın amacını özetleyen 1 kısa sade cümle",
  "days": [
    {
      "id": "d1",
      "name": "1. Gün",
      "focus": "Yeni başlayanların da anlayacağı sade odak özeti (ör: Göğüs, omuz ve arka kol)",
      "exercises": [
        {
          "id": "bench_press",
          "name": "Bench Press",
          "sets": 3,
          "reps": "6-8",
          "type": "compound",
          "note": "Yeni başlayanların bile kolayca anlayacağı 1 kısa form veya tempo cümlesi.",
          "doubleWeight": false
        }
      ]
    }
  ]
}

KURALLAR:
1. Kullanıcı hazır bir liste/program yapıştırdıysa günleri, hareket adlarını, set sayılarını ve tekrar aralıklarını BİREBİR koru; eksik olan id, type, sade odak açıklaması ve 1 cümlelik Türkçe ipucunu (note) akıllıca doldur.
2. Kullanıcı sadece hedefini ve kaç gün gideceğini yazdıysa (ör: "4 gün üst/alt vücut, bel dostu"), profil boy/kilo ve hedefine uygun, uygulanabilir ve dengeli 1–6 günlük bir program üret.
3. Gün adları ve "focus" alanı karmaşık terimler yerine herkesin hemen anlayacağı net kas gruplarını yazsın.
4. "id" alanları küçük harf ASCII snake_case olsun (ör: "incline_db_curl", "cable_lateral_raise"). Gün id'leri "d1", "d2"... olsun.
5. "type" yalnızca "compound" (birden fazla eklemi çalıştıran ana hareketler) veya "iso" (tek kas grubuna odaklı hareketler) olabilir.
6. "sets" 1–10 arası tam sayı olsun. "reps" kısa string olsun (ör: "8-12", "10", "12-15").
7. "note" alanı jargonsuz, pratik ve en fazla 1 kısa Türkçe cümle olsun (ör: "Ağırlığı kontrollü indir, son 2 tekrarda formunu bozma.").
8. İsteğe bağlı "doubleWeight" (boolean) alanını YALNIZCA iki ayrı dambıl veya tek kol/tek bacakla çalışılıp tek taraf kilosu girilen hareketlerde (ör: Dumbbell Curl, Dumbbell Bench Press, Cable Lateral Raise, Bulgarian Split Squat) true yap; Goblet Squat, Pullover, Seated Cable Row, barbell hareketleri ve iki tarafı tek ağırlıkla çalışan makinelerde ekleme veya false bırak.`;

const SYSTEM_PROMPT_EN = `You are a practical, clear, and supportive training coach. Your job is to convert the user's training routine or goal into a clean structured JSON program.

STRICT OUTPUT RULE:
- Return ONLY a single valid JSON object.
- NO markdown code fences (\`\`\`), headings, preamble, or commentary. First char must be "{", last char "}".

JSON SCHEMA:
{
  "name": "Short, clear program title (e.g., Arms & Shoulders 3-Day)",
  "description": "1 short, plain sentence summarizing the program",
  "days": [
    {
      "id": "d1",
      "name": "Day 1",
      "focus": "Beginner-friendly focus summary (e.g., Chest, shoulders, and triceps)",
      "exercises": [
        {
          "id": "bench_press",
          "name": "Bench Press",
          "sets": 3,
          "reps": "6-8",
          "type": "compound",
          "note": "1 short, jargon-free form or effort cue anyone can understand.",
          "doubleWeight": false
        }
      ]
    }
  ]
}

RULES:
1. If the user pasted a specific list/program, keep the days, exercise names, set counts, and rep ranges EXACTLY; smartly fill missing id, type, plain focus label, and 1-sentence cue fields.
2. If the user only described their goal and weekly days (e.g., "4-day upper/lower, joint friendly"), generate a practical, balanced 1–6 day program tailored to their goal and body stats.
3. Keep day names and "focus" labels clear and beginner-friendly (plain muscle groups/movement focus).
4. All "id" fields must be lowercase ASCII snake_case (e.g., "incline_db_curl", "cable_lateral_raise"). Day IDs must be "d1", "d2"...
5. "type" must only be "compound" or "iso".
6. "sets" must be an integer between 1 and 10. "reps" must be a short string (e.g., "8-12", "10", "12-15").
7. Write "name", "description", day "name", "focus", and "note" in English; keep "note" to 1 short, plain sentence (e.g., "Lower the weight under control and keep your form steady on the last 2 reps.").
8. Optional "doubleWeight" (boolean): set to true ONLY for movements performed with two separate dumbbells or unilateral single-arm/single-leg limbs where single-side weight is logged (e.g., Dumbbell Curl, Dumbbell Bench Press, Cable Lateral Raise, Bulgarian Split Squat — excluding Goblet Squat, Pullover, Seated Cable Row, barbell lifts, and bilateral machines); omit or set false otherwise.`;

function extractJson(text: string): unknown {
  let clean = text.trim();
  clean = clean.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start >= 0 && end > start) {
    clean = clean.slice(start, end + 1);
  }
  return JSON.parse(clean);
}

interface ProfileRow {
  goal_text: string | null;
  height_cm: number | null;
  weight_kg: number | null;
}

export async function handleGenerateProgram(
  req: Request,
  env: Env,
  execCtx?: WorkerExecutionContext
): Promise<Response> {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Bu istek yöntemi desteklenmiyor." }, 405);
  }

  const ctx = await resolveSupabaseContext(req, env);
  if (!ctx) return unauthorizedResponse();

  const { supabase, user } = ctx;
  const uid = encodeURIComponent(user.id);
  let isEn = false;

  try {
    let rawParsed: unknown;
    try {
      rawParsed = await req.json();
    } catch {
      return jsonResponse(
        { error: "Geçersiz istek gövdesi. Lütfen geçerli bir JSON gönder." },
        400
      );
    }

    if (!rawParsed || typeof rawParsed !== "object" || Array.isArray(rawParsed)) {
      return jsonResponse(
        { error: "Geçersiz istek gövdesi. Lütfen geçerli bir JSON gönder." },
        400
      );
    }

    const body = rawParsed as {
      prompt?: unknown;
      goalText?: unknown;
      lang?: unknown;
    };
    isEn = body.lang === "en";

    if (!getGeminiConfig(env).apiKey) {
      const friendly = toUserFriendlyError(
        new GeminiError("GEMINI_API_KEY is not configured", 503, "MISSING_KEY"),
        isEn
      );
      return jsonResponse({ error: friendly.message }, friendly.status);
    }

    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (prompt.length < 3 || prompt.length > 4000) {
      return jsonResponse(
        {
          error: isEn
            ? "Please write your program or goal between 3 and 4000 characters."
            : "Lütfen programını veya istediğini 3–4000 karakter arasında yaz.",
        },
        400
      );
    }

    const minLimit = await checkRateLimit({
      key: `genprog:m:${user.id}`,
      limit: 2,
      windowSec: 60,
      ctx: execCtx,
    });
    if (!minLimit.allowed) {
      return jsonResponse(
        {
          error: isEn
            ? "Too many program requests. Please wait a minute and try again."
            : "Çok sık program isteği gönderdin. Lütfen 1 dakika bekleyip tekrar dene.",
        },
        429,
        { "retry-after": String(minLimit.retryAfterSec) }
      );
    }

    const hourLimit = await checkRateLimit({
      key: `genprog:h:${user.id}`,
      limit: 10,
      windowSec: 3600,
      ctx: execCtx,
    });
    if (!hourLimit.allowed) {
      return jsonResponse(
        {
          error: isEn
            ? "Hourly AI program generator limit reached. Please try again later."
            : "Saatlik AI program oluşturma limitine ulaştın. Biraz sonra tekrar dene.",
        },
        429,
        { "retry-after": String(hourLimit.retryAfterSec) }
      );
    }

    const { data: profileRows, error: profErr } = await supabase.select<ProfileRow>(
      "profiles",
      `select=goal_text,height_cm,weight_kg&id=eq.${uid}&limit=1`
    );
    if (profErr) throw profErr;
    const profileRow = profileRows[0] ?? null;

    const goalText =
      (typeof body.goalText === "string" ? body.goalText.trim().slice(0, 1000) : "") ||
      profileRow?.goal_text?.trim().slice(0, 1000) ||
      "";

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

    const userMsg = [
      goalText ? `${isEn ? "User goal/note" : "Kullanıcının genel hedefi/notu"}: ${goalText}` : "",
      bodyStatsLine,
      isEn ? "User program text / request:" : "Kullanıcının program metni / isteği:",
      prompt,
    ]
      .filter(Boolean)
      .join("\n\n");

    const { text: rawText, model } = await generateGeminiJson(env, {
      systemPrompt: isEn ? SYSTEM_PROMPT_EN : SYSTEM_PROMPT_TR,
      userPrompt: userMsg,
      temperature: 0.35,
      maxOutputTokens: 4096,
      timeoutMs: 20000,
    });

    let parsed: unknown;
    try {
      parsed = extractJson(rawText);
    } catch {
      return jsonResponse(
        {
          error: isEn
            ? "Could not parse AI output as JSON. Try making your prompt a bit clearer."
            : "AI çıktısı JSON'a çevrilemedi. İsteğini biraz daha net yazıp tekrar dene.",
        },
        502
      );
    }

    const sanitized = sanitizeProgram(parsed);
    if (!sanitized) {
      return jsonResponse(
        {
          error: isEn
            ? "Generated program schema was invalid. Please try again."
            : "Oluşturulan program şeması geçersiz. Tekrar dener misin?",
        },
        502
      );
    }

    return jsonResponse({ program: sanitized, model });
  } catch (err) {
    if (err instanceof GeminiError) {
      const friendly = toUserFriendlyError(err, isEn);
      return jsonResponse({ error: friendly.message }, friendly.status);
    }
    return jsonResponse(
      {
        error: isEn
          ? "AI program generator could not run right now."
          : "AI program oluşturma şu an çalışmadı.",
      },
      500
    );
  }
}
