import os
import logging
from openai import AsyncOpenAI

logger = logging.getLogger(__name__)

WORD_COUNTS = {"short": 150, "standard": 300, "detailed": 500}

TONE_PROMPTS = {
    "professional": "Write in a formal, professional tone suitable for corporate housing applications.",
    "friendly": "Write in a warm, friendly, and approachable tone.",
    "student": "Write in a casual, enthusiastic tone suitable for a student housing application.",
    "expat": "Write in a clear, professional tone suitable for an international professional relocating.",
}

PROVIDER_MODELS = {
    "openai": "gpt-4o-mini",
    "ollama": "llama3",
    "anthropic": "claude-3-5-sonnet-20241022",
    "google": "gemini-1.5-flash",
    "azure": "gpt-4o-mini",
    "custom": "gpt-4o-mini",
}


def _get_client(profile):
    """Get the appropriate AI client based on profile settings."""
    from backend.crypto import decrypt

    provider = profile.ai_provider or "openai"

    if provider == "ollama":
        return AsyncOpenAI(
            base_url=f"{profile.ollama_url}/v1",
            api_key="ollama",
        )

    elif provider == "anthropic":
        api_key = decrypt(profile.anthropic_api_key) if profile.anthropic_api_key else os.getenv("ANTHROPIC_API_KEY", "")
        if not api_key:
            raise ValueError("Anthropic API key not configured")
        return {"provider": "anthropic", "api_key": api_key}

    elif provider == "google":
        api_key = decrypt(profile.google_api_key) if profile.google_api_key else os.getenv("GOOGLE_API_KEY", "")
        if not api_key:
            raise ValueError("Google API key not configured")
        return {"provider": "google", "api_key": api_key}

    elif provider == "azure":
        if not profile.azure_openai_endpoint:
            raise ValueError("Azure OpenAI endpoint not configured")
        api_key = decrypt(profile.azure_openai_key) if profile.azure_openai_key else os.getenv("AZURE_OPENAI_KEY", "")
        if not api_key:
            raise ValueError("Azure OpenAI key not configured")
        return AsyncOpenAI(
            api_key=api_key,
            base_url=f"{profile.azure_openai_endpoint}/openai",
            api_version="2024-02-01",
        )

    elif provider == "custom":
        if not profile.custom_provider_url:
            raise ValueError("Custom provider URL not configured")
        api_key = decrypt(profile.custom_provider_key) if profile.custom_provider_key else "not-needed"
        return AsyncOpenAI(
            base_url=f"{profile.custom_provider_url}/v1",
            api_key=api_key,
        )

    else:
        api_key = decrypt(profile.openai_api_key) if profile.openai_api_key else os.getenv("OPENAI_API_KEY", "")
        if not api_key:
            raise ValueError("No AI provider configured. Set an API key in Profile settings.")
        return AsyncOpenAI(api_key=api_key)


def _get_model(profile) -> str:
    provider = profile.ai_provider or "openai"
    if provider == "ollama":
        return profile.ollama_model or "llama3"
    return PROVIDER_MODELS.get(provider, "gpt-4o-mini")


def _get_client_and_model(profile):
    """Get client and model for API calls."""
    client = _get_client(profile)
    model = _get_model(profile)
    return client, model


def _call_ai(client, model, messages, max_tokens=500, temperature=0.7):
    """Make AI API call - handles different provider formats."""
    if isinstance(client, dict):
        provider = client.get("provider")
        if provider == "anthropic":
            return _call_anthropic(client["api_key"], messages, max_tokens, temperature)
        elif provider == "google":
            return _call_google(client["api_key"], messages, max_tokens, temperature)
    
    return _call_openai(client, model, messages, max_tokens, temperature)


def _call_openai(client, model, messages, max_tokens, temperature):
    """Call OpenAI-compatible API."""
    response = client.chat.completions.create(
        model=model,
        messages=messages,
        max_tokens=max_tokens,
        temperature=temperature,
    )
    return response.choices[0].message.content


def _call_anthropic(api_key, messages, max_tokens, temperature):
    """Call Anthropic API."""
    try:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)
        combined = "\n".join([f"{m['role']}: {m['content']}" for m in messages])
        response = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=max_tokens,
            temperature=temperature,
            messages=[{"role": "user", "content": combined}]
        )
        return response.content[0].text
    except ImportError:
        return "[Error: anthropic library not installed]"
    except Exception as e:
        return f"[Anthropic Error: {e}]"


def _call_google(api_key, messages, max_tokens, temperature):
    """Call Google Gemini API."""
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        combined = "\n".join([f"{m['role']}: {m['content']}" for m in messages])
        response = model.generate_content(combined, generation_config={
            "max_output_tokens": max_tokens,
            "temperature": temperature,
        })
        return response.text
    except ImportError:
        return "[Error: google-generativeai library not installed]"
    except Exception as e:
        return f"[Google Error: {e}]"


