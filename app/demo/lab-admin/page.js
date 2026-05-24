"use client";

import { Box, Container, HStack, Heading, SimpleGrid, Spinner, Tab, TabList, TabPanel, TabPanels, Table, Tabs, Tbody, Td, Text, Th, Thead, Tr, VStack } from "@chakra-ui/react";
import { useEffect, useState } from "react";

const STATUS_MAP = {
  booked:            { label: "Booked",           color: "#d97706", bg: "rgba(217,119,6,0.15)" },
  confirmed:         { label: "Confirmed",         color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  sample_collected:  { label: "Sample Collected",  color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  report_dispatched: { label: "Report Dispatched", color: "#8b5cf6", bg: "rgba(139,92,246,0.15)" },
  cancelled:         { label: "Cancelled",         color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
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

const CHIP_TONES = {
  total:       { color: "cyan.200",      border: "cyan.700" },
  booked:      { color: "green.300",     border: "green.700" },
  in_progress: { color: "blue.300",      border: "blue.700" },
  unprocessed: { color: "yellow.300",    border: "yellow.700" },
  rejected:    { color: "red.300",       border: "red.700" },
  closed:      { color: "whiteAlpha.500",border: "whiteAlpha.200" },
};

function BookingChip({ label, value, tone }) {
  const t = CHIP_TONES[tone] || CHIP_TONES.closed;
  return (
    <Box p={3} borderRadius="lg" border="1px solid" borderColor={t.border} bg="whiteAlpha.50" textAlign="center" minW="80px">
      <Text fontSize="xl" fontWeight="bold" color={t.color}>{value}</Text>
      <Text fontSize="xs" color="whiteAlpha.600" mt="1px">{label}</Text>
    </Box>
  );
}

export default function LabAdminDemoPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/demo/lab-admin").then((r) => r.json()).then(setData)
      .catch(() => setData({ bookingSummary: {}, metrics: [], visits: [], automations: [] }));
  }, []);

  if (!data) return <Box minH="100vh" display="grid" placeItems="center" bg="#111923"><Spinner color="cyan.300" size="xl" /></Box>;

  const visitGroups = (data.visits || []).reduce((acc, v) => {
    if (!acc[v.executive]) acc[v.executive] = [];
    acc[v.executive].push(v);
    return acc;
  }, {});

  const bs = data.bookingSummary || {};

  return (
    <Box minH="100vh" bg="#111923" color="white">
      <Box bg="rgba(7,18,30,0.97)" borderBottom="1px solid" borderColor="whiteAlpha.100" px={6} py={3} position="sticky" top={0} zIndex={10}>
        <HStack justify="space-between">
          <HStack spacing={3}>
            <Box w={2} h={5} bg="teal.400" borderRadius="sm" />
            <Text fontWeight="bold" fontSize="sm">Labit Admin</Text>
            <Box px={2} py="1px" bg="whiteAlpha.100" borderRadius="md" fontSize="xs" color="whiteAlpha.500">Demo</Box>
          </HStack>
          <Text fontSize="xs" color="whiteAlpha.400">Sat, 24 May 2026</Text>
        </HStack>
      </Box>

      <Container maxW="7xl" py={6}>
        <HStack spacing={3} mb={6} flexWrap="wrap">
          <BookingChip label="Total"       value={bs.total       ?? 18} tone="total" />
          <BookingChip label="Booked"      value={bs.booked      ?? 11} tone="booked" />
          <BookingChip label="In Progress" value={bs.in_progress ?? 2}  tone="in_progress" />
          <BookingChip label="Unprocessed" value={bs.unprocessed ?? 3}  tone="unprocessed" />
          <BookingChip label="Rejected"    value={bs.rejected    ?? 1}  tone="rejected" />
          <BookingChip label="Closed"      value={bs.closed      ?? 1}  tone="closed" />
        </HStack>

        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
          {data.metrics.map((m) => (
            <Box key={m.label} p={4} border="1px solid" borderColor="whiteAlpha.200" borderRadius="xl" bg="whiteAlpha.50">
              <Text fontSize="xs" color="whiteAlpha.600" mb={1}>{m.label}</Text>
              <Text fontSize="xl" fontWeight="bold" color="cyan.200">{m.value}</Text>
              <Text fontSize="xs" color="green.300">{m.trend}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <Tabs variant="enclosed" colorScheme="teal">
          <TabList borderColor="whiteAlpha.200">
            <Tab _selected={{ bg: "teal.800", color: "white", borderColor: "whiteAlpha.200" }} color="whiteAlpha.600" fontSize="sm">Today's Visits</Tab>
            <Tab _selected={{ bg: "teal.800", color: "white", borderColor: "whiteAlpha.200" }} color="whiteAlpha.600" fontSize="sm">Automations</Tab>
          </TabList>

          <TabPanels>
            <TabPanel px={0} pt={4}>
              {Object.entries(visitGroups).map(([exec, visits]) => (
                <Box key={exec} mb={6}>
                  <Text fontWeight="bold" color="teal.300" mb={2} fontSize="sm">{exec}</Text>
                  <Box overflowX="auto" borderRadius="lg" border="1px solid" borderColor="whiteAlpha.100">
                    <Table size="sm" variant="simple">
                      <Thead bg="whiteAlpha.50">
                        <Tr>
                          <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Patient</Th>
                          <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Area / Tests</Th>
                          <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Slot</Th>
                          <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Status</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {visits.map((v) => (
                          <Tr key={v.id}>
                            <Td borderColor="whiteAlpha.100">
                              <Text fontWeight="semibold" fontSize="sm">{v.patient}</Text>
                              <Text fontSize="xs" color="whiteAlpha.500" fontFamily="mono">{v.phone}</Text>
                            </Td>
                            <Td borderColor="whiteAlpha.100">
                              <Text fontWeight="semibold" fontSize="sm">{v.area}</Text>
                              <Text fontSize="xs" color="whiteAlpha.500">{v.tests}</Text>
                            </Td>
                            <Td borderColor="whiteAlpha.100"><Text fontSize="sm">{v.slot}</Text></Td>
                            <Td borderColor="whiteAlpha.100"><StatusBadge status={v.status} /></Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>
                </Box>
              ))}
            </TabPanel>

            <TabPanel px={0} pt={4}>
              <VStack align="stretch" spacing={3}>
                {data.automations.map((a) => (
                  <Box key={a.name} p={4} border="1px solid" borderColor="whiteAlpha.200" borderRadius="lg" bg="whiteAlpha.50">
                    <HStack justify="space-between">
                      <Text fontWeight="semibold" fontSize="sm">{a.name}</Text>
                      <Box px={2} py="1px" borderRadius="full" bg="green.900" color="green.300" fontSize="xs">{a.success}</Box>
                    </HStack>
                    <HStack mt={1} color="whiteAlpha.500" fontSize="xs" spacing={4}>
                      <Text>Runs: {a.runs}</Text>
                      <Text>Last: {a.lastRun}</Text>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Container>
    </Box>
  );
}
