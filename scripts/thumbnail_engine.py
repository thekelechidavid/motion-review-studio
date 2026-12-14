import base64
import io
import json
import os
import sys
from pathlib import Path
from PIL import Image
from google import genai
from google.genai import types

ENV_PATH = Path(r"C:\Users\Windows\Documents\Agent OS\.env")


def load_api_key(job: dict | None = None):
    if job and str(job.get("apiKey") or "").strip():
        return str(job["apiKey"]).strip()
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"]
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
            if line.startswith("GEMINI_API_KEY="):
                val = line.split("=", 1)[1].strip().strip("\"'")
                os.environ["GEMINI_API_KEY"] = val
                return val
    raise RuntimeError("GEMINI_API_KEY not found in environment or C:\\Users\\Windows\\Documents\\Agent OS\\.env")


def get_gemini_client(job: dict | None = None, timeout_ms: int = 60000) -> genai.Client:
    api_key = load_api_key(job)
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=timeout_ms,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def decode_data_url(data_url: str, max_dim: int = 1536) -> types.Part:
    header, b64 = data_url.split(",", 1) if "," in data_url else ("data:image/png;base64", data_url)
    raw = base64.b64decode(b64)
    img = Image.open(io.BytesIO(raw)).convert("RGB")
    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return types.Part.from_bytes(data=buf.getvalue(), mime_type="image/jpeg")


def load_public_image(rel_or_abs: str, public_dir: Path, max_dim: int = 1536) -> types.Part:
    if rel_or_abs.startswith("data:"):
        return decode_data_url(rel_or_abs, max_dim=max_dim)
    clean_rel = rel_or_abs.split("?")[0].lstrip("/")
    p = Path(rel_or_abs) if Path(rel_or_abs).is_absolute() and Path(rel_or_abs).exists() else (public_dir / clean_rel)
    if not p.exists():
        raise FileNotFoundError(f"Image not found: {p}")
    img = Image.open(p).convert("RGB")
    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return types.Part.from_bytes(data=buf.getvalue(), mime_type="image/jpeg")


def transcribe_audio(job: dict):
    client = get_gemini_client(job, timeout_ms=45000)
    audio_bytes = Path(job["audioPath"]).read_bytes()
    mime_type = job.get("mimeType") or "audio/webm"
    parts = [
        types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
        (
            "Transcribe this voice note from a video creator/designer describing a thumbnail design or refinement. "
            "Preserve exact headline words, colors, positions, and brand cues verbatim. "
            "Output ONLY the clean transcribed prompt text without quotes or commentary."
        ),
    ]
    last_err = None
    for mdl in ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-flash-latest"]:
        try:
            resp = client.models.generate_content(model=mdl, contents=parts)
            print(json.dumps({"transcript": (resp.text or "").strip(), "modelUsed": mdl}))
            return
        except Exception as exc:
            last_err = str(exc)
            continue
    raise RuntimeError(f"Audio transcription failed: {last_err}")


def _extract_img_entry(entry, default_note: str):
    if isinstance(entry, str):
        return entry, default_note
    return entry.get("src", ""), entry.get("note") or entry.get("label") or default_note


def _save_image_response(resp, output_path: Path, model_notes: list) -> bool:
    saved = False
    if resp.candidates:
        for part in resp.candidates[0].content.parts:
            if getattr(part, "inline_data", None) and part.inline_data.data:
                img = Image.open(io.BytesIO(part.inline_data.data))
                img.save(output_path, format="PNG")
                saved = True
            elif getattr(part, "text", None):
                model_notes.append(part.text.strip())
    return saved


