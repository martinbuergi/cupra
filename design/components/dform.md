---
id: dform
version: 0.1.0
lifecycle: interim
---

# Dform

## 1. Requirements

## 2. Rules and reasons

multi-step lead form (dynamic-forms "request-an-offer"): head, stepper, steps.
Two cells per row: a configuration cell (field spec) and the authored content.
  Heading            | pretitle h2, title h2
  Steps              | ordered list of step names (drives the stepper)
  Step               | step intro text (may be empty) — opens the next step
  Note               | required-fields note of the step
  Hidden <k=v …>     | hidden inputs (configuration only)
  Options <name> [hidden] [disabled] [required] [multiple] [values=a,b]
                     | title, [label], list of options, [error], [notes]
  Select <name> [required] | title, list of choices, [error]
  Inputs <name[:type]> …   | title, list of field labels (one per name)
  Consent <name> [disabled] | title, checkbox label, legal paragraphs
  Group [hidden] [disabled] | title only
  Dealers            | intro, search label, list of dealers (bold name, address lines)
  Buttons [back-hidden] [next-disabled] [submit] | back label, next label
A `disabled` fieldset is enabled once the visible fieldset before it is complete.
No request is ever sent: no lead-intake backend is connected (dynamic-features #1, interim);
the dealer list is the captured snapshot, map hidden (dynamic-features #2, interim).
  Confirmation | Thanks | Error | post-submit panels (headings, text, rating labels, CTAs)
  (an em in a panel heading is a form-field token, bound at submit time)
@ew-exempt configuration cells — read as the form definition, kept hidden in the DOM.
Decode tier: template-slotted (fields reconstructed by content).
