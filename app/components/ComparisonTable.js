"use client";

import NextLink from "next/link";
import { Box, Link, Table, TableContainer, Tbody, Td, Th, Thead, Tr, Text } from "@chakra-ui/react";
import { buildComparison, triLabel } from "../lib/compare";
import { priceLabel } from "../lib/catalogue";
import { detailPath } from "../lib/slug";

const Tick = ({ on }) => (on ? <Text as="span" color="teal.200" aria-label="Included">{"✓"}</Text> : <Text as="span" color="whiteAlpha.500" aria-label="Not listed">{"–"}</Text>);

// Side-by-side table for up to 3 package variants. currentId highlights one column (detail page mini comparison).
export default function ComparisonTable({ variants, currentId, caption }) {
  const { variants: vs, inclusions } = buildComparison(variants);
  if (vs.length < 2) return null;
  const cell = { borderColor: "whiteAlpha.200", fontSize: "sm" };
  const hl = (v) => (currentId && v.id === currentId ? { bg: "whiteAlpha.100" } : {});
  return (
    <TableContainer borderRadius="xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)">
      <Table size="sm" variant="simple" minW="480px">
        {caption ? <Box as="caption" p={3} textAlign="left" fontSize="sm" color="whiteAlpha.800">{caption}</Box> : null}
        <Thead>
          <Tr>
            <Th {...cell} color="whiteAlpha.700">Compare</Th>
            {vs.map((v) => (
              <Th key={v.id} {...cell} {...hl(v)} color="white" textTransform="none" letterSpacing="normal" whiteSpace="normal">
                <Link as={NextLink} href={detailPath(v)} color="cyan.200">{v.name}</Link>
                {v.group_name ? <Text fontSize="xs" color="whiteAlpha.600" fontWeight="normal">{v.group_name}</Text> : null}
              </Th>
            ))}
          </Tr>
        </Thead>
        <Tbody>
          <Tr><Th {...cell} scope="row" color="whiteAlpha.700">Indicative price</Th>{vs.map((v) => <Td key={v.id} {...cell} {...hl(v)}>{priceLabel(v.price)}</Td>)}</Tr>
          <Tr><Th {...cell} scope="row" color="whiteAlpha.700">Tests</Th>{vs.map((v) => <Td key={v.id} {...cell} {...hl(v)}>{v.test_count ?? "Not stated"}</Td>)}</Tr>
          <Tr><Th {...cell} scope="row" color="whiteAlpha.700">Parameters</Th>{vs.map((v) => <Td key={v.id} {...cell} {...hl(v)}>{v.parameter_count ?? "Not stated"}</Td>)}</Tr>
          {inclusions.map((r) => (
            <Tr key={r.label}><Th {...cell} scope="row" color="whiteAlpha.700" whiteSpace="normal">{r.label}</Th>{vs.map((v, i) => <Td key={v.id} {...cell} {...hl(v)}><Tick on={r.has[i]} /></Td>)}</Tr>
          ))}
          <Tr><Th {...cell} scope="row" color="whiteAlpha.700">Fasting</Th>{vs.map((v) => <Td key={v.id} {...cell} {...hl(v)}>{triLabel(v.fasting, "Required", "Not required")}</Td>)}</Tr>
          <Tr><Th {...cell} scope="row" color="whiteAlpha.700">Home collection</Th>{vs.map((v) => <Td key={v.id} {...cell} {...hl(v)}>{triLabel(v.home_collection, "Available", "Centre only")}</Td>)}</Tr>
        </Tbody>
      </Table>
      <Text p={3} fontSize="xs" color="whiteAlpha.600">Prices are indicative; the final price is confirmed at booking. Key inclusions are the highlights, not the full test list.</Text>
    </TableContainer>
  );
}
