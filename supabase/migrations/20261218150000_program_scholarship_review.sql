-- Apply before the two Edge Functions. Leave historical amounts and receipts untouched.
ALTER TABLE public.program_applications
  ADD COLUMN scholarship_review text,
  ADD COLUMN scholarship_reviewed_by uuid,
  ADD COLUMN scholarship_reviewed_at timestamptz,
  ADD CONSTRAINT program_scholarship_review_valid CHECK (
    CASE WHEN scholarship_review IS NULL OR scholarship_review = 'pending'
      THEN scholarship_reviewed_by IS NULL AND scholarship_reviewed_at IS NULL
      ELSE scholarship_review IN ('ministry_half','verified_ministry_half','financial_half','financial_full','declined')
        AND scholarship_reviewed_by IS NOT NULL AND scholarship_reviewed_at IS NOT NULL
    END
  ),
  ADD CONSTRAINT program_scholarship_pending CHECK (
    scholarship_review IS DISTINCT FROM 'pending' OR (
      payment_amount_krw IS NULL AND payment_amount_usd IS NULL
      AND status NOT IN ('payment_pending','confirmed')
    )
  );

-- Status RPCs cannot grant a scholarship or bypass review, even via SECURITY DEFINER.
CREATE FUNCTION public.guard_program_scholarship_review()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.scholarship_review IS NOT NULL AND NEW.scholarship_review <> 'pending' THEN
      RAISE EXCEPTION 'scholarship_decision_on_insert';
    END IF;
  ELSIF (NEW.scholarship_review, NEW.scholarship_reviewed_by, NEW.scholarship_reviewed_at)
    IS DISTINCT FROM (OLD.scholarship_review, OLD.scholarship_reviewed_by, OLD.scholarship_reviewed_at) THEN
    IF auth.role() IS DISTINCT FROM 'service_role'
       OR coalesce(OLD.scholarship_review, 'pending') <> 'pending'
       OR NEW.scholarship_review IS NULL
       OR OLD.status NOT IN ('received','contacted','waitlisted')
       OR OLD.confirmation_email_attempted_at IS NOT NULL
       OR OLD.confirmation_email_sent_at IS NOT NULL OR OLD.registration_email_sent_at IS NOT NULL THEN
      RAISE EXCEPTION 'scholarship_review_locked';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER guard_program_scholarship_review
BEFORE INSERT OR UPDATE ON public.program_applications
FOR EACH ROW EXECUTE FUNCTION public.guard_program_scholarship_review();
