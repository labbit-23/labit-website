"use client";

import NextLink from "next/link";
import { Box, Button, Container, Grid, Heading, HStack, Icon, Text, VStack } from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";
import { SiteFooter, SiteNav } from "./site";
import Partners from "./Partners";
import LeadForm from "./LeadForm";

const TRACKS = [
  {
    id: "centre",
    tag: "Labit centres",
    title: "Open a Labit diagnostic centre",
    text: "Run a Labit-branded centre that sends samples to SDRC, which operates as a branch of the network, while your centre operates independently.",
    points: ["The Labit brand and patient app", "Samples processed at SDRC", "Registration, billing and reports on the Labit platform", "Your own centre, run your way"],
    subject: "Labit%20centre%20partnership",
    cta: "Express interest",
  },
  {
    id: "software",
    tag: "Software solutions",
    title: "Software solutions for your lab",
    text: "Run your own laboratory on the Labit platform: the LIS engine, front-desk and operations tools, a patient app, and analyzer and WhatsApp integrations.",
    points: ["Labit Core, Desk, Hub and App", "Analyzer interfacing (HL7 / ASTM)", "Automated WhatsApp report delivery", "Start with one product or adopt them all"],
    subject: "Labit%20software%20solutions",
    cta: "Talk to us about software",
    href: "/platform",
    hrefLabel: "See the platform",
  },
];

const JOIN_TRACK = {
  id: "phlebotomists",
  tag: "Phlebotomists",
  title: "Work with Labit as a phlebotomist",
  text: "Collect samples at patients' homes on flexible morning, on-call, evening and weekend shifts as a contract phlebotomist.",
  points: ["Home sample collection visits", "Flexible shifts that fit your day", "You keep the visit fees you collect", "Verification and training at onboarding"],
  href: "/join",
  hrefLabel: "Register your interest",
  internalOnly: true,
};

export default function PartnerHome({ leadsReady = false }) {
  const tracks = [...TRACKS, JOIN_TRACK];
  return (
    <Box minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)">
      <Container maxW="7xl" py={{ base: 6, md: 10 }}>
        <SiteNav />

        <Box maxW="3xl" mb={{ base: 10, md: 12 }}>
          <Text display="inline-block" mb={4} fontSize="xs" letterSpacing="0.24em" px={3} py={1} borderRadius="full" border="1px solid" borderColor="cyan.400" color="cyan.200">PARTNER WITH US</Text>
          <Heading fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1.15" mb={4}>Build with Labit</Heading>
          <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800">
            Whether you want to open a Labit centre or run your own lab on our software, tell us what you have in mind and we'll get back to you.
          </Text>
        </Box>

        <Box id="connections" mb={8} p={{ base: 5, md: 7 }} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)" scrollMarginTop="120px">
          <Heading size="lg" mb={3}>DEXA reporting and lab integrations</Heading>
          <Text color="whiteAlpha.800" maxW="3xl" mb={4}>
            Turn GE Lunar DPX scan output into formatted bone density and body composition reports.
            Labit also connects HL7 and ASTM analysers, DICOM imaging and ECG, with report delivery through WhatsApp and the Labit patient app.
          </Text>
          <HStack spacing={3} flexWrap="wrap">
            <Button as={NextLink} href="/connections" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Explore connections</Button>
            <Button as={NextLink} href="/connections#dexa" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200" }}>See the DEXA sample</Button>
          </HStack>
        </Box>

        <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={5} mb={10}>
          {tracks.map((t) => (
            <Box key={t.id} id={t.id} p={{ base: 5, md: 6 }} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)" scrollMarginTop="110px">
              <Text fontSize="xs" letterSpacing="0.18em" color="cyan.200" textTransform="uppercase" mb={1}>{t.tag}</Text>
              <Heading size="md" mb={2}>{t.title}</Heading>
              <Text fontSize="sm" color="whiteAlpha.800" mb={4}>{t.text}</Text>
              <VStack align="stretch" spacing={2} mb={5}>
                {t.points.map((p) => (
                  <HStack key={p} align="flex-start" spacing={2}>
                    <Icon as={CheckCircleIcon} boxSize={3.5} mt="4px" color="teal.200" />
                    <Text fontSize="sm" color="whiteAlpha.800">{p}</Text>
                  </HStack>
                ))}
              </VStack>
              <HStack spacing={3} flexWrap="wrap">
                {t.internalOnly ? (
                  <Button as={NextLink} href={t.href} bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>{t.hrefLabel}</Button>
                ) : (
                  <Button as="a" href={`mailto:hello@labit.online?subject=${t.subject}`} bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>{t.cta}</Button>
                )}
                {t.href && !t.internalOnly ? (
                  <Button as={NextLink} href={t.href} variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>{t.hrefLabel}</Button>
                ) : null}
              </HStack>
            </Box>
          ))}
        </Grid>

        <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={5} mb={10}>
          <Box id="centre-enquiry" scrollMarginTop="110px">
            <LeadForm ready={leadsReady} kind="centre_partner" title="Open a Labit centre" intro="Tell us a little about yourself and your city, and we will be in touch." fields={["name", "phone", "email", "city", "organisation", "message"]} submitLabel="Send centre enquiry" />
          </Box>
          <Box id="software-enquiry" scrollMarginTop="110px">
            <LeadForm ready={leadsReady} kind="software_enquiry" title="Software for your lab" intro="Tell us about your lab and what you would like to run on Labit." fields={["name", "phone", "email", "city", "organisation", "message"]} submitLabel="Send software enquiry" />
          </Box>
        </Grid>

        <Partners />

        <Text fontSize="sm" color="whiteAlpha.600" mb={2}>
          Terms, locations and onboarding details for centres are being finalised, and we'll share them directly with interested partners.
        </Text>
        <Text fontSize="sm" color="whiteAlpha.600">
          Looking for tests? <NextLink href="https://app.labit.online" style={{ color: "#81E6D9", textDecoration: "underline" }}>Labit Diagnostics</NextLink>. Phlebotomist? <NextLink href="/join" style={{ color: "#81E6D9", textDecoration: "underline" }}>Work with Labit</NextLink>.
        </Text>
        <SiteFooter />
      </Container>
    </Box>
  );
}
