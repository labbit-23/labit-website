"use client";

import NextLink from "next/link";
import { Box, Button, Container, Heading, HStack, Icon, SimpleGrid, Text } from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";
import { SiteFooter, SiteNav } from "./site";
import Partners from "./Partners";

const WHAT_YOU_CAN_DO = [
  { title: "Book tests online", text: "Choose tests or health packages and pick a time that suits you." },
  { title: "Home sample collection", text: "A trained phlebotomist visits you, so you don't have to travel." },
  { title: "Reports where you are", text: "Your report arrives on WhatsApp and in the Labit App, with your history in one place." },
  { title: "Follow your sample", text: "See when your sample is collected, received and reported." },
];

const STEPS = [
  { step: "Book", text: "Online or on the Labit App." },
  { step: "Collect", text: "At home or at a Labit centre." },
  { step: "Processed at SDRC", text: "Samples are sent to SDRC for testing." },
  { step: "Report", text: "Delivered to you digitally." },
];

export default function DiagnosticsHome() {
  const mail = "mailto:hello@labit.online?subject=Labit%20Diagnostics%20updates";
  return (
    <Box minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)">
      <Container maxW="7xl" py={{ base: 6, md: 10 }}>
        <SiteNav />

        <Box maxW="3xl" mb={{ base: 10, md: 14 }}>
          <Text display="inline-block" mb={4} fontSize="xs" letterSpacing="0.24em" px={3} py={1} borderRadius="full" border="1px solid" borderColor="cyan.400" color="cyan.200">LAUNCHING SOON</Text>
          <Heading fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1.15" mb={4}>Labit Diagnostics</Heading>
          <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800" mb={8}>
            Lab tests made simple: book online, get your sample collected, and receive your report digitally. Samples are processed at SDRC.
          </Text>
          <HStack spacing={4} flexWrap="wrap">
            <Button as="a" href={mail} size="lg" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Get launch updates</Button>
            <Button as={NextLink} href="/partner" size="lg" variant="ghost" color="white" border="1px solid" borderColor="whiteAlpha.400" _hover={{ bg: "whiteAlpha.100", color: "white" }}>Open a Labit centre</Button>
          </HStack>
        </Box>

        <Heading size="md" mb={4}>What you'll be able to do</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={12}>
          {WHAT_YOU_CAN_DO.map((w) => (
            <Box key={w.title} p={5} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
              <HStack mb={2}><Icon as={CheckCircleIcon} color="teal.200" /><Heading size="sm">{w.title}</Heading></HStack>
              <Text fontSize="sm" color="whiteAlpha.800">{w.text}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <Heading size="md" mb={4}>How it works</Heading>
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={3} mb={12}>
          {STEPS.map((s, i) => (
            <Box key={s.step} p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="rgba(9, 20, 34, 0.72)">
              <Text fontSize="xs" color="cyan.200" letterSpacing="0.14em" mb={1}>STEP {i + 1}</Text>
              <Heading size="sm" mb={1}>{s.step}</Heading>
              <Text fontSize="sm" color="whiteAlpha.800">{s.text}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <Partners />

        <Text fontSize="sm" color="whiteAlpha.600">
          Labit also builds the software that diagnostic labs run on. <NextLink href="/" style={{ color: "#81E6D9", textDecoration: "underline" }}>See the platform</NextLink>.
        </Text>
        <SiteFooter />
      </Container>
    </Box>
  );
}
