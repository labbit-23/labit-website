"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertIcon, Box, Button, Checkbox, CheckboxGroup, Container, FormControl, FormErrorMessage, FormHelperText, FormLabel, Grid, Heading, HStack, Icon, Input, Radio, RadioGroup, Select, Stack, Text, Textarea, VStack } from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";
import { SiteFooter, SiteNav } from "./site";
import { CALL_DISPLAY, CALL_TEL, WHATSAPP_URL } from "../siteConfig";
import { track } from "../lib/analytics";

const SITEKEY = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY;

const AVAIL = [["morning", "Mornings"], ["on_call", "On call"], ["evenings", "Evenings"], ["weekends", "Weekends"]];
const QUALS = [["dmlt_bmlt", "DMLT / BMLT"], ["phlebotomy_certificate", "Phlebotomy certificate"], ["nursing", "Nursing"], ["other", "Other"], ["none_yet", "None yet"]];
const LANGS = [["english", "English"], ["hindi", "Hindi"], ["telugu", "Telugu"], ["urdu", "Urdu"], ["tamil", "Tamil"], ["kannada", "Kannada"], ["malayalam", "Malayalam"], ["marathi", "Marathi"], ["bengali", "Bengali"], ["other", "Other"]];

const STEPS = ["Apply with the form below", "We call you to talk it through", "ID and credential verification, and training", "Start with assigned visits"];
const FAQ = [
  ["Is this a job or a contract?", "Contract work. You choose the shifts you can cover; full terms are shared at onboarding."],
  ["Do I need to be qualified?", "A DMLT/BMLT, phlebotomy certificate or nursing background helps. If you have none yet, still tell us, and we will explain what training is needed."],
  ["What happens to the samples?", "You label and batch the samples and deliver them to the SDRC lab. For now, transport to the lab is at your own cost. Labit sample hubs may be added later."],
  ["When will I start?", "We are building our network step by step and will contact applicants as we expand. Before anyone is assigned visits we will complete ID and credential verification and sign an agreement."],
  ["What do I earn?", "Visit fees are shared with you through a weekly settlement from Labit. Full terms are shared at onboarding."],
];

const PIN_RE = /^[1-9]\d{5}$/;

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  const d = f.phone.replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(d)) e.phone = "Enter a 10-digit mobile number";
  const pins = f.pincodes.split(/[\s,]+/).filter(Boolean);
  if (pins.length < 1 || pins.length > 10) e.pincodes = "Enter 1 to 10 pincodes";
  else if (!pins.every((p) => PIN_RE.test(p))) e.pincodes = "Each pincode must be 6 digits";
  if (!f.availability.length) e.availability = "Choose at least one";
  if (!/^\d{1,2}$/.test(f.experience_years)) e.experience_years = "Enter years of experience (0 to 60)";
  if (!f.qualification) e.qualification = "Choose a qualification";
  if (!f.vehicle) e.vehicle = "Choose an option";
  if (!f.batch) e.batch = "Choose yes or no";
  if (!f.languages.length) e.languages = "Choose at least one language";
  if (f.notes.length > 500) e.notes = "Keep it under 500 characters";
  if (!f.consent) e.consent = "Please tick the consent box";
  return e;
}

const INITIAL = { name: "", phone: "", pincodes: "", availability: [], experience_years: "", qualification: "", vehicle: "", batch: "", languages: [], notes: "", consent: false, website: "" };

