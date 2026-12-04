/* USA Painting Group Inc.: spam guard for the estimate form.
   No captcha and no third party script. It runs before the request goes to Web3Forms and checks:
   - trap fields that people never see (bots fill every input they find)
   - time on the page and a real tap, click or key press
   - web links and throwaway email addresses in the answers
   - one minute between sends, and at most four sends per hour in the same browser
   Web3Forms also checks the `botcheck` field on its own server. */
window.FormGuard = (() => {
  const MIN_MS = 6000;
  const GAP_MS = 60 * 1000;
  const HOUR_MS = 60 * 60 * 1000;
  const MAX_SENDS = 4;
  const LOG_KEY = 'usap-form-sends';
  const PHONE = '(781) 579-0011';
  const LINK = /(https?:\/\/|www\.|\[url|<a\s|href\s*=)/i;
  const THROWAWAY = /@([\w-]+\.)*(mailinator|guerrillamail|guerrillamailblock|sharklasers|grr|10minutemail|tempmail|temp-mail|tempmailo|yopmail|trashmail|getnada|dispostable|maildrop|throwawaymail|fakeinbox|mintemail|mohmal|emailondeck|spamgourmet|moakt|tmpmail|mailnesia|burnermail)\./i;

  const MESSAGES = {
    again: 'Please check your details and send the request again.',
    links: `The form does not accept web links. Take the link out and send again, or call ${PHONE}.`,
    email: 'Use an email address you read every day, or leave this field empty.',
    gap: `We just got your request. To add something, wait a minute or call ${PHONE}.`,
    limit: `We already have several requests from this device. Call ${PHONE} and we will take it from there.`
  };

  const recent = () => {
    try { return (JSON.parse(localStorage.getItem(LOG_KEY)) || []).filter(t => Date.now() - t < HOUR_MS); }
    catch (e) { return []; }
  };

  const watch = form => {
    const start = Date.now();
    let human = false;
    const mark = e => { if (e.isTrusted) human = true; };
    ['pointerdown', 'touchstart', 'keydown', 'click', 'input'].forEach(t => form.addEventListener(t, mark, { passive: true }));
    const traps = [...form.querySelectorAll('[data-hp]')];

    return {
      /* Returns { trap: true } for a bot (show the thank you, send nothing),
         { message, field } when the visitor has something to fix, or {} when the request is clean.
         Trap fields are removed from `data`, so they never reach the inbox. */
      check(data) {
        const caught = traps.filter(el => (el.type === 'checkbox' ? el.checked : el.value.trim() !== ''));
        traps.forEach(el => data.delete(el.name));
        if (caught.length) {
          if (!human) return { trap: true };
          /* A person whose browser filled the hidden field: empty it and let them send again */
          caught.forEach(el => { if (el.type === 'checkbox') el.checked = false; else el.value = ''; });
          return { message: MESSAGES.again };
        }
        if (!human || Date.now() - start < MIN_MS) return { message: MESSAGES.again };
        if (['name', 'message', 'email', 'phone'].some(k => LINK.test(String(data.get(k) || '')))) return { message: MESSAGES.links };
        if (THROWAWAY.test(String(data.get('email') || ''))) return { message: MESSAGES.email, field: 'email' };
        const sends = recent();
        if (sends.length && Date.now() - sends[sends.length - 1] < GAP_MS) return { message: MESSAGES.gap };
        if (sends.length >= MAX_SENDS) return { message: MESSAGES.limit };
        return {};
      },
      sent() {
        try { localStorage.setItem(LOG_KEY, JSON.stringify([...recent(), Date.now()])); } catch (e) { /* storage blocked: no send limit here */ }
      }
    };
  };

  return { watch };
})();