def _detect_language(text: str) -> str:
    """Simple language detection based on common words."""
    dutch_words = [
        "de", "het", "een", "van", "voor", "met", "zijn", "niet", "ook", "maar",
        "huis", "woning", "appartement", "studio", "gemeubileerd", "gestoffeerd", "kamer",
    ]
    text_lower = text.lower()
    dutch_count = sum(1 for w in dutch_words if f" {w} " in f" {text_lower} ")
    return "nl" if dutch_count >= 3 else "en"


async def generate_motivation_letter(
    listing,
    profile,
    tone: str = "friendly",
    length: str = "standard",
    language: str = "auto",
) -> str:
    """Generate a motivation letter for a listing using AI."""
    client, model = _get_client_and_model(profile)

    if language == "auto":
        language = _detect_language(listing.description or listing.title)

    word_count = WORD_COUNTS.get(length, 300)
    tone_instruction = TONE_PROMPTS.get(tone, TONE_PROMPTS["friendly"])

    lang_name = "Dutch" if language == "nl" else "English"

    profile_text = f"""
    Name: {profile.full_name or "Not set"}
    Age: {profile.age or "Not set"}
    Occupation: {profile.occupation or "Not set"}
    Employer: {profile.employer or "Not set"}
    Monthly Income: {f"€{profile.monthly_income}" if profile.monthly_income else "Not set"}
    Current Situation: {profile.current_situation or "Not set"}
    Reason for Moving: {profile.reason_for_moving or "Not set"}
    Pets: {"Yes - " + profile.pet_description if profile.has_pets else "No"}
    Smoker: {"Yes" if profile.is_smoker else "No"}
    Number of Occupants: {profile.num_occupants or 1}
    Preferred Move-in: {profile.preferred_move_in or "Flexible"}
    Additional Notes: {profile.additional_notes or "None"}
    """

    system_prompt = f"""You are an expert at writing housing application motivation letters.
    {tone_instruction}
    Write the letter in {lang_name}.
    Target length: approximately {word_count} words.
    The letter should be personalized, genuine, and highlight why the applicant is a good tenant.
    Do not include the date, address, or greeting salutation - just the body of the letter.
    Do not use placeholder text like [Your Name] - use the actual profile data provided."""

    user_prompt = f"""Write a motivation letter for this rental listing:

    Title: {listing.title}
    Address: {listing.address}
    Price: {listing.price_month} EUR/month
    Type: {listing.type.value if hasattr(listing.type, "value") else listing.type}
    Size: {listing.size_m2 or "Unknown"} m2
    Furnished: {listing.furnished.value if hasattr(listing.furnished, "value") else listing.furnished}
    Description: {listing.description[:1000]}

    Applicant Profile:
    {profile_text}"""

    try:
        result = _call_ai(
            client, model,
            [{"role": "system", "content": system_prompt},
             {"role": "user", "content": user_prompt}],
            max_tokens=word_count * 3,
            temperature=0.7,
        )
        return result
    except Exception as e:
        logger.error(f"AI letter generation failed: {e}")
        return f"[AI Generation Error: {e}]\n\nPlease configure your AI provider in Profile settings."


async def score_listing_ai(listing, profile) -> tuple[int, str]:
    """Score a listing 0-100 based on match to user profile."""
    client, model = _get_client_and_model(profile)

    profile_text = f"""
    Looking for: studio or apartment
    Budget: {f"€{profile.monthly_income}" if profile.monthly_income else "Not specified"} (income)
    Preferred Move-in: {profile.preferred_move_in or "Flexible"}
    """

    system_prompt = """You are a housing match scoring system. Score listings 0-100 based on how well they match the user's profile.
    Return your response in this EXACT format:
    SCORE: [number 0-100]
    SUMMARY: [1-2 sentence summary of match quality, mentioning strengths and concerns]"""

    user_prompt = f"""Score this listing:

    Title: {listing.title}
    Price: {listing.price_month} EUR/month
    Size: {listing.size_m2 or "Unknown"} m2
    Type: {listing.type.value if hasattr(listing.type, "value") else listing.type}
    Furnished: {listing.furnished.value if hasattr(listing.furnished, "value") else listing.furnished}
    Location: {listing.address}
    Description: {(listing.description or "")[:500]}

    User Profile:
    {profile_text}"""

    try:
        result = _call_ai(
            client, model,
            [{"role": "system", "content": system_prompt},
             {"role": "user", "content": user_prompt}],
            max_tokens=200,
            temperature=0.3,
        )
        text = result if isinstance(result, str) else str(result)
        score = 50
        summary = "No summary available"
        for line in text.split("\n"):
            if line.startswith("SCORE:"):
                try:
                    score = int(line.replace("SCORE:", "").strip())
                except ValueError:
                    pass
            elif line.startswith("SUMMARY:"):
                summary = line.replace("SUMMARY:", "").strip()
        return score, summary
    except Exception as e:
        logger.error(f"AI scoring failed: {e}")
        return 0, f"Scoring error: {e}"
