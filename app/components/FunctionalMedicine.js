"use client";

import { useState } from "react";
import { Box, Button, Heading, HStack, Text } from "@chakra-ui/react";
import { CALL_DISPLAY, CALL_TEL, WHATSAPP_NUMBER } from "../siteConfig";

// Draft menu. Describes goals and the tests looked at first; makes no claim that an infusion treats anything.
// A doctor must confirm every entry before the section is switched on.
const GOALS = [
  { name: "General wellness", about: "A routine check of how you are doing, and a plan built around what your results show.", tests: "Complete blood picture, vitamin D, vitamin B12, thyroid profile" },
  { name: "Inflammation", about: "For people who want to understand raised inflammation markers and what may be behind them.", tests: "hs-CRP, ESR, HbA1c, lipid profile" },
  { name: "Energy and fatigue", about: "For ongoing tiredness. We look for common causes before suggesting anything.", tests: "Iron studies, ferritin, vitamin B12, thyroid profile" },
  { name: "Hydration and recovery", about: "For recovery after exertion or a spell of being run down, if a doctor finds it suitable.", tests: "Electrolytes, kidney function, blood sugar" },
  { name: "Immunity support", about: "For people who want their nutrition levels reviewed after frequent illness.", tests: "Complete blood picture, vitamin D, zinc" },
];

export default function FunctionalMedicine() {
  const [active, setActive] = useState(0);
  const goal = GOALS[active];
  const ask = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Labit, I'd like to ask about a doctor consultation for IV infusion (${goal.name}).`)}`;
  return (
    <Box id="functional-medicine" scrollMarginTop="110px" mb={12}>
      <Text fontSize="xs" letterSpacing="0.22em" color="cyan.200" mb={2}>FUNCTIONAL MEDICINE</Text>
      <Heading size="md" mb={2}>IV infusion, guided by your test results</Heading>
      <Text color="whiteAlpha.800" mb={4} maxW="2xl">A doctor reviews your history and results first, and decides whether an infusion is suitable for you.</Text>
      <HStack spacing={2} flexWrap="wrap" rowGap={2} mb={3} role="group" aria-label="Choose a goal">
        {GOALS.map((g, i) => (
          <Button key={g.name} size="sm" borderRadius="full" aria-pressed={i === active} onClick={() => setActive(i)}
            bg={i === active ? "teal.300" : "whiteAlpha.100"} color={i === active ? "black" : "white"} _hover={{ bg: i === active ? "teal.200" : "whiteAlpha.300" }}>
            {g.name}
          </Button>
        ))}
      </HStack>
      <Box p={5} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="rgba(9, 20, 34, 0.72)">
        <Heading size="sm" mb={2}>{goal.name}</Heading>
        <Text fontSize="sm" color="whiteAlpha.800" mb={2}>{goal.about}</Text>
        <Text fontSize="sm" color="whiteAlpha.700" mb={4}>Tests usually looked at first: {goal.tests}.</Text>
        <HStack spacing={3} flexWrap="wrap" rowGap={2}>
          <Button as="a" href={ask} target="_blank" rel="noopener noreferrer" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Ask on WhatsApp</Button>
          <Button as="a" href={`tel:${CALL_TEL}`} variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>Call {CALL_DISPLAY}</Button>
        </HStack>
      </Box>
      <Text fontSize="xs" color="whiteAlpha.600" mt={3}>Given only after a doctor&apos;s assessment. IV infusion is not a substitute for medical treatment, may not be suitable for everyone, and results vary.</Text>
    </Box>
  );
}
