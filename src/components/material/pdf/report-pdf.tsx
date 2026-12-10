import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReportData } from "@/data/materials";
import { measurementKindLabel } from "@/domain/impact";
import { formatPercent, formatSek } from "@/domain/money";
import { formatDate, formatNumber } from "@/lib/format";
import { pdfColors as c } from "./fonts";
import { QrPdf } from "./qr-pdf";

const s = StyleSheet.create({
  page: { padding: 48, paddingBottom: 64, fontFamily: "Inter", fontSize: 10, color: c.ink, lineHeight: 1.45 },
  cover: { padding: 0, fontFamily: "Inter", color: "white", backgroundColor: c.forest },
  coverInner: { flex: 1, padding: 56, justifyContent: "space-between" },
  h1: { fontFamily: "Inter", fontWeight: 700, fontSize: 32, lineHeight: 1.15 },
  h2: { fontSize: 15, fontWeight: 600, marginBottom: 10, marginTop: 22 },
  eyebrow: { fontSize: 8, letterSpacing: 1.6, textTransform: "uppercase", color: c.subtle, marginBottom: 4 },
  muted: { color: c.muted },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 0.5, borderBottomColor: c.line },
  stats: { flexDirection: "row", gap: 10, marginTop: 6 },
  stat: { flex: 1, backgroundColor: c.forestLight, padding: 12, borderRadius: 4 },
  statValue: { fontSize: 18, fontWeight: 600 },
  footer: { position: "absolute", bottom: 28, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: c.subtle },
  callout: { backgroundColor: c.canvas, borderLeftWidth: 2, borderLeftColor: c.forest, padding: 12, marginTop: 10 },
});

