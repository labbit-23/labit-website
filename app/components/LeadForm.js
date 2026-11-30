"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Button, Checkbox, FormControl, FormErrorMessage, FormLabel, Heading, HStack, Input, Stack, Text, Textarea } from "@chakra-ui/react";
import { CALL_DISPLAY, CALL_TEL, WHATSAPP_URL } from "../siteConfig";
import { track } from "../lib/analytics";

const SITEKEY = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY || "";
const LABELS = { name: "Your name", phone: "Mobile number", email: "Email", organisation: "Organisation (optional)", city: "City", message: "Message (optional)", preferred_time: "Preferred time to call (optional)" };
const phoneOk = (v) => { let d = v.replace(/[\s\-()]/g, ""); if (d.startsWith("+91")) d = d.slice(3); else if (d.startsWith("91") && d.length === 12) d = d.slice(2); else if (d.startsWith("0") && d.length === 11) d = d.slice(1); return /^[6-9]\d{9}$/.test(d); };

function validate(f, fields) {
  const e = {};
  const name = f.name.trim();
  if (name.length < 2 || name.length > 80) e.name = "Enter your name";
  const hasPhone = fields.includes("phone"), hasEmail = fields.includes("email");
  if (f.phone.trim() && !phoneOk(f.phone.trim())) e.phone = "Enter a 10-digit mobile number";
  if (f.email.trim() && !/^[^\s<>@,;"]+@[^\s<>@,;"]+\.[^\s<>@,;"]+$/.test(f.email.trim())) e.email = "Enter a valid email address";
  if (!e.phone && !e.email && !(hasPhone && f.phone.trim()) && !(hasEmail && f.email.trim())) {
    if (hasPhone) e.phone = hasEmail ? "Enter a phone number or an email" : "Enter your mobile number"; else e.email = "Enter your email";
  }
  if (f.message.length > 1000) e.message = "Keep your message under 1000 characters";
  if (!f.consent) e.consent = "Please tick the box so we can contact you";
  return e;
}

export function LeadNotice({ title }) {
  return (
    <Box p={{ base: 4, md: 5 }} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.300" bg="whiteAlpha.100">
      {title ? <Heading size="md" mb={2}>{title}</Heading> : null}
      <Text color="whiteAlpha.800" mb={4}>Online requests open shortly. Please call or message us.</Text>
      <HStack spacing={3} flexWrap="wrap">
        <Button as="a" href={`tel:${CALL_TEL}`} bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Call {CALL_DISPLAY}</Button>
        <Button as="a" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>WhatsApp</Button>
        <Button as="a" href="mailto:hello@labit.online" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>hello@labit.online</Button>
      </HStack>
    </Box>
  );
}

export default function LeadForm({ ready = false, ...props }) {
  return ready ? <LeadFormInner {...props} /> : <LeadNotice title={props.title} />;
}

function LeadFormInner({ kind, title, intro, fields = ["name", "phone", "message"], submitLabel = "Send", details }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", organisation: "", city: "", message: "", preferred_time: "", consent: false, website: "" });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [ref, setRef] = useState("");
  const [msg, setMsg] = useState("");
  const tsToken = useRef("");
  const tsBox = useRef(null);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (!SITEKEY) return;
    const render = () => {
      if (window.turnstile && tsBox.current && !tsBox.current.dataset.done) {
        tsBox.current.dataset.done = "1";
        window.turnstile.render(tsBox.current, { sitekey: SITEKEY, callback: (t) => { tsToken.current = t; }, "expired-callback": () => { tsToken.current = ""; } });
      }
    };
    if (window.turnstile) return render();
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }, []);

  async function submit(ev) {
    ev.preventDefault();
    const e = validate(f, fields);
    setErrors(e);
    if (Object.keys(e).length) return;
    setState("sending");
    const d = { ...(details || {}) };
    if (fields.includes("preferred_time") && f.preferred_time.trim()) d.preferred_time = f.preferred_time.trim();
    const payload = { kind, name: f.name.trim(), consent: true, website: f.website };
    for (const k of ["phone", "email", "organisation", "city", "message"]) if (fields.includes(k) && f[k].trim()) payload[k] = f[k].trim();
    if (Object.keys(d).length) payload.details = d;
    if (SITEKEY) payload.turnstile_token = tsToken.current;
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { track("lead_submit", { kind }); setRef(j.ref || ""); setState("done"); return; }
      if (j.errors && typeof j.errors === "object") setErrors(j.errors);
      setMsg(j.message || "");
      setState("error");
    } catch {
      setMsg("");
      setState("error");
    }
  }

  const field = { bg: "whiteAlpha.100", borderColor: "whiteAlpha.400", _hover: { borderColor: "whiteAlpha.600" } };
  const box = { p: { base: 5, md: 6 }, borderRadius: "2xl", border: "1px solid", borderColor: "whiteAlpha.300", bg: "rgba(8, 19, 36, 0.75)" };

  if (state === "done") {
    return (
      <Box {...box} role="status">
        <Heading size="md" mb={2}>Thank you, we have your request</Heading>
        <Text color="whiteAlpha.800">We will get back to you soon.{ref ? ` Your reference is ${ref}.` : ""}</Text>
      </Box>
    );
  }

  return (
    <Box {...box} as="form" onSubmit={submit} noValidate>
      <Heading size="md" mb={2}>{title}</Heading>
      {intro ? <Text color="whiteAlpha.800" mb={4}>{intro}</Text> : null}
      <Stack spacing={3}>
        {fields.map((k) => (
          <FormControl key={k} isInvalid={!!errors[k]}>
            <FormLabel fontSize="sm" mb={1}>{LABELS[k]}</FormLabel>
            {k === "message" ? (
              <Textarea {...field} rows={3} maxLength={1000} value={f.message} onChange={(e) => set("message", e.target.value)} />
            ) : (
              <Input {...field} type={k === "email" ? "email" : k === "phone" ? "tel" : "text"} inputMode={k === "phone" ? "tel" : undefined} maxLength={k === "email" ? 120 : 80} value={f[k]} onChange={(e) => set(k, e.target.value)} />
            )}
            <FormErrorMessage>{errors[k]}</FormErrorMessage>
          </FormControl>
        ))}
        <Box position="absolute" left="-10000px" aria-hidden="true">
          <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} /></label>
        </Box>
        <FormControl isInvalid={!!errors.consent}>
          <Checkbox colorScheme="teal" isChecked={f.consent} onChange={(e) => set("consent", e.target.checked)}>I agree to be contacted about my request.</Checkbox>
          <FormErrorMessage>{errors.consent}</FormErrorMessage>
        </FormControl>
        {SITEKEY ? <div ref={tsBox} /> : null}
        {state === "error" ? (
          <Box role="alert" p={3} borderRadius="md" border="1px solid" borderColor="red.300" bg="blackAlpha.300">
            <Text fontSize="sm" mb={2}>{msg || "Something went wrong sending your request."} You can also reach us directly:</Text>
            <HStack spacing={3} flexWrap="wrap">
              <Button as="a" size="sm" href={`tel:${CALL_TEL}`} bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Call {CALL_DISPLAY}</Button>
              <Button as="a" size="sm" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>WhatsApp</Button>
            </HStack>
          </Box>
        ) : null}
        <Box><Button type="submit" isLoading={state === "sending"} bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>{submitLabel}</Button></Box>
      </Stack>
    </Box>
  );
}
