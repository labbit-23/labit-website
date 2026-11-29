"use client";

import NextLink from "next/link";
import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  GridItem,
  Heading,
  HStack,
  Icon,
  Link,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import { ArrowForwardIcon, CheckCircleIcon } from "@chakra-ui/icons";
import { PRODUCTS, ScreenFrame, SiteFooter, SiteNav } from "./site";
import Partners from "./Partners";

const FLOW = [
  { step: "Order", text: "Register the patient, bill the tests and book the visit." },
  { step: "Collect", text: "Home or centre collection, with labels and chain of custody." },
  { step: "Receive", text: "Samples scanned in and routed to the right bench." },
  { step: "Test", text: "Analyzers post results straight in; manual entry where needed." },
  { step: "Verify", text: "Reference ranges, flags, delta checks and critical-value callbacks." },
  { step: "Approve", text: "Pathologist sign-off with a full audit trail." },
  { step: "Deliver", text: "Branded PDF reports to the patient on WhatsApp and the app." },
];

const SCREENS = [
  { title: "Labit Desk / Registration", caption: "Register a patient and bill the order in one flow.", slug: "desk-registration" },
  { title: "Labit Desk / Result entry", caption: "Results with reference ranges, flags and delta checks.", slug: "desk-results" },
  { title: "Labit Desk / Consultant view", caption: "Approval queue for the pathologist, with report preview.", slug: "desk-consultant" },
  { title: "Labit Hub / Home visits", caption: "Schedule and track home collections across time slots.", slug: "hub-visits" },
  { title: "Labit Hub / Operations dashboard", caption: "Dispatch, system health and website traffic at a glance.", slug: "hub-cto" },
  { title: "Labit App / Reports", caption: "Patients see every report and trend in one place.", slug: "app-reports" },
];

const CONNECTIONS = [
  { title: "Analyzer interfacing", text: "Instruments post results over HL7 and ASTM into the lab, with matching and quality checks before anything is released." },
  { title: "WhatsApp report delivery", text: "Approved reports go to the patient automatically, with retries, reconciliation and a delivery trail you can audit." },
  { title: "Imaging and DEXA", text: "Radiology and bone-density reports flow into the same patient record and the same delivery pipeline." },
  { title: "Monitoring on every link", text: "Every connection reports its health, so a stalled interface or failed send shows up before a patient asks." },
];

const portalCards = [
  { title: "Lab Admin Demo", text: "Demo workspace for booking, reporting, users, and operational policies.", href: "/demo/lab-admin" },
  { title: "Collection Centre Demo", text: "Demo panel for pickup coordination and execution tracking.", href: "/demo/collection-centre" },
  { title: "Logistics Demo", text: "Demo panel for route, visit, and status operations.", href: "/demo/logistics" },
  { title: "DEXA / Bone Density Demo", text: "Bone density and body composition reporting portal.", href: "/demo/dexa" },
];

function SectionHeading({ eyebrow, title, children }) {
  return (
    <Box mb={6} maxW="3xl">
      {eyebrow ? (
        <Text fontSize="xs" letterSpacing="0.22em" color="cyan.200" mb={2}>{eyebrow}</Text>
      ) : null}
      <Heading fontSize={{ base: "2xl", md: "3xl" }} mb={2}>{title}</Heading>
      {children ? <Text color="whiteAlpha.800">{children}</Text> : null}
    </Box>
  );
}