function Footer({ name }: { name: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>Avtryck · Slutrapport · {name}</Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

export function ReportPdf({ data, origin }: { data: ReportData; origin: string }) {
  const p = data.project;
  const reported = data.metrics.filter((m) => m.kind !== "expected");
  return (
    <Document title={`Slutrapport – ${p.name}`} author="Avtryck">
      <Page size="A4" style={s.cover}>
        <View style={s.coverInner}>
          <Text style={{ fontSize: 14, fontWeight: 600 }}>Avtryck</Text>
          <View>
            <Text style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "#b8c9bd", marginBottom: 12 }}>Slutrapport</Text>
            <Text style={s.h1}>{p.name}</Text>
            <Text style={{ marginTop: 14, fontSize: 11, color: "#d9e5dc" }}>
              {p.location.area}, {p.location.municipality} · Färdigställt {formatDate(p.completedAt!)}
            </Text>
            {data.company && <Text style={{ marginTop: 28, fontSize: 11, color: "#d9e5dc" }}>Framtagen för {data.company.name}</Text>}
          </View>
          <Text style={{ fontSize: 8, color: "#8fae98" }}>Demo: all data i rapporten är fiktiv.</Text>
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.eyebrow}>Sammanfattning</Text>
        <Text style={{ fontSize: 13, lineHeight: 1.5 }}>{p.shortDescription}</Text>
        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statValue}>{formatSek(data.committedOre)}</Text>
            <Text style={s.muted}>Total finansiering</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statValue}>{data.sponsors.length}</Text>
            <Text style={s.muted}>Finansierande företag</Text>
          </View>
          {data.company && (
            <View style={s.stat}>
              <Text style={s.statValue}>{formatPercent(data.share)}</Text>
              <Text style={s.muted}>{data.company.name}s andel</Text>
            </View>
          )}
        </View>

        <Text style={s.h2}>Bakgrund och syfte</Text>
        <Text>{p.description}</Text>
        <Text style={{ marginTop: 8 }}>
          <Text style={{ fontWeight: 600 }}>Behovet: </Text>
          {p.problem}
        </Text>
        <Text style={{ marginTop: 6 }}>
          <Text style={{ fontWeight: 600 }}>Vilka som gynnas: </Text>
          {p.beneficiaries}
        </Text>

        {data.goals.length > 0 && (
          <>
            <Text style={s.h2}>Projektets mål</Text>
            <View style={[s.row, { borderBottomColor: c.ink }]}>
              <Text style={{ flex: 3, fontWeight: 600 }}>Mått</Text>
              <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Före</Text>
              <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Mål</Text>
              <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Utfall</Text>
            </View>
            {data.goals.map((g) => (
              <View key={g.label} style={s.row}>
                <Text style={{ flex: 3 }}>{g.label}</Text>
                <Text style={{ flex: 1, textAlign: "right", color: c.muted }}>{g.now}</Text>
                <Text style={{ flex: 1, textAlign: "right" }}>{g.target}</Text>
                <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>{g.outcome}</Text>
              </View>
            ))}
            <Text style={[s.muted, { marginTop: 4 }]}>Rapporterat av {data.organization.name} efter invigningen. Samma mått följs upp om tre år.</Text>
          </>
        )}

        <Text style={s.h2}>Samhällsnytta</Text>
        <View style={[s.row, { borderBottomColor: c.ink }]}>
          <Text style={{ flex: 3, fontWeight: 600 }}>Mätpunkt</Text>
          <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Förväntat</Text>
          <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Resultat</Text>
          {data.company && <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Er andel</Text>}
        </View>
        {data.metrics.map((m) => (
          <View key={m.metric.id} style={s.row}>
            <Text style={{ flex: 3 }}>
              {m.metric.label} ({m.metric.unit})
            </Text>
            <Text style={{ flex: 1, textAlign: "right", color: c.muted }}>{formatNumber(m.metric.expectedValue)}</Text>
            <Text style={{ flex: 1, textAlign: "right" }}>{m.kind === "expected" ? "–" : `${formatNumber(m.value)}`}</Text>
            {data.company && (
              <Text style={{ flex: 1, textAlign: "right" }}>{m.metric.aggregatable && m.kind !== "expected" ? formatNumber(m.value * data.share) : "–"}</Text>
            )}
          </View>
        ))}
        <View style={s.callout}>
          <Text style={{ fontSize: 9 }}>
            {reported.length > 0
              ? `Resultaten är ${measurementKindLabel[reported[0].kind].toLowerCase()} av ${data.organization.name}. `
              : "Resultaten rapporteras efter färdigställandet. "}
            Företagets andel räknas i proportion till dess bidrag av den totala finansieringen, så att resultatet inte räknas flera gånger när flera företag
            bidragit.
          </Text>
        </View>
        <Footer name={p.name} />
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.h2}>Finansiering</Text>
        <View style={s.row}>
          <Text>Grundnivå</Text>
          <Text>{formatSek(data.goalOre)}</Text>
        </View>
        <View style={s.row}>
          <Text>Insamlat från företag</Text>
          <Text>{formatSek(data.committedOre)}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.muted}>Avtrycks avgift, 5 %</Text>
          <Text style={s.muted}>{formatSek(data.feeOre)}</Text>
        </View>
        <View style={[s.row, { borderBottomColor: c.ink }]}>
          <Text style={{ fontWeight: 600 }}>Utbetalt till projektet</Text>
          <Text style={{ fontWeight: 600 }}>{formatSek(data.payoutOre)}</Text>
        </View>

        <Text style={s.h2}>Genomförande</Text>
        {data.milestones.map((m) => (
          <View key={m.id} style={s.row}>
            <Text>{m.title}</Text>
            <Text style={s.muted}>{formatDate(m.completedDate ?? m.plannedDate)}</Text>
          </View>
        ))}
        {data.updates.slice(-4).map((u) => (
          <View key={u.at + u.title} style={{ marginTop: 8 }}>
            <Text style={{ fontWeight: 600 }}>
              {formatDate(u.at)} · {u.title}
            </Text>
            {u.body && <Text style={s.muted}>{u.body}</Text>}
          </View>
        ))}

        <Text style={s.h2}>Samhällspartners</Text>
        {data.sponsors.map((sp) => (
          <View key={sp.name} style={s.row}>
            <Text>{sp.name}</Text>
            <Text style={s.muted}>
              {sp.tier} · {sp.amount}
            </Text>
          </View>
        ))}

        <Text style={s.h2}>Underhåll och fortsatt uppföljning</Text>
        <Text>
          {data.organization.name} ansvarar för drift och underhåll. Projektets underhållsfond täcker de första åren. Tre år efter invigningen följer Avtryck upp
          samma mått igen och skickar resultatet till alla partners.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20 }}>
          <QrPdf text={`${origin}/projekt/${p.slug}`} size={54} />
          <Text style={s.muted}>Följ projektet på dess offentliga sida på Avtryck.</Text>
        </View>
        <Footer name={p.name} />
      </Page>
    </Document>
  );
}