def generate_thumbnail(job: dict):
    client = get_gemini_client(job, timeout_ms=65000)
    public_dir = Path(job["publicDir"])
    output_path = Path(job["outputPath"])
    output_path.parent.mkdir(parents=True, exist_ok=True)

    mode = job.get("mode", "create")
    user_prompt = (job.get("prompt") or "").strip()
    aspect_ratio = job.get("aspectRatio", "16:9")
    image_size = job.get("imageSize", "2K")
    requested_model = job.get("model", "gemini-nano-banana-3")

    contents = []
    prompt_sections = [
        "ROLE: You are an elite YouTube & social thumbnail art director and photorealistic compositor.",
        f"FORMAT: Generate ONE finished high-CTR thumbnail image in {aspect_ratio} aspect ratio.",
    ]

    # 1. Brand Identity, Typography, Fonts & AI Skills
    brand_cfg = job.get("brandConfig") or {}
    brand_lines = []
    if brand_cfg.get("clientName"):
        brand_lines.append(f"- Client / Brand: {brand_cfg['clientName']}")
    if brand_cfg.get("palette"):
        pal_str = ", ".join(f"{c.get('name', 'Color')} ({c.get('hex', '')})" for c in brand_cfg["palette"] if c.get("hex"))
        if pal_str:
            brand_lines.append(f"- Exact Brand Palette Hex Codes: {pal_str}")
    if brand_cfg.get("primaryFont") or brand_cfg.get("secondaryFont"):
        brand_lines.append(
            f"- Typography Pairing: Primary headline font '{brand_cfg.get('primaryFont', 'Poppins ExtraBold')}'; "
            f"Secondary accent font '{brand_cfg.get('secondaryFont', 'Playfair Display Italic')}'."
        )
    if brand_cfg.get("typographyRules"):
        brand_lines.append(f"- Typography & Casing Rules: {brand_cfg['typographyRules']}")
    if job.get("uploadedFonts"):
        font_names = ", ".join(f.get("name", "") for f in job["uploadedFonts"] if f.get("name"))
        if font_names:
            brand_lines.append(f"- Client Uploaded Font Files (match exact letterforms & weight): {font_names}")

    # Load attached local AI Skills (.md)
    skill_excerpts = []
    for sk in job.get("selectedSkills") or []:
        sp = Path(sk.get("path", ""))
        if sp.exists() and sp.is_file():
            raw_md = sp.read_text(encoding="utf-8", errors="ignore")
            skill_excerpts.append(f"### AI Skill / Rule: {sk.get('name', sp.stem)}\n{raw_md[:3500]}")

    for bf in job.get("customBrandFiles") or []:
        if bf.get("content"):
            skill_excerpts.append(f"### Uploaded Brand Document: {bf.get('name', 'Brand Doc')}\n{bf['content'][:3500]}")

    if brand_lines:
        prompt_sections.append("CLIENT BRANDING & TYPOGRAPHY SPECIFICATION:\n" + "\n".join(brand_lines))
    if skill_excerpts:
        prompt_sections.append(
            "ATTACHED BRAND GUIDELINES & AI SKILLS (STRICTLY FOLLOW ALL VISUAL, COLOR, VOICE & ANTI-SLOP CONSTRAINTS):\n"
            + "\n\n".join(skill_excerpts)
        )

    # 2. Reference Images (Style / Layout / Mood)
    ref_imgs = job.get("referenceImages") or []
    if ref_imgs:
        prompt_sections.append(
            f"REFERENCE IMAGES PROVIDED ({len(ref_imgs)}): Use these for composition structure, visual energy, contrast, lighting, and layout hierarchy — DO NOT copy unrelated faces from reference images."
        )
        for idx, ref in enumerate(ref_imgs, 1):
            src, note = _extract_img_entry(ref, "Composition, lighting, and visual hierarchy reference")
            if src:
                contents.append(f"[Reference Image #{idx} — {note}]")
                contents.append(load_public_image(src, public_dir))

    # 3. Client / Character Subject Images
    char_imgs = job.get("characterImages") or []
    if char_imgs:
        prompt_sections.append(
            f"CLIENT / CHARACTER SUBJECT IMAGES PROVIDED ({len(char_imgs)}): Preserve the exact facial likeness, bone structure, hairstyle, hair color, skin tone, and authentic identity of this person. Do not alter or replace their face."
        )
        for idx, ch in enumerate(char_imgs, 1):
            src, label = _extract_img_entry(ch, f"Subject #{idx}")
            if src:
                contents.append(f"[Client / Character Subject #{idx} — {label}: Preserve exact facial identity]")
                contents.append(load_public_image(src, public_dir))

    # 4. Refinement Mode: include base thumbnail image
    if mode == "refine" and job.get("baseThumbnailUrl"):
        prompt_sections.append(
            "REFINEMENT MODE: Below is the current thumbnail draft. Keep everything that already works (character likeness, core composition, brand alignment) and apply ONLY the requested refinements cleanly with surgical precision."
        )
        contents.append("[Current Thumbnail Draft To Refine]")
        contents.append(load_public_image(job["baseThumbnailUrl"], public_dir, max_dim=1920))

    # 5. Creative Brief / Refinement Instruction
    prompt_sections.append(f"CREATIVE DIRECTION / PROMPT:\n{user_prompt}")
    prompt_sections.append(
        "FINAL QUALITY CHECKLIST: Crisp legible thumbnail typography (2-6 punchy words max unless user specified exact copy), clean high-contrast subject separation, zero garbled text, zero watermarks, zero unintended borders."
    )

    full_prompt = "\n\n".join(prompt_sections)
    contents.append(full_prompt)

    candidate_models = [requested_model]
    for fb in ["gemini-nano-banana-3", "gemini-3-pro-image", "gemini-3.1-flash-image", "gemini-2.5-flash-image"]:
        if fb not in candidate_models:
            candidate_models.append(fb)

    last_err = None
    used_model = None
    saved = False
    model_notes = []

    for mdl in candidate_models:
        try:
            resp = client.models.generate_content(
                model=mdl,
                contents=contents,
                config=types.GenerateContentConfig(
                    response_modalities=["IMAGE", "TEXT"],
                    image_config=types.ImageConfig(
                        aspect_ratio=aspect_ratio,
                        image_size=image_size,
                    ),
                ),
            )
            if _save_image_response(resp, output_path, model_notes):
                saved = True
                used_model = mdl
                break
        except Exception as exc:
            last_err = str(exc)
            # Only retry the same model without image_size if the rejection is specifically about image_size
            if "image_size" in last_err or "INVALID_ARGUMENT" in last_err:
                try:
                    resp = client.models.generate_content(
                        model=mdl,
                        contents=contents,
                        config=types.GenerateContentConfig(
                            response_modalities=["IMAGE", "TEXT"],
                            image_config=types.ImageConfig(aspect_ratio=aspect_ratio),
                        ),
                    )
                    if _save_image_response(resp, output_path, model_notes):
                        saved = True
                        used_model = mdl
                        break
                except Exception as exc2:
                    last_err = str(exc2)
            continue

    if not saved:
        if "RESOURCE_EXHAUSTED" in (last_err or "") or "429" in (last_err or ""):
            raise RuntimeError(
                "Gemini image generation quota is exhausted / Free Tier limit is 0 on the active GEMINI_API_KEY "
                "(text & voice transcription work, but Google requires billing enabled on the AI Studio key for Nano Banana / Gemini Image generation). "
                "Add a billed GEMINI_API_KEY in C:\\Users\\Windows\\Documents\\Agent OS\\.env or paste one into the Studio's optional API Key override."
            )
        raise RuntimeError(f"Image generation failed across models ({candidate_models}): {last_err}")

    print(
        json.dumps(
            {
                "success": True,
                "outputPath": str(output_path),
                "modelUsed": used_model,
                "notes": "\n".join(model_notes).strip(),
                "compiledPromptPreview": full_prompt[:1200],
            }
        )
    )


def main():
    action = sys.argv[1]
    job_path = Path(sys.argv[2])
    job = json.loads(job_path.read_text(encoding="utf-8"))
    if action == "transcribe":
        transcribe_audio(job)
    elif action == "generate":
        generate_thumbnail(job)
    else:
        raise ValueError(f"Unknown action: {action}")


if __name__ == "__main__":
    main()
