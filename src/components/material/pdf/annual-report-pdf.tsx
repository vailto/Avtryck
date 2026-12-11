import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { annualImpactReport } from "@/data/reporting";
import { formatPercent, formatSek, formatSekCompact } from "@/domain/money";
import { pdfColors as c } from "./fonts";
import { QrPdf } from "./qr-pdf";

export type AnnualReportData = ReturnType<typeof annualImpactReport>;

const s = StyleSheet.create({
  page: { padding: 48, paddingBottom: 64, fontFamily: "Inter", fontSize: 10, color: c.ink, lineHeight: 1.45 },
  cover: { padding: 0, fontFamily: "Inter", color: "white", backgroundColor: c.forest },
  coverInner: { flex: 1, padding: 56, justifyContent: "space-between" },
  h1: { fontFamily: "Inter", fontWeight: 700, fontSize: 36, lineHeight: 1.1 },
  h2: { fontFamily: "Inter", fontWeight: 700, fontSize: 18, marginBottom: 10, marginTop: 24 },
  eyebrow: { fontSize: 8, letterSpacing: 1.6, textTransform: "uppercase", color: c.subtle, marginBottom: 4 },
  muted: { color: c.muted },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: c.line },
  stats: { flexDirection: "row", gap: 10, marginTop: 8 },
  stat: { flex: 1, backgroundColor: c.forestLight, padding: 14, borderRadius: 4 },
  statValue: { fontFamily: "Inter", fontWeight: 700, fontSize: 24, lineHeight: 1.2, marginBottom: 4 },
  footer: { position: "absolute", bottom: 28, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: c.subtle },
});

function Footer({ name, year }: { name: string; year: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>
        {name} · Årssammanställning {year}
      </Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

export function AnnualReportPdf({ data, origin, profilePath }: { data: AnnualReportData; origin: string; profilePath: string }) {
  return (
    <Document title={`Årssammanställning ${data.year} – ${data.company.name}`} author="Avtryck">
      <Page size="A4" style={s.cover}>
        <View style={s.coverInner}>
          <Text style={{ fontSize: 14, fontWeight: 600 }}>{data.company.name}</Text>
          <View>
            <Text style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "#b8c9bd", marginBottom: 12 }}>Årssammanställning {data.year}</Text>
            <Text style={s.h1}>Avtrycket vi lämnade i år</Text>
            <Text style={{ marginTop: 16, fontSize: 12, color: "#d9e5dc", maxWidth: 380 }}>
              {data.projectCount} lokala projekt i {data.municipalities} kommuner, tillsammans med {data.organizationCount} föreningar.
            </Text>
          </View>
          <Text style={{ fontSize: 8, color: "#8fae98" }}>Sammanställd via Avtryck. Demo: all data i rapporten är fiktiv.</Text>
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.eyebrow}>Året i siffror</Text>
        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statValue}>{formatSekCompact(data.thisYearOre)}</Text>
            <Text style={s.muted}>till samhällsprojekt {data.year}</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statValue}>{data.completed}</Text>
            <Text style={s.muted}>genomförda projekt totalt</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statValue}>{data.municipalities}</Text>
            <Text style={s.muted}>kommuner</Text>
          </View>
        </View>

        <Text style={s.h2}>Det vi har varit med och möjliggjort</Text>
        {data.results.slice(0, 6).map((r) => (
          <View key={r.project.id} style={[s.row, { flexDirection: "column", alignItems: "flex-start" }]}>
            <Text style={{ fontWeight: 600 }}>{r.project.name}</Text>
            <Text style={s.muted}>
              {r.results.length ? r.results.map((x) => `${x.value} ${x.label.charAt(0).toLowerCase() + x.label.slice(1)}`).join(" · ") : "Rapporteras efter invigningen"}
            </Text>
            <Text style={{ fontSize: 8.5 }}>
              Vårt bidrag {formatSek(r.amountOre)}, {formatPercent(r.share)} av finansieringen
            </Text>
          </View>
        ))}
        <Text style={[s.muted, { fontSize: 8, marginTop: 6 }]}>
          Resultaten gäller projekten som helhet, som vi har finansierat tillsammans med andra företag.
        </Text>

        <Text style={s.h2}>{data.completedThisYear.length ? "Invigt i år" : "Senast invigt"}</Text>
        {data.highlights.map((h) => (
          <View key={h.project.id} style={{ marginBottom: 10 }}>
            <Text style={{ fontWeight: 600 }}>{h.project.name}</Text>
            <Text style={s.muted}>
              {h.organization} · {h.project.location.municipality} · {h.tier}
            </Text>
            <Text>{h.project.shortDescription}</Text>
          </View>
        ))}

        {data.ongoing.length > 0 && (
          <>
            <Text style={s.h2}>På gång</Text>
            {data.ongoing.map((r) => (
              <View key={r.project.id} style={s.row}>
                <Text>{r.project.name}</Text>
                <Text style={s.muted}>{r.project.location.municipality}</Text>
              </View>
            ))}
          </>
        )}

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 24 }}>
          <QrPdf text={`${origin}${profilePath}`} size={54} />
          <Text style={s.muted}>Se alla våra projekt och resultat på vår sida på Avtryck.</Text>
        </View>
        <Footer name={data.company.name} year={data.year} />
      </Page>
    </Document>
  );
}
