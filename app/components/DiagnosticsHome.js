"use client";

import NextLink from "next/link";
import { Box, Button, Container, Heading, HStack, Icon, SimpleGrid, Text } from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";
import { SiteFooter, SiteNav } from "./site";
import Partners from "./Partners";
import LeadForm from "./LeadForm";
import FunctionalMedicine from "./FunctionalMedicine";
import { BOOKING_URL, CALL_DISPLAY, CALL_TEL, SHOW_FUNCTIONAL_MEDICINE, WHATSAPP_URL } from "../siteConfig";

const WHAT_YOU_CAN_DO = [
  { title: "Book tests online", text: "Choose tests or health packages and pick a time that suits you." },
  { title: "Home sample collection", text: "A trained phlebotomist visits you, so you don't have to travel." },
  { title: "Reports where you are", text: "Your report arrives on WhatsApp and in the Labit App, with your history in one place." },
  { title: "Follow your sample", text: "See when your sample is collected, received and reported." },
];

const STEPS = [
  { step: "Book", text: "Choose your tests and a time slot." },
  { step: "Collect", text: "Trained phlebotomists collect your sample at home, supported by SDRC's team." },
  { step: "Tested at SDRC", text: "Your sample is tested at SDRC, a NABL-accredited lab." },
  { step: "Report", text: "Your report is delivered digitally, on WhatsApp and the Labit App." },
];


export default function DiagnosticsHome({ leadsReady = false, bookReady = false }) {
  return (
    <Box minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)">
      <Container maxW="7xl" py={{ base: 6, md: 10 }}>
        <SiteNav />

        <Box maxW="3xl" mb={{ base: 10, md: 14 }}>
          <Text display="inline-block" mb={4} fontSize="xs" letterSpacing="0.24em" px={3} py={1} borderRadius="full" border="1px solid" borderColor="cyan.400" color="cyan.200">HOME DIAGNOSTICS</Text>
          <Heading fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1.15" mb={4}>Labit Diagnostics: lab tests at your doorstep</Heading>
          <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800" mb={8}>
            Book a test, get your sample collected at home, and receive your report digitally. Labit connects you with trained collection teams and an accredited partner lab, so diagnostics comes to you.
          </Text>
          <HStack spacing={4} flexWrap="wrap">
            {bookReady ? (
              <>
                <Button as={NextLink} href="/tests" size="lg" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Book a test</Button>
                <Button as={NextLink} href="/packages" size="lg" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Compare health packages</Button>
              </>
            ) : (
              <>
            <Button as={NextLink} href="/tests" size="lg" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Browse tests and packages</Button>
            <Button as="a" href={BOOKING_URL} size="lg" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Book a test</Button>
              </>
            )}
            <Button as="a" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" size="lg" variant="outline" color="white" borderColor="teal.300" _hover={{ bg: "whiteAlpha.200", color: "white" }}>Book on WhatsApp</Button>
            <Button as="a" href={`tel:${CALL_TEL}`} size="lg" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>Call {CALL_DISPLAY}</Button>
            <Button as={NextLink} href="/partner" size="lg" variant="ghost" color="white" border="1px solid" borderColor="whiteAlpha.400" _hover={{ bg: "whiteAlpha.100", color: "white" }}>Partner with us</Button>
          </HStack>
        </Box>

        <Heading size="md" mb={4}>What you can do</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={12}>
          {WHAT_YOU_CAN_DO.map((w) => (
            <Box key={w.title} p={5} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
              <HStack mb={2}><Icon as={CheckCircleIcon} color="teal.200" /><Heading size="sm">{w.title}</Heading></HStack>
              <Text fontSize="sm" color="whiteAlpha.800">{w.text}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <Heading id="how" size="md" mb={4} scrollMarginTop="110px">How it works</Heading>
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={3} mb={12}>
          {STEPS.map((s, i) => (
            <Box key={s.step} p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="rgba(9, 20, 34, 0.72)">
              <Text fontSize="xs" color="cyan.200" letterSpacing="0.14em" mb={1}>STEP {i + 1}</Text>
              <Heading size="sm" mb={1}>{s.step}</Heading>
              <Text fontSize="sm" color="whiteAlpha.800">{s.text}</Text>
            </Box>
          ))}
        </SimpleGrid>

        {SHOW_FUNCTIONAL_MEDICINE ? <FunctionalMedicine /> : null}

        <Partners />

        <Box id="contact" scrollMarginTop="110px" p={{ base: 5, md: 6 }} mb={10} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)">
          <Heading size="md" mb={2}>Need help booking?</Heading>
          <Text color="whiteAlpha.800" mb={4}>Call, message us on WhatsApp or write to us, and we'll help you choose and book.</Text>
          <HStack spacing={3} flexWrap="wrap">
            <Button as="a" href={`tel:${CALL_TEL}`} bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Call {CALL_DISPLAY}</Button>
            <Button as="a" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>WhatsApp</Button>
            <Button as="a" href="mailto:hello@labit.online" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>hello@labit.online</Button>
          </HStack>
        </Box>

        <Box mb={10} maxW="2xl">
          <LeadForm ready={leadsReady} kind="patient_callback" title="Request a call back" intro="Leave your number and we will call you to help choose and book." fields={["name", "phone", "preferred_time", "message"]} submitLabel="Request a call back" />
        </Box>

        <Text fontSize="sm" color="whiteAlpha.600">
          Labit is a technology company: we build the logistics and software that connect patients, collection teams and diagnostic labs. <NextLink href="/platform" style={{ color: "#81E6D9", textDecoration: "underline" }}>See the platform</NextLink>. Phlebotomist? <NextLink href="/join" style={{ color: "#81E6D9", textDecoration: "underline" }}>Work with Labit</NextLink>.
        </Text>
        <SiteFooter />
      </Container>
    </Box>
  );
}