export default function JoinPage({ joinReady = false }) {
  const [f, setF] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | done | error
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
    const e = validate(f);
    setErrors(e);
    if (Object.keys(e).length) {
      const first = document.querySelector("[aria-invalid='true']");
      if (first) first.focus();
      return;
    }
    setState("sending");
    const payload = {
      name: f.name.trim(),
      phone: f.phone.trim(),
      pincodes: f.pincodes.split(/[\s,]+/).filter(Boolean),
      availability: f.availability,
      experience_years: parseInt(f.experience_years, 10),
      qualification: f.qualification,
      vehicle: f.vehicle,
      can_batch_and_deliver: f.batch === "yes",
      languages: f.languages,
      notes: f.notes.trim(),
      consent: true,
      website: f.website,
    };
    if (SITEKEY) payload.turnstile_token = tsToken.current;
    try {
      const r = await fetch("/api/join", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { track("join_submit"); setState("done"); return; }
      if (j.errors && typeof j.errors === "object") setErrors(j.errors);
      setMsg(j.message || "");
      setState("error");
    } catch {
      setMsg("");
      setState("error");
    }
  }

  const field = { bg: "whiteAlpha.100", borderColor: "whiteAlpha.400", _hover: { borderColor: "whiteAlpha.600" } };
  const opt = { style: { color: "#000" } };

  return (
    <Box minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)">
      <Container maxW="5xl" py={{ base: 6, md: 10 }}>
        <SiteNav />

        <Box maxW="3xl" mb={{ base: 8, md: 10 }}>
          <Text display="inline-block" mb={4} fontSize="xs" letterSpacing="0.24em" px={3} py={1} borderRadius="full" border="1px solid" borderColor="cyan.400" color="cyan.200">WORK WITH LABIT</Text>
          <Heading as="h1" fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1.15" mb={4}>Phlebotomist opportunities</Heading>
          <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800">
            Collect samples at patients' homes as a Labit contract phlebotomist. Work mornings, on call, evenings or weekends, whatever fits your day.
          </Text>
        </Box>

        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={5} mb={8}>
          <Box p={5} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)">
            <Heading as="h2" size="md" mb={3}>The role</Heading>
            <VStack align="stretch" spacing={2}>
              {["Home sample collection visits", "Label and batch the samples you collect", "Deliver them to the SDRC lab (getting them there is at your own cost for now; Labit sample hubs may be added later)", "Flexible morning, on-call, evening and weekend work", "Visit fees are shared with you through a weekly settlement from Labit. Full terms are shared at onboarding."].map((p) => (
                <HStack key={p} align="flex-start" spacing={2}>
                  <Icon as={CheckCircleIcon} boxSize={3.5} mt="4px" color="teal.200" />
                  <Text fontSize="sm" color="whiteAlpha.800">{p}</Text>
                </HStack>
              ))}
            </VStack>
          </Box>
          <Box p={5} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)">
            <Heading as="h2" size="md" mb={3}>How it works</Heading>
            <VStack as="ol" align="stretch" spacing={2} pl={5}>
              {STEPS.map((s) => <Text as="li" key={s} fontSize="sm" color="whiteAlpha.800">{s}</Text>)}
            </VStack>
          </Box>
        </Grid>

        <Box id="apply" p={{ base: 5, md: 7 }} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)" mb={8} scrollMarginTop="110px">
          <Heading as="h2" size="lg" mb={4}>Register your interest</Heading>

          {state === "done" ? (
            <Alert status="success" borderRadius="lg" role="status" alignItems="flex-start">
              <AlertIcon />
              <AlertDescription color="black"><strong>Thanks, we will contact you.</strong> We will call or message you on WhatsApp to talk it through.</AlertDescription>
            </Alert>
          ) : !joinReady ? (
            <Box>
              <Text color="whiteAlpha.800" mb={4}>Applications open shortly. Call or WhatsApp us to register your interest.</Text>
              <HStack spacing={3} flexWrap="wrap">
                <Button as="a" href={`tel:${CALL_TEL}`} bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Call {CALL_DISPLAY}</Button>
                <Button as="a" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>WhatsApp</Button>
                <Button as="a" href="mailto:hello@labit.online" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>hello@labit.online</Button>
              </HStack>
            </Box>
          ) : (
            <form onSubmit={submit} noValidate>
              {state === "error" ? (
                <Alert status="error" borderRadius="lg" mb={5} role="alert" alignItems="flex-start">
                  <AlertIcon />
                  <AlertDescription color="black">
                    {msg || "Something went wrong sending your details."} You can also <a href={`tel:${CALL_TEL}`} style={{ textDecoration: "underline" }}>call {CALL_DISPLAY}</a> or{" "}
                    <a href={WHATSAPP_URL} style={{ textDecoration: "underline" }}>message us on WhatsApp</a>.
                  </AlertDescription>
                </Alert>
              ) : null}

              <Stack spacing={5}>
                <FormControl isRequired isInvalid={!!errors.name}>
                  <FormLabel>Full name</FormLabel>
                  <Input {...field} autoComplete="name" maxLength={80} value={f.name} onChange={(e) => set("name", e.target.value)} />
                  <FormErrorMessage>{errors.name}</FormErrorMessage>
                </FormControl>

                <FormControl isRequired isInvalid={!!errors.phone}>
                  <FormLabel>Mobile number (WhatsApp)</FormLabel>
                  <Input {...field} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={f.phone} onChange={(e) => set("phone", e.target.value)} />
                  <FormErrorMessage>{errors.phone}</FormErrorMessage>
                </FormControl>

                <FormControl isRequired isInvalid={!!errors.pincodes}>
                  <FormLabel>Pincodes you can cover</FormLabel>
                  <Input {...field} inputMode="numeric" placeholder="500003, 500009" value={f.pincodes} onChange={(e) => set("pincodes", e.target.value)} />
                  <FormHelperText color="whiteAlpha.700">Up to 10 pincodes, 6 digits each, separated by commas or spaces.</FormHelperText>
                  <FormErrorMessage>{errors.pincodes}</FormErrorMessage>
                </FormControl>

                <FormControl as="fieldset" isRequired isInvalid={!!errors.availability}>
                  <FormLabel as="legend">Availability</FormLabel>
                  <CheckboxGroup value={f.availability} onChange={(v) => set("availability", v)}>
                    <Stack direction={{ base: "column", sm: "row" }} spacing={{ base: 2, sm: 6 }}>
                      {AVAIL.map(([v, l]) => <Checkbox key={v} value={v}>{l}</Checkbox>)}
                    </Stack>
                  </CheckboxGroup>
                  <FormErrorMessage>{errors.availability}</FormErrorMessage>
                </FormControl>

                <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={5}>
                  <FormControl isRequired isInvalid={!!errors.experience_years}>
                    <FormLabel>Years of experience</FormLabel>
                    <Input {...field} type="number" inputMode="numeric" min={0} max={60} value={f.experience_years} onChange={(e) => set("experience_years", e.target.value)} />
                    <FormErrorMessage>{errors.experience_years}</FormErrorMessage>
                  </FormControl>
                  <FormControl isRequired isInvalid={!!errors.qualification}>
                    <FormLabel>Qualification</FormLabel>
                    <Select {...field} placeholder="Select" value={f.qualification} onChange={(e) => set("qualification", e.target.value)}>
                      {QUALS.map(([v, l]) => <option key={v} value={v} {...opt}>{l}</option>)}
                    </Select>
                    <FormErrorMessage>{errors.qualification}</FormErrorMessage>
                  </FormControl>
                </Grid>

                <FormControl as="fieldset" isRequired isInvalid={!!errors.vehicle}>
                  <FormLabel as="legend">Vehicle</FormLabel>
                  <RadioGroup value={f.vehicle} onChange={(v) => set("vehicle", v)}>
                    <Stack direction="row" spacing={6}>
                      <Radio value="none">None</Radio><Radio value="bike">Bike</Radio><Radio value="car">Car</Radio>
                    </Stack>
                  </RadioGroup>
                  <FormErrorMessage>{errors.vehicle}</FormErrorMessage>
                </FormControl>

                <FormControl as="fieldset" isRequired isInvalid={!!errors.batch}>
                  <FormLabel as="legend">I can batch and deliver samples to the lab</FormLabel>
                  <RadioGroup value={f.batch} onChange={(v) => set("batch", v)}>
                    <Stack direction="row" spacing={6}><Radio value="yes">Yes</Radio><Radio value="no">No</Radio></Stack>
                  </RadioGroup>
                  <FormErrorMessage>{errors.batch}</FormErrorMessage>
                </FormControl>

                <FormControl as="fieldset" isRequired isInvalid={!!errors.languages}>
                  <FormLabel as="legend">Languages you speak</FormLabel>
                  <CheckboxGroup value={f.languages} onChange={(v) => set("languages", v)}>
                    <Box display="flex" flexWrap="wrap" columnGap={5} rowGap={2}>
                      {LANGS.map(([v, l]) => <Checkbox key={v} value={v}>{l}</Checkbox>)}
                    </Box>
                  </CheckboxGroup>
                  <FormErrorMessage>{errors.languages}</FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.notes}>
                  <FormLabel>Message (optional)</FormLabel>
                  <Textarea {...field} rows={3} maxLength={500} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
                  <FormHelperText color="whiteAlpha.700">{f.notes.length}/500</FormHelperText>
                  <FormErrorMessage>{errors.notes}</FormErrorMessage>
                </FormControl>

                {/* Honeypot: hidden from people and assistive tech */}
                <Box aria-hidden="true" position="absolute" left="-9999px" top="auto" w="1px" h="1px" overflow="hidden">
                  <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} /></label>
                </Box>

                {SITEKEY ? <div ref={tsBox} /> : null}

                <FormControl isRequired isInvalid={!!errors.consent}>
                  <Checkbox isChecked={f.consent} isInvalid={!!errors.consent} onChange={(e) => set("consent", e.target.checked)} alignItems="flex-start">
                    <Text fontSize="sm">I agree to be contacted on WhatsApp or by phone about phlebotomist opportunities. Terms are shared at onboarding.</Text>
                  </Checkbox>
                  <FormErrorMessage>{errors.consent}</FormErrorMessage>
                </FormControl>

                <Button type="submit" size="lg" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }} isLoading={state === "sending"} loadingText="Sending" alignSelf="flex-start">
                  Submit
                </Button>
              </Stack>
            </form>
          )}
        </Box>

        <Box mb={8}>
          <Heading as="h2" size="md" mb={3}>Questions</Heading>
          <VStack align="stretch" spacing={4}>
            {FAQ.map(([q, a]) => (
              <Box key={q}>
                <Heading as="h3" size="sm" mb={1}>{q}</Heading>
                <Text fontSize="sm" color="whiteAlpha.800">{a}</Text>
              </Box>
            ))}
          </VStack>
        </Box>
        <SiteFooter />
      </Container>
    </Box>
  );
}
