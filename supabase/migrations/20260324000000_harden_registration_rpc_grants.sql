-- Harden Experiences registration RPCs: service_role only.
-- Live project currently allows anon EXECUTE on these SECURITY DEFINER functions.
-- Do not apply without reviewing the target database first.

REVOKE ALL ON FUNCTION public.create_registration_request(
  text, text, boolean, text, public.registration_intent, uuid[], text, timestamptz
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_registration_request(
  text, text, boolean, text, public.registration_intent, uuid[], text, timestamptz
) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_registration_request(
  text, text, boolean, text, public.registration_intent, uuid[], text, timestamptz
) TO service_role;

REVOKE ALL ON FUNCTION public.confirm_registration_request(text, text, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.confirm_registration_request(text, text, timestamptz)
  FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_registration_request(text, text, timestamptz)
  TO service_role;

REVOKE ALL ON FUNCTION public.apply_interest_manage_update(text, uuid[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.apply_interest_manage_update(text, uuid[])
  FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_interest_manage_update(text, uuid[])
  TO service_role;
