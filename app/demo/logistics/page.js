"use client";

import { Box, Container, Grid, GridItem, HStack, Heading, SimpleGrid, Spinner, Table, Tbody, Td, Text, Th, Thead, Tr, VStack } from "@chakra-ui/react";
import { useEffect, useState } from "react";

const STATUS_MAP = {
  booked:            { label: "Booked",          color: "#d97706", bg: "rgba(217,119,6,0.15)" },
  confirmed:         { label: "Confirmed",        color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  sample_collected:  { label: "Sample Collected", color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  report_dispatched: { label: "Dispatched",       color: "#8b5cf6", bg: "rgba(139,92,246,0.15)" },
};

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || { label: status, color: "#9ca3af", bg: "rgba(156,163,175,0.15)" };
  return (
    <Box as="span" px={2} py="1px" borderRadius="full" fontSize="xs" fontWeight="semibold"
      style={{ color: s.color, background: s.bg }}>
      {s.label}
    </Box>
  );
}

export default function LogisticsDemoPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/demo/logistics").then((r) => r.json()).then(setData)
      .catch(() => setData({ metrics: [], execGroups: [], events: [] }));
  }, []);

  if (!data) return <Box minH="100vh" display="grid" placeItems="center" bg="#111923"><Spinner color="cyan.300" size="xl" /></Box>;

  return (
    <Box minH="100vh" bg="#111923" color="white">
      <Box bg="rgba(7,18,30,0.97)" borderBottom="1px solid" borderColor="whiteAlpha.100" px={6} py={3} position="sticky" top={0} zIndex={10}>
        <HStack justify="space-between">
          <HStack spacing={3}>
            <Box w={2} h={5} bg="teal.400" borderRadius="sm" />
            <Text fontWeight="bold" fontSize="sm">Labit Field Ops</Text>
            <Box px={2} py="1px" bg="whiteAlpha.100" borderRadius="md" fontSize="xs" color="whiteAlpha.500">Demo</Box>
          </HStack>
          <Text fontSize="xs" color="whiteAlpha.400">Sat, 24 May 2026</Text>
        </HStack>
      </Box>

      <Container maxW="7xl" py={6}>
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
          {data.metrics.map((m) => (
            <Box key={m.label} p={4} border="1px solid" borderColor="whiteAlpha.200" borderRadius="xl" bg="whiteAlpha.50">
              <Text fontSize="xs" color="whiteAlpha.600" mb={1}>{m.label}</Text>
              <Text fontSize="xl" fontWeight="bold" color="cyan.200">{m.value}</Text>
              <Text fontSize="xs" color="green.300">{m.trend}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <Grid templateColumns={{ base: "1fr", xl: "1.5fr 0.5fr" }} gap={6}>
          <GridItem>
            <Heading size="sm" mb={4} color="whiteAlpha.700">Today's Visits by Executive</Heading>
            {(data.execGroups || []).map((group) => (
              <Box key={group.executive} mb={6}>
                <Text fontWeight="bold" color="teal.300" mb={2} fontSize="sm">{group.executive}</Text>
                <Box overflowX="auto" borderRadius="lg" border="1px solid" borderColor="whiteAlpha.100">
                  <Table size="sm" variant="simple">
                    <Thead bg="whiteAlpha.50">
                      <Tr>
                        <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Patient</Th>
                        <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Area</Th>
                        <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Slot</Th>
                        <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Code</Th>
                        <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Status</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {group.visits.map((v) => (
                        <Tr key={v.id}>
                          <Td borderColor="whiteAlpha.100">
                            <Text fontWeight="semibold" fontSize="sm">{v.patient}</Text>
                            <Text fontSize="xs" color="whiteAlpha.500" fontFamily="mono">{v.phone}</Text>
                          </Td>
                          <Td borderColor="whiteAlpha.100"><Text fontSize="sm">{v.area}</Text></Td>
                          <Td borderColor="whiteAlpha.100"><Text fontSize="sm">{v.slot}</Text></Td>
                          <Td borderColor="whiteAlpha.100"><Text fontSize="xs" color="whiteAlpha.400" fontFamily="mono">{v.code}</Text></Td>
                          <Td borderColor="whiteAlpha.100"><StatusBadge status={v.status} /></Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              </Box>
            ))}
          </GridItem>

          <GridItem>
            <Heading size="sm" mb={4} color="whiteAlpha.700">Live Event Feed</Heading>
            <VStack align="stretch" spacing={2}>
              {(data.events || []).map((e) => (
                <Box key={`${e.time}-${e.event}`} p={3} border="1px solid"
                  borderColor={e.priority === "high" ? "red.700" : "whiteAlpha.200"}
                  bg={e.priority === "high" ? "rgba(239,68,68,0.07)" : "whiteAlpha.50"}
                  borderRadius="lg">
                  <Text color="cyan.400" fontSize="xs" mb="2px">{e.time}</Text>
                  <Text fontSize="sm">{e.event}</Text>
                </Box>
              ))}
            </VStack>
          </GridItem>
        </Grid>
      </Container>
    </Box>
  );
}