export default function PlatformHome() {
  return (
    <Box id="top" minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)" position="relative" overflow="hidden">
      <Container maxW="7xl" py={{ base: 6, md: 10 }} position="relative" zIndex={1}>
        <SiteNav />

        {/* Hero */}
        <Grid templateColumns={{ base: "1fr", lg: "1.15fr 0.85fr" }} gap={{ base: 10, lg: 14 }} alignItems="center">
          <GridItem>
            <Text display="inline-block" mb={4} fontSize="xs" letterSpacing="0.24em" px={3} py={1} borderRadius="full" border="1px solid" borderColor="cyan.400" color="cyan.200">THE LAB PLATFORM</Text>
            <Heading fontSize={{ base: "3xl", md: "5xl" }} lineHeight={{ base: "1.2", md: "1.1" }} mb={4}>
              One platform for the whole diagnostic lab, from order to report.
            </Heading>
            <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800" maxW="2xl" mb={8}>
              Labit connects your analyzers, front desk, field teams and patients. Core runs the lab, Desk and Hub give your people the tools, and the Labit App puts reports in patients' hands.
            </Text>
            <HStack spacing={4} flexWrap="wrap">
              <Button as={NextLink} href="#products" size="lg" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Explore the platform</Button>
              <Button as={NextLink} href="#contact" size="lg" variant="ghost" color="white" border="1px solid" borderColor="whiteAlpha.400" _hover={{ bg: "whiteAlpha.100", color: "white" }}>Talk to us</Button>
            </HStack>
          </GridItem>
          <GridItem>
            <ScreenFrame title="Labit Desk" caption="Sample data shown." src="" />
          </GridItem>
        </Grid>

        {/* Products */}
        <Box id="products" mt={{ base: 14, md: 20 }} scrollMarginTop="110px">
          <SectionHeading eyebrow="PRODUCTS" title="Five products, one connected system">
            Use them together or adopt them one at a time. They share one patient record and one audit trail.
          </SectionHeading>
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={4}>
            {PRODUCTS.map((p) => (
              <Box key={p.slug} id={p.slug} p={5} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100" backdropFilter="blur(6px)" transition="all 0.25s ease" _hover={{ transform: "translateY(-3px)", borderColor: "cyan.300", bg: "whiteAlpha.200" }}>
                <Text fontSize="xs" letterSpacing="0.18em" color="cyan.200" textTransform="uppercase" mb={1}>{p.tag}</Text>
                <Heading size="md" mb={1}>{p.name}</Heading>
                <Text fontSize="sm" color="whiteAlpha.700" mb={3}>{p.audience}</Text>
                <Text fontSize="sm" color="whiteAlpha.800" mb={4}>{p.blurb}</Text>
                <VStack align="stretch" spacing={2} mb={4}>
                  {p.points.map((pt) => (
                    <HStack key={pt} align="flex-start" spacing={2}>
                      <Icon as={CheckCircleIcon} boxSize={3.5} mt="4px" color="teal.200" />
                      <Text fontSize="sm" color="whiteAlpha.800">{pt}</Text>
                    </HStack>
                  ))}
                </VStack>
                <Link as={NextLink} href={`/products/${p.slug}`} fontSize="sm" color="cyan.200" _hover={{ color: "cyan.100" }}>
                  Learn more <ArrowForwardIcon />
                </Link>
              </Box>
            ))}
          </SimpleGrid>
        </Box>

        {/* Screens */}
        <Box id="screens" mt={{ base: 14, md: 20 }} scrollMarginTop="110px">
          <SectionHeading eyebrow="SEE IT WORKING" title="Real screens, sample data">
            Every screenshot comes from the live product running on a fictional demo lab. No real patient information appears anywhere on this site.
          </SectionHeading>
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={5}>
            {SCREENS.map((s) => (
              <ScreenFrame key={s.slug} title={s.title} caption={s.caption} />
            ))}
          </SimpleGrid>
        </Box>

        {/* Flow */}
        <Box id="flow" mt={{ base: 14, md: 20 }} scrollMarginTop="110px">
          <SectionHeading eyebrow="HOW IT FLOWS" title="From order to released report">
            The same seven steps run through every sample, and each one leaves a record.
          </SectionHeading>
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={3}>
            {FLOW.map((f, i) => (
              <Box key={f.step} p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="rgba(9, 20, 34, 0.72)">
                <Text fontSize="xs" color="cyan.200" letterSpacing="0.14em" mb={1}>STEP {i + 1}</Text>
                <Heading size="sm" mb={1}>{f.step}</Heading>
                <Text fontSize="sm" color="whiteAlpha.800">{f.text}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Box>

        {/* Connections */}
        <Box id="connections" mt={{ base: 14, md: 20 }} scrollMarginTop="110px">
          <SectionHeading eyebrow="CONNECTIONS" title="Where Labit started: connecting everything">
            Before the full platform, Labit was the connection layer between machines, messaging and operations. It still is.
          </SectionHeading>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            {CONNECTIONS.map((c) => (
              <Box key={c.title} p={5} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
                <Heading size="sm" mb={2}>{c.title}</Heading>
                <Text fontSize="sm" color="whiteAlpha.800">{c.text}</Text>
              </Box>
            ))}
          </SimpleGrid>
          <Box mt={6} borderRadius="2xl" overflow="hidden" border="1px solid" borderColor="whiteAlpha.300">
            <picture>
              <source media="(min-width: 48em)" srcSet="/labit-network-desktop.jpg" />
              <img src="/labit-network.jpg" alt="Labit information network connecting machines, messaging, operations teams and leadership views" style={{ width: "100%", height: "auto", display: "block" }} />
            </picture>
          </Box>
        </Box>

        <Box mt={{ base: 14, md: 20 }}><Partners /></Box>

        {/* Demos */}
        <Box id="portals" mt={{ base: 14, md: 20 }} scrollMarginTop="110px">
          <SectionHeading eyebrow="TRY IT" title="Interactive demo portals">
            Click through role-based workspaces with sample data.
          </SectionHeading>
          <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing={4}>
            {portalCards.map((item) => (
              <Box key={item.title} border="1px solid" borderColor="whiteAlpha.200" borderRadius="lg" p={4} bg="rgba(3, 10, 24, 0.7)">
                <Heading size="sm" mb={1}>{item.title}</Heading>
                <Text color="whiteAlpha.800" fontSize="sm" mb={3}>{item.text}</Text>
                <Button as={NextLink} href={item.href} size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>Open demo</Button>
              </Box>
            ))}
          </SimpleGrid>
        </Box>

        {/* Contact (form wired up once the lead endpoint exists) */}
        <Box id="contact" mt={{ base: 14, md: 20 }} scrollMarginTop="110px" p={{ base: 5, md: 8 }} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)">
          <Heading size="md" mb={2}>Talk to the Labit team</Heading>
          <Text color="whiteAlpha.800" mb={4}>
            For a walkthrough, a pilot or a rollout discussion, get in touch and we'll come back to you.
          </Text>
          <Flex gap={3} flexWrap="wrap">
            <Button as={Link} href="mailto:hello@labit.online" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>hello@labit.online</Button>
          </Flex>
        </Box>

        <SiteFooter />
      </Container>

      <Box as="style" dangerouslySetInnerHTML={{ __html: `html { scroll-behavior: smooth; }` }} />
    </Box>
  );
}
